import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  GraduationCap,
  MessageSquare,
  NotebookPen,
  PenLine,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  AssessmentRecord,
  DifficultyLevel,
  GradeLevel,
  Lesson,
  QuestionOutcome,
  QuizQuestion,
  Subject,
  Trimester,
  WorkedExample,
} from '../types/study';
import { createQuestionOutcome } from '../utils/diagnostics';

interface LessonWorkspaceProps {
  authToken: string;
  gradeLevel: GradeLevel;
  subject: Subject;
  initialLessonId?: string;
  initialQuizMode?: boolean;
  initialSection?: WorkspaceSection;
  initialDifficultyFilter?: 'todos' | DifficultyLevel;
  completedLessons: string[];
  bookmarkedLessons: string[];
  notesByLesson: Record<string, string>;
  onBackToSubjects: () => void;
  onLessonChange: (lessonId: string) => void;
  onToggleComplete: (lessonId: string) => void;
  onToggleBookmark: (lessonId: string) => void;
  onSaveNote: (lessonId: string, note: string) => void;
  onRecordQuiz: (score: number, total: number) => void;
  onRecordQuestionOutcome: (outcome: QuestionOutcome) => void;
  onRecordAssessment: (record: AssessmentRecord) => void;
  onRecordAiInteraction?: (entry: {
    question: string;
    answer: string;
    grade?: number;
    subjectId?: string;
    subjectName?: string;
    lessonId?: string;
    lessonTitle?: string;
  }) => void;
  onOpenDiagnostics: () => void;
  onSessionExpired: () => void;
}

type WorkspaceSection = 'materias' | 'exercicios' | 'provas' | 'professor-ia';
type ExamScope = 'materia' | 'disciplina';

const TRIMESTERS: Array<{ value: Trimester; label: string }> = [
  { value: 1, label: '1.º Trimestre' },
  { value: 2, label: '2.º Trimestre' },
  { value: 3, label: '3.º Trimestre' },
];

const DIFFICULTY_OPTIONS: Array<{
  value: 'todos' | DifficultyLevel;
  label: string;
}> = [
  { value: 'todos', label: 'Todos' },
  { value: 'facil', label: 'Fácil' },
  { value: 'medio', label: 'Médio' },
  { value: 'dificil', label: 'Difícil' },
];

const DIFFICULTY_TEXT: Record<DifficultyLevel, string> = {
  facil: 'Fácil',
  medio: 'Médio',
  dificil: 'Difícil',
};

interface TutorResponse {
  confidence: 'verificado' | 'parcial' | 'insuficiente' | string;
  answer: string;
  steps: string[];
  citedConcepts: string[];
  uncertaintyNotice: string;
}

export function LessonWorkspace({
  authToken,
  gradeLevel,
  subject,
  initialLessonId,
  initialQuizMode = false,
  initialSection,
  initialDifficultyFilter = 'todos',
  completedLessons,
  bookmarkedLessons,
  notesByLesson,
  onBackToSubjects,
  onLessonChange,
  onToggleComplete,
  onToggleBookmark,
  onSaveNote,
  onRecordQuiz,
  onRecordQuestionOutcome,
  onRecordAssessment,
  onRecordAiInteraction,
  onOpenDiagnostics,
  onSessionExpired,
}: LessonWorkspaceProps) {
  const resolveInitialLesson = () => {
    if (initialLessonId) {
      const found = subject.lessons.find((l) => l.id === initialLessonId);
      if (found) return found;
    }
    return subject.lessons[0];
  };

  const firstLesson = resolveInitialLesson();
  const [activeSection, setActiveSection] = useState<WorkspaceSection>(
    initialSection ?? (initialQuizMode ? 'provas' : 'materias'),
  );
  const [activeTrimester, setActiveTrimester] = useState<Trimester>(
    firstLesson?.trimester ?? 1,
  );
  const [activeLessonId, setActiveLessonId] = useState<string>(
    firstLesson?.id ?? '',
  );

  // Worked examples reveal state
  const [revealedExamples, setRevealedExamples] = useState<Record<number, boolean>>({});
  const [showNotes, setShowNotes] = useState<boolean>(false);

  // Exercises state (immediate automatic correction)
  const [difficultyFilter, setDifficultyFilter] = useState<'todos' | DifficultyLevel>(
    initialDifficultyFilter,
  );
  const [inlineAnswers, setInlineAnswers] = useState<Record<string, number>>({});

  // Provas (Exam) state
  const [examScope, setExamScope] = useState<ExamScope>(
    initialQuizMode ? 'disciplina' : 'materia',
  );
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examSubmitted, setExamSubmitted] = useState<boolean>(false);

  // Professor IA state
  const [tutorQuestion, setTutorQuestion] = useState<string>('');
  const [tutorLoading, setTutorLoading] = useState<boolean>(false);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [tutorReply, setTutorReply] = useState<TutorResponse | null>(null);

  useEffect(() => {
    const resolved = resolveInitialLesson();
    setActiveTrimester(resolved?.trimester ?? 1);
    setActiveLessonId(resolved?.id ?? '');
    setActiveSection(initialSection ?? (initialQuizMode ? 'provas' : 'materias'));
    setExamScope(initialQuizMode ? 'disciplina' : 'materia');
    setRevealedExamples({});
    setDifficultyFilter(initialDifficultyFilter);
    setInlineAnswers({});
    setExamAnswers({});
    setExamSubmitted(false);
    setTutorReply(null);
    setTutorError(null);
    setTutorQuestion('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject.id, initialLessonId, initialQuizMode, initialSection, initialDifficultyFilter]);

  const trimesterLessons = useMemo(
    () => subject.lessons.filter((l) => l.trimester === activeTrimester),
    [subject.lessons, activeTrimester],
  );

  const activeLesson: Lesson | undefined = useMemo(() => {
    const inTrimester = trimesterLessons.find((l) => l.id === activeLessonId);
    return inTrimester ?? trimesterLessons[0];
  }, [trimesterLessons, activeLessonId]);

  const resetLessonInteractions = () => {
    setRevealedExamples({});
    setDifficultyFilter('todos');
    setInlineAnswers({});
    setExamAnswers({});
    setExamSubmitted(false);
    setTutorReply(null);
    setTutorError(null);
    setTutorQuestion('');
  };

  const handleSelectTrimester = (trimester: Trimester) => {
    setActiveTrimester(trimester);
    resetLessonInteractions();
    const firstInTrimester = subject.lessons.find((l) => l.trimester === trimester);
    if (firstInTrimester) {
      setActiveLessonId(firstInTrimester.id);
      onLessonChange(firstInTrimester.id);
    } else {
      setActiveLessonId('');
    }
  };

  const handleSelectLesson = (lesson: Lesson) => {
    setActiveTrimester(lesson.trimester);
    setActiveLessonId(lesson.id);
    resetLessonInteractions();
    onLessonChange(lesson.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInlineSelect = (question: QuizQuestion, optIdx: number) => {
    if (!activeLesson) return;
    setInlineAnswers((prev) => ({
      ...prev,
      [question.id]: optIdx,
    }));
    onRecordQuestionOutcome(
      createQuestionOutcome({
        questionId: question.id,
        correct: optIdx === question.correctIndex,
        difficulty: question.difficulty,
        skill: question.skill,
        conceptTag: question.conceptTag ?? activeLesson.title,
        subjectId: subject.id,
        subjectName: subject.name,
        grade: gradeLevel.grade,
        trimester: activeLesson.trimester,
        lessonId: activeLesson.id,
        lessonTitle: activeLesson.title,
      }),
    );
  };

  // Questions pool for Provas
  const examQuestions = useMemo(() => {
    if (examScope === 'materia') {
      if (!activeLesson) return [];
      const pool =
        activeLesson.finalAssessment && activeLesson.finalAssessment.length > 0
          ? activeLesson.finalAssessment
          : activeLesson.questions;
      return pool.map((q) => ({
        ...q,
        lessonId: activeLesson.id,
        lessonTitle: activeLesson.title,
        trimester: activeLesson.trimester,
      }));
    }

    return subject.lessons.flatMap((lesson) => {
      const pool =
        lesson.finalAssessment && lesson.finalAssessment.length > 0
          ? lesson.finalAssessment
          : lesson.questions;
      return pool.map((q) => ({
        ...q,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        trimester: lesson.trimester,
      }));
    });
  }, [examScope, activeLesson, subject.lessons]);

  const examAnsweredCount = examQuestions.filter(
    (q) => examAnswers[q.id] !== undefined,
  ).length;

  const examScore = examQuestions.reduce(
    (acc, q) => (examAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
    0,
  );

  const handleSubmitExam = () => {
    if (examQuestions.length === 0) return;
    const weakSet = new Set<string>();
    let score = 0;

    for (const q of examQuestions) {
      const correct = examAnswers[q.id] === q.correctIndex;
      if (correct) {
        score += 1;
      } else {
        weakSet.add(q.conceptTag ?? q.lessonTitle);
      }
      onRecordQuestionOutcome(
        createQuestionOutcome({
          questionId: q.id,
          correct,
          difficulty: q.difficulty,
          skill: q.skill ?? 'compreensao',
          conceptTag: q.conceptTag ?? q.lessonTitle,
          subjectId: subject.id,
          subjectName: subject.name,
          grade: gradeLevel.grade,
          trimester: q.trimester,
          lessonId: q.lessonId,
          lessonTitle: q.lessonTitle,
        }),
      );
    }

    setExamSubmitted(true);
    if (examScope === 'disciplina') {
      onRecordQuiz(score, examQuestions.length);
    }
    onRecordAssessment({
      id: `prova-${examScope}-${subject.id}-${Date.now()}`,
      grade: gradeLevel.grade,
      subjectId: subject.id,
      subjectName: subject.name,
      trimester: examScope === 'materia' ? activeLesson?.trimester : undefined,
      lessonId: examScope === 'materia' ? activeLesson?.id : undefined,
      lessonTitle: examScope === 'materia' ? activeLesson?.title : undefined,
      scope: examScope,
      score,
      total: examQuestions.length,
      masteryPct: Math.round((score / Math.max(1, examQuestions.length)) * 100),
      weakConcepts: Array.from(weakSet),
      dateIso: new Date().toISOString(),
    });
  };

  const handleAskTutor = async (
    mode: 'duvida' | 'explicar_simples' | 'exemplo_extra' | 'resumo_simples',
  ) => {
    if (!activeLesson) return;
    const trimmedQuestion = tutorQuestion.trim();
    if (mode === 'duvida' && trimmedQuestion.length < 3) {
      setTutorError('Escreva a sua dúvida com pelo menos 3 caracteres.');
      return;
    }

    setTutorLoading(true);
    setTutorError(null);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 22000);
    try {
      const res = await fetch('/api/ai/tutor', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          grade: gradeLevel.grade,
          subjectId: subject.id,
          lessonId: activeLesson.id,
          mode,
          question: trimmedQuestion,
        }),
      });

      const rawBody = await res.text();
      let data: Partial<TutorResponse> & { error?: string } = {};
      try {
        data = JSON.parse(rawBody);
      } catch {
        data = {};
      }
      if (res.status === 401) {
        onSessionExpired();
        return;
      }
      if (!res.ok) {
        setTutorError(
          data.error || 'Não foi possível falar com o Professor IA agora.',
        );
        return;
      }

      const replyText = data.answer ?? '';
      setTutorReply({
        confidence: data.confidence ?? 'verificado',
        answer: replyText,
        steps: Array.isArray(data.steps) ? data.steps : [],
        citedConcepts: Array.isArray(data.citedConcepts) ? data.citedConcepts : [],
        uncertaintyNotice: data.uncertaintyNotice ?? '',
      });

      const modeTitle =
        mode === 'duvida'
          ? trimmedQuestion
          : mode === 'explicar_simples'
            ? `Explicação simples: ${activeLesson.title}`
            : mode === 'exemplo_extra'
              ? `Exemplo prático: ${activeLesson.title}`
              : `Resumo simples: ${activeLesson.title}`;

      onRecordAiInteraction?.({
        question: modeTitle,
        answer: replyText,
        grade: gradeLevel.grade,
        subjectId: subject.id,
        subjectName: subject.name,
        lessonId: activeLesson.id,
        lessonTitle: activeLesson.title,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setTutorError('O pedido demorou demasiado tempo. Tente novamente dentro de instantes.');
      } else {
        setTutorError('Erro de ligação ao consultar o Professor IA.');
      }
    } finally {
      window.clearTimeout(timeoutId);
      setTutorLoading(false);
    }
  };

  const activeLessonIndex = activeLesson
    ? trimesterLessons.findIndex((l) => l.id === activeLesson.id)
    : -1;
  const nextTrimesterLesson =
    activeLessonIndex >= 0 && activeLessonIndex < trimesterLessons.length - 1
      ? trimesterLessons[activeLessonIndex + 1]
      : undefined;

  const isCompleted = activeLesson
    ? completedLessons.includes(activeLesson.id)
    : false;
  const isBookmarked = activeLesson
    ? bookmarkedLessons.includes(activeLesson.id)
    : false;
  const currentNote = activeLesson ? notesByLesson[activeLesson.id] ?? '' : '';

  const lessonExamples: WorkedExample[] = useMemo(() => {
    if (!activeLesson) return [];
    if (activeLesson.workedExamples && activeLesson.workedExamples.length > 0) {
      return activeLesson.workedExamples;
    }
    return activeLesson.workedExample ? [activeLesson.workedExample] : [];
  }, [activeLesson]);

  const filteredQuestions = useMemo(() => {
    if (!activeLesson) return [];
    if (difficultyFilter === 'todos') return activeLesson.questions;
    return activeLesson.questions.filter(
      (q) => (q.difficulty ?? 'medio') === difficultyFilter,
    );
  }, [activeLesson, difficultyFilter]);

  const sectionTabs: Array<{
    id: WorkspaceSection;
    label: string;
    icon: typeof BookOpen;
  }> = [
    { id: 'materias', label: 'Matérias', icon: BookOpen },
    { id: 'exercicios', label: 'Exercícios', icon: PenLine },
    { id: 'provas', label: 'Provas', icon: GraduationCap },
    { id: 'professor-ia', label: 'Professor IA', icon: MessageSquare },
  ];

  return (
    <section
      aria-labelledby="subject-workspace-heading"
      className="mx-auto max-w-4xl px-6 py-8 sm:py-12"
    >
      {/* Cabeçalho da disciplina */}
      <div className="mb-6 border-b border-white/10 pb-6">
        <button
          type="button"
          onClick={onBackToSubjects}
          className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-white/65 transition-colors hover:text-[#FF4D4A] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Voltar às disciplinas</span>
        </button>

        <h2
          id="subject-workspace-heading"
          className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
        >
          {subject.name}
        </h2>
        <p className="mt-1 text-sm text-white/65">
          {gradeLevel.label} · {subject.description}
        </p>

        {/* 4 secções principais: Matérias, Exercícios, Provas, Professor IA */}
        <div
          role="tablist"
          aria-label="Áreas da disciplina"
          className="mt-6 flex items-center gap-2 overflow-x-auto"
        >
          {sectionTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSection(tab.id)}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#E52421] text-white'
                    : 'border border-white/15 bg-[#141417] text-white/80 hover:border-[#E52421] hover:text-white'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${active ? 'text-white' : 'text-[#FF4D4A]'}`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Seleção de Trimestre e Matéria (sempre visível exceto em Prova geral da disciplina) */}
      {!(activeSection === 'provas' && examScope === 'disciplina') && (
        <div className="mb-8">
          <div
            role="tablist"
            aria-label="Trimestres da disciplina"
            className="flex items-center gap-2 border-b border-white/10 pb-3 overflow-x-auto"
          >
            {TRIMESTERS.map((t) => {
              const active = activeTrimester === t.value;
              const count = subject.lessons.filter(
                (l) => l.trimester === t.value,
              ).length;
              return (
                <button
                  key={t.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectTrimester(t.value)}
                  className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#E52421]/20 text-[#FF4D4A] font-semibold'
                      : 'text-white/70 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span>{t.label}</span>
                  <span className="text-xs text-white/50 tabular-nums">
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {trimesterLessons.length > 1 && (
            <nav
              aria-label={`Matérias do ${activeTrimester}.º trimestre`}
              className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-white/10 pb-3"
            >
              {trimesterLessons.map((lesson, idx) => {
                const active = activeLesson?.id === lesson.id;
                const done = completedLessons.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => handleSelectLesson(lesson)}
                    className={`inline-flex items-center gap-1.5 py-1 text-sm transition-colors cursor-pointer ${
                      active
                        ? 'font-semibold text-[#FF4D4A] underline underline-offset-4'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    <span className="tabular-nums text-xs">{idx + 1}.</span>
                    <span>{lesson.title}</span>
                    {done && (
                      <Check
                        className="h-3.5 w-3.5 text-[#FF4D4A]"
                        aria-label="Concluído"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* ==================== 1. MATÉRIAS ==================== */}
        {activeSection === 'materias' && (
          !activeLesson ? (
            <motion.div
              key={`empty-${activeTrimester}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="py-12 text-center text-sm text-white/65"
            >
              Ainda não existem matérias disponíveis para o {activeTrimester}.º trimestre.
            </motion.div>
          ) : (
            <motion.article
              key={`mat-${activeLesson.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-3xl"
            >
              <header className="mb-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-white/60 tabular-nums">
                    <span className="font-semibold text-[#FF4D4A]">
                      {activeLesson.trimester}.º Trimestre
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeLesson.durationMinutes} min de estudo</span>
                    {isCompleted && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-white">Concluído</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-xs">
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(activeLesson.id)}
                      aria-pressed={isBookmarked}
                      className={`inline-flex min-h-[34px] items-center gap-1.5 font-medium transition-colors cursor-pointer ${
                        isBookmarked
                          ? 'text-[#FF4D4A]'
                          : 'text-white/65 hover:text-white'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>{isBookmarked ? 'Guardado' : 'Guardar'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleComplete(activeLesson.id)}
                      aria-pressed={isCompleted}
                      className={`inline-flex min-h-[34px] items-center gap-1.5 font-medium transition-colors cursor-pointer ${
                        isCompleted
                          ? 'text-white'
                          : 'text-white/65 hover:text-white'
                      }`}
                    >
                      <CheckCircle2
                        className={`h-3.5 w-3.5 ${
                          isCompleted ? 'text-[#FF4D4A]' : ''
                        }`}
                      />
                      <span>{isCompleted ? 'Concluído' : 'Marcar concluído'}</span>
                    </button>
                  </div>
                </div>

                <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl [text-wrap:balance]">
                  {activeLesson.title}
                </h3>
              </header>

              {/* Explicação clara */}
              <section aria-labelledby="section-explanation" className="space-y-4">
                <h4
                  id="section-explanation"
                  className="font-display text-sm font-bold uppercase tracking-wider text-[#FF4D4A]"
                >
                  Explicação
                </h4>
                <div className="space-y-4 text-base text-white/85 leading-[1.75]">
                  {activeLesson.explanation.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </section>

              {/* Conceitos importantes */}
              {activeLesson.concepts && activeLesson.concepts.length > 0 && (
                <section
                  aria-labelledby="section-concepts"
                  className="mt-10 border-t border-white/10 pt-8"
                >
                  <h4
                    id="section-concepts"
                    className="font-display text-sm font-bold uppercase tracking-wider text-[#FF4D4A]"
                  >
                    Conceitos essenciais
                  </h4>
                  <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {activeLesson.concepts.map((concept, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-white/12 bg-[#141417] p-4"
                      >
                        <dt className="text-sm font-semibold text-white">
                          {concept.term}
                        </dt>
                        <dd className="mt-1.5 text-sm text-white/75 leading-relaxed">
                          {concept.definition}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              {/* Exemplos resolvidos */}
              {lessonExamples.length > 0 && (
                <section
                  aria-labelledby="section-examples"
                  className="mt-10 border-t border-white/10 pt-8 space-y-4"
                >
                  <h4
                    id="section-examples"
                    className="font-display text-sm font-bold uppercase tracking-wider text-[#FF4D4A]"
                  >
                    Exemplos resolvidos
                  </h4>

                  {lessonExamples.map((example, exIdx) => {
                    const isOpen = Boolean(revealedExamples[exIdx]);
                    return (
                      <div
                        key={exIdx}
                        className="rounded-lg border border-white/12 bg-[#141417] p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-white">
                            {example.title}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedExamples((prev) => ({
                                ...prev,
                                [exIdx]: !prev[exIdx],
                              }))
                            }
                            className="inline-flex min-h-[32px] items-center gap-1.5 text-xs font-medium text-[#FF4D4A] hover:underline cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>
                              {isOpen ? 'Ocultar resolução' : 'Ver resolução passo a passo'}
                            </span>
                          </button>
                        </div>

                        <p className="mt-2 text-sm sm:text-base text-white/85 leading-relaxed">
                          {example.problem}
                        </p>

                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -4 }}
                              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                              className="mt-4 space-y-3 rounded-md border border-[#E52421]/30 bg-[#1B1B20] p-4 text-sm text-white/90"
                            >
                              {example.steps && example.steps.length > 0 && (
                                <ol className="space-y-2">
                                  {example.steps.map((step, sIdx) => (
                                    <li key={sIdx} className="flex items-start gap-2.5">
                                      <span className="mt-0.5 font-semibold text-[#FF4D4A] tabular-nums">
                                        {sIdx + 1}.
                                      </span>
                                      <span className="leading-relaxed">{step}</span>
                                    </li>
                                  ))}
                                </ol>
                              )}
                              <p className="border-t border-white/10 pt-2.5 leading-relaxed">
                                <span className="font-semibold text-white">Conclusão: </span>
                                {example.solution}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </section>
              )}

              {/* Resumo */}
              <section
                aria-labelledby="section-summary"
                className="mt-10 border-t border-white/10 pt-8"
              >
                <h4
                  id="section-summary"
                  className="font-display text-sm font-bold uppercase tracking-wider text-[#FF4D4A]"
                >
                  Resumo
                </h4>
                <p className="mt-3 text-base text-white/85 leading-relaxed">
                  {activeLesson.summary}
                </p>
                {activeLesson.keyPoints.length > 0 && (
                  <ul className="mt-4 space-y-2.5">
                    {activeLesson.keyPoints.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 text-sm sm:text-base text-white/85 leading-relaxed"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E52421]"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Atalhos diretos para Exercícios e Professor IA */}
              <div className="mt-8 flex flex-wrap gap-3 border-t border-white/10 pt-6">
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection('exercicios');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#E52421] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#c81e1b] cursor-pointer"
                >
                  <PenLine className="h-4 w-4 text-white" />
                  <span>Praticar exercícios</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection('professor-ia');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/15 bg-[#141417] px-5 py-2 text-sm font-medium text-white transition-colors hover:border-[#E52421] cursor-pointer"
                >
                  <MessageSquare className="h-4 w-4 text-[#FF4D4A]" />
                  <span>Tirar dúvida com Professor IA</span>
                </button>
              </div>

              {/* Anotações pessoais */}
              <div className="mt-6 border-t border-white/10 pt-6">
                <button
                  type="button"
                  onClick={() => setShowNotes((prev) => !prev)}
                  className="inline-flex min-h-[36px] items-center gap-2 text-xs font-medium text-white/75 hover:text-white cursor-pointer"
                >
                  <NotebookPen className="h-3.5 w-3.5 text-[#FF4D4A]" />
                  <span>
                    Anotações pessoais
                    {currentNote.trim().length > 0 ? ' (guardadas)' : ''}
                  </span>
                  {showNotes ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>

                <AnimatePresence>
                  {showNotes && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="mt-3"
                    >
                      <textarea
                        value={currentNote}
                        onChange={(e) => onSaveNote(activeLesson.id, e.target.value)}
                        rows={3}
                        placeholder="Escreva aqui o seu resumo ou dúvidas sobre esta matéria..."
                        className="w-full rounded-lg border border-white/15 bg-[#141417] p-3.5 text-sm text-white placeholder:text-white/40 focus:border-[#E52421] focus:outline-none"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Navegação inferior */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                <button
                  type="button"
                  onClick={onBackToSubjects}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-white/65 transition-colors hover:text-[#FF4D4A] cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Voltar às disciplinas</span>
                </button>

                {nextTrimesterLesson && (
                  <button
                    type="button"
                    onClick={() => handleSelectLesson(nextTrimesterLesson)}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-white transition-colors hover:text-[#FF4D4A] cursor-pointer"
                  >
                    <span>Próxima matéria: {nextTrimesterLesson.title}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </motion.article>
          )
        )}

        {/* ==================== 2. EXERCÍCIOS ==================== */}
        {activeSection === 'exercicios' && (
          <motion.div
            key={`ex-${activeLesson?.id ?? 'none'}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            {!activeLesson ? (
              <p className="py-12 text-center text-sm text-white/65">
                Selecione uma matéria para praticar os exercícios.
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">
                      Exercícios — {activeLesson.title}
                    </h3>
                    <p className="mt-1 text-sm text-white/65">
                      Escolha uma opção para ver a correção automática e a explicação da resposta.
                    </p>
                  </div>

                  {activeLesson.questions.length > 0 && (
                    <div
                      role="group"
                      aria-label="Filtrar por dificuldade"
                      className="flex items-center gap-1 rounded-md border border-white/15 bg-[#141417] p-1"
                    >
                      {DIFFICULTY_OPTIONS.map((opt) => {
                        const active = difficultyFilter === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setDifficultyFilter(opt.value)}
                            className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? 'bg-[#E52421] text-white'
                                : 'text-white/70 hover:text-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {filteredQuestions.length === 0 ? (
                  <p className="mt-6 text-sm text-white/65">
                    Ainda não existem exercícios para este filtro.
                  </p>
                ) : (
                  <div className="mt-6 space-y-5">
                    {filteredQuestions.map((q, qIdx) => (
                      <QuestionBlock
                        key={q.id}
                        index={qIdx}
                        question={q}
                        selectedOption={inlineAnswers[q.id]}
                        showFeedback={inlineAnswers[q.id] !== undefined}
                        onSelect={(optIdx) => handleInlineSelect(q, optIdx)}
                      />
                    ))}
                  </div>
                )}

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                  <button
                    type="button"
                    onClick={() => setActiveSection('materias')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-white/65 hover:text-[#FF4D4A] cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Rever explicação da matéria</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setExamScope('materia');
                      setExamAnswers({});
                      setExamSubmitted(false);
                      setActiveSection('provas');
                    }}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-white hover:text-[#FF4D4A] cursor-pointer"
                  >
                    <span>Fazer prova desta matéria</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </>
            )}
          </motion.div>
        )}

        {/* ==================== 3. PROVAS ==================== */}
        {activeSection === 'provas' && (
          <motion.div
            key={`prova-${examScope}-${activeLesson?.id ?? 'all'}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  {examScope === 'materia' && activeLesson
                    ? `Prova — ${activeLesson.title}`
                    : `Prova Geral — ${subject.name}`}
                </h3>
                <p className="mt-1 text-sm text-white/65 tabular-nums">
                  {examQuestions.length}{' '}
                  {examQuestions.length === 1 ? 'questão' : 'questões'} ·{' '}
                  {gradeLevel.label}
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-md border border-white/15 bg-[#141417] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setExamScope('materia');
                    setExamAnswers({});
                    setExamSubmitted(false);
                  }}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    examScope === 'materia'
                      ? 'bg-[#E52421] text-white'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  Desta matéria
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExamScope('disciplina');
                    setExamAnswers({});
                    setExamSubmitted(false);
                  }}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    examScope === 'disciplina'
                      ? 'bg-[#E52421] text-white'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  Disciplina completa
                </button>
              </div>
            </div>

            {examSubmitted && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="mb-8 rounded-lg border border-[#E52421] bg-[#141417] p-6 text-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#FF4D4A]">
                      Resultado da Prova
                    </p>
                    <p className="mt-1 font-display text-2xl font-bold tabular-nums">
                      {examScore} de {examQuestions.length} corretas (
                      {Math.round(
                        (examScore / Math.max(1, examQuestions.length)) * 100,
                      )}
                      %)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setExamAnswers({});
                      setExamSubmitted(false);
                    }}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-white/25 px-3 py-1.5 text-xs font-medium text-white hover:border-[#E52421] hover:text-[#FF4D4A] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Repetir prova</span>
                  </button>
                </div>

                <p className="mt-2 text-sm text-white/80">
                  {examScore === examQuestions.length
                    ? 'Excelente resultado. Pode avançar para a próxima matéria.'
                    : 'Veja abaixo a correção explicativa de cada questão para reforçar o que errou.'}
                </p>

                <p className="mt-1.5 text-xs text-white/60">
                  Nota guardada automaticamente no teu Painel de Progresso.
                </p>

                <button
                  type="button"
                  onClick={onOpenDiagnostics}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF4D4A] hover:underline cursor-pointer"
                >
                  <Activity className="h-3.5 w-3.5" />
                  <span>Abrir Painel de Progresso e recomendações</span>
                </button>
              </motion.div>
            )}

            {examQuestions.length === 0 ? (
              <p className="py-10 text-sm text-white/65">
                Ainda não existem questões de prova disponíveis para esta seleção.
              </p>
            ) : (
              <>
                <div className="space-y-6">
                  {examQuestions.map((q, qIdx) => (
                    <QuestionBlock
                      key={q.id}
                      index={qIdx}
                      question={q}
                      selectedOption={examAnswers[q.id]}
                      showFeedback={examSubmitted}
                      onSelect={(optIdx) => {
                        if (!examSubmitted) {
                          setExamAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                        }
                      }}
                    />
                  ))}
                </div>

                {!examSubmitted && (
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                    <span className="text-xs text-white/60 tabular-nums">
                      {examAnsweredCount} de {examQuestions.length}{' '}
                      {examQuestions.length === 1 ? 'respondida' : 'respondidas'}
                    </span>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      disabled={examAnsweredCount < examQuestions.length}
                      onClick={handleSubmitExam}
                      className="min-h-[42px] rounded-lg bg-[#E52421] px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#c81e1b] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                    >
                      Corrigir prova
                    </motion.button>
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}

        {/* ==================== 4. PROFESSOR IA ==================== */}
        {activeSection === 'professor-ia' && (
          <motion.div
            key={`ai-${activeLesson?.id ?? 'none'}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            {!activeLesson ? (
              <p className="py-12 text-center text-sm text-white/65">
                Selecione uma matéria para conversar com o Professor IA.
              </p>
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="font-display text-xl font-bold text-white">
                    Professor IA — {activeLesson.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-white/70 leading-relaxed">
                    Explica a matéria de forma simples, correta e adequada à {gradeLevel.label}, utilizando os programas curriculares e manuais escolares angolanos como referência.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={tutorLoading}
                    onClick={() => handleAskTutor('explicar_simples')}
                    className="min-h-[40px] rounded-lg border border-white/15 bg-[#141417] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-[#E52421] disabled:opacity-50 cursor-pointer"
                  >
                    Explicar de forma mais simples
                  </button>
                  <button
                    type="button"
                    disabled={tutorLoading}
                    onClick={() => handleAskTutor('exemplo_extra')}
                    className="min-h-[40px] rounded-lg border border-white/15 bg-[#141417] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-[#E52421] disabled:opacity-50 cursor-pointer"
                  >
                    Dar mais um exemplo resolvido
                  </button>
                  <button
                    type="button"
                    disabled={tutorLoading}
                    onClick={() => handleAskTutor('resumo_simples')}
                    className="min-h-[40px] rounded-lg border border-white/15 bg-[#141417] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-[#E52421] disabled:opacity-50 cursor-pointer"
                  >
                    Resumir pontos principais
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAskTutor('duvida');
                  }}
                  className="flex flex-col gap-2 sm:flex-row"
                >
                  <input
                    type="text"
                    value={tutorQuestion}
                    onChange={(e) => setTutorQuestion(e.target.value)}
                    maxLength={500}
                    placeholder={`Escreva a sua dúvida sobre ${activeLesson.title}...`}
                    className="h-12 flex-1 rounded-lg border border-white/15 bg-[#141417] px-4 text-sm text-white placeholder:text-white/40 focus:border-[#E52421] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={tutorLoading}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#E52421] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#c81e1b] disabled:opacity-50 shrink-0 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>{tutorLoading ? 'A responder...' : 'Perguntar'}</span>
                  </button>
                </form>

                {tutorError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-[#E52421] bg-[#E52421]/15 px-4 py-3 text-xs font-medium text-[#FF6B68]"
                  >
                    {tutorError}
                  </p>
                )}

                {tutorReply && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4 rounded-lg border border-[#E52421]/35 bg-[#141417] p-6 text-sm text-white"
                  >
                    <p className="leading-relaxed text-base text-white/95">
                      {tutorReply.answer}
                    </p>

                    {tutorReply.steps.length > 0 && (
                      <ol className="space-y-2 border-t border-white/10 pt-3">
                        {tutorReply.steps.map((step, sIdx) => (
                          <li key={sIdx} className="flex items-start gap-2.5 leading-relaxed">
                            <span className="font-semibold text-[#FF4D4A] tabular-nums">
                              {sIdx + 1}.
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    )}

                    {tutorReply.citedConcepts.length > 0 && (
                      <p className="border-t border-white/10 pt-3 text-xs text-white/70">
                        <span className="font-semibold text-white">Conceitos da matéria: </span>
                        {tutorReply.citedConcepts.join(' · ')}
                      </p>
                    )}

                    {tutorReply.uncertaintyNotice && (
                      <p className="rounded border border-[#E52421]/40 bg-[#0B0B0D] px-3.5 py-2.5 text-xs text-[#FF6B68]">
                        {tutorReply.uncertaintyNotice}
                      </p>
                    )}
                  </motion.div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

interface QuestionBlockProps {
  index: number;
  question: QuizQuestion;
  selectedOption: number | undefined;
  showFeedback: boolean;
  onSelect: (optionIndex: number) => void;
}

function QuestionBlock({
  index,
  question,
  selectedOption,
  showFeedback,
  onSelect,
}: QuestionBlockProps) {
  const isCorrect = selectedOption === question.correctIndex;
  const diffLabel = DIFFICULTY_TEXT[question.difficulty ?? 'medio'];

  return (
    <div className="rounded-lg border border-white/12 bg-[#141417] p-5">
      <p className="text-xs text-white/55">
        <span className="font-semibold text-white/75">{diffLabel}</span>
        {question.conceptTag && (
          <>
            <span aria-hidden="true"> · </span>
            <span>{question.conceptTag}</span>
          </>
        )}
      </p>

      <p className="mt-2 text-sm sm:text-base font-semibold text-white">
        <span className="mr-2 tabular-nums text-[#FF4D4A]">
          {index + 1}.
        </span>
        {question.question}
      </p>

      <div className="mt-4 space-y-2">
        {question.options.map((option, optIdx) => {
          const isPicked = selectedOption === optIdx;
          const isAnswer = optIdx === question.correctIndex;

          let style =
            'border-white/12 bg-[#0F0F12] text-white/90 hover:border-[#E52421]';
          if (showFeedback) {
            if (isAnswer) {
              style = 'border-white bg-white/15 text-white';
            } else if (isPicked && !isAnswer) {
              style = 'border-[#E52421] bg-[#E52421]/20 text-[#FF6B68]';
            } else {
              style = 'border-white/10 bg-[#0F0F12] text-white/40';
            }
          } else if (isPicked) {
            style = 'border-[#E52421] bg-[#E52421]/20 text-white';
          }

          return (
            <motion.button
              key={optIdx}
              type="button"
              whileTap={{ scale: 0.99 }}
              onClick={() => onSelect(optIdx)}
              className={`flex w-full min-h-[42px] items-center justify-between gap-3 rounded-md border px-4 py-2.5 text-left text-sm transition-colors cursor-pointer ${style}`}
            >
              <span>{option}</span>
              {showFeedback && isAnswer && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-white shrink-0">
                  <Check className="h-4 w-4" />
                  <span>Correta</span>
                </span>
              )}
              {showFeedback && isPicked && !isAnswer && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF4D4A] shrink-0">
                  <X className="h-4 w-4" />
                  <span>Incorreta</span>
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {showFeedback && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className={`mt-4 text-sm leading-relaxed ${
              isCorrect ? 'text-white' : 'text-[#FF4D4A]'
            }`}
          >
            <span className="font-semibold">
              {isCorrect ? 'Correto: ' : 'Explicação: '}
            </span>
            <span className="text-white/80">{question.explanation}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
