import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  History,
  MessageSquare,
  RotateCcw,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { GradeLevel, StudyHistoryType, StudyProgressState } from '../types/study';
import { buildDiagnosticReport } from '../utils/diagnostics';
import {
  buildMergedHistory,
  formatHistoryTimestamp,
  historyTypeLabel,
} from '../utils/history';
import type { DrawerTab } from './Header';

interface StudyDrawerProps {
  curriculum: GradeLevel[];
  openTab: DrawerTab | null;
  progress: StudyProgressState;
  onClose: () => void;
  onSwitchTab: (tab: DrawerTab) => void;
  onNavigateToLesson: (
    grade: number,
    subjectId: string,
    lessonId?: string,
    startQuiz?: boolean,
  ) => void;
  onResetProgress: () => void;
  onClearHistory: () => void;
}

export function StudyDrawer({
  curriculum,
  openTab,
  progress,
  onClose,
  onSwitchTab,
  onNavigateToLesson,
  onResetProgress,
  onClearHistory,
}: StudyDrawerProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'lessons' | 'assessments' | 'ai'>('all');
  const [quizGrade, setQuizGrade] = useState<number>(7);
  const [emblemError, setEmblemError] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setConfirmReset(false);
        onClose();
      }
    }
    if (openTab) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [openTab, onClose]);

  const diagnosticReport = useMemo(
    () => buildDiagnosticReport(progress, curriculum),
    [progress, curriculum],
  );

  const totalCurriculumLessons = useMemo(
    () =>
      curriculum.reduce(
        (sum, level) =>
          sum + level.subjects.reduce((s, subj) => s + subj.lessons.length, 0),
        0,
      ),
    [curriculum],
  );

  const lastVisitedDetails = useMemo(() => {
    if (!progress.lastVisited) return null;
    const level = curriculum.find((g) => g.grade === progress.lastVisited?.grade);
    const subj = level?.subjects.find((s) => s.id === progress.lastVisited?.subjectId);
    if (!level || !subj) return null;
    const lesson = subj.lessons.find((l) => l.id === progress.lastVisited?.lessonId);
    return {
      gradeLabel: level.label,
      subjectName: subj.name,
      lessonTitle: lesson?.title,
    };
  }, [curriculum, progress.lastVisited]);

  const bookmarkedDetails = useMemo(() => {
    const items: Array<{
      grade: number;
      gradeLabel: string;
      subjectId: string;
      subjectName: string;
      lessonId: string;
      lessonTitle: string;
      hasNote: boolean;
    }> = [];

    for (const level of curriculum) {
      for (const subj of level.subjects) {
        for (const lesson of subj.lessons) {
          const isSaved = progress.bookmarkedLessons.includes(lesson.id);
          const hasNote = Boolean(progress.notesByLesson[lesson.id]?.trim());
          if (isSaved || hasNote) {
            items.push({
              grade: level.grade,
              gradeLabel: level.label,
              subjectId: subj.id,
              subjectName: subj.name,
              lessonId: lesson.id,
              lessonTitle: lesson.title,
              hasNote,
            });
          }
        }
      }
    }
    return items;
  }, [curriculum, progress.bookmarkedLessons, progress.notesByLesson]);

  const selectedQuizGrade = useMemo(
    () => curriculum.find((g) => g.grade === quizGrade) ?? curriculum[0],
    [curriculum, quizGrade],
  );

  const mergedHistory = useMemo(
    () => buildMergedHistory(progress),
    [progress],
  );

  const filteredHistory = useMemo(() => {
    if (historyFilter === 'all') return mergedHistory;
    if (historyFilter === 'lessons') {
      return mergedHistory.filter(
        (item) => item.type === 'lesson' || item.type === 'completed',
      );
    }
    if (historyFilter === 'assessments') {
      return mergedHistory.filter((item) => item.type === 'assessment');
    }
    return mergedHistory.filter((item) => item.type === 'ai');
  }, [mergedHistory, historyFilter]);

  const renderHistoryIcon = (type: StudyHistoryType) => {
    switch (type) {
      case 'completed':
        return <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF4D4A]" />;
      case 'assessment':
        return <GraduationCap className="h-4 w-4 shrink-0 text-white" />;
      case 'ai':
        return <MessageSquare className="h-4 w-4 shrink-0 text-[#FF4D4A]" />;
      case 'lesson':
      default:
        return <BookOpen className="h-4 w-4 shrink-0 text-white" />;
    }
  };

  const completedCount = progress.completedLessons.length;
  const pct =
    totalCurriculumLessons > 0
      ? Math.round((completedCount / totalCurriculumLessons) * 100)
      : 0;

  return (
    <AnimatePresence>
      {openTab && (
        <motion.div
          key="study-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/75"
          role="dialog"
          aria-modal="true"
          aria-label="Painel do estudante"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setConfirmReset(false);
              onClose();
            }
          }}
        >
          <motion.div
            key="study-drawer-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#111114] text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <h2 className="font-display text-lg font-bold text-white">
                {openTab === 'diagnostics' && 'Evolução e Revisões'}
                {openTab === 'progress' && 'Meu Progresso'}
                {openTab === 'history' && 'Histórico de Estudo'}
                {openTab === 'bookmarks' && 'Matérias Guardadas e Notas'}
                {openTab === 'quiz' && 'Provas por Disciplina'}
                {openTab === 'about' && 'Sobre o SABER ANGOLA'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  setConfirmClearHistory(false);
                  onClose();
                }}
                aria-label="Fechar painel"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {openTab === 'diagnostics' && (
                <div className="space-y-6">
                  {diagnosticReport.totalAnswered === 0 ? (
                    <div className="rounded-lg border border-white/12 bg-[#141417] p-6 text-center">
                      <Activity className="mx-auto h-6 w-6 text-[#FF4D4A]" />
                      <p className="mt-3 text-sm font-semibold text-white">
                        Ainda sem respostas registadas
                      </p>
                      <p className="mt-1.5 text-xs text-white/65 leading-relaxed">
                        Resolva os exercícios e as provas de qualquer disciplina para acompanhar a sua evolução e saber que matérias rever primeiro.
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Precisão global */}
                      <div className="rounded-lg border border-white/12 bg-[#141417] p-5">
                        <div className="flex items-baseline justify-between">
                          <span className="text-xs font-semibold text-white/65">
                            Precisão média de compreensão
                          </span>
                          <span className="font-display text-2xl font-bold text-white tabular-nums">
                            {diagnosticReport.overallAccuracy}%
                          </span>
                        </div>
                        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full bg-[#E52421] transition-all duration-300"
                            style={{ width: `${diagnosticReport.overallAccuracy}%` }}
                          />
                        </div>
                        <p className="mt-2 text-xs text-white/60 tabular-nums">
                          {diagnosticReport.totalCorrect} corretas em{' '}
                          {diagnosticReport.totalAnswered} questões respondidas
                        </p>
                      </div>

                      {/* Competências Cognitivas */}
                      <div>
                        <h3 className="text-xs font-semibold text-white/65">
                          Domínio por competência
                        </h3>
                        <div className="mt-2.5 divide-y divide-white/10 rounded-lg border border-white/12 bg-[#141417]">
                          {diagnosticReport.bySkill.map((bucket) => (
                            <div
                              key={bucket.key}
                              className="flex items-center justify-between px-4 py-3 text-sm"
                            >
                              <span className="text-white">{bucket.label}</span>
                              <span className="text-xs font-semibold text-white tabular-nums">
                                {bucket.total > 0
                                  ? `${bucket.pct}% (${bucket.correct}/${bucket.total})`
                                  : 'Sem dados'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Níveis de Dificuldade */}
                      <div>
                        <h3 className="text-xs font-semibold text-white/65">
                          Desempenho por nível de dificuldade
                        </h3>
                        <div className="mt-2.5 grid grid-cols-3 gap-2">
                          {diagnosticReport.byDifficulty.map((bucket) => (
                            <div
                              key={bucket.key}
                              className="rounded-lg border border-white/12 bg-[#141417] p-3 text-center"
                            >
                              <p className="text-xs text-white/60">{bucket.label}</p>
                              <p className="mt-1 font-display text-base font-bold text-white tabular-nums">
                                {bucket.total > 0 ? `${bucket.pct}%` : '—'}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Recomendações de Revisão */}
                      <div>
                        <h3 className="text-xs font-semibold text-[#FF4D4A]">
                          Dificuldades identificadas e revisões recomendadas
                        </h3>
                        {diagnosticReport.recommendations.length === 0 ? (
                          <p className="mt-2 rounded-lg border border-[#E52421]/30 bg-[#141417] p-4 text-xs text-white/85">
                            Excelente evolução: não foram detetados pontos frágeis nos temas já praticados. Continue com os exercícios médios e difíceis.
                          </p>
                        ) : (
                          <ul className="mt-2.5 space-y-3">
                            {diagnosticReport.recommendations.map((rec) => (
                              <li
                                key={`${rec.lessonId}-${rec.conceptTag}`}
                                className="rounded-lg border border-white/12 bg-[#141417] p-4"
                              >
                                <p className="text-xs text-white/60">
                                  {rec.gradeLabel} · {rec.subjectName} · {rec.trimester}.º Trimestre
                                </p>
                                <p className="mt-1 text-sm font-semibold text-white">
                                  Reforçar: {rec.conceptTag}
                                </p>
                                <p className="mt-1 text-xs text-white/75 leading-relaxed">
                                  {rec.reason}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onNavigateToLesson(
                                      rec.grade,
                                      rec.subjectId,
                                      rec.lessonId,
                                    );
                                    onClose();
                                  }}
                                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF4D4A] hover:underline cursor-pointer"
                                >
                                  <span>Rever {rec.lessonTitle}</span>
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      {/* Avaliações Finais Recentes */}
                      {diagnosticReport.recentAssessments.length > 0 && (
                        <div>
                          <h3 className="text-xs font-semibold text-white/65">
                            Evolução nas avaliações finais
                          </h3>
                          <ul className="mt-2.5 divide-y divide-white/10 rounded-lg border border-white/12 bg-[#141417]">
                            {diagnosticReport.recentAssessments.map((item) => (
                              <li
                                key={item.id}
                                className="flex items-center justify-between px-4 py-3 text-sm"
                              >
                                <div className="min-w-0 pr-2">
                                  <p className="truncate font-medium text-white">
                                    {item.subjectName}
                                  </p>
                                  <p className="text-xs text-white/60">
                                    {item.grade}.ª Classe
                                    {item.trimester ? ` · ${item.trimester}.º Trim.` : ''}
                                  </p>
                                </div>
                                <span className="font-semibold text-white tabular-nums">
                                  {item.masteryPct}% ({item.score}/{item.total})
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {openTab === 'progress' && (
                <div className="space-y-6">
                  <div className="rounded-lg border border-white/12 bg-[#141417] p-5">
                    <div className="flex items-baseline justify-between">
                      <span className="text-sm text-white/70">
                        Matérias concluídas
                      </span>
                      <span className="font-display text-2xl font-bold text-white tabular-nums">
                        {completedCount} / {totalCurriculumLessons}
                      </span>
                    </div>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full bg-[#E52421] transition-all duration-300"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-white/60 tabular-nums">
                        {pct}% do percurso estudado
                      </span>
                      <button
                        type="button"
                        onClick={() => onSwitchTab('diagnostics')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF4D4A] hover:underline cursor-pointer"
                      >
                        <Activity className="h-3.5 w-3.5" />
                        <span>Ver o que rever</span>
                      </button>
                    </div>
                  </div>

                  {progress.lastVisited && lastVisitedDetails && (
                    <div>
                      <h3 className="text-xs font-semibold text-white/60">
                        Continuar estudo
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigateToLesson(
                            progress.lastVisited!.grade,
                            progress.lastVisited!.subjectId,
                            progress.lastVisited!.lessonId,
                          );
                          onClose();
                        }}
                        className="mt-2 flex w-full items-center justify-between gap-3 rounded-lg border border-[#E52421] bg-[#E52421] p-4 text-left text-white transition-colors hover:bg-[#c81e1b] cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs text-white/85">
                            {lastVisitedDetails.gradeLabel} · {lastVisitedDetails.subjectName}
                          </p>
                          <p className="mt-0.5 truncate text-sm font-semibold">
                            {lastVisitedDetails.lessonTitle ?? 'Retomar disciplina'}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0" />
                      </button>
                    </div>
                  )}

                  <div>
                    <h3 className="text-xs font-semibold text-white/60">
                      Testes realizados
                    </h3>
                    {progress.quizHistory.length === 0 ? (
                      <p className="mt-2 text-sm text-white/60">
                        Ainda não concluiu nenhum teste. Escolha uma disciplina e realize os exercícios ou a avaliação final.
                      </p>
                    ) : (
                      <ul className="mt-3 divide-y divide-white/10 rounded-lg border border-white/12 bg-[#141417]">
                        {progress.quizHistory.slice(0, 6).map((attempt, idx) => (
                          <li
                            key={`${attempt.subjectKey}-${idx}`}
                            className="flex items-center justify-between px-4 py-3 text-sm"
                          >
                            <div>
                              <p className="font-medium text-white">
                                {attempt.subjectName}
                              </p>
                              <p className="text-xs text-white/60">
                                {attempt.grade}.ª Classe
                              </p>
                            </div>
                            <span className="font-semibold text-white tabular-nums">
                              {attempt.score}/{attempt.total}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {(completedCount > 0 ||
                    progress.quizHistory.length > 0 ||
                    diagnosticReport.totalAnswered > 0) && (
                    <div className="border-t border-white/10 pt-4">
                      {!confirmReset ? (
                        <button
                          type="button"
                          onClick={() => setConfirmReset(true)}
                          className="inline-flex items-center gap-2 text-xs font-medium text-[#FF4D4A] hover:underline cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Limpar histórico de progresso e diagnóstico</span>
                        </button>
                      ) : (
                        <div className="rounded-lg border border-[#E52421] bg-[#141417] p-4">
                          <p className="text-xs text-white/90">
                            Tem a certeza que pretende apagar todas as aulas concluídas, notas, diagnóstico e resultados?
                          </p>
                          <div className="mt-3 flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onResetProgress();
                                setConfirmReset(false);
                              }}
                              className="rounded-md bg-[#E52421] px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
                            >
                              Sim, apagar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmReset(false)}
                              className="rounded-md border border-white/20 px-3 py-1.5 text-xs font-medium text-white hover:border-white cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {openTab === 'history' && (
                <div className="space-y-5">
                  <div
                    role="tablist"
                    aria-label="Filtrar histórico"
                    className="grid grid-cols-4 gap-1 rounded-lg border border-white/10 bg-[#0B0B0D] p-1"
                  >
                    {(
                      [
                        { id: 'all', label: 'Tudo' },
                        { id: 'lessons', label: 'Matérias' },
                        { id: 'assessments', label: 'Provas' },
                        { id: 'ai', label: 'Prof. IA' },
                      ] as const
                    ).map((tab) => {
                      const active = historyFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setHistoryFilter(tab.id)}
                          className={`rounded-md px-2 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-[#E52421] text-white shadow-xs'
                              : 'text-white/70 hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {filteredHistory.length === 0 ? (
                    <div className="rounded-lg border border-white/12 bg-[#141417] p-6 text-center">
                      <History className="mx-auto h-6 w-6 text-white/40" />
                      <p className="mt-3 text-sm font-medium text-white">
                        Sem registos nesta categoria
                      </p>
                      <p className="mt-1.5 text-xs text-white/60 leading-relaxed">
                        Sempre que estudar uma matéria, concluir uma prova ou tirar dúvidas com o Professor SABER, o registo aparece aqui.
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-white/10 rounded-lg border border-white/12 bg-[#141417]">
                      {filteredHistory.map((item) => {
                        const canNavigate = Boolean(item.grade && item.subjectId);
                        const timeLabel = formatHistoryTimestamp(item.timestampIso);

                        return (
                          <li key={item.id}>
                            {canNavigate ? (
                              <button
                                type="button"
                                onClick={() => {
                                  onNavigateToLesson(
                                    item.grade!,
                                    item.subjectId!,
                                    item.lessonId,
                                    item.startQuiz,
                                  );
                                  onClose();
                                }}
                                className="group flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.04] cursor-pointer"
                              >
                                <div className="flex min-w-0 items-start gap-2.5">
                                  <span className="mt-0.5">
                                    {renderHistoryIcon(item.type)}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-white group-hover:text-[#FF4D4A] transition-colors">
                                      {item.title}
                                    </p>
                                    <p className="mt-0.5 text-xs text-white/60 tabular-nums">
                                      {historyTypeLabel(item.type)} · {item.subtitle}
                                      {timeLabel ? ` · ${timeLabel}` : ''}
                                    </p>
                                    {item.detail && (
                                      <p className="mt-1 line-clamp-2 text-xs text-white/75">
                                        {item.detail}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-white/40 group-hover:text-[#FF4D4A]" />
                              </button>
                            ) : (
                              <div className="flex items-start gap-2.5 px-4 py-3.5">
                                <span className="mt-0.5">
                                  {renderHistoryIcon(item.type)}
                                </span>
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-white">
                                    {item.title}
                                  </p>
                                  <p className="mt-0.5 text-xs text-white/60 tabular-nums">
                                    {historyTypeLabel(item.type)} · {item.subtitle}
                                    {timeLabel ? ` · ${timeLabel}` : ''}
                                  </p>
                                  {item.detail && (
                                    <p className="mt-1 line-clamp-3 text-xs text-white/75">
                                      {item.detail}
                                    </p>
                                  )}
                                </div>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {mergedHistory.length > 0 && (
                    <div className="border-t border-white/10 pt-4">
                      {!confirmClearHistory ? (
                        <button
                          type="button"
                          onClick={() => setConfirmClearHistory(true)}
                          className="inline-flex items-center gap-2 text-xs font-medium text-[#FF4D4A] hover:underline cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Limpar histórico de atividades</span>
                        </button>
                      ) : (
                        <div className="rounded-lg border border-[#E52421] bg-[#141417] p-4">
                          <p className="text-xs text-white/90">
                            Pretende limpar a lista de atividades do histórico? As aulas concluídas e notas guardadas não serão apagadas.
                          </p>
                          <div className="mt-3 flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onClearHistory();
                                setConfirmClearHistory(false);
                              }}
                              className="rounded-md bg-[#E52421] px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
                            >
                              Sim, limpar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmClearHistory(false)}
                              className="rounded-md border border-white/20 px-3 py-1.5 text-xs font-medium text-white hover:border-white cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {openTab === 'bookmarks' && (
                <div>
                  {bookmarkedDetails.length === 0 ? (
                    <div className="rounded-lg border border-white/12 bg-[#141417] p-6 text-center">
                      <Bookmark className="mx-auto h-6 w-6 text-white/40" />
                      <p className="mt-3 text-sm font-medium text-white">
                        Nenhuma aula guardada ainda
                      </p>
                      <p className="mt-1 text-xs text-white/60 leading-relaxed">
                        Ao abrir um conteúdo, clique em &ldquo;Guardar&rdquo; ou escreva anotações pessoais para encontrá-las rapidamente aqui.
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {bookmarkedDetails.map((item) => (
                        <li key={item.lessonId}>
                          <button
                            type="button"
                            onClick={() => {
                              onNavigateToLesson(
                                item.grade,
                                item.subjectId,
                                item.lessonId,
                              );
                              onClose();
                            }}
                            className="flex w-full items-center justify-between gap-3 rounded-lg border border-white/12 bg-[#141417] p-4 text-left transition-colors hover:border-[#E52421] cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-white">
                                {item.lessonTitle}
                              </p>
                              <p className="mt-0.5 text-xs text-white/60">
                                {item.gradeLabel} · {item.subjectName}
                                {item.hasNote && ' · Com notas'}
                              </p>
                            </div>
                            <ArrowRight className="h-4 w-4 shrink-0 text-[#FF4D4A]" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {openTab === 'quiz' && (
                <div className="space-y-5">
                  <p className="text-sm text-white/75 leading-relaxed">
                    Escolha a sua classe e realize uma prova com correção automática em qualquer disciplina.
                  </p>

                  <div>
                    <label
                      htmlFor="quiz-grade-select"
                      className="block text-xs font-semibold text-white"
                    >
                      Classe
                    </label>
                    <select
                      id="quiz-grade-select"
                      value={quizGrade}
                      onChange={(e) => setQuizGrade(Number(e.target.value))}
                      className="mt-1.5 h-11 w-full rounded-lg border border-white/15 bg-[#0B0B0D] px-3 text-sm text-white focus:border-[#E52421] focus:outline-none"
                    >
                      {curriculum.map((level) => (
                        <option key={level.grade} value={level.grade}>
                          {level.label} — {level.cycleLabel}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-white">
                      Disciplinas da {selectedQuizGrade.label}
                    </p>
                    {selectedQuizGrade.subjects.map((subj) => (
                      <button
                        key={subj.id}
                        type="button"
                        onClick={() => {
                          onNavigateToLesson(
                            selectedQuizGrade.grade,
                            subj.id,
                            undefined,
                            true,
                          );
                          onClose();
                        }}
                        className="flex w-full items-center justify-between rounded-lg border border-white/12 bg-[#141417] px-4 py-3 text-left text-sm transition-colors hover:border-[#E52421] cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5 font-medium text-white">
                          <GraduationCap className="h-4 w-4 text-[#FF4D4A]" />
                          <span>{subj.name}</span>
                        </span>
                        <ArrowRight className="h-4 w-4 text-white/50" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {openTab === 'about' && (
                <div className="space-y-5 text-sm text-white/80 leading-relaxed">
                  {!emblemError && (
                    <div className="flex items-center gap-4 rounded-lg border border-white/10 bg-[#141417] p-4">
                      <img
                        src="/assets/aistudio/image_ad9e0789.png"
                        alt="Insígnia da República de Angola"
                        referrerPolicy="no-referrer"
                        onError={() => setEmblemError(true)}
                        className="h-14 w-auto shrink-0 object-contain"
                      />
                      <div>
                        <p className="font-display text-sm font-bold text-white">
                          SABER ANGOLA
                        </p>
                        <p className="mt-0.5 text-xs text-white/65">
                          Aprendizagem Gratuita · 1.ª à 12.ª Classe
                        </p>
                      </div>
                    </div>
                  )}

                  <p>
                    O <strong className="text-white">SABER ANGOLA</strong> é uma plataforma educativa gratuita criada para apoiar os estudantes angolanos da 1.ª à 12.ª classe, organizada em Classes, Disciplinas, Matérias, Exercícios, Provas e Professor IA.
                  </p>

                  <div className="space-y-3 border-t border-white/10 pt-4">
                    <div>
                      <h3 className="font-display font-semibold text-white">
                        Matérias com explicação, exemplos e resumo
                      </h3>
                      <p className="mt-1 text-xs text-white/65">
                        Cada tema apresenta explicações simples e claras, conceitos importantes, exemplos resolvidos passo a passo e resumo objetivo por trimestre.
                      </p>
                    </div>

                    <div>
                      <h3 className="font-display font-semibold text-white">
                        Exercícios e Provas com correção automática
                      </h3>
                      <p className="mt-1 text-xs text-white/65">
                        Os exercícios e provas corrigem automaticamente cada resposta e explicam o raciocínio correto para o estudante aprender com segurança.
                      </p>
                    </div>

                    <div>
                      <h3 className="font-display font-semibold text-white">
                        Professor IA
                      </h3>
                      <p className="mt-1 text-xs text-white/65">
                        Um professor digital disponível gratuitamente para explicar a matéria de forma simples e adequada à classe do aluno, tendo como referência os programas curriculares e manuais escolares angolanos.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-lg border border-[#E52421]/30 bg-[#141417] p-4 text-xs text-white/90">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4D4A]" />
                    <span>
                      Todas as matérias, exercícios, provas e explicações do Professor IA são gratuitos para todos os estudantes.
                    </span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
