export type CycleId = 'primario' | 'ciclo1' | 'ciclo2';

export type Trimester = 1 | 2 | 3;

export type DifficultyLevel = 'facil' | 'medio' | 'dificil';

export type CognitiveSkill = 'compreensao' | 'aplicacao' | 'analise';

export type ReviewStatus = 'aprovado' | 'em_revisao' | 'rascunho';

export interface ConceptItem {
  term: string;
  definition: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty?: DifficultyLevel;
  skill?: CognitiveSkill;
  conceptTag?: string;
}

export interface WorkedExample {
  title: string;
  problem: string;
  steps?: string[];
  solution: string;
}

export interface Lesson {
  id: string;
  trimester: Trimester;
  title: string;
  summary: string;
  durationMinutes: number;
  objective: string;
  objectives?: string[];
  concepts?: ConceptItem[];
  explanation: string[];
  keyPoints: string[];
  workedExample?: WorkedExample;
  workedExamples?: WorkedExample[];
  questions: QuizQuestion[];
  finalAssessment?: QuizQuestion[];
  reviewStatus?: ReviewStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  verifiedSource?: string;
  isCustom?: boolean;
}

export interface Subject {
  id: string;
  name: string;
  area?: string;
  description: string;
  lessons: Lesson[];
}

export interface GradeLevel {
  grade: number;
  label: string;
  cycle: CycleId;
  cycleLabel: string;
  summary: string;
  subjects: Subject[];
}

export interface QuizAttempt {
  subjectKey: string;
  grade: number;
  subjectName: string;
  score: number;
  total: number;
  dateIso: string;
}

export interface QuestionOutcome {
  questionId: string;
  correct: boolean;
  difficulty: DifficultyLevel;
  skill: CognitiveSkill;
  conceptTag: string;
  subjectId: string;
  subjectName: string;
  grade: number;
  trimester: Trimester;
  lessonId: string;
  lessonTitle: string;
  updatedAt: string;
}

export interface AssessmentRecord {
  id: string;
  grade: number;
  subjectId: string;
  subjectName: string;
  trimester?: Trimester;
  lessonId?: string;
  lessonTitle?: string;
  scope?: 'materia' | 'disciplina';
  score: number;
  total: number;
  masteryPct: number;
  weakConcepts: string[];
  dateIso: string;
}

export type StudyHistoryType = 'lesson' | 'completed' | 'assessment' | 'ai';

export interface StudyHistoryEntry {
  id: string;
  type: StudyHistoryType;
  title: string;
  subtitle: string;
  detail?: string;
  grade?: number;
  subjectId?: string;
  lessonId?: string;
  startQuiz?: boolean;
  timestampIso: string;
}

export interface StudyProgressState {
  completedLessons: string[];
  bookmarkedLessons: string[];
  notesByLesson: Record<string, string>;
  quizHistory: QuizAttempt[];
  questionOutcomes?: Record<string, QuestionOutcome>;
  assessmentHistory?: AssessmentRecord[];
  studyHistory?: StudyHistoryEntry[];
  historyClearedAt?: string;
  lastVisited?: {
    grade: number;
    subjectId: string;
    lessonId?: string;
  };
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  preferredGrade?: number;
  role?: 'student' | 'teacher' | 'admin';
}

export interface CustomLessonEntry {
  grade: number;
  subjectId: string;
  lesson: Lesson;
  updatedAt: string;
}

export interface LessonReviewMeta {
  grade: number;
  subjectId: string;
  lessonId: string;
  status: ReviewStatus;
  reviewedBy: string;
  reviewedAt: string;
  reviewNotes?: string;
}

export interface ContentOverrides {
  customLessons: CustomLessonEntry[];
  deletedLessonIds: string[];
  lessonReviews?: LessonReviewMeta[];
}
