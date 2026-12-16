import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Play,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ANGOLA_QUIZ_CATEGORIES,
  ANGOLA_QUIZ_QUESTIONS,
  type AngolaQuizCategoryId,
  type AngolaQuizDifficulty,
  type AngolaQuizQuestion,
} from '../data/quizAngolano';

interface QuizAngolanoProps {
  onBackToStudy: () => void;
}

type CategorySelection = 'todas' | AngolaQuizCategoryId;
type DifficultySelection = 'todos' | AngolaQuizDifficulty;
type QuizPhase = 'setup' | 'playing' | 'summary';

interface ActiveMatchQuestion extends AngolaQuizQuestion {
  shuffledOptions: [string, string, string, string];
  shuffledCorrectIndex: number;
}

interface AnswerRecord {
  questionId: string;
  question: string;
  categoryLabel: string;
  difficulty: AngolaQuizDifficulty;
  selectedIndex: number;
  correctIndex: number;
  selectedText: string;
  correctText: string;
  isCorrect: boolean;
  pointsEarned: number;
  explanation: string;
}

const POINTS_BY_DIFFICULTY: Record<AngolaQuizDifficulty, number> = {
  facil: 10,
  medio: 15,
  dificil: 20,
};

const DIFFICULTY_LABELS: Record<AngolaQuizDifficulty, string> = {
  facil: 'Fácil',
  medio: 'Médio',
  dificil: 'Difícil',
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const MAX_QUESTIONS_PER_MATCH = 10;

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function prepareMatchQuestion(q: AngolaQuizQuestion): ActiveMatchQuestion {
  const indexed = q.options.map((text, idx) => ({
    text,
    isCorrect: idx === q.correctIndex,
  }));
  const mixed = shuffleArray(indexed);
  const shuffledOptions: [string, string, string, string] = [
    mixed[0].text,
    mixed[1].text,
    mixed[2].text,
    mixed[3].text,
  ];
  const shuffledCorrectIndex = mixed.findIndex((item) => item.isCorrect);
  return {
    ...q,
    shuffledOptions,
    shuffledCorrectIndex,
  };
}

function getCategoryLabel(categoryId: AngolaQuizCategoryId): string {
  return (
    ANGOLA_QUIZ_CATEGORIES.find((c) => c.id === categoryId)?.label ?? 'Angola'
  );
}

export function QuizAngolano({ onBackToStudy }: QuizAngolanoProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<CategorySelection>('todas');
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<DifficultySelection>('todos');
  const [phase, setPhase] = useState<QuizPhase>('setup');

  const [matchQuestions, setMatchQuestions] = useState<ActiveMatchQuestion[]>([]);
  const [lastRoundIds, setLastRoundIds] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [score, setScore] = useState(0);

  const matchingPool = useMemo(() => {
    return ANGOLA_QUIZ_QUESTIONS.filter((q) => {
      const catOk =
        selectedCategory === 'todas' || q.category === selectedCategory;
      const diffOk =
        selectedDifficulty === 'todos' || q.difficulty === selectedDifficulty;
      return catOk && diffOk;
    });
  }, [selectedCategory, selectedDifficulty]);

  const plannedMatchSize = Math.min(MAX_QUESTIONS_PER_MATCH, matchingPool.length);

  const startNewMatch = (
    cat: CategorySelection = selectedCategory,
    diff: DifficultySelection = selectedDifficulty,
  ) => {
    const pool = ANGOLA_QUIZ_QUESTIONS.filter((q) => {
      const catOk = cat === 'todas' || q.category === cat;
      const diffOk = diff === 'todos' || q.difficulty === diff;
      return catOk && diffOk;
    });

    const targetSize = Math.min(MAX_QUESTIONS_PER_MATCH, pool.length);
    const unseenFirst = shuffleArray(
      pool.filter((q) => !lastRoundIds.includes(q.id)),
    );
    const seenFallback = shuffleArray(
      pool.filter((q) => lastRoundIds.includes(q.id)),
    );
    const chosen = [...unseenFirst, ...seenFallback].slice(0, targetSize);
    const prepared = chosen.map(prepareMatchQuestion);

    setMatchQuestions(prepared);
    setLastRoundIds(prepared.map((q) => q.id));
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setScore(0);
    setPhase('playing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentQuestion = matchQuestions[currentIndex];
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const wrongCount = answers.filter((a) => !a.isCorrect).length;

  const handleSelectOption = (optIndex: number) => {
    if (!currentQuestion || selectedOption !== null) return;
    const isCorrect = optIndex === currentQuestion.shuffledCorrectIndex;
    const pointsEarned = isCorrect
      ? POINTS_BY_DIFFICULTY[currentQuestion.difficulty]
      : 0;

    setSelectedOption(optIndex);
    if (isCorrect) {
      setScore((prev) => prev + pointsEarned);
    }

    const record: AnswerRecord = {
      questionId: currentQuestion.id,
      question: currentQuestion.question,
      categoryLabel: getCategoryLabel(currentQuestion.category),
      difficulty: currentQuestion.difficulty,
      selectedIndex: optIndex,
      correctIndex: currentQuestion.shuffledCorrectIndex,
      selectedText: currentQuestion.shuffledOptions[optIndex],
      correctText:
        currentQuestion.shuffledOptions[currentQuestion.shuffledCorrectIndex],
      isCorrect,
      pointsEarned,
      explanation: currentQuestion.explanation,
    };

    setAnswers((prev) => [...prev, record]);
  };

  const handleNext = () => {
    if (currentIndex + 1 < matchQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setPhase('summary');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const totalMatchQuestions = matchQuestions.length;
  const accuracyPct =
    totalMatchQuestions > 0
      ? Math.round((correctCount / totalMatchQuestions) * 100)
      : 0;

  return (
    <section
      aria-labelledby="quiz-angolano-title"
      className="mx-auto max-w-5xl px-6 py-8 sm:py-10"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToStudy}
          className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-white/65 transition-colors hover:text-[#FF4D4A] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar ao SABER ANGOLA</span>
        </button>

        {phase === 'playing' && (
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#FF4D4A] hover:underline cursor-pointer"
          >
            <span>Mudar categoria ou nível</span>
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {phase === 'setup' && (
          <motion.div
            key="quiz-setup"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            {/* Cabeçalho da secção */}
            <div className="border-b border-white/10 pb-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E52421] text-white">
                  <Trophy className="h-5 w-5" />
                </span>
                <div>
                  <h1
                    id="quiz-angolano-title"
                    className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white"
                  >
                    QUIZ ANGOLANO
                  </h1>
                  <p className="mt-1 text-sm text-white/65">
                    Conhecimentos gerais exclusivos sobre Angola · 7 categorias · 3 níveis de dificuldade
                  </p>
                </div>
              </div>
            </div>

            {/* Seleção de Nível */}
            <div>
              <h2 className="text-xs font-semibold text-white/70">
                1. Escolha o nível de dificuldade
              </h2>
              <div
                role="radiogroup"
                aria-label="Nível de dificuldade"
                className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
              >
                {(
                  [
                    { id: 'todos', label: 'Todos os níveis', pts: '10–20 pts' },
                    { id: 'facil', label: 'Fácil', pts: '10 pts / certa' },
                    { id: 'medio', label: 'Médio', pts: '15 pts / certa' },
                    { id: 'dificil', label: 'Difícil', pts: '20 pts / certa' },
                  ] as const
                ).map((lvl) => {
                  const active = selectedDifficulty === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedDifficulty(lvl.id)}
                      className={`rounded-lg border px-4 py-3 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#E52421] bg-[#E52421] text-white'
                          : 'border-white/12 bg-[#141417] text-white hover:border-[#E52421]'
                      }`}
                    >
                      <span className="block text-sm font-semibold">
                        {lvl.label}
                      </span>
                      <span
                        className={`mt-0.5 block text-xs tabular-nums ${
                          active ? 'text-white/85' : 'text-white/55'
                        }`}
                      >
                        {lvl.pts}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Seleção de Categoria */}
            <div>
              <h2 className="text-xs font-semibold text-white/70">
                2. Escolha a categoria sobre Angola
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('todas')}
                  aria-pressed={selectedCategory === 'todas'}
                  className={`flex flex-col justify-between rounded-lg border p-4 text-left transition-colors cursor-pointer ${
                    selectedCategory === 'todas'
                      ? 'border-[#E52421] bg-[#E52421] text-white'
                      : 'border-white/12 bg-[#141417] text-white hover:border-[#E52421]'
                  }`}
                >
                  <div>
                    <span className="block font-display text-base font-bold">
                      Todas as categorias
                    </span>
                    <p
                      className={`mt-1 text-xs leading-relaxed ${
                        selectedCategory === 'todas'
                          ? 'text-white/90'
                          : 'text-white/65'
                      }`}
                    >
                      Partida mista com temas variados de todo o país.
                    </p>
                  </div>
                  <span
                    className={`mt-3 block text-xs font-medium tabular-nums ${
                      selectedCategory === 'todas'
                        ? 'text-white/85'
                        : 'text-[#FF4D4A]'
                    }`}
                  >
                    7 categorias
                  </span>
                </button>

                {ANGOLA_QUIZ_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.id;
                  const countInCat = ANGOLA_QUIZ_QUESTIONS.filter(
                    (q) =>
                      q.category === cat.id &&
                      (selectedDifficulty === 'todos' ||
                        q.difficulty === selectedDifficulty),
                  ).length;

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      aria-pressed={active}
                      className={`flex flex-col justify-between rounded-lg border p-4 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#E52421] bg-[#E52421] text-white'
                          : 'border-white/12 bg-[#141417] text-white hover:border-[#E52421]'
                      }`}
                    >
                      <div>
                        <span className="block font-display text-base font-bold">
                          {cat.label}
                        </span>
                        <p
                          className={`mt-1 text-xs leading-relaxed ${
                            active ? 'text-white/90' : 'text-white/65'
                          }`}
                        >
                          {cat.description}
                        </p>
                      </div>
                      <span
                        className={`mt-3 block text-xs font-medium tabular-nums ${
                          active ? 'text-white/85' : 'text-[#FF4D4A]'
                        }`}
                      >
                        {countInCat} perguntas disponíveis
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ação de iniciar partida */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-white/12 bg-[#141417] p-5">
              <div>
                <p className="text-sm font-semibold text-white tabular-nums">
                  Partida pronta: {plannedMatchSize}{' '}
                  {plannedMatchSize === 1 ? 'pergunta' : 'perguntas'} sem repetições
                </p>
                <p className="mt-0.5 text-xs text-white/65">
                  Correção automática após cada resposta e pontuação atualizada em tempo real.
                </p>
              </div>
              <button
                type="button"
                disabled={plannedMatchSize === 0}
                onClick={() => startNewMatch()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#E52421] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#c81e1b] disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="h-4 w-4" />
                <span>Começar Quiz</span>
              </button>
            </div>
          </motion.div>
        )}

        {phase === 'playing' && currentQuestion && (
          <motion.div
            key={`question-${currentQuestion.id}-${currentIndex}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-3xl space-y-6"
          >
            {/* Barra de pontuação ao vivo */}
            <div className="rounded-lg border border-white/12 bg-[#141417] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                <span className="font-semibold text-white tabular-nums">
                  Pergunta {currentIndex + 1} de {totalMatchQuestions}
                </span>
                <div className="flex flex-wrap items-center gap-3 text-xs font-medium tabular-nums">
                  <span className="text-white">
                    Pontuação: <strong className="font-bold">{score} pts</strong>
                  </span>
                  <span aria-hidden="true" className="text-white/25">
                    ·
                  </span>
                  <span className="text-white">
                    Certas: <strong className="font-bold">{correctCount}</strong>
                  </span>
                  <span aria-hidden="true" className="text-white/25">
                    ·
                  </span>
                  <span className="text-[#FF4D4A]">
                    Erradas: <strong className="font-bold">{wrongCount}</strong>
                  </span>
                </div>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-[#E52421] transition-all duration-300"
                  style={{
                    width: `${Math.round(
                      ((currentIndex + (selectedOption !== null ? 1 : 0)) /
                        Math.max(1, totalMatchQuestions)) *
                        100,
                    )}%`,
                  }}
                />
              </div>
            </div>

            {/* Cartão da pergunta */}
            <div className="rounded-lg border border-white/12 bg-[#141417] p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-white/60 tabular-nums">
                <span>{getCategoryLabel(currentQuestion.category)}</span>
                <span aria-hidden="true">·</span>
                <span>Nível {DIFFICULTY_LABELS[currentQuestion.difficulty]}</span>
                <span aria-hidden="true">·</span>
                <span>+{POINTS_BY_DIFFICULTY[currentQuestion.difficulty]} pts</span>
              </div>

              <h2 className="mt-3 font-display text-xl sm:text-2xl font-bold leading-snug text-white [text-wrap:balance]">
                {currentQuestion.question}
              </h2>

              <div className="mt-6 space-y-3">
                {currentQuestion.shuffledOptions.map((optionText, idx) => {
                  const answered = selectedOption !== null;
                  const isChosen = selectedOption === idx;
                  const isRightOption = idx === currentQuestion.shuffledCorrectIndex;

                  let buttonStyle =
                    'border-white/12 bg-[#0F0F12] text-white hover:border-[#E52421]';
                  if (answered) {
                    if (isRightOption) {
                      buttonStyle =
                        'border-white bg-white/15 text-white';
                    } else if (isChosen && !isRightOption) {
                      buttonStyle =
                        'border-[#E52421] bg-[#E52421]/20 text-[#FF6B68]';
                    } else {
                      buttonStyle =
                        'border-white/10 bg-[#0F0F12] text-white/40';
                    }
                  }

                  return (
                    <button
                      key={`${currentQuestion.id}-opt-${idx}`}
                      type="button"
                      disabled={answered}
                      onClick={() => handleSelectOption(idx)}
                      className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-lg border px-4 py-3.5 text-left transition-colors ${buttonStyle} ${
                        answered ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                            answered && isRightOption
                              ? 'bg-white text-[#0B0B0D]'
                              : answered && isChosen && !isRightOption
                                ? 'bg-[#E52421] text-white'
                                : 'bg-white/10 text-white'
                          }`}
                        >
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span className="text-sm sm:text-base font-medium leading-snug">
                          {optionText}
                        </span>
                      </div>

                      {answered && isRightOption && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-white">
                          <CheckCircle2 className="h-4 w-4 text-white" />
                          <span className="hidden sm:inline">Correta</span>
                        </span>
                      )}
                      {answered && isChosen && !isRightOption && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#FF4D4A]">
                          <XCircle className="h-4 w-4 text-[#FF4D4A]" />
                          <span className="hidden sm:inline">Incorreta</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Correção automática e explicação */}
              {selectedOption !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16 }}
                  className="mt-6 rounded-lg border border-[#E52421]/30 bg-[#1B1B20] p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                        selectedOption === currentQuestion.shuffledCorrectIndex
                          ? 'text-white'
                          : 'text-[#FF4D4A]'
                      }`}
                    >
                      {selectedOption === currentQuestion.shuffledCorrectIndex ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-white" />
                          <span>
                            Resposta certa! (+
                            {POINTS_BY_DIFFICULTY[currentQuestion.difficulty]} pts)
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-[#FF4D4A]" />
                          <span>
                            Resposta incorreta — opção correta:{' '}
                            {OPTION_LETTERS[currentQuestion.shuffledCorrectIndex]}
                          </span>
                        </>
                      )}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-white/85 leading-relaxed">
                    {currentQuestion.explanation}
                  </p>

                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#E52421] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#c81e1b] cursor-pointer"
                    >
                      <span>
                        {currentIndex + 1 < totalMatchQuestions
                          ? 'Próxima pergunta'
                          : 'Ver resultado final'}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}

        {phase === 'summary' && (
          <motion.div
            key="quiz-summary"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-3xl space-y-6"
          >
            {/* Resumo da pontuação */}
            <div className="rounded-lg border border-white/12 bg-[#141417] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <span className="text-xs font-semibold text-[#FF4D4A]">
                    Partida concluída
                  </span>
                  <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
                    Resultado do QUIZ ANGOLANO
                  </h2>
                </div>
                <div className="rounded-lg border border-[#E52421] bg-[#0B0B0D] px-4 py-2.5 text-right text-white">
                  <span className="block text-[11px] font-medium text-[#FF4D4A]">
                    Pontuação final
                  </span>
                  <span className="font-display text-2xl font-bold tabular-nums">
                    {score} pts
                  </span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="rounded-lg border border-white/12 bg-[#0F0F12] p-4 text-center">
                  <span className="block text-xs text-white/60">
                    Respostas certas
                  </span>
                  <span className="mt-1 block font-display text-2xl font-bold text-white tabular-nums">
                    {correctCount}
                  </span>
                </div>
                <div className="rounded-lg border border-white/12 bg-[#0F0F12] p-4 text-center">
                  <span className="block text-xs text-white/60">
                    Respostas erradas
                  </span>
                  <span className="mt-1 block font-display text-2xl font-bold text-[#FF4D4A] tabular-nums">
                    {wrongCount}
                  </span>
                </div>
                <div className="rounded-lg border border-white/12 bg-[#0F0F12] p-4 text-center">
                  <span className="block text-xs text-white/60">
                    Aproveitamento
                  </span>
                  <span className="mt-1 block font-display text-2xl font-bold text-white tabular-nums">
                    {accuracyPct}%
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => startNewMatch()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#E52421] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#c81e1b] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Jogar novamente</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPhase('setup')}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/15 bg-[#0F0F12] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-[#E52421] cursor-pointer"
                >
                  Mudar categoria ou nível
                </button>
              </div>
            </div>

            {/* Revisão das respostas da partida */}
            <div className="rounded-lg border border-white/12 bg-[#141417] overflow-hidden">
              <div className="border-b border-white/10 px-6 py-4">
                <h3 className="font-display text-base font-bold text-white">
                  Correção detalhada da partida
                </h3>
              </div>

              <ul className="divide-y divide-white/10">
                {answers.map((item, idx) => (
                  <li key={item.questionId} className="px-6 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-white/60 tabular-nums">
                          {idx + 1}. {item.categoryLabel} ·{' '}
                          {DIFFICULTY_LABELS[item.difficulty]}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-white">
                          {item.question}
                        </p>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 text-xs font-semibold ${
                          item.isCorrect ? 'text-white' : 'text-[#FF4D4A]'
                        }`}
                      >
                        {item.isCorrect ? (
                          <>
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Certa</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4" />
                            <span>Errada</span>
                          </>
                        )}
                      </span>
                    </div>

                    {!item.isCorrect && (
                      <p className="mt-2 text-xs text-[#FF4D4A]">
                        Sua resposta: {item.selectedText} · Correta:{' '}
                        <strong className="text-white">{item.correctText}</strong>
                      </p>
                    )}
                    <p className="mt-1.5 text-xs text-white/75 leading-relaxed">
                      {item.explanation}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
