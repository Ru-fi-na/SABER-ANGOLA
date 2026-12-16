import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  PenLine,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { motion } from 'motion/react';
import type {
  AuthUser,
  DifficultyLevel,
  GradeLevel,
  StudyProgressState,
} from '../types/study';
import {
  buildStudentProgressAnalytics,
  formatScale20,
} from '../utils/studentAnalytics';

interface StudentProgressPanelProps {
  user: AuthUser;
  curriculum: GradeLevel[];
  progress: StudyProgressState;
  onBackToStudy: () => void;
  onNavigateToContent: (
    grade: number,
    subjectId: string,
    lessonId?: string,
    section?: 'materias' | 'exercicios' | 'provas',
    difficulty?: DifficultyLevel,
  ) => void;
  onOpenExamSelector: () => void;
}

function formatExamDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('pt-AO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('pt-AO', {
      day: '2-digit',
      month: '2-digit',
    });
  } catch {
    return '';
  }
}

export function StudentProgressPanel({
  user,
  curriculum,
  progress,
  onBackToStudy,
  onNavigateToContent,
  onOpenExamSelector,
}: StudentProgressPanelProps) {
  const analytics = useMemo(
    () =>
      buildStudentProgressAnalytics(progress, curriculum, user.preferredGrade),
    [progress, curriculum, user.preferredGrade],
  );

  const defaultGrade =
    user.preferredGrade ??
    progress.lastVisited?.grade ??
    analytics.studiedGrades[0] ??
    curriculum[0]?.grade ??
    1;

  const [selectedTrimesterGrade, setSelectedTrimesterGrade] =
    useState<number>(defaultGrade);
  const [examSubjectFilter, setExamSubjectFilter] = useState<string>('todas');
  const [selectedChartIndex, setSelectedChartIndex] = useState<number | null>(
    null,
  );

  const activeGradeTrimesterRows = useMemo(
    () =>
      analytics.subjectTrimesterRows.filter(
        (row) => row.grade === selectedTrimesterGrade,
      ),
    [analytics.subjectTrimesterRows, selectedTrimesterGrade],
  );

  const examFilterSubjects = useMemo(() => {
    const map = new Map<string, string>();
    for (const exam of analytics.examsNewestFirst) {
      map.set(exam.subjectId, exam.subjectName);
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [analytics.examsNewestFirst]);

  const filteredExams = useMemo(() => {
    if (examSubjectFilter === 'todas') return analytics.examsNewestFirst;
    return analytics.examsNewestFirst.filter(
      (e) => e.subjectId === examSubjectFilter,
    );
  }, [analytics.examsNewestFirst, examSubjectFilter]);

  const chartExams = useMemo(
    () => analytics.examsChronological.slice(-14),
    [analytics.examsChronological],
  );

  const activePointIndex =
    selectedChartIndex !== null && selectedChartIndex < chartExams.length
      ? selectedChartIndex
      : chartExams.length > 0
        ? chartExams.length - 1
        : null;

  const activeChartExam =
    activePointIndex !== null ? chartExams[activePointIndex] : null;

  // SVG chart geometry
  const svgW = 720;
  const svgH = 220;
  const padL = 42;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const chartPoints = chartExams.map((exam, idx) => {
    const x =
      chartExams.length === 1
        ? padL + plotW / 2
        : padL + (idx / (chartExams.length - 1)) * plotW;
    const y = padT + ((100 - exam.masteryPct) / 100) * plotH;
    return { x, y, exam };
  });

  const polylinePoints = chartPoints
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    chartPoints.length >= 2
      ? `M ${chartPoints[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} ` +
        chartPoints
          .map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
          .join(' ') +
        ` L ${chartPoints[chartPoints.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';

  const passLineY = padT + (50 / 100) * plotH;

  return (
    <section
      aria-labelledby="student-progress-title"
      className="mx-auto max-w-5xl px-6 py-8 sm:py-10"
    >
      {/* Topo e regresso */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToStudy}
          className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-white/65 transition-colors hover:text-[#FF4D4A] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar às Classes</span>
        </button>

        <button
          type="button"
          onClick={onOpenExamSelector}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#E52421] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#c81e1b] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ClipboardCheck className="h-4 w-4" />
          <span>Realizar nova prova</span>
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-8"
      >
        {/* Cabeçalho do Painel */}
        <div className="border-b border-white/10 pb-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#E52421] text-white">
                <Award className="h-5 w-5" />
              </span>
              <div>
                <h1
                  id="student-progress-title"
                  className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]"
                >
                  Painel de Progresso do Aluno
                </h1>
                <p className="mt-1 text-sm text-white/70">
                  {user.name} · Resultados guardados automaticamente na tua conta ({user.email})
                </p>
              </div>
            </div>
          </div>

          {/* 4 KPIs principais */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-white/12 bg-[#141417] p-4">
              <span className="block text-xs font-medium text-white/60">
                Provas realizadas
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-white tabular-nums">
                {analytics.totalExams}
              </span>
              <span className="mt-0.5 block text-[11px] text-white/50 tabular-nums">
                Histórico pessoal guardado
              </span>
            </div>

            <div className="rounded-lg border border-white/12 bg-[#141417] p-4">
              <span className="block text-xs font-medium text-white/60">
                Média de aproveitamento
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-[#FF4D4A] tabular-nums">
                {analytics.totalExams > 0 ? `${analytics.averageExamPct}%` : '—'}
              </span>
              <span className="mt-0.5 block text-[11px] text-white/60 tabular-nums">
                {analytics.totalExams > 0
                  ? `${formatScale20(analytics.averageGrade20)} / 20 valores`
                  : 'Realize uma prova'}
              </span>
            </div>

            <div className="rounded-lg border border-white/12 bg-[#141417] p-4">
              <span className="block text-xs font-medium text-white/60">
                Acerto em exercícios
              </span>
              <span className="mt-1 block font-display text-2xl font-bold text-white tabular-nums">
                {analytics.totalExercisesAnswered > 0
                  ? `${analytics.exerciseAccuracyPct}%`
                  : '—'}
              </span>
              <span className="mt-0.5 block text-[11px] text-white/55 tabular-nums">
                {analytics.totalExercisesAnswered}{' '}
                {analytics.totalExercisesAnswered === 1
                  ? 'questão respondida'
                  : 'questões respondidas'}
              </span>
            </div>

            <div className="rounded-lg border border-white/12 bg-[#141417] p-4">
              <span className="block text-xs font-medium text-white/60">
                Disciplinas com dificuldade
              </span>
              <span
                className={`mt-1 block font-display text-2xl font-bold tabular-nums ${
                  analytics.strugglingSubjects.length > 0
                    ? 'text-[#FF4D4A]'
                    : 'text-white'
                }`}
              >
                {analytics.strugglingSubjects.length}
              </span>
              <span className="mt-0.5 block text-[11px] text-white/55 tabular-nums">
                {analytics.completedLessonsCount}{' '}
                {analytics.completedLessonsCount === 1
                  ? 'matéria concluída'
                  : 'matérias concluídas'}
              </span>
            </div>
          </div>
        </div>

        {/* 1. EVOLUÇÃO DAS NOTAS */}
        <section
          aria-labelledby="evolution-heading"
          className="rounded-lg border border-white/12 bg-[#141417] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h2
                id="evolution-heading"
                className="font-display text-lg font-bold text-white"
              >
                Evolução das notas nas provas
              </h2>
              <p className="mt-0.5 text-xs text-white/60">
                Acompanhamento cronológico das últimas provas realizadas (escala de 0% a 100% e 0 a 20 valores).
              </p>
            </div>

            {analytics.scoreTrendDelta !== null && (
              <div className="flex items-center gap-1.5 text-xs font-semibold tabular-nums">
                {analytics.scoreTrendDelta >= 0 ? (
                  <>
                    <TrendingUp className="h-4 w-4 text-white" />
                    <span className="text-white">
                      +{analytics.scoreTrendDelta}% desde a 1.ª prova
                    </span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="h-4 w-4 text-[#FF4D4A]" />
                    <span className="text-[#FF4D4A]">
                      {analytics.scoreTrendDelta}% desde a 1.ª prova
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          {chartExams.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-white">
                Ainda não realizou nenhuma prova.
              </p>
              <p className="mt-1 text-xs text-white/60">
                Assim que concluir uma prova em qualquer disciplina, a sua nota e evolução aparecem automaticamente aqui.
              </p>
              <button
                type="button"
                onClick={onOpenExamSelector}
                className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#E52421] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#c81e1b] cursor-pointer"
              >
                <span>Escolher disciplina para prova</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="h-52 w-full min-w-[480px]"
                  role="img"
                  aria-label="Gráfico de evolução das notas nas provas"
                >
                  <defs>
                    <linearGradient id="saberScoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#E52421" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#E52421" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  {/* Linhas de referência horizontais */}
                  {[100, 75, 50, 25, 0].map((val) => {
                    const y = padT + ((100 - val) / 100) * plotH;
                    const isPass = val === 50;
                    return (
                      <g key={val}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={svgW - padR}
                          y2={y}
                          stroke={
                            isPass
                              ? 'rgba(245, 196, 0, 0.35)'
                              : 'rgba(255, 255, 255, 0.08)'
                          }
                          strokeDasharray={isPass ? '4 4' : undefined}
                          strokeWidth="1"
                        />
                        <text
                          x={padL - 8}
                          y={y + 4}
                          textAnchor="end"
                          fill={isPass ? '#F5C400' : 'rgba(255,255,255,0.45)'}
                          fontSize="10"
                          fontFamily="monospace"
                        >
                          {val}%
                        </text>
                      </g>
                    );
                  })}

                  {/* Área sob a curva */}
                  {areaPath && <path d={areaPath} fill="url(#saberScoreGrad)" />}

                  {/* Linha principal */}
                  {chartPoints.length >= 2 && (
                    <polyline
                      fill="none"
                      stroke="#E52421"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={polylinePoints}
                    />
                  )}

                  {/* Etiqueta limiar positivo (10 valores) */}
                  <text
                    x={svgW - padR}
                    y={passLineY - 5}
                    textAnchor="end"
                    fill="rgba(245, 196, 0, 0.75)"
                    fontSize="10"
                  >
                    10 val. (50%)
                  </text>

                  {/* Pontos interativos */}
                  {chartPoints.map(({ x, y, exam }, idx) => {
                    const isSelected = idx === activePointIndex;
                    return (
                      <g
                        key={exam.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedChartIndex(idx)}
                        onMouseEnter={() => setSelectedChartIndex(idx)}
                      >
                        <circle
                          cx={x}
                          cy={y}
                          r={isSelected ? 6 : 4.5}
                          fill={exam.masteryPct >= 50 ? '#FFFFFF' : '#FF4D4A'}
                          stroke="#E52421"
                          strokeWidth={isSelected ? 3 : 2}
                        />
                        <text
                          x={x}
                          y={svgH - 10}
                          textAnchor="middle"
                          fill="rgba(255,255,255,0.5)"
                          fontSize="10"
                          fontFamily="monospace"
                        >
                          {formatShortDate(exam.dateIso)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {activeChartExam && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#0F0F12] px-4 py-3 text-xs">
                  <div>
                    <p className="font-semibold text-white">
                      {activeChartExam.subjectName}
                      {activeChartExam.lessonTitle
                        ? ` — ${activeChartExam.lessonTitle}`
                        : ''}
                    </p>
                    <p className="mt-0.5 text-white/60 tabular-nums">
                      {activeChartExam.gradeLabel}
                      {activeChartExam.trimester
                        ? ` · ${activeChartExam.trimester}.º Trimestre`
                        : ''}{' '}
                      · {formatExamDate(activeChartExam.dateIso)}
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <span className="font-display text-sm font-bold text-white">
                      {activeChartExam.masteryPct}% ({activeChartExam.score}/
                      {activeChartExam.total})
                    </span>
                    <span className="block text-[11px] text-[#FF4D4A]">
                      Nota: {formatScale20(activeChartExam.scale20)} / 20 ·{' '}
                      {activeChartExam.statusLabel}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* 2. DISCIPLINAS COM DIFICULDADES */}
        <section aria-labelledby="subjects-difficulty-heading" className="space-y-4">
          <div>
            <h2
              id="subjects-difficulty-heading"
              className="font-display text-lg font-bold text-white"
            >
              Desempenho e dificuldades por disciplina
            </h2>
            <p className="mt-0.5 text-xs text-white/60">
              Identificação automática das disciplinas onde o aluno precisa de maior apoio com base nas provas e nos exercícios.
            </p>
          </div>

          {analytics.subjectInsights.length === 0 ? (
            <div className="rounded-lg border border-white/12 bg-[#141417] p-6 text-sm text-white/65">
              Ainda não há exercícios ou provas suficientes para avaliar o domínio por disciplina.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {analytics.subjectInsights.map((subj) => (
                <div
                  key={`${subj.grade}:${subj.subjectId}`}
                  className={`flex flex-col justify-between rounded-lg border p-4 ${
                    subj.hasDifficulty
                      ? 'border-[#E52421]/60 bg-[#141417]'
                      : 'border-white/12 bg-[#141417]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs text-white/55 tabular-nums">
                          {subj.gradeLabel}
                        </p>
                        <h3 className="mt-0.5 truncate font-display text-base font-bold text-white">
                          {subj.subjectName}
                        </h3>
                      </div>
                      <span className="font-display text-lg font-bold text-white tabular-nums shrink-0">
                        {subj.combinedPct}%
                      </span>
                    </div>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full transition-all duration-300 ${
                          subj.hasDifficulty ? 'bg-[#E52421]' : 'bg-white'
                        }`}
                        style={{ width: `${Math.min(100, subj.combinedPct)}%` }}
                      />
                    </div>

                    <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold">
                      {subj.hasDifficulty ? (
                        <>
                          <AlertTriangle className="h-3.5 w-3.5 text-[#FF4D4A] shrink-0" />
                          <span className="text-[#FF4D4A]">{subj.statusLabel}</span>
                        </>
                      ) : subj.statusLabel === 'A consolidar' ? (
                        <>
                          <Target className="h-3.5 w-3.5 text-[#F5C400] shrink-0" />
                          <span className="text-[#F5C400]">{subj.statusLabel}</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-white shrink-0" />
                          <span className="text-white">{subj.statusLabel}</span>
                        </>
                      )}
                    </div>

                    <p className="mt-2 text-xs text-white/65 tabular-nums">
                      Nota média: {formatScale20(subj.scale20)}/20
                      {subj.examAvgPct !== null
                        ? ` · Provas: ${subj.examAvgPct}% (${subj.examsCount})`
                        : ''}
                      {subj.exercisePct !== null
                        ? ` · Exercícios: ${subj.exercisePct}%`
                        : ''}
                    </p>

                    {subj.weakTopics.length > 0 && (
                      <p className="mt-1.5 line-clamp-2 text-[11px] text-white/55">
                        A rever: {subj.weakTopics.join(' · ')}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onNavigateToContent(
                        subj.grade,
                        subj.subjectId,
                        undefined,
                        subj.hasDifficulty ? 'exercicios' : 'materias',
                      )
                    }
                    className="mt-4 inline-flex min-h-[38px] items-center justify-between rounded-md border border-white/12 bg-[#0F0F12] px-3 py-2 text-xs font-semibold text-white transition-colors hover:border-[#E52421] cursor-pointer"
                  >
                    <span>
                      {subj.hasDifficulty
                        ? 'Reforçar disciplina'
                        : 'Abrir disciplina'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#FF4D4A]" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3. CONTEÚDOS A REVER & EXERCÍCIOS RECOMENDADOS */}
        <section
          aria-label="Revisões e exercícios recomendados"
          className="grid grid-cols-1 gap-6 lg:grid-cols-2"
        >
          {/* Conteúdos que precisa de rever */}
          <div className="rounded-lg border border-white/12 bg-[#141417] p-5 sm:p-6">
            <div className="border-b border-white/10 pb-3.5">
              <h2 className="font-display text-lg font-bold text-white">
                Conteúdos que precisa de rever
              </h2>
              <p className="mt-0.5 text-xs text-white/60">
                Matérias associadas às questões em que houve erros ou aproveitamento abaixo de 70%.
              </p>
            </div>

            {analytics.reviewContents.length === 0 ? (
              <div className="py-8 text-center">
                <BookOpen className="mx-auto h-6 w-6 text-white/40" />
                <p className="mt-2.5 text-sm font-medium text-white">
                  Sem conteúdos pendentes para revisão
                </p>
                <p className="mt-1 text-xs text-white/60">
                  Continue a realizar exercícios e provas para identificar pontos que precisem de reforço.
                </p>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-white/10">
                {analytics.reviewContents.slice(0, 6).map((rev) => (
                  <li
                    key={`${rev.grade}:${rev.subjectId}:${rev.lessonId}`}
                    className="py-3.5 first:pt-0 last:pb-0"
                  >
                    <p className="text-xs text-white/55 tabular-nums">
                      {rev.gradeLabel} · {rev.subjectName} · {rev.trimester}.º Trimestre
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-white">
                      {rev.lessonTitle}
                    </p>
                    <p className="mt-1 text-xs text-white/70 leading-relaxed">
                      {rev.reason}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigateToContent(
                          rev.grade,
                          rev.subjectId,
                          rev.lessonId,
                          'materias',
                        )
                      }
                      className="mt-2.5 inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#FF4D4A] hover:underline cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Rever explicação e resumo</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Exercícios recomendados com base nos erros */}
          <div className="rounded-lg border border-white/12 bg-[#141417] p-5 sm:p-6">
            <div className="border-b border-white/10 pb-3.5">
              <h2 className="font-display text-lg font-bold text-white">
                Exercícios recomendados pelos teus erros
              </h2>
              <p className="mt-0.5 text-xs text-white/60">
                Séries práticas direcionadas aos temas e níveis onde houve maior dificuldade.
              </p>
            </div>

            {analytics.recommendedExercises.length === 0 ? (
              <div className="py-8 text-center">
                <PenLine className="mx-auto h-6 w-6 text-white/40" />
                <p className="mt-2.5 text-sm font-medium text-white">
                  Sem recomendações urgentes de prática
                </p>
                <p className="mt-1 text-xs text-white/60">
                  Quando cometer erros em exercícios ou provas, recomendaremos aqui os exercícios ideais para corrigir cada falha.
                </p>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {analytics.recommendedExercises.slice(0, 6).map((rec) => (
                  <li
                    key={`rec-${rec.grade}:${rec.subjectId}:${rec.lessonId}`}
                    className="rounded-lg border border-white/10 bg-[#0F0F12] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/60 tabular-nums">
                      <span>
                        {rec.gradeLabel} · {rec.subjectName}
                      </span>
                      <span className="font-semibold text-[#FF4D4A]">
                        Nível {rec.recommendedDifficultyLabel} · {rec.availableExercises}{' '}
                        {rec.availableExercises === 1 ? 'exercício' : 'exercícios'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-white">
                      {rec.lessonTitle}
                    </p>
                    <p className="mt-1 text-xs text-white/70 leading-relaxed">
                      {rec.reason}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigateToContent(
                          rec.grade,
                          rec.subjectId,
                          rec.lessonId,
                          'exercicios',
                          rec.recommendedDifficulty,
                        )
                      }
                      className="mt-3 inline-flex min-h-[38px] items-center gap-2 rounded-md bg-[#E52421] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#c81e1b] cursor-pointer"
                    >
                      <PenLine className="h-3.5 w-3.5" />
                      <span>Praticar exercícios recomendados</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* 4. PROGRESSO POR DISCIPLINA E TRIMESTRE */}
        <section
          aria-labelledby="trimester-progress-heading"
          className="rounded-lg border border-white/12 bg-[#141417] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h2
                id="trimester-progress-heading"
                className="font-display text-lg font-bold text-white"
              >
                Progresso por disciplina e trimestre
              </h2>
              <p className="mt-0.5 text-xs text-white/60">
                Percentagem de matérias concluídas e desempenho em cada trimestre letivo.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="progress-grade-select"
                className="text-xs font-medium text-white/65"
              >
                Classe:
              </label>
              <select
                id="progress-grade-select"
                value={selectedTrimesterGrade}
                onChange={(e) => setSelectedTrimesterGrade(Number(e.target.value))}
                className="h-10 rounded-lg border border-white/15 bg-[#0B0B0D] px-3 text-xs font-semibold text-white focus:border-[#E52421] focus:outline-none"
              >
                {curriculum.map((lvl) => (
                  <option key={lvl.grade} value={lvl.grade}>
                    {lvl.label} — {lvl.cycleLabel}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {activeGradeTrimesterRows.map((row) => (
              <div
                key={`${row.grade}:${row.subjectId}`}
                className="rounded-lg border border-white/10 bg-[#0F0F12] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      {row.subjectName}
                    </h3>
                    <p className="mt-0.5 text-xs text-white/60 tabular-nums">
                      {row.completedLessons} de {row.totalLessons} matérias concluídas ({row.completionPct}%)
                      {row.examAvgPct !== null
                        ? ` · Média nas provas: ${row.examAvgPct}%`
                        : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigateToContent(row.grade, row.subjectId, undefined, 'materias')
                    }
                    className="inline-flex min-h-[34px] items-center gap-1 text-xs font-semibold text-[#FF4D4A] hover:underline cursor-pointer"
                  >
                    <span>Abrir</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {row.trimesters.map((trim) => (
                    <button
                      key={trim.trimester}
                      type="button"
                      onClick={() =>
                        onNavigateToContent(
                          row.grade,
                          row.subjectId,
                          trim.firstLessonId,
                          'materias',
                        )
                      }
                      className="rounded-md border border-white/10 bg-[#141417] p-3 text-left transition-colors hover:border-[#E52421] cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-white">
                        <span>{trim.label}</span>
                        <span className="tabular-nums text-white/80">
                          {trim.completedLessons}/{trim.totalLessons}
                        </span>
                      </div>

                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full bg-[#E52421] transition-all duration-300"
                          style={{ width: `${trim.completionPct}%` }}
                        />
                      </div>

                      <p className="mt-2 text-[11px] text-white/60 tabular-nums">
                        {trim.examAvgPct !== null
                          ? `Provas: ${trim.examAvgPct}%`
                          : trim.accuracyPct !== null
                            ? `Exercícios: ${trim.accuracyPct}% (${trim.correctCount}/${trim.answeredCount})`
                            : `${trim.completionPct}% estudado`}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. NOTAS DAS PROVAS REALIZADAS */}
        <section
          aria-labelledby="exam-grades-heading"
          className="rounded-lg border border-white/12 bg-[#141417] overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
            <div>
              <h2
                id="exam-grades-heading"
                className="font-display text-lg font-bold text-white"
              >
                Notas das provas realizadas
              </h2>
              <p className="mt-0.5 text-xs text-white/60">
                Registo completo e persistente de todas as provas concluídas na plataforma.
              </p>
            </div>

            {examFilterSubjects.length > 1 && (
              <select
                aria-label="Filtrar provas por disciplina"
                value={examSubjectFilter}
                onChange={(e) => setExamSubjectFilter(e.target.value)}
                className="h-10 rounded-lg border border-white/15 bg-[#0B0B0D] px-3 text-xs font-semibold text-white focus:border-[#E52421] focus:outline-none"
              >
                <option value="todas">Todas as disciplinas</option>
                {examFilterSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {filteredExams.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-white/65">
              Nenhuma prova registada ainda para este filtro.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-[#0F0F12] text-xs font-semibold text-white/65">
                  <tr>
                    <th className="px-5 py-3">Prova / Disciplina</th>
                    <th className="px-4 py-3">Classe e Trimestre</th>
                    <th className="px-4 py-3">Data</th>
                    <th className="px-4 py-3 text-right">Pontuação</th>
                    <th className="px-4 py-3 text-right">Nota</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-5 py-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredExams.map((exam) => (
                    <tr
                      key={exam.id}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-white">
                          {exam.subjectName}
                        </p>
                        {exam.lessonTitle && (
                          <p className="mt-0.5 text-xs text-white/60">
                            {exam.lessonTitle}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-white/75 tabular-nums whitespace-nowrap">
                        {exam.gradeLabel}
                        {exam.trimester
                          ? ` · ${exam.trimester}.º Trim.`
                          : ' · Geral'}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-white/60 tabular-nums whitespace-nowrap">
                        {formatExamDate(exam.dateIso)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-white tabular-nums whitespace-nowrap">
                        {exam.score}/{exam.total} ({exam.masteryPct}%)
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-white tabular-nums whitespace-nowrap">
                        {formatScale20(exam.scale20)} / 20
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold whitespace-nowrap">
                        <span
                          className={
                            exam.masteryPct < 50
                              ? 'text-[#FF4D4A]'
                              : exam.masteryPct < 65
                                ? 'text-[#F5C400]'
                                : 'text-white'
                          }
                        >
                          {exam.statusLabel}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            onNavigateToContent(
                              exam.grade,
                              exam.subjectId,
                              exam.lessonId,
                              'provas',
                            )
                          }
                          className="text-xs font-semibold text-[#FF4D4A] hover:underline cursor-pointer"
                        >
                          Repetir prova
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </motion.div>
    </section>
  );
}
