import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { CURRICULUM, applyContentOverrides } from './src/data/curriculum.ts';

type UserRole = 'student' | 'teacher' | 'admin';
type ReviewStatus = 'aprovado' | 'em_revisao' | 'rascunho';

interface StoredUser {
  id: string;
  name: string;
  email: string;
  preferredGrade?: number;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

interface StoredQuestionOutcome {
  questionId: string;
  correct: boolean;
  difficulty: 'facil' | 'medio' | 'dificil';
  skill: 'compreensao' | 'aplicacao' | 'analise';
  conceptTag: string;
  subjectId: string;
  subjectName: string;
  grade: number;
  trimester: 1 | 2 | 3;
  lessonId: string;
  lessonTitle: string;
  updatedAt: string;
}

interface StoredAssessmentRecord {
  id: string;
  grade: number;
  subjectId: string;
  subjectName: string;
  trimester?: 1 | 2 | 3;
  lessonId?: string;
  lessonTitle?: string;
  scope?: 'materia' | 'disciplina';
  score: number;
  total: number;
  masteryPct: number;
  weakConcepts: string[];
  dateIso: string;
}

interface StoredHistoryEntry {
  id: string;
  type: 'lesson' | 'completed' | 'assessment' | 'ai';
  title: string;
  subtitle: string;
  detail?: string;
  grade?: number;
  subjectId?: string;
  lessonId?: string;
  startQuiz?: boolean;
  timestampIso: string;
}

interface StoredProgress {
  completedLessons: string[];
  bookmarkedLessons: string[];
  notesByLesson: Record<string, string>;
  quizHistory: Array<{
    subjectKey: string;
    grade: number;
    subjectName: string;
    score: number;
    total: number;
    dateIso: string;
  }>;
  questionOutcomes?: Record<string, StoredQuestionOutcome>;
  assessmentHistory?: StoredAssessmentRecord[];
  studyHistory?: StoredHistoryEntry[];
  historyClearedAt?: string;
  lastVisited?: {
    grade: number;
    subjectId: string;
    lessonId?: string;
  };
}

interface StoredQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty?: 'facil' | 'medio' | 'dificil';
  skill?: 'compreensao' | 'aplicacao' | 'analise';
  conceptTag?: string;
}

interface StoredConcept {
  term: string;
  definition: string;
}

interface StoredLesson {
  id: string;
  trimester: 1 | 2 | 3;
  title: string;
  summary: string;
  durationMinutes: number;
  objective: string;
  objectives?: string[];
  concepts?: StoredConcept[];
  explanation: string[];
  keyPoints: string[];
  workedExample?: {
    title: string;
    problem: string;
    steps?: string[];
    solution: string;
  };
  questions: StoredQuestion[];
  finalAssessment?: StoredQuestion[];
  reviewStatus?: ReviewStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
}

interface CustomLessonEntry {
  grade: number;
  subjectId: string;
  lesson: StoredLesson;
  updatedAt: string;
}

interface LessonReviewMeta {
  grade: number;
  subjectId: string;
  lessonId: string;
  status: ReviewStatus;
  reviewedBy: string;
  reviewedAt: string;
  reviewNotes?: string;
}

interface ContentOverrides {
  customLessons: CustomLessonEntry[];
  deletedLessonIds: string[];
  lessonReviews: LessonReviewMeta[];
}

interface StoreShape {
  users: StoredUser[];
  progressByUserId: Record<string, StoredProgress>;
  adminCredential?: {
    salt: string;
    hash: string;
    claimedByUserId: string;
    claimedAt: string;
  };
  teacherEmails?: string[];
  sessionSecret?: string;
  contentOverrides: ContentOverrides;
}

interface AuthenticatedRequest extends Request {
  authUser?: {
    id: string;
    name: string;
    email: string;
    preferredGrade?: number;
    role: UserRole;
  };
}

const PORT = Number(process.env.PORT) || 3000;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.resolve(DATA_DIR, 'saber-angola-store.json');

if (!STORE_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store file path configuration.');
}

const EMPTY_PROGRESS: StoredProgress = {
  completedLessons: [],
  bookmarkedLessons: [],
  notesByLesson: {},
  quizHistory: [],
  questionOutcomes: {},
  assessmentHistory: [],
  studyHistory: [],
};

const EMPTY_OVERRIDES: ContentOverrides = {
  customLessons: [],
  deletedLessonIds: [],
  lessonReviews: [],
};

function readStore(): StoreShape {
  try {
    if (!fs.existsSync(STORE_FILE)) {
      return {
        users: [],
        progressByUserId: {},
        teacherEmails: [],
        contentOverrides: { ...EMPTY_OVERRIDES },
      };
    }
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreShape>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      progressByUserId:
        parsed.progressByUserId && typeof parsed.progressByUserId === 'object'
          ? parsed.progressByUserId
          : {},
      adminCredential: parsed.adminCredential,
      teacherEmails: Array.isArray(parsed.teacherEmails)
        ? parsed.teacherEmails.filter((e): e is string => typeof e === 'string')
        : [],
      sessionSecret:
        typeof parsed.sessionSecret === 'string'
          ? parsed.sessionSecret
          : undefined,
      contentOverrides:
        parsed.contentOverrides && typeof parsed.contentOverrides === 'object'
          ? {
              customLessons: Array.isArray(parsed.contentOverrides.customLessons)
                ? parsed.contentOverrides.customLessons
                : [],
              deletedLessonIds: Array.isArray(parsed.contentOverrides.deletedLessonIds)
                ? parsed.contentOverrides.deletedLessonIds
                : [],
              lessonReviews: Array.isArray(parsed.contentOverrides.lessonReviews)
                ? parsed.contentOverrides.lessonReviews
                : [],
            }
          : { ...EMPTY_OVERRIDES },
    };
  } catch {
    return {
      users: [],
      progressByUserId: {},
      teacherEmails: [],
      contentOverrides: { ...EMPTY_OVERRIDES },
    };
  }
}

function writeStore(store: StoreShape): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempFile = path.resolve(DATA_DIR, `store.${process.pid}.tmp`);
  if (!tempFile.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temporary store path.');
  }
  fs.writeFileSync(tempFile, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tempFile, STORE_FILE);
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function verifyEnvPasscode(input: string, envPasscode: string): boolean {
  const inputDigest = crypto.createHash('sha256').update(input, 'utf8').digest();
  const envDigest = crypto.createHash('sha256').update(envPasscode, 'utf8').digest();
  return crypto.timingSafeEqual(inputDigest, envDigest);
}

let cachedSessionSecret = '';

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length > 0) {
    return process.env.SESSION_SECRET.trim();
  }
  if (cachedSessionSecret) {
    return cachedSessionSecret;
  }
  const store = readStore();
  if (store.sessionSecret && store.sessionSecret.length >= 32) {
    cachedSessionSecret = store.sessionSecret;
    return cachedSessionSecret;
  }
  const generated = crypto.randomBytes(32).toString('hex');
  cachedSessionSecret = generated;
  store.sessionSecret = generated;
  writeStore(store);
  return generated;
}

function signToken(payload: {
  uid: string;
  email: string;
  role: UserRole;
  exp: number;
}): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(
  token: string,
): { uid: string; email: string; role: UserRole; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(body)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(body, 'base64url').toString('utf8'),
    ) as { uid?: string; email?: string; role?: string; exp?: number };
    if (
      typeof decoded.uid !== 'string' ||
      typeof decoded.email !== 'string' ||
      typeof decoded.exp !== 'number'
    ) {
      return null;
    }
    if (Date.now() > decoded.exp) return null;
    const role: UserRole =
      decoded.role === 'admin'
        ? 'admin'
        : decoded.role === 'teacher'
          ? 'teacher'
          : 'student';
    return { uid: decoded.uid, email: decoded.email, role, exp: decoded.exp };
  } catch {
    return null;
  }
}

const attemptBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, maxRequests = 12, windowMs = 5 * 60 * 1000): boolean {
  const now = Date.now();
  const entry = attemptBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    attemptBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

function normalizeEmail(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 120;
}

function sanitizeProgress(raw: unknown): StoredProgress {
  if (!raw || typeof raw !== 'object') return EMPTY_PROGRESS;
  const input = raw as Partial<StoredProgress>;

  const completedLessons = Array.isArray(input.completedLessons)
    ? input.completedLessons
        .filter((id): id is string => typeof id === 'string' && id.length <= 120)
        .slice(0, 800)
    : [];

  const bookmarkedLessons = Array.isArray(input.bookmarkedLessons)
    ? input.bookmarkedLessons
        .filter((id): id is string => typeof id === 'string' && id.length <= 120)
        .slice(0, 800)
    : [];

  const notesByLesson: Record<string, string> = {};
  if (input.notesByLesson && typeof input.notesByLesson === 'object') {
    for (const [k, v] of Object.entries(input.notesByLesson).slice(0, 300)) {
      if (typeof k === 'string' && k.length <= 120 && typeof v === 'string') {
        notesByLesson[k] = v.slice(0, 2500);
      }
    }
  }

  const quizHistory = Array.isArray(input.quizHistory)
    ? input.quizHistory
        .filter(
          (item) =>
            item &&
            typeof item === 'object' &&
            typeof item.subjectKey === 'string' &&
            typeof item.grade === 'number' &&
            typeof item.subjectName === 'string' &&
            typeof item.score === 'number' &&
            typeof item.total === 'number' &&
            typeof item.dateIso === 'string',
        )
        .slice(0, 40)
        .map((item) => ({
          subjectKey: item.subjectKey.slice(0, 100),
          grade: Math.max(1, Math.min(12, Math.floor(item.grade))),
          subjectName: item.subjectName.slice(0, 100),
          score: Math.max(0, Math.floor(item.score)),
          total: Math.max(1, Math.floor(item.total)),
          dateIso: item.dateIso.slice(0, 40),
        }))
    : [];

  const questionOutcomes: Record<string, StoredQuestionOutcome> = {};
  if (input.questionOutcomes && typeof input.questionOutcomes === 'object') {
    for (const [key, val] of Object.entries(input.questionOutcomes).slice(0, 1200)) {
      if (!val || typeof val !== 'object') continue;
      if (
        typeof val.questionId === 'string' &&
        typeof val.correct === 'boolean' &&
        typeof val.subjectId === 'string' &&
        typeof val.lessonId === 'string' &&
        typeof val.grade === 'number'
      ) {
        const difficulty =
          val.difficulty === 'facil' ||
          val.difficulty === 'medio' ||
          val.difficulty === 'dificil'
            ? val.difficulty
            : 'medio';
        const skill =
          val.skill === 'compreensao' ||
          val.skill === 'aplicacao' ||
          val.skill === 'analise'
            ? val.skill
            : 'compreensao';
        const trimester =
          val.trimester === 1 || val.trimester === 2 || val.trimester === 3
            ? val.trimester
            : 1;
        questionOutcomes[key.slice(0, 140)] = {
          questionId: val.questionId.slice(0, 120),
          correct: val.correct,
          difficulty,
          skill,
          conceptTag:
            typeof val.conceptTag === 'string'
              ? val.conceptTag.slice(0, 120)
              : 'Conceito',
          subjectId: val.subjectId.slice(0, 120),
          subjectName:
            typeof val.subjectName === 'string'
              ? val.subjectName.slice(0, 100)
              : '',
          grade: Math.max(1, Math.min(12, Math.floor(val.grade))),
          trimester,
          lessonId: val.lessonId.slice(0, 120),
          lessonTitle:
            typeof val.lessonTitle === 'string'
              ? val.lessonTitle.slice(0, 160)
              : '',
          updatedAt:
            typeof val.updatedAt === 'string'
              ? val.updatedAt.slice(0, 40)
              : new Date().toISOString(),
        };
      }
    }
  }

  const assessmentHistory: StoredAssessmentRecord[] = Array.isArray(
    input.assessmentHistory,
  )
    ? input.assessmentHistory
        .filter(
          (item) =>
            item &&
            typeof item === 'object' &&
            typeof item.id === 'string' &&
            typeof item.grade === 'number' &&
            typeof item.subjectId === 'string' &&
            typeof item.score === 'number' &&
            typeof item.total === 'number',
        )
        .slice(0, 40)
        .map((item) => ({
          id: item.id.slice(0, 100),
          grade: Math.max(1, Math.min(12, Math.floor(item.grade))),
          subjectId: item.subjectId.slice(0, 120),
          subjectName:
            typeof item.subjectName === 'string'
              ? item.subjectName.slice(0, 100)
              : '',
          trimester:
            item.trimester === 1 ||
            item.trimester === 2 ||
            item.trimester === 3
              ? item.trimester
              : undefined,
          lessonId:
            typeof item.lessonId === 'string' && item.lessonId.trim().length > 0
              ? item.lessonId.trim().slice(0, 120)
              : undefined,
          lessonTitle:
            typeof item.lessonTitle === 'string' && item.lessonTitle.trim().length > 0
              ? item.lessonTitle.trim().slice(0, 160)
              : undefined,
          scope:
            item.scope === 'materia' || item.scope === 'disciplina'
              ? item.scope
              : undefined,
          score: Math.max(0, Math.floor(item.score)),
          total: Math.max(1, Math.floor(item.total)),
          masteryPct: Math.max(
            0,
            Math.min(100, Math.round((item.score / Math.max(1, item.total)) * 100)),
          ),
          weakConcepts: Array.isArray(item.weakConcepts)
            ? item.weakConcepts
                .filter((c): c is string => typeof c === 'string')
                .map((c) => c.slice(0, 100))
                .slice(0, 10)
            : [],
          dateIso:
            typeof item.dateIso === 'string'
              ? item.dateIso.slice(0, 40)
              : new Date().toISOString(),
        }))
    : [];

  let lastVisited: StoredProgress['lastVisited'] = undefined;
  if (
    input.lastVisited &&
    typeof input.lastVisited === 'object' &&
    typeof input.lastVisited.grade === 'number' &&
    typeof input.lastVisited.subjectId === 'string'
  ) {
    lastVisited = {
      grade: Math.max(1, Math.min(12, Math.floor(input.lastVisited.grade))),
      subjectId: input.lastVisited.subjectId.slice(0, 120),
      lessonId:
        typeof input.lastVisited.lessonId === 'string'
          ? input.lastVisited.lessonId.slice(0, 120)
          : undefined,
    };
  }

  const studyHistory: StoredHistoryEntry[] = Array.isArray(input.studyHistory)
    ? input.studyHistory
        .filter(
          (item) =>
            item &&
            typeof item === 'object' &&
            typeof item.id === 'string' &&
            typeof item.title === 'string' &&
            typeof item.subtitle === 'string',
        )
        .slice(0, 100)
        .map((item) => {
          const type: StoredHistoryEntry['type'] =
            item.type === 'completed' ||
            item.type === 'assessment' ||
            item.type === 'ai'
              ? item.type
              : 'lesson';
          return {
            id: item.id.slice(0, 120),
            type,
            title: item.title.slice(0, 200),
            subtitle: item.subtitle.slice(0, 180),
            detail:
              typeof item.detail === 'string' && item.detail.trim().length > 0
                ? item.detail.slice(0, 280)
                : undefined,
            grade:
              typeof item.grade === 'number' && item.grade >= 1 && item.grade <= 12
                ? Math.floor(item.grade)
                : undefined,
            subjectId:
              typeof item.subjectId === 'string' && item.subjectId.trim().length > 0
                ? item.subjectId.slice(0, 120)
                : undefined,
            lessonId:
              typeof item.lessonId === 'string' && item.lessonId.trim().length > 0
                ? item.lessonId.slice(0, 120)
                : undefined,
            startQuiz: typeof item.startQuiz === 'boolean' ? item.startQuiz : undefined,
            timestampIso:
              typeof item.timestampIso === 'string'
                ? item.timestampIso.slice(0, 40)
                : new Date().toISOString(),
          };
        })
    : [];

  const historyClearedAt =
    typeof input.historyClearedAt === 'string' && input.historyClearedAt.trim().length > 0
      ? input.historyClearedAt.slice(0, 40)
      : undefined;

  return {
    completedLessons,
    bookmarkedLessons,
    notesByLesson,
    quizHistory,
    questionOutcomes,
    assessmentHistory,
    studyHistory,
    historyClearedAt,
    lastVisited,
  };
}

function sanitizeQuestionsList(raw: unknown, prefix: string): StoredQuestion[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((q) => q && typeof q === 'object')
    .slice(0, 15)
    .map((q, idx) => {
      const questionText =
        typeof q.question === 'string' ? q.question.trim().slice(0, 500) : '';
      const options = Array.isArray(q.options)
        ? q.options
            .filter((opt: unknown): opt is string => typeof opt === 'string' && opt.trim().length > 0)
            .map((opt: string) => opt.trim().slice(0, 300))
            .slice(0, 6)
        : [];
      const correctIndex =
        typeof q.correctIndex === 'number' &&
        q.correctIndex >= 0 &&
        q.correctIndex < options.length
          ? Math.floor(q.correctIndex)
          : 0;
      const explanationText =
        typeof q.explanation === 'string' && q.explanation.trim().length > 0
          ? q.explanation.trim().slice(0, 900)
          : 'Reveja a explicação e o exemplo resolvido acima para confirmar este ponto.';

      const difficulty =
        q.difficulty === 'facil' ||
        q.difficulty === 'medio' ||
        q.difficulty === 'dificil'
          ? q.difficulty
          : 'medio';
      const skill =
        q.skill === 'compreensao' ||
        q.skill === 'aplicacao' ||
        q.skill === 'analise'
          ? q.skill
          : 'compreensao';

      return {
        id:
          typeof q.id === 'string' && q.id.trim().length > 0
            ? q.id.trim().slice(0, 120)
            : `${prefix}-${Date.now()}-${idx}`,
        question: questionText,
        options,
        correctIndex,
        explanation: explanationText,
        difficulty,
        skill,
        conceptTag:
          typeof q.conceptTag === 'string' && q.conceptTag.trim().length > 0
            ? q.conceptTag.trim().slice(0, 100)
            : undefined,
      };
    })
    .filter((q) => q.question.length > 0 && q.options.length >= 2);
}

function sanitizeLessonInput(
  raw: unknown,
  authorName: string,
  authorRole: UserRole,
): StoredLesson | null {
  if (!raw || typeof raw !== 'object') return null;
  const input = raw as Partial<StoredLesson>;

  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const summary = typeof input.summary === 'string' ? input.summary.trim() : '';
  const objective = typeof input.objective === 'string' ? input.objective.trim() : '';
  const trimester =
    input.trimester === 1 || input.trimester === 2 || input.trimester === 3
      ? input.trimester
      : null;

  if (!title || title.length > 160 || !summary || summary.length > 1200 || !trimester) {
    return null;
  }

  const explanation = Array.isArray(input.explanation)
    ? input.explanation
        .filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
        .map((p) => p.trim().slice(0, 4000))
        .slice(0, 12)
    : [];

  if (explanation.length === 0) {
    return null;
  }

  const objectives = Array.isArray(input.objectives)
    ? input.objectives
        .filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
        .map((p) => p.trim().slice(0, 400))
        .slice(0, 6)
    : [];

  const concepts: StoredConcept[] = Array.isArray(input.concepts)
    ? input.concepts
        .filter(
          (c) =>
            c &&
            typeof c === 'object' &&
            typeof c.term === 'string' &&
            typeof c.definition === 'string' &&
            c.term.trim().length > 0 &&
            c.definition.trim().length > 0,
        )
        .slice(0, 10)
        .map((c) => ({
          term: c.term.trim().slice(0, 100),
          definition: c.definition.trim().slice(0, 500),
        }))
    : [];

  const keyPoints = Array.isArray(input.keyPoints)
    ? input.keyPoints
        .filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
        .map((p) => p.trim().slice(0, 400))
        .slice(0, 12)
    : [];

  const questions = sanitizeQuestionsList(input.questions, 'custom-q');
  const finalAssessment = sanitizeQuestionsList(
    input.finalAssessment,
    'custom-eval',
  );

  let workedExample: StoredLesson['workedExample'] = undefined;
  if (
    input.workedExample &&
    typeof input.workedExample === 'object' &&
    typeof input.workedExample.problem === 'string' &&
    input.workedExample.problem.trim().length > 0 &&
    typeof input.workedExample.solution === 'string' &&
    input.workedExample.solution.trim().length > 0
  ) {
    const steps = Array.isArray(input.workedExample.steps)
      ? input.workedExample.steps
          .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          .map((s) => s.trim().slice(0, 400))
          .slice(0, 10)
      : undefined;

    workedExample = {
      title:
        typeof input.workedExample.title === 'string' &&
        input.workedExample.title.trim().length > 0
          ? input.workedExample.title.trim().slice(0, 140)
          : 'Exemplo resolvido passo a passo',
      problem: input.workedExample.problem.trim().slice(0, 1500),
      steps: steps && steps.length > 0 ? steps : undefined,
      solution: input.workedExample.solution.trim().slice(0, 1500),
    };
  }

  const id =
    typeof input.id === 'string' && input.id.trim().length > 0
      ? input.id.trim().slice(0, 120)
      : `custom-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

  const requestedStatus: ReviewStatus =
    input.reviewStatus === 'aprovado' ||
    input.reviewStatus === 'em_revisao' ||
    input.reviewStatus === 'rascunho'
      ? input.reviewStatus
      : authorRole === 'admin'
        ? 'aprovado'
        : 'em_revisao';

  const reviewStatus: ReviewStatus =
    authorRole === 'admin' || authorRole === 'teacher'
      ? requestedStatus
      : 'em_revisao';

  return {
    id,
    trimester,
    title,
    summary,
    durationMinutes:
      typeof input.durationMinutes === 'number' && input.durationMinutes > 0
        ? Math.min(120, Math.floor(input.durationMinutes))
        : 15,
    objective: objective
      ? objective.slice(0, 500)
      : objectives[0] ?? summary.slice(0, 500),
    objectives: objectives.length > 0 ? objectives : undefined,
    concepts: concepts.length > 0 ? concepts : undefined,
    explanation,
    keyPoints: keyPoints.length > 0 ? keyPoints : [summary.slice(0, 300)],
    workedExample,
    questions,
    finalAssessment: finalAssessment.length > 0 ? finalAssessment : undefined,
    reviewStatus,
    reviewedBy: reviewStatus === 'aprovado' ? authorName : undefined,
    reviewedAt: reviewStatus === 'aprovado' ? new Date().toISOString() : undefined,
    reviewNotes:
      typeof input.reviewNotes === 'string' && input.reviewNotes.trim().length > 0
        ? input.reviewNotes.trim().slice(0, 600)
        : undefined,
  };
}

function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Sessão não iniciada.' });
    return;
  }

  const token = authHeader.slice(7).trim();
  const decoded = verifyToken(token);
  if (!decoded) {
    res.status(401).json({ error: 'Sessão expirada ou inválida.' });
    return;
  }

  const store = readStore();
  const user = store.users.find((u) => u.id === decoded.uid);
  if (!user) {
    res.status(401).json({ error: 'Conta não encontrada.' });
    return;
  }

  const isDesignatedTeacher = (store.teacherEmails ?? []).includes(user.email);
  const resolvedRole: UserRole =
    decoded.role === 'admin'
      ? 'admin'
      : decoded.role === 'teacher' || isDesignatedTeacher
        ? 'teacher'
        : 'student';

  req.authUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    preferredGrade: user.preferredGrade,
    role: resolvedRole,
  };
  next();
}

function requireReviewer(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  if (
    !req.authUser ||
    (req.authUser.role !== 'admin' && req.authUser.role !== 'teacher')
  ) {
    res.status(403).json({
      error:
        'Acesso reservado a professores revisores ou administradores. Valide o acesso primeiro.',
    });
    return;
  }
  next();
}

function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  if (!req.authUser || req.authUser.role !== 'admin') {
    res.status(403).json({
      error: 'Acesso reservado ao administrador. Valide o código de administrador primeiro.',
    });
    return;
  }
  next();
}

function extractGeminiErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(raw)) {
    return {
      status: 503,
      message:
        'A chave GEMINI_API_KEY configurada em Settings > Secrets não é válida. Verifique ou atualize a chave no painel Secrets.',
    };
  }
  if (/per day|Free Tier/i.test(raw)) {
    return {
      status: 429,
      message:
        'O limite diário gratuito de pedidos à IA foi atingido para a chave atual. Aguarde a renovação ou atualize a chave GEMINI_API_KEY em Settings > Secrets.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(raw)) {
    return {
      status: 429,
      message:
        'Muitos pedidos seguidos ao serviço de IA. Aguarde alguns instantes antes de perguntar novamente.',
    };
  }
  if (/GEMINI_TIMEOUT|timeout|service_unavailable|high demand|503/i.test(raw)) {
    return {
      status: 503,
      message:
        'O serviço de IA está temporariamente sobrecarregado ou demorou a responder. Tente novamente dentro de instantes.',
    };
  }
  return {
    status: 502,
    message:
      'Não foi possível obter resposta do Professor SABER neste momento. Tente novamente em instantes.',
  };
}

async function runWithTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return await Promise.race([
    promise,
    new Promise<T>((_resolve, reject) => {
      const id = setTimeout(() => {
        clearTimeout(id);
        reject(new Error(`GEMINI_TIMEOUT_${timeoutMs}`));
      }, timeoutMs);
    }),
  ]);
}

async function createFastGeminiInteraction(params: {
  system_instruction: string;
  input: string;
  schema: Record<string, unknown>;
}) {
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
      timeout: 9000,
    },
  });

  const attempts: Array<{
    model: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite';
    thinking_level: 'low' | 'minimal';
    timeoutMs: number;
  }> = [
    { model: 'gemini-4-hydrogen', thinking_level: 'low', timeoutMs: 9500 },
    { model: 'gemini-3.5-flash-lite', thinking_level: 'minimal', timeoutMs: 8500 },
  ];

  let lastErr: unknown;
  for (const attempt of attempts) {
    try {
      const interaction = await runWithTimeout(
        ai.interactions.create({
          model: attempt.model,
          system_instruction: params.system_instruction,
          input: params.input,
          store: false,
          generation_config: {
            thinking_level: attempt.thinking_level,
          },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: params.schema,
          },
        }),
        attempt.timeoutMs,
      );
      return interaction;
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (/API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(msg)) {
        throw err;
      }
    }
  }
  throw lastErr;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const rawGrade = req.body?.preferredGrade;
    const preferredGrade =
      typeof rawGrade === 'number' && rawGrade >= 1 && rawGrade <= 12
        ? Math.floor(rawGrade)
        : undefined;

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Indique o seu nome (entre 2 e 80 caracteres).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Indique um endereço de email válido.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'A palavra-passe deve ter pelo menos 6 caracteres.' });
      return;
    }

    const store = readStore();
    if (store.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'Já existe uma conta registada com este email.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const newUser: StoredUser = {
      id: crypto.randomUUID(),
      name,
      email,
      preferredGrade,
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: new Date().toISOString(),
    };

    store.users.push(newUser);
    store.progressByUserId[newUser.id] = { ...EMPTY_PROGRESS };
    writeStore(store);

    const role: UserRole = (store.teacherEmails ?? []).includes(newUser.email)
      ? 'teacher'
      : 'student';

    const token = signToken({
      uid: newUser.id,
      email: newUser.email,
      role,
      exp: Date.now() + SESSION_TTL_MS,
    });

    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        preferredGrade: newUser.preferredGrade,
        role,
      },
      progress: store.progressByUserId[newUser.id],
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const rateKey = `${req.ip || 'local'}:${email}`;

    if (!checkRateLimit(rateKey)) {
      res.status(429).json({
        error: 'Demasiadas tentativas. Aguarde alguns minutos e tente novamente.',
      });
      return;
    }

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Email e palavra-passe são obrigatórios.' });
      return;
    }

    const store = readStore();
    const user = store.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      res.status(401).json({ error: 'Email ou palavra-passe incorretos.' });
      return;
    }

    attemptBuckets.delete(rateKey);
    const role: UserRole = (store.teacherEmails ?? []).includes(user.email)
      ? 'teacher'
      : 'student';

    const token = signToken({
      uid: user.id,
      email: user.email,
      role,
      exp: Date.now() + SESSION_TTL_MS,
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        preferredGrade: user.preferredGrade,
        role,
      },
      progress: store.progressByUserId[user.id] ?? { ...EMPTY_PROGRESS },
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    const userId = req.authUser!.id;
    res.json({
      user: req.authUser,
      progress: store.progressByUserId[userId] ?? { ...EMPTY_PROGRESS },
    });
  });

  app.get('/api/progress', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    const userId = req.authUser!.id;
    res.json({
      progress: store.progressByUserId[userId] ?? { ...EMPTY_PROGRESS },
    });
  });

  app.put('/api/progress', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    const userId = req.authUser!.id;
    const sanitized = sanitizeProgress(req.body?.progress);
    store.progressByUserId[userId] = sanitized;
    writeStore(store);
    res.json({ progress: sanitized });
  });

  app.get('/api/curriculum', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    const isReviewer =
      req.authUser?.role === 'admin' || req.authUser?.role === 'teacher';
    const rawOverrides = store.contentOverrides ?? { ...EMPTY_OVERRIDES };

    if (isReviewer) {
      res.json({ overrides: rawOverrides });
      return;
    }

    const filteredOverrides: ContentOverrides = {
      deletedLessonIds: rawOverrides.deletedLessonIds,
      lessonReviews: rawOverrides.lessonReviews,
      customLessons: rawOverrides.customLessons.filter(
        (entry) => (entry.lesson.reviewStatus ?? 'aprovado') === 'aprovado',
      ),
    };
    res.json({ overrides: filteredOverrides });
  });

  app.get('/api/admin/status', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    const envPasscodeConfigured = Boolean(
      process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0,
    );
    const teacherPasscodeConfigured = Boolean(
      process.env.TEACHER_PASSCODE && process.env.TEACHER_PASSCODE.trim().length > 0,
    );
    const isAdmin = req.authUser?.role === 'admin';
    const isTeacher = req.authUser?.role === 'teacher';

    res.json({
      isAdmin,
      isTeacher,
      canReview: isAdmin || isTeacher,
      hasClaimedAdmin: Boolean(store.adminCredential),
      envPasscodeConfigured,
      teacherPasscodeConfigured,
      teacherEmails: isAdmin ? store.teacherEmails ?? [] : undefined,
    });
  });

  app.post('/api/admin/claim', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      res.status(409).json({
        error: 'O código de administrador já está definido nas variáveis de ambiente.',
      });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({
        error: 'O código de administrador deve ter entre 6 e 128 caracteres.',
      });
      return;
    }

    const store = readStore();
    if (store.adminCredential) {
      res.status(409).json({
        error: 'O acesso de administrador já foi configurado. Introduza o código existente.',
      });
      return;
    }

    const { salt, hash } = hashPassword(passcode);
    store.adminCredential = {
      salt,
      hash,
      claimedByUserId: req.authUser!.id,
      claimedAt: new Date().toISOString(),
    };
    writeStore(store);

    const upgradedUser = { ...req.authUser!, role: 'admin' as const };
    const token = signToken({
      uid: upgradedUser.id,
      email: upgradedUser.email,
      role: 'admin',
      exp: Date.now() + SESSION_TTL_MS,
    });

    res.status(201).json({ token, user: upgradedUser });
  });

  app.post('/api/admin/verify', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const rateKey = `admin:${req.ip || 'local'}:${req.authUser!.id}`;
    if (!checkRateLimit(rateKey)) {
      res.status(429).json({
        error: 'Demasiadas tentativas. Aguarde alguns minutos antes de tentar novamente.',
      });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Introduza o código de acesso.' });
      return;
    }

    const envAdminPasscode = process.env.ADMIN_PASSCODE?.trim();
    const envTeacherPasscode = process.env.TEACHER_PASSCODE?.trim();
    const store = readStore();

    let grantedRole: UserRole | null = null;
    if (envAdminPasscode && verifyEnvPasscode(passcode, envAdminPasscode)) {
      grantedRole = 'admin';
    } else if (
      !envAdminPasscode &&
      store.adminCredential &&
      verifyPassword(
        passcode,
        store.adminCredential.salt,
        store.adminCredential.hash,
      )
    ) {
      grantedRole = 'admin';
    } else if (envTeacherPasscode && verifyEnvPasscode(passcode, envTeacherPasscode)) {
      grantedRole = 'teacher';
    } else if (!envAdminPasscode && !store.adminCredential) {
      res.status(400).json({
        error: 'Nenhum código de administrador definido ainda. Crie o código inicial primeiro.',
      });
      return;
    }

    if (!grantedRole) {
      res.status(401).json({ error: 'Código de acesso incorreto.' });
      return;
    }

    attemptBuckets.delete(rateKey);
    const upgradedUser = { ...req.authUser!, role: grantedRole };
    const token = signToken({
      uid: upgradedUser.id,
      email: upgradedUser.email,
      role: grantedRole,
      exp: Date.now() + SESSION_TTL_MS,
    });

    res.json({ token, user: upgradedUser });
  });

  app.post(
    '/api/admin/teachers',
    requireAuth,
    requireAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const email = normalizeEmail(req.body?.email);
      const action = req.body?.action === 'remove' ? 'remove' : 'add';
      if (!isValidEmail(email)) {
        res.status(400).json({ error: 'Indique um email válido para o professor.' });
        return;
      }

      const store = readStore();
      const current = new Set(store.teacherEmails ?? []);
      if (action === 'add') {
        current.add(email);
      } else {
        current.delete(email);
      }
      store.teacherEmails = Array.from(current);
      writeStore(store);

      res.json({ teacherEmails: store.teacherEmails });
    },
  );

  app.post(
    '/api/admin/lessons',
    requireAuth,
    requireReviewer,
    (req: AuthenticatedRequest, res: Response) => {
      const grade =
        typeof req.body?.grade === 'number' ? Math.floor(req.body.grade) : NaN;
      const subjectId =
        typeof req.body?.subjectId === 'string' ? req.body.subjectId.trim() : '';
      const lesson = sanitizeLessonInput(
        req.body?.lesson,
        req.authUser!.name,
        req.authUser!.role,
      );

      if (Number.isNaN(grade) || grade < 1 || grade > 12 || !subjectId || !lesson) {
        res.status(400).json({
          error:
            'Preencha corretamente a classe, disciplina, trimestre, título, resumo e explicação.',
        });
        return;
      }

      const store = readStore();
      const overrides = store.contentOverrides ?? { ...EMPTY_OVERRIDES };
      overrides.deletedLessonIds = overrides.deletedLessonIds.filter(
        (id) => id !== lesson.id,
      );

      const entry: CustomLessonEntry = {
        grade,
        subjectId: subjectId.slice(0, 120),
        lesson,
        updatedAt: new Date().toISOString(),
      };

      const existingIdx = overrides.customLessons.findIndex(
        (item) =>
          item.grade === grade &&
          item.subjectId === entry.subjectId &&
          item.lesson.id === lesson.id,
      );

      if (existingIdx >= 0) {
        overrides.customLessons[existingIdx] = entry;
      } else {
        overrides.customLessons.push(entry);
      }

      const reviews = overrides.lessonReviews ?? [];
      const revIdx = reviews.findIndex(
        (r) =>
          r.grade === grade &&
          r.subjectId === entry.subjectId &&
          r.lessonId === lesson.id,
      );
      const revMeta: LessonReviewMeta = {
        grade,
        subjectId: entry.subjectId,
        lessonId: lesson.id,
        status: lesson.reviewStatus ?? 'em_revisao',
        reviewedBy: req.authUser!.name,
        reviewedAt: new Date().toISOString(),
        reviewNotes: lesson.reviewNotes,
      };
      if (revIdx >= 0) {
        reviews[revIdx] = revMeta;
      } else {
        reviews.push(revMeta);
      }
      overrides.lessonReviews = reviews;

      store.contentOverrides = overrides;
      writeStore(store);

      res.status(201).json({ overrides });
    },
  );

  app.post(
    '/api/review/lessons/:grade/:subjectId/:lessonId/status',
    requireAuth,
    requireReviewer,
    (req: AuthenticatedRequest, res: Response) => {
      const grade = Number(req.params.grade);
      const subjectId = String(req.params.subjectId || '').trim().slice(0, 120);
      const lessonId = String(req.params.lessonId || '').trim().slice(0, 120);
      const status =
        req.body?.status === 'aprovado' ||
        req.body?.status === 'em_revisao' ||
        req.body?.status === 'rascunho'
          ? (req.body.status as ReviewStatus)
          : null;
      const reviewNotes =
        typeof req.body?.reviewNotes === 'string'
          ? req.body.reviewNotes.trim().slice(0, 600)
          : undefined;

      if (Number.isNaN(grade) || grade < 1 || grade > 12 || !subjectId || !lessonId || !status) {
        res.status(400).json({ error: 'Dados de revisão inválidos.' });
        return;
      }

      const store = readStore();
      const overrides = store.contentOverrides ?? { ...EMPTY_OVERRIDES };
      const nowIso = new Date().toISOString();

      const customIdx = overrides.customLessons.findIndex(
        (item) =>
          item.grade === grade &&
          item.subjectId === subjectId &&
          item.lesson.id === lessonId,
      );
      if (customIdx >= 0) {
        overrides.customLessons[customIdx].lesson.reviewStatus = status;
        overrides.customLessons[customIdx].lesson.reviewedBy = req.authUser!.name;
        overrides.customLessons[customIdx].lesson.reviewedAt = nowIso;
        overrides.customLessons[customIdx].lesson.reviewNotes = reviewNotes;
      }

      const reviews = overrides.lessonReviews ?? [];
      const revIdx = reviews.findIndex(
        (r) => r.grade === grade && r.subjectId === subjectId && r.lessonId === lessonId,
      );
      const meta: LessonReviewMeta = {
        grade,
        subjectId,
        lessonId,
        status,
        reviewedBy: req.authUser!.name,
        reviewedAt: nowIso,
        reviewNotes,
      };
      if (revIdx >= 0) {
        reviews[revIdx] = meta;
      } else {
        reviews.push(meta);
      }
      overrides.lessonReviews = reviews;

      store.contentOverrides = overrides;
      writeStore(store);

      res.json({ overrides });
    },
  );

  app.delete(
    '/api/admin/lessons/:grade/:subjectId/:lessonId',
    requireAuth,
    requireAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const grade = Number(req.params.grade);
      const subjectId = String(req.params.subjectId || '').trim();
      const lessonId = String(req.params.lessonId || '').trim();

      if (Number.isNaN(grade) || grade < 1 || grade > 12 || !subjectId || !lessonId) {
        res.status(400).json({ error: 'Identificador de conteúdo inválido.' });
        return;
      }

      const store = readStore();
      const overrides = store.contentOverrides ?? { ...EMPTY_OVERRIDES };
      overrides.customLessons = overrides.customLessons.filter(
        (item) =>
          !(
            item.grade === grade &&
            item.subjectId === subjectId &&
            item.lesson.id === lessonId
          ),
      );
      if (!overrides.deletedLessonIds.includes(lessonId)) {
        overrides.deletedLessonIds.push(lessonId);
      }

      store.contentOverrides = overrides;
      writeStore(store);

      res.json({ overrides });
    },
  );

  app.post('/api/ai/tutor', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const rateKey = `ai:${req.authUser!.id}`;
    if (!checkRateLimit(rateKey, 20, 5 * 60 * 1000)) {
      res.status(429).json({
        error: 'Muitos pedidos seguidos ao tutor. Aguarde alguns minutos.',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'O tutor pedagógico requer a configuração da chave GEMINI_API_KEY em Settings > Secrets.',
      });
      return;
    }

    const grade =
      typeof req.body?.grade === 'number' ? Math.floor(req.body.grade) : NaN;
    const subjectId =
      typeof req.body?.subjectId === 'string' ? req.body.subjectId.trim() : '';
    const lessonId =
      typeof req.body?.lessonId === 'string' ? req.body.lessonId.trim() : '';
    const question =
      typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 600) : '';
    const mode =
      req.body?.mode === 'explicar_simples' ||
      req.body?.mode === 'exemplo_extra' ||
      req.body?.mode === 'resumo_simples' ||
      req.body?.mode === 'duvida'
        ? req.body.mode
        : 'duvida';

    if (Number.isNaN(grade) || grade < 1 || grade > 12 || !subjectId || !lessonId) {
      res.status(400).json({ error: 'Matéria inválida para o Professor IA.' });
      return;
    }
    if (mode === 'duvida' && question.length < 3) {
      res.status(400).json({ error: 'Escreva a sua dúvida com pelo menos 3 caracteres.' });
      return;
    }

    const store = readStore();
    const verifiedCurriculum = applyContentOverrides(
      CURRICULUM,
      store.contentOverrides,
      { includeUnapproved: false },
    );

    const gradeObj = verifiedCurriculum.find((g) => g.grade === grade);
    const subjectObj = gradeObj?.subjects.find((s) => s.id === subjectId);
    const verifiedLesson = subjectObj?.lessons.find((l) => l.id === lessonId);

    if (!gradeObj || !subjectObj || !verifiedLesson) {
      res.status(404).json({
        error:
          'Esta matéria não foi encontrada no programa da classe selecionada.',
      });
      return;
    }

    const verifiedContext = JSON.stringify({
      classe: gradeObj.label,
      ciclo: gradeObj.cycleLabel,
      disciplina: subjectObj.name,
      trimestre: `${verifiedLesson.trimester}.º Trimestre`,
      titulo: verifiedLesson.title,
      objetivos: verifiedLesson.objectives ?? [verifiedLesson.objective],
      conceitos: verifiedLesson.concepts ?? [],
      explicacao: verifiedLesson.explanation,
      exemplosResolvidos:
        verifiedLesson.workedExamples ??
        (verifiedLesson.workedExample ? [verifiedLesson.workedExample] : []),
      resumo: verifiedLesson.summary,
      pontosChave: verifiedLesson.keyPoints,
    });

    const userPrompt =
      mode === 'explicar_simples'
        ? `Explica a matéria "${verifiedLesson.title}" de forma bem simples e clara para um aluno da ${gradeObj.label}, usando exemplos do dia a dia escolar em Angola.`
        : mode === 'exemplo_extra'
          ? `Apresenta um exemplo resolvido passo a passo sobre "${verifiedLesson.title}", adequado à ${gradeObj.label}, mostrando como pensar em cada etapa.`
          : mode === 'resumo_simples'
            ? `Faz um resumo curto e fácil de memorizar e compreender sobre "${verifiedLesson.title}" para a ${gradeObj.label}.`
            : `Dúvida do estudante da ${gradeObj.label}: ${question}`;

    try {
      const interaction = await createFastGeminiInteraction({
        system_instruction:
          `És o Professor IA da plataforma educativa SABER ANGOLA. Ensinas estudantes da ${gradeObj.label} em Português claro, paciente, correto e adequado à idade e ao nível escolar do aluno.\n` +
          'REFERÊNCIA CURRICULAR:\n' +
          '- Utiliza exclusivamente os programas curriculares angolanos, os manuais escolares do ensino geral de Angola e o conteúdo da matéria fornecida como referência.\n' +
          '- Nunca inventes factos, datas, leis, fórmulas ou matérias fora do programa escolar da classe.\n' +
          '- Se a pergunta sair do tema desta matéria ou exigir dados que não constam do programa da aula, define confidence como "insuficiente", informa com simpatia que a questão pertence a outro tema ou classe e orienta o aluno dentro da matéria atual.\n' +
          '- Explica passo a passo com frases curtas e linguagem acessível para ajudar o aluno a compreender de verdade.',
        input: `PROGRAMA E MATÉRIA DA AULA:\n${verifiedContext}\n\nPEDIDO DO ALUNO:\n${userPrompt}`,
        schema: {
          type: 'object',
          properties: {
            confidence: {
              type: 'string',
              enum: ['verificado', 'parcial', 'insuficiente'],
              description:
                'Nível de alinhamento com a matéria e programa da classe: verificado, parcial ou insuficiente.',
            },
            answer: {
              type: 'string',
              description: 'Explicação simples, clara e correta para a classe do aluno.',
            },
            steps: {
              type: 'array',
              items: { type: 'string' },
              description: 'Passos curtos de explicação ou resolução, quando útil.',
            },
            citedConcepts: {
              type: 'array',
              items: { type: 'string' },
              description: 'Conceitos da matéria usados na explicação.',
            },
            uncertaintyNotice: {
              type: 'string',
              description:
                'Nota simpática se a pergunta sair do tema desta matéria (string vazia caso contrário).',
            },
          },
          required: ['confidence', 'answer', 'steps', 'citedConcepts', 'uncertaintyNotice'],
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'O Professor IA não devolveu resposta legível. Tente perguntar novamente.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        confidence?: string;
        answer?: string;
        steps?: string[];
        citedConcepts?: string[];
        uncertaintyNotice?: string;
      };

      res.json({
        confidence: parsed.confidence ?? 'verificado',
        answer: parsed.answer ?? '',
        steps: Array.isArray(parsed.steps) ? parsed.steps : [],
        citedConcepts: Array.isArray(parsed.citedConcepts) ? parsed.citedConcepts : [],
        uncertaintyNotice: parsed.uncertaintyNotice ?? '',
      });
    } catch (err) {
      const mapped = extractGeminiErrorMessage(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/ai/professor-saber', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const rateKey = `saber:${req.authUser!.id}`;
    if (!checkRateLimit(rateKey, 30, 5 * 60 * 1000)) {
      res.status(429).json({
        error: 'Muitas perguntas seguidas ao Professor SABER. Aguarde alguns minutos.',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'O Professor SABER está temporariamente indisponível porque falta configurar a chave GEMINI_API_KEY em Settings > Secrets.',
      });
      return;
    }

    const message =
      typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 1000) : '';
    if (message.length < 2) {
      res.status(400).json({
        error: 'Escreva uma pergunta com pelo menos 2 caracteres.',
      });
      return;
    }

    const grade =
      typeof req.body?.grade === 'number' &&
      req.body.grade >= 1 &&
      req.body.grade <= 12
        ? Math.floor(req.body.grade)
        : null;
    const subjectId =
      typeof req.body?.subjectId === 'string' ? req.body.subjectId.trim().slice(0, 120) : '';
    const lessonId =
      typeof req.body?.lessonId === 'string' ? req.body.lessonId.trim().slice(0, 120) : '';

    const rawHistory: unknown[] = Array.isArray(req.body?.history) ? req.body.history : [];
    const historyTurns: Array<{ role: 'user' | 'assistant'; text: string }> = rawHistory
      .filter(
        (turn: unknown): turn is { role: 'user' | 'assistant'; text: string } =>
          Boolean(
            turn &&
              typeof turn === 'object' &&
              ((turn as { role?: unknown }).role === 'user' ||
                (turn as { role?: unknown }).role === 'assistant') &&
              typeof (turn as { text?: unknown }).text === 'string' &&
              (turn as { text: string }).text.trim().length > 0,
          ),
      )
      .slice(-8)
      .map((turn) => ({
        role: turn.role,
        text: turn.text.trim().slice(0, 1200),
      }));

    const store = readStore();
    const verifiedCurriculum = applyContentOverrides(
      CURRICULUM,
      store.contentOverrides,
      { includeUnapproved: false },
    );

    const gradeObj = grade
      ? verifiedCurriculum.find((g) => g.grade === grade) ?? null
      : null;
    const subjectObj =
      gradeObj && subjectId
        ? gradeObj.subjects.find((s) => s.id === subjectId) ?? null
        : null;
    const lessonObj =
      subjectObj && lessonId
        ? subjectObj.lessons.find((l) => l.id === lessonId) ?? null
        : null;

    let contextPayload: Record<string, unknown>;
    if (gradeObj && subjectObj && lessonObj) {
      contextPayload = {
        contextoAtual: `${gradeObj.label} (${gradeObj.cycleLabel}) · Disciplina: ${subjectObj.name} · Matéria aberta: ${lessonObj.title} (${lessonObj.trimester}.º Trimestre)`,
        objetivos: lessonObj.objectives ?? [lessonObj.objective],
        conceitos: lessonObj.concepts ?? [],
        explicacao: lessonObj.explanation,
        exemplosResolvidos:
          lessonObj.workedExamples ??
          (lessonObj.workedExample ? [lessonObj.workedExample] : []),
        resumo: lessonObj.summary,
        outrasMateriasDaDisciplina: subjectObj.lessons.map(
          (l) => `${l.trimester}.º Trimestre: ${l.title}`,
        ),
      };
    } else if (gradeObj && subjectObj) {
      contextPayload = {
        contextoAtual: `${gradeObj.label} (${gradeObj.cycleLabel}) · Disciplina: ${subjectObj.name}`,
        descricaoDisciplina: subjectObj.description,
        materiasPorTrimestre: subjectObj.lessons.map((l) => ({
          trimestre: `${l.trimester}.º Trimestre`,
          titulo: l.title,
          resumo: l.summary,
        })),
      };
    } else if (gradeObj) {
      contextPayload = {
        contextoAtual: `${gradeObj.label} (${gradeObj.cycleLabel})`,
        resumoClasse: gradeObj.summary,
        disciplinasDisponiveis: gradeObj.subjects.map((s) => ({
          nome: s.name,
          temasPrincipais: s.lessons.slice(0, 3).map((l) => l.title),
        })),
      };
    } else {
      contextPayload = {
        contextoAtual: 'Página inicial (1.ª à 12.ª Classe — Ensino Geral de Angola)',
        ciclos: [
          'Ensino Primário: 1.ª à 6.ª Classe',
          'I Ciclo do Ensino Secundário: 7.ª à 9.ª Classe',
          'II Ciclo do Ensino Secundário: 10.ª à 12.ª Classe',
        ],
      };
    }

    const formattedHistory =
      historyTurns.length > 0
        ? historyTurns
            .map(
              (t) =>
                `${t.role === 'user' ? 'Estudante' : 'Professor SABER'}: ${t.text}`,
            )
            .join('\n')
        : 'Sem mensagens anteriores nesta conversa.';

    const levelDirective = gradeObj
      ? `O estudante encontra-se na ${gradeObj.label}${subjectObj ? `, na disciplina de ${subjectObj.name}` : ''}. Adapta o vocabulário, a profundidade e os exemplos exatamente ao nível da ${gradeObj.label}.`
      : 'O estudante está a navegar entre a 1.ª e a 12.ª classe. Adapta a resposta à classe mencionada na pergunta (ou pergunta em que classe está, se necessário).';

    try {
      const interaction = await createFastGeminiInteraction({
        system_instruction:
          'És o Professor SABER, o explicador inteligente da plataforma educativa SABER ANGOLA.\n' +
          `${levelDirective}\n` +
          'COMO DEVES ENSINAR:\n' +
          '1. Utiliza português simples, caloroso, claro e fácil de compreender por estudantes angolanos.\n' +
          '2. Ensina passo a passo, apresentando exemplos práticos do quotidiano em Angola sempre que ajudar.\n' +
          '3. Podes: explicar qualquer matéria da 1.ª à 12.ª classe, resolver exercícios explicando cada etapa, criar exercícios para o aluno praticar e corrigir respostas do aluno explicando os erros com paciência.\n' +
          '4. Toma os programas curriculares e manuais escolares angolanos (MED Angola) e os conteúdos fornecidos como referência.\n' +
          '5. NUNCA inventes factos, datas, fórmulas ou decretos. Se não tiveres certeza sobre um detalhe muito específico fora do programa ou não compreenderes a pergunta, diz com honestidade ou pede esclarecimento ao estudante no campo clarificationOrNotice.\n' +
          '6. Educa em vez de dar apenas respostas secas: explica sempre o porquê.',
        input:
          `CONTEXTO ATUAL DO ESTUDANTE:\n${JSON.stringify(contextPayload)}\n\n` +
          `HISTÓRICO RECENTE DA CONVERSA:\n${formattedHistory}\n\n` +
          `MENSAGEM ATUAL DO ESTUDANTE:\n${message}`,
        schema: {
          type: 'object',
          properties: {
            answer: {
              type: 'string',
              description:
                'Resposta educativa principal em português simples, clara e adaptada à classe.',
            },
            steps: {
              type: 'array',
              items: { type: 'string' },
              description:
                'Passos numerados de explicação ou resolução (lista vazia se não for necessário dividir em passos).',
            },
            example: {
              type: 'string',
              description:
                'Exemplo prático curto para ilustrar a matéria (string vazia se não se aplicar).',
            },
            exercise: {
              type: 'string',
              description:
                'Exercício proposto para o estudante praticar, quando pedido ou útil (string vazia caso contrário).',
            },
            clarificationOrNotice: {
              type: 'string',
              description:
                'Pedido simpático de esclarecimento se a pergunta for ambígua, ou aviso transparente se algum dado ultrapassar o programa (string vazia se estiver tudo claro).',
            },
          },
          required: ['answer', 'steps', 'example', 'exercise', 'clarificationOrNotice'],
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'O Professor SABER não conseguiu gerar resposta agora. Tente novamente.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        answer?: string;
        steps?: string[];
        example?: string;
        exercise?: string;
        clarificationOrNotice?: string;
      };

      res.json({
        answer: parsed.answer ?? '',
        steps: Array.isArray(parsed.steps) ? parsed.steps : [],
        example: typeof parsed.example === 'string' ? parsed.example : '',
        exercise: typeof parsed.exercise === 'string' ? parsed.exercise : '',
        clarificationOrNotice:
          typeof parsed.clarificationOrNotice === 'string'
            ? parsed.clarificationOrNotice
            : '',
      });
    } catch (err) {
      const mapped = extractGeminiErrorMessage(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SABER ANGOLA server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
