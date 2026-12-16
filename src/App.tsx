import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AuthGate } from './components/AuthGate';
import { GradeGrid } from './components/GradeGrid';
import { Header, type DrawerTab } from './components/Header';
import { HeroSearch } from './components/HeroSearch';
import { HistorySection } from './components/HistorySection';
import { LessonWorkspace } from './components/LessonWorkspace';
import { ProfessorSaberWidget } from './components/ProfessorSaberWidget';
import { QuizAngolano } from './components/QuizAngolano';
import { StudentProgressPanel } from './components/StudentProgressPanel';
import { StudyDrawer } from './components/StudyDrawer';
import { SubjectList } from './components/SubjectList';
import {
  CURRICULUM,
  applyContentOverrides,
  type SearchHit,
} from './data/curriculum';
import type {
  AssessmentRecord,
  AuthUser,
  ContentOverrides,
  DifficultyLevel,
  QuestionOutcome,
  StudyHistoryEntry,
  StudyProgressState,
} from './types/study';
import { buildMergedHistory } from './utils/history';

const DEFAULT_PROGRESS: StudyProgressState = {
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
};

export default function App() {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const [contentOverrides, setContentOverrides] =
    useState<ContentOverrides>(EMPTY_OVERRIDES);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | undefined>(undefined);
  const [startInQuizMode, setStartInQuizMode] = useState(false);
  const [initialWorkspaceSection, setInitialWorkspaceSection] = useState<
    'materias' | 'exercicios' | 'provas' | undefined
  >(undefined);
  const [initialDifficultyFilter, setInitialDifficultyFilter] = useState<
    'todos' | DifficultyLevel
  >('todos');
  const [navVersion, setNavVersion] = useState(0);
  const [activeAppView, setActiveAppView] = useState<
    'study' | 'quiz-angolano' | 'progress-panel'
  >('study');
  const [drawerTab, setDrawerTab] = useState<DrawerTab | null>(null);
  const [progress, setProgress] = useState<StudyProgressState>(DEFAULT_PROGRESS);
  const skipNextSyncRef = useRef(true);

  useEffect(() => {
    if (!authToken) return;
    let active = true;
    fetch('/api/curriculum', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => {
        if (res.status === 401) {
          handleSessionExpired();
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then((data: { overrides?: ContentOverrides } | null) => {
        if (active && data?.overrides) {
          setContentOverrides(data.overrides);
        }
      })
      .catch(() => {
        // Ignore transient curriculum fetch errors
      });

    return () => {
      active = false;
    };
  }, [authToken, authUser?.role]);

  useEffect(() => {
    if (!authToken) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      fetch('/api/progress', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ progress }),
      }).catch(() => {
        // Ignore transient network errors
      });
    }, 600);

    return () => window.clearTimeout(timer);
  }, [progress, authToken]);

  const effectiveCurriculum = useMemo(
    () =>
      applyContentOverrides(CURRICULUM, contentOverrides, {
        includeUnapproved: false,
      }),
    [contentOverrides],
  );

  const activeGradeLevel = useMemo(
    () => effectiveCurriculum.find((g) => g.grade === selectedGrade) ?? null,
    [effectiveCurriculum, selectedGrade],
  );

  const activeSubject = useMemo(
    () =>
      activeGradeLevel?.subjects.find((s) => s.id === selectedSubjectId) ?? null,
    [activeGradeLevel, selectedSubjectId],
  );

  const activeLesson = useMemo(
    () =>
      activeSubject?.lessons.find((l) => l.id === selectedLessonId) ??
      activeSubject?.lessons[0] ??
      null,
    [activeSubject, selectedLessonId],
  );

  const mergedHistoryCount = useMemo(
    () => buildMergedHistory(progress).length,
    [progress],
  );

  const handleAuthenticated = (
    token: string,
    user: AuthUser,
    loadedProgress: StudyProgressState,
  ) => {
    skipNextSyncRef.current = true;
    setSessionNotice(null);
    setAuthToken(token);
    setAuthUser(user);
    setProgress(loadedProgress);
    setSelectedGrade(user.preferredGrade ?? null);
    setSelectedSubjectId(null);
    setSelectedLessonId(undefined);
    setStartInQuizMode(false);
    setInitialWorkspaceSection(undefined);
    setInitialDifficultyFilter('todos');
    setActiveAppView('study');
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSessionExpired = () => {
    setAuthToken(null);
    setAuthUser(null);
    setContentOverrides(EMPTY_OVERRIDES);
    setActiveAppView('study');
    setDrawerTab(null);
    setSessionNotice('A sua sessão expirou. Inicie sessão novamente para continuar.');
  };

  const handleLogout = () => {
    setAuthToken(null);
    setAuthUser(null);
    setSessionNotice(null);
    setContentOverrides(EMPTY_OVERRIDES);
    setProgress(DEFAULT_PROGRESS);
    setSelectedGrade(null);
    setSelectedSubjectId(null);
    setSelectedLessonId(undefined);
    setStartInQuizMode(false);
    setInitialWorkspaceSection(undefined);
    setInitialDifficultyFilter('todos');
    setActiveAppView('study');
    setDrawerTab(null);
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    setActiveAppView('study');
    setSearchQuery('');
    setSelectedGrade(null);
    setSelectedSubjectId(null);
    setSelectedLessonId(undefined);
    setStartInQuizMode(false);
    setInitialWorkspaceSection(undefined);
    setInitialDifficultyFilter('todos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenQuizAngolano = () => {
    setActiveAppView('quiz-angolano');
    setDrawerTab(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProgressPanel = () => {
    setActiveAppView('progress-panel');
    setDrawerTab(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectGrade = (grade: number) => {
    setActiveAppView('study');
    setSelectedGrade(grade);
    setSelectedSubjectId(null);
    setSelectedLessonId(undefined);
    setStartInQuizMode(false);
    setInitialWorkspaceSection(undefined);
    setInitialDifficultyFilter('todos');
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const appendHistory = (
    prevList: StudyHistoryEntry[] | undefined,
    entry: Omit<StudyHistoryEntry, 'id' | 'timestampIso'>,
  ): StudyHistoryEntry[] => {
    const timestampIso = new Date().toISOString();
    const todayPrefix = timestampIso.slice(0, 10);
    const baseList = prevList ?? [];

    // Avoid duplicating repeated visits to the exact same lesson on the same day
    const filtered =
      entry.type === 'lesson' && entry.lessonId
        ? baseList.filter(
            (item) =>
              !(
                item.type === 'lesson' &&
                item.lessonId === entry.lessonId &&
                item.timestampIso.slice(0, 10) === todayPrefix
              ),
          )
        : baseList;

    const created: StudyHistoryEntry = {
      ...entry,
      id: `${entry.type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestampIso,
    };

    return [created, ...filtered].slice(0, 80);
  };

  const handleSelectSubject = (subjectId: string, lessonId?: string, quiz = false) => {
    const level = effectiveCurriculum.find((g) => g.grade === selectedGrade);
    const subj = level?.subjects.find((s) => s.id === subjectId);
    const resolvedLesson =
      subj?.lessons.find((l) => l.id === lessonId) ?? subj?.lessons[0];
    const resolvedLessonId = resolvedLesson?.id;

    setSelectedSubjectId(subjectId);
    setSelectedLessonId(resolvedLessonId);
    setStartInQuizMode(quiz);
    setInitialWorkspaceSection(quiz ? 'provas' : undefined);
    setInitialDifficultyFilter('todos');
    setNavVersion((v) => v + 1);
    setSearchQuery('');
    if (selectedGrade !== null) {
      setProgress((prev) => ({
        ...prev,
        studyHistory:
          level && subj && resolvedLesson
            ? appendHistory(prev.studyHistory, {
                type: 'lesson',
                title: resolvedLesson.title,
                subtitle: `${level.label} · ${subj.name} · ${resolvedLesson.trimester}.º Trim.`,
                grade: level.grade,
                subjectId: subj.id,
                lessonId: resolvedLesson.id,
              })
            : prev.studyHistory,
        lastVisited: {
          grade: selectedGrade,
          subjectId,
          lessonId: resolvedLessonId,
        },
      }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateDirect = (
    grade: number,
    subjectId: string,
    lessonId?: string,
    quiz = false,
    section?: 'materias' | 'exercicios' | 'provas',
    difficulty: 'todos' | DifficultyLevel = 'todos',
  ) => {
    const level = effectiveCurriculum.find((g) => g.grade === grade);
    const subj = level?.subjects.find((s) => s.id === subjectId);
    const resolvedLesson =
      subj?.lessons.find((l) => l.id === lessonId) ?? subj?.lessons[0];
    const resolvedLessonId = resolvedLesson?.id;

    setSelectedGrade(grade);
    setSelectedSubjectId(subjectId);
    setSelectedLessonId(resolvedLessonId);
    setStartInQuizMode(quiz || section === 'provas');
    setInitialWorkspaceSection(section ?? (quiz ? 'provas' : 'materias'));
    setInitialDifficultyFilter(difficulty);
    setActiveAppView('study');
    setNavVersion((v) => v + 1);
    setSearchQuery('');
    setProgress((prev) => ({
      ...prev,
      studyHistory:
        level && subj && resolvedLesson && !quiz && section !== 'provas'
          ? appendHistory(prev.studyHistory, {
              type: 'lesson',
              title: resolvedLesson.title,
              subtitle: `${level.label} · ${subj.name} · ${resolvedLesson.trimester}.º Trim.`,
              grade: level.grade,
              subjectId: subj.id,
              lessonId: resolvedLesson.id,
            })
          : prev.studyHistory,
      lastVisited: { grade, subjectId, lessonId: resolvedLessonId },
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchHit = (hit: SearchHit) => {
    if (hit.type === 'grade') {
      handleSelectGrade(hit.grade);
      return;
    }
    if (hit.subjectId) {
      handleNavigateDirect(hit.grade, hit.subjectId, hit.lessonId);
    }
  };

  const handleLessonChange = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    if (selectedGrade !== null && selectedSubjectId !== null) {
      const level = effectiveCurriculum.find((g) => g.grade === selectedGrade);
      const subj = level?.subjects.find((s) => s.id === selectedSubjectId);
      const lesson = subj?.lessons.find((l) => l.id === lessonId);

      setProgress((prev) => ({
        ...prev,
        studyHistory:
          level && subj && lesson
            ? appendHistory(prev.studyHistory, {
                type: 'lesson',
                title: lesson.title,
                subtitle: `${level.label} · ${subj.name} · ${lesson.trimester}.º Trim.`,
                grade: level.grade,
                subjectId: subj.id,
                lessonId: lesson.id,
              })
            : prev.studyHistory,
        lastVisited: {
          grade: selectedGrade,
          subjectId: selectedSubjectId,
          lessonId,
        },
      }));
    }
  };

  const handleToggleComplete = (lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      let nextHistory = prev.studyHistory;

      if (!exists && activeGradeLevel && activeSubject) {
        const lesson = activeSubject.lessons.find((l) => l.id === lessonId);
        if (lesson) {
          nextHistory = appendHistory(prev.studyHistory, {
            type: 'completed',
            title: lesson.title,
            subtitle: `${activeGradeLevel.label} · ${activeSubject.name} · ${lesson.trimester}.º Trim.`,
            grade: activeGradeLevel.grade,
            subjectId: activeSubject.id,
            lessonId: lesson.id,
          });
        }
      }

      return {
        ...prev,
        completedLessons: exists
          ? prev.completedLessons.filter((id) => id !== lessonId)
          : [...prev.completedLessons, lessonId],
        studyHistory: nextHistory,
      };
    });
  };

  const handleToggleBookmark = (lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedLessons.includes(lessonId);
      return {
        ...prev,
        bookmarkedLessons: exists
          ? prev.bookmarkedLessons.filter((id) => id !== lessonId)
          : [...prev.bookmarkedLessons, lessonId],
      };
    });
  };

  const handleSaveNote = (lessonId: string, note: string) => {
    setProgress((prev) => ({
      ...prev,
      notesByLesson: {
        ...prev.notesByLesson,
        [lessonId]: note,
      },
    }));
  };

  const handleRecordQuiz = (score: number, total: number) => {
    if (!activeGradeLevel || !activeSubject) return;
    setProgress((prev) => ({
      ...prev,
      quizHistory: [
        {
          subjectKey: activeSubject.id,
          grade: activeGradeLevel.grade,
          subjectName: activeSubject.name,
          score,
          total,
          dateIso: new Date().toISOString(),
        },
        ...prev.quizHistory,
      ].slice(0, 20),
    }));
  };

  const handleRecordQuestionOutcome = (outcome: QuestionOutcome) => {
    setProgress((prev) => ({
      ...prev,
      questionOutcomes: {
        ...(prev.questionOutcomes ?? {}),
        [outcome.questionId]: outcome,
      },
    }));
  };

  const handleRecordAssessment = (record: AssessmentRecord) => {
    setProgress((prev) => {
      const nextProgress: StudyProgressState = {
        ...prev,
        assessmentHistory: [record, ...(prev.assessmentHistory ?? [])].slice(0, 40),
        studyHistory: appendHistory(prev.studyHistory, {
          type: 'assessment',
          title: record.lessonTitle
            ? `Prova de ${record.subjectName} — ${record.lessonTitle}`
            : `Prova de ${record.subjectName}`,
          subtitle: `${record.grade}.ª Classe${record.trimester ? ` · ${record.trimester}.º Trim.` : ''}`,
          detail: `Resultado: ${record.score}/${record.total} (${record.masteryPct}%)`,
          grade: record.grade,
          subjectId: record.subjectId,
          lessonId: record.lessonId,
          startQuiz: true,
        }),
      };

      if (authToken) {
        void fetch('/api/progress', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ progress: nextProgress }),
        }).then((res) => {
          if (res.status === 401) {
            handleSessionExpired();
          }
        }).catch(() => {
          // Debounced sync will retry if transient network issue
        });
      }

      return nextProgress;
    });
  };

  const handleRecordAiInteraction = (entry: {
    question: string;
    answer: string;
    grade?: number;
    subjectId?: string;
    subjectName?: string;
    lessonId?: string;
    lessonTitle?: string;
  }) => {
    const contextParts = [
      entry.grade ? `${entry.grade}.ª Classe` : '1.ª à 12.ª Classe',
      entry.subjectName,
      entry.lessonTitle,
    ].filter(Boolean);

    const summarySnippet = entry.answer.trim().replace(/\s+/g, ' ').slice(0, 160);

    setProgress((prev) => ({
      ...prev,
      studyHistory: appendHistory(prev.studyHistory, {
        type: 'ai',
        title: entry.question,
        subtitle: contextParts.join(' · '),
        detail: summarySnippet
          ? entry.answer.trim().length > 160
            ? `${summarySnippet}...`
            : summarySnippet
          : undefined,
        grade: entry.grade,
        subjectId: entry.subjectId,
        lessonId: entry.lessonId,
      }),
    }));
  };

  const handleClearHistory = () => {
    setProgress((prev) => ({
      ...prev,
      studyHistory: [],
      historyClearedAt: new Date().toISOString(),
    }));
  };

  const handleResetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
  };

  if (!authToken || !authUser) {
    return (
      <MotionConfig reducedMotion="user">
        <AuthGate
          initialNotice={sessionNotice}
          onAuthenticated={handleAuthenticated}
        />
      </MotionConfig>
    );
  }

  const isQuizAngolano = activeAppView === 'quiz-angolano';
  const isProgressPanel = activeAppView === 'progress-panel';
  const isStudyView = activeAppView === 'study';
  const isHome = isStudyView && !activeGradeLevel && !activeSubject;
  const viewKey = isQuizAngolano
    ? 'quiz-angolano'
    : isProgressPanel
      ? 'progress-panel'
      : activeSubject
        ? `subject-${activeSubject.id}`
        : activeGradeLevel
          ? `grade-${activeGradeLevel.grade}`
          : 'home';

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[#0B0B0D] text-white">
        <Header
          user={authUser}
          onGoHome={handleGoHome}
          onOpenDrawer={(tab) => setDrawerTab(tab)}
          onOpenProgressPanel={handleOpenProgressPanel}
          isProgressPanelActive={isProgressPanel}
          onOpenQuizAngolano={handleOpenQuizAngolano}
          isQuizAngolanoActive={isQuizAngolano}
          onLogout={handleLogout}
          completedCount={progress.completedLessons.length}
          bookmarkedCount={progress.bookmarkedLessons.length}
          historyCount={mergedHistoryCount}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            {isQuizAngolano && (
              <motion.div
                key={viewKey}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <QuizAngolano onBackToStudy={() => setActiveAppView('study')} />
              </motion.div>
            )}

            {isProgressPanel && (
              <motion.div
                key={viewKey}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <StudentProgressPanel
                  user={authUser}
                  curriculum={effectiveCurriculum}
                  progress={progress}
                  onBackToStudy={handleGoHome}
                  onNavigateToContent={(
                    grade,
                    subjectId,
                    lessonId,
                    section,
                    difficulty,
                  ) =>
                    handleNavigateDirect(
                      grade,
                      subjectId,
                      lessonId,
                      section === 'provas',
                      section,
                      difficulty,
                    )
                  }
                  onOpenExamSelector={() => setDrawerTab('quiz')}
                />
              </motion.div>
            )}

            {isHome && (
              <motion.div
                key={viewKey}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <HeroSearch
                  curriculum={effectiveCurriculum}
                  query={searchQuery}
                  onQueryChange={setSearchQuery}
                  onSelectHit={handleSearchHit}
                />
                <GradeGrid
                  curriculum={effectiveCurriculum}
                  selectedGrade={selectedGrade}
                  onSelectGrade={handleSelectGrade}
                  completedLessons={progress.completedLessons}
                />
                <HistorySection
                  progress={progress}
                  onNavigateToEntry={(entry) => {
                    if (entry.grade && entry.subjectId) {
                      handleNavigateDirect(
                        entry.grade,
                        entry.subjectId,
                        entry.lessonId,
                        entry.startQuiz,
                      );
                    }
                  }}
                  onOpenFullHistory={() => setDrawerTab('history')}
                />
              </motion.div>
            )}

            {isStudyView && activeGradeLevel && !activeSubject && (
              <motion.div
                key={viewKey}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <HeroSearch
                  curriculum={effectiveCurriculum}
                  query={searchQuery}
                  onQueryChange={setSearchQuery}
                  onSelectHit={handleSearchHit}
                  compact
                />
                <SubjectList
                  gradeLevel={activeGradeLevel}
                  completedLessons={progress.completedLessons}
                  onBackToGrades={handleGoHome}
                  onSelectSubject={(subject) => handleSelectSubject(subject.id)}
                />
              </motion.div>
            )}

            {isStudyView && activeGradeLevel && activeSubject && (
              <motion.div
                key={viewKey}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <LessonWorkspace
                  key={`${activeSubject.id}-${navVersion}`}
                  authToken={authToken}
                  gradeLevel={activeGradeLevel}
                  subject={activeSubject}
                  initialLessonId={selectedLessonId}
                  initialQuizMode={startInQuizMode}
                  initialSection={initialWorkspaceSection}
                  initialDifficultyFilter={initialDifficultyFilter}
                  completedLessons={progress.completedLessons}
                  bookmarkedLessons={progress.bookmarkedLessons}
                  notesByLesson={progress.notesByLesson}
                  onBackToSubjects={() => {
                    setSelectedSubjectId(null);
                    setSelectedLessonId(undefined);
                    setStartInQuizMode(false);
                    setInitialWorkspaceSection(undefined);
                    setInitialDifficultyFilter('todos');
                  }}
                  onLessonChange={handleLessonChange}
                  onToggleComplete={handleToggleComplete}
                  onToggleBookmark={handleToggleBookmark}
                  onSaveNote={handleSaveNote}
                  onRecordQuiz={handleRecordQuiz}
                  onRecordQuestionOutcome={handleRecordQuestionOutcome}
                  onRecordAssessment={handleRecordAssessment}
                  onRecordAiInteraction={handleRecordAiInteraction}
                  onOpenDiagnostics={handleOpenProgressPanel}
                  onSessionExpired={handleSessionExpired}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="border-t border-white/10 py-6">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-white/55">
            <span>SABER ANGOLA</span>
            <span>Acesso gratuito · 1.ª à 12.ª Classe</span>
          </div>
        </footer>

        <StudyDrawer
          curriculum={effectiveCurriculum}
          openTab={drawerTab}
          progress={progress}
          onClose={() => setDrawerTab(null)}
          onSwitchTab={(tab) => setDrawerTab(tab)}
          onNavigateToLesson={handleNavigateDirect}
          onResetProgress={handleResetProgress}
          onClearHistory={handleClearHistory}
        />

        <ProfessorSaberWidget
          authToken={authToken}
          activeGrade={isStudyView ? activeGradeLevel : null}
          activeSubject={isStudyView ? activeSubject : null}
          activeLesson={isStudyView ? activeLesson : null}
          onRecordAiInteraction={handleRecordAiInteraction}
          onSessionExpired={handleSessionExpired}
        />
      </div>
    </MotionConfig>
  );
}
