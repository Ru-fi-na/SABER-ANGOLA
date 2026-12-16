import type {
  AssessmentRecord,
  DifficultyLevel,
  GradeLevel,
  StudyProgressState,
  Trimester,
} from '../types/study.ts';

export interface ExamGradeEntry extends AssessmentRecord {
  gradeLabel: string;
  scale20: number;
  statusLabel: 'Excelente' | 'Bom' | 'Suficiente' | 'Precisa reforço';
}

export interface SubjectDifficultyInsight {
  grade: number;
  gradeLabel: string;
  subjectId: string;
  subjectName: string;
  examsCount: number;
  examAvgPct: number | null;
  exerciseTotal: number;
  exerciseCorrect: number;
  exercisePct: number | null;
  combinedPct: number;
  scale20: number;
  wrongCount: number;
  hasDifficulty: boolean;
  statusLabel: 'Com dificuldade' | 'A consolidar' | 'Bom domínio';
  weakTopics: string[];
}

export interface ContentReviewRecommendation {
  grade: number;
  gradeLabel: string;
  subjectId: string;
  subjectName: string;
  trimester: Trimester;
  lessonId: string;
  lessonTitle: string;
  conceptTag: string;
  wrongCount: number;
  totalCount: number;
  accuracyPct: number;
  reason: string;
}

export interface ExerciseRecommendation {
  grade: number;
  gradeLabel: string;
  subjectId: string;
  subjectName: string;
  trimester: Trimester;
  lessonId: string;
  lessonTitle: string;
  recommendedDifficulty: DifficultyLevel;
  recommendedDifficultyLabel: string;
  availableExercises: number;
  errorCount: number;
  weakConcepts: string[];
  reason: string;
}

export interface TrimesterSubjectProgress {
  trimester: Trimester;
  label: string;
  totalLessons: number;
  completedLessons: number;
  completionPct: number;
  answeredCount: number;
  correctCount: number;
  accuracyPct: number | null;
  examsCount: number;
  examAvgPct: number | null;
  firstLessonId?: string;
}

export interface SubjectTrimesterProgressRow {
  grade: number;
  gradeLabel: string;
  subjectId: string;
  subjectName: string;
  totalLessons: number;
  completedLessons: number;
  completionPct: number;
  examAvgPct: number | null;
  trimesters: [
    TrimesterSubjectProgress,
    TrimesterSubjectProgress,
    TrimesterSubjectProgress,
  ];
}

export interface StudentProgressAnalytics {
  totalExams: number;
  averageExamPct: number;
  averageGrade20: number;
  totalExercisesAnswered: number;
  exerciseAccuracyPct: number;
  completedLessonsCount: number;
  examsNewestFirst: ExamGradeEntry[];
  examsChronological: ExamGradeEntry[];
  scoreTrendDelta: number | null;
  subjectInsights: SubjectDifficultyInsight[];
  strugglingSubjects: SubjectDifficultyInsight[];
  reviewContents: ContentReviewRecommendation[];
  recommendedExercises: ExerciseRecommendation[];
  subjectTrimesterRows: SubjectTrimesterProgressRow[];
  studiedGrades: number[];
}

export function pctToScale20(pct: number): number {
  return Math.round(((Math.max(0, Math.min(100, pct)) / 100) * 20) * 10) / 10;
}

export function formatScale20(value: number): string {
  return value.toFixed(1).replace('.', ',');
}

function examStatusLabel(pct: number): ExamGradeEntry['statusLabel'] {
  if (pct >= 80) return 'Excelente';
  if (pct >= 65) return 'Bom';
  if (pct >= 50) return 'Suficiente';
  return 'Precisa reforço';
}

const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  facil: 'Fácil',
  medio: 'Médio',
  dificil: 'Difícil',
};

export function buildStudentProgressAnalytics(
  progress: StudyProgressState,
  curriculum: GradeLevel[],
  preferredGrade?: number,
): StudentProgressAnalytics {
  const rawAssessments = progress.assessmentHistory ?? [];
  const outcomes = Object.values(progress.questionOutcomes ?? {});

  // Merge any legacy quizHistory records not already represented in assessmentHistory
  const mergedRawAssessments: AssessmentRecord[] = [...rawAssessments];
  for (const legacy of progress.quizHistory ?? []) {
    const alreadyExists = mergedRawAssessments.some(
      (a) =>
        a.grade === legacy.grade &&
        a.subjectId === legacy.subjectKey &&
        Math.abs(new Date(a.dateIso).getTime() - new Date(legacy.dateIso).getTime()) < 5000,
    );
    if (!alreadyExists) {
      mergedRawAssessments.push({
        id: `legacy-${legacy.subjectKey}-${legacy.dateIso}`,
        grade: legacy.grade,
        subjectId: legacy.subjectKey,
        subjectName: legacy.subjectName,
        scope: 'disciplina',
        score: legacy.score,
        total: legacy.total,
        masteryPct: Math.round((legacy.score / Math.max(1, legacy.total)) * 100),
        weakConcepts: [],
        dateIso: legacy.dateIso,
      });
    }
  }

  const gradeLabelMap = new Map<number, string>();
  for (const g of curriculum) {
    gradeLabelMap.set(g.grade, g.label);
  }

  const examsNewestFirst: ExamGradeEntry[] = [...mergedRawAssessments]
    .sort((a, b) => new Date(b.dateIso).getTime() - new Date(a.dateIso).getTime())
    .map((item) => ({
      ...item,
      gradeLabel: gradeLabelMap.get(item.grade) ?? `${item.grade}.ª Classe`,
      scale20: pctToScale20(item.masteryPct),
      statusLabel: examStatusLabel(item.masteryPct),
    }));

  const examsChronological = [...examsNewestFirst].reverse();

  const totalExams = examsNewestFirst.length;
  const averageExamPct =
    totalExams > 0
      ? Math.round(
          examsNewestFirst.reduce((sum, item) => sum + item.masteryPct, 0) /
            totalExams,
        )
      : 0;
  const averageGrade20 = pctToScale20(averageExamPct);

  const totalExercisesAnswered = outcomes.length;
  const totalExercisesCorrect = outcomes.filter((o) => o.correct).length;
  const exerciseAccuracyPct =
    totalExercisesAnswered > 0
      ? Math.round((totalExercisesCorrect / totalExercisesAnswered) * 100)
      : 0;

  // Score evolution delta comparing latest exam vs first (or previous) exam
  let scoreTrendDelta: number | null = null;
  if (examsChronological.length >= 2) {
    const firstPct = examsChronological[0].masteryPct;
    const latestPct = examsChronological[examsChronological.length - 1].masteryPct;
    scoreTrendDelta = latestPct - firstPct;
  }

  // Aggregate subject insights from BOTH exams and exercises
  const subjectKeySet = new Set<string>();
  for (const exam of examsNewestFirst) {
    subjectKeySet.add(`${exam.grade}:${exam.subjectId}`);
  }
  for (const o of outcomes) {
    subjectKeySet.add(`${o.grade}:${o.subjectId}`);
  }

  const subjectInsights: SubjectDifficultyInsight[] = [];

  for (const sKey of subjectKeySet) {
    const [gradeStr, subjectId] = sKey.split(':');
    const gradeNum = Number(gradeStr);
    const gradeObj = curriculum.find((g) => g.grade === gradeNum);
    const subjObj = gradeObj?.subjects.find((s) => s.id === subjectId);

    const subjExams = examsNewestFirst.filter(
      (e) => e.grade === gradeNum && e.subjectId === subjectId,
    );
    const subjOutcomes = outcomes.filter(
      (o) => o.grade === gradeNum && o.subjectId === subjectId,
    );

    const subjectName =
      subjObj?.name ??
      subjExams[0]?.subjectName ??
      subjOutcomes[0]?.subjectName ??
      subjectId;

    const examsCount = subjExams.length;
    const examAvgPct =
      examsCount > 0
        ? Math.round(
            subjExams.reduce((acc, e) => acc + e.masteryPct, 0) / examsCount,
          )
        : null;

    const exerciseTotal = subjOutcomes.length;
    const exerciseCorrect = subjOutcomes.filter((o) => o.correct).length;
    const exercisePct =
      exerciseTotal > 0 ? Math.round((exerciseCorrect / exerciseTotal) * 100) : null;
    const wrongCount = exerciseTotal - exerciseCorrect;

    // Combined score prioritizes exam average when both exist
    let combinedPct = 0;
    if (examAvgPct !== null && exercisePct !== null) {
      combinedPct = Math.round(examAvgPct * 0.65 + exercisePct * 0.35);
    } else if (examAvgPct !== null) {
      combinedPct = examAvgPct;
    } else if (exercisePct !== null) {
      combinedPct = exercisePct;
    }

    const weakTopicSet = new Set<string>();
    for (const o of subjOutcomes) {
      if (!o.correct) weakTopicSet.add(o.conceptTag || o.lessonTitle);
    }
    for (const e of subjExams) {
      if (e.masteryPct < 70) {
        for (const wc of e.weakConcepts ?? []) {
          weakTopicSet.add(wc);
        }
      }
    }

    const hasDifficulty =
      combinedPct < 60 ||
      (examAvgPct !== null && examAvgPct < 55) ||
      (wrongCount >= 2 && (exercisePct ?? 100) < 65);

    const statusLabel: SubjectDifficultyInsight['statusLabel'] = hasDifficulty
      ? 'Com dificuldade'
      : combinedPct < 75
        ? 'A consolidar'
        : 'Bom domínio';

    subjectInsights.push({
      grade: gradeNum,
      gradeLabel: gradeObj?.label ?? `${gradeNum}.ª Classe`,
      subjectId,
      subjectName,
      examsCount,
      examAvgPct,
      exerciseTotal,
      exerciseCorrect,
      exercisePct,
      combinedPct,
      scale20: pctToScale20(combinedPct),
      wrongCount,
      hasDifficulty,
      statusLabel,
      weakTopics: Array.from(weakTopicSet).slice(0, 4),
    });
  }

  subjectInsights.sort((a, b) => a.combinedPct - b.combinedPct || b.wrongCount - a.wrongCount);
  const strugglingSubjects = subjectInsights.filter((s) => s.hasDifficulty);

  // Content to review (by lesson + concept from wrong answers or weak exam concepts)
  const lessonReviewMap = new Map<
    string,
    {
      grade: number;
      gradeLabel: string;
      subjectId: string;
      subjectName: string;
      trimester: Trimester;
      lessonId: string;
      lessonTitle: string;
      conceptTag: string;
      wrongCount: number;
      totalCount: number;
    }
  >();

  for (const outcome of outcomes) {
    const key = `${outcome.grade}:${outcome.subjectId}:${outcome.lessonId}`;
    const existing = lessonReviewMap.get(key) ?? {
      grade: outcome.grade,
      gradeLabel: gradeLabelMap.get(outcome.grade) ?? `${outcome.grade}.ª Classe`,
      subjectId: outcome.subjectId,
      subjectName: outcome.subjectName,
      trimester: outcome.trimester,
      lessonId: outcome.lessonId,
      lessonTitle: outcome.lessonTitle,
      conceptTag: outcome.conceptTag || outcome.lessonTitle,
      wrongCount: 0,
      totalCount: 0,
    };
    existing.totalCount += 1;
    if (!outcome.correct) {
      existing.wrongCount += 1;
      if (outcome.conceptTag) {
        existing.conceptTag = outcome.conceptTag;
      }
    }
    lessonReviewMap.set(key, existing);
  }

  // Also include lessons tied to low-scoring exams even if outcome wasn't recorded individually
  for (const exam of examsNewestFirst) {
    if (exam.masteryPct >= 70) continue;
    const gradeObj = curriculum.find((g) => g.grade === exam.grade);
    const subjObj = gradeObj?.subjects.find((s) => s.id === exam.subjectId);
    if (!subjObj) continue;

    if (exam.lessonId) {
      const lesson = subjObj.lessons.find((l) => l.id === exam.lessonId);
      if (lesson) {
        const key = `${exam.grade}:${exam.subjectId}:${lesson.id}`;
        if (!lessonReviewMap.has(key)) {
          lessonReviewMap.set(key, {
            grade: exam.grade,
            gradeLabel: gradeObj?.label ?? `${exam.grade}.ª Classe`,
            subjectId: exam.subjectId,
            subjectName: subjObj.name,
            trimester: lesson.trimester,
            lessonId: lesson.id,
            lessonTitle: lesson.title,
            conceptTag: exam.weakConcepts[0] ?? lesson.title,
            wrongCount: Math.max(1, exam.total - exam.score),
            totalCount: Math.max(1, exam.total),
          });
        }
      }
    }
  }

  const reviewContents: ContentReviewRecommendation[] = Array.from(
    lessonReviewMap.values(),
  )
    .filter((item) => item.wrongCount > 0)
    .map((item) => {
      const accuracyPct = Math.round(
        ((item.totalCount - item.wrongCount) / Math.max(1, item.totalCount)) * 100,
      );
      return {
        ...item,
        accuracyPct,
        reason: `${item.wrongCount} ${item.wrongCount === 1 ? 'erro' : 'erros'} em ${item.totalCount} ${item.totalCount === 1 ? 'questão' : 'questões'} (${accuracyPct}% de acerto). Rever a explicação e os exemplos resolvidos.`,
      };
    })
    .sort((a, b) => a.accuracyPct - b.accuracyPct || b.wrongCount - a.wrongCount);

  // Recommended exercises mapped directly from mistakes
  const recommendedExercises: ExerciseRecommendation[] = [];
  for (const rev of reviewContents) {
    const gradeObj = curriculum.find((g) => g.grade === rev.grade);
    const subjObj = gradeObj?.subjects.find((s) => s.id === rev.subjectId);
    const lessonObj = subjObj?.lessons.find((l) => l.id === rev.lessonId);
    if (!lessonObj || lessonObj.questions.length === 0) continue;

    const failedOutcomes = outcomes.filter(
      (o) =>
        !o.correct &&
        o.grade === rev.grade &&
        o.subjectId === rev.subjectId &&
        o.lessonId === rev.lessonId,
    );

    let recommendedDifficulty: DifficultyLevel = 'facil';
    if (rev.accuracyPct >= 70) {
      recommendedDifficulty = 'dificil';
    } else if (rev.accuracyPct >= 45) {
      recommendedDifficulty = 'medio';
    }

    // Ensure the lesson actually has questions at that difficulty, else fallback
    const hasExactDiff = lessonObj.questions.some(
      (q) => (q.difficulty ?? 'medio') === recommendedDifficulty,
    );
    if (!hasExactDiff) {
      recommendedDifficulty = lessonObj.questions[0].difficulty ?? 'medio';
    }

    const weakConcepts = Array.from(
      new Set(
        failedOutcomes
          .map((o) => o.conceptTag || o.lessonTitle)
          .filter(Boolean),
      ),
    );

    recommendedExercises.push({
      grade: rev.grade,
      gradeLabel: rev.gradeLabel,
      subjectId: rev.subjectId,
      subjectName: rev.subjectName,
      trimester: rev.trimester,
      lessonId: rev.lessonId,
      lessonTitle: rev.lessonTitle,
      recommendedDifficulty,
      recommendedDifficultyLabel: DIFFICULTY_LABELS[recommendedDifficulty],
      availableExercises: lessonObj.questions.length,
      errorCount: rev.wrongCount,
      weakConcepts: weakConcepts.length > 0 ? weakConcepts : [rev.conceptTag],
      reason: `Baseado nos erros em "${rev.conceptTag}", pratique os exercícios de nível ${DIFFICULTY_LABELS[recommendedDifficulty]} para consolidar a matéria.`,
    });
  }

  // Studied grades detection for Trimester & Subject progress
  const studiedGradesSet = new Set<number>();
  if (preferredGrade && preferredGrade >= 1 && preferredGrade <= 12) {
    studiedGradesSet.add(preferredGrade);
  }
  if (progress.lastVisited?.grade) {
    studiedGradesSet.add(progress.lastVisited.grade);
  }
  for (const exam of examsNewestFirst) studiedGradesSet.add(exam.grade);
  for (const o of outcomes) studiedGradesSet.add(o.grade);
  for (const level of curriculum) {
    if (
      level.subjects.some((s) =>
        s.lessons.some((l) => progress.completedLessons.includes(l.id)),
      )
    ) {
      studiedGradesSet.add(level.grade);
    }
  }
  if (studiedGradesSet.size === 0 && curriculum[0]) {
    studiedGradesSet.add(curriculum[0].grade);
  }

  const studiedGrades = Array.from(studiedGradesSet).sort((a, b) => a - b);

  // Build Progress by Subject and Trimester for every curriculum grade
  const subjectTrimesterRows: SubjectTrimesterProgressRow[] = [];
  for (const level of curriculum) {
    for (const subj of level.subjects) {
      const totalLessons = subj.lessons.length;
      const completedLessons = subj.lessons.filter((l) =>
        progress.completedLessons.includes(l.id),
      ).length;
      const completionPct =
        totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

      const subjExams = examsNewestFirst.filter(
        (e) => e.grade === level.grade && e.subjectId === subj.id,
      );
      const examAvgPct =
        subjExams.length > 0
          ? Math.round(
              subjExams.reduce((acc, e) => acc + e.masteryPct, 0) /
                subjExams.length,
            )
          : null;

      const trimesters = ([1, 2, 3] as Trimester[]).map((trim) => {
        const trimLessons = subj.lessons.filter((l) => l.trimester === trim);
        const trimCompleted = trimLessons.filter((l) =>
          progress.completedLessons.includes(l.id),
        ).length;
        const trimOutcomes = outcomes.filter(
          (o) =>
            o.grade === level.grade &&
            o.subjectId === subj.id &&
            o.trimester === trim,
        );
        const trimCorrect = trimOutcomes.filter((o) => o.correct).length;
        const trimExams = subjExams.filter((e) => e.trimester === trim);

        return {
          trimester: trim,
          label: `${trim}.º Trimestre`,
          totalLessons: trimLessons.length,
          completedLessons: trimCompleted,
          completionPct:
            trimLessons.length > 0
              ? Math.round((trimCompleted / trimLessons.length) * 100)
              : 0,
          answeredCount: trimOutcomes.length,
          correctCount: trimCorrect,
          accuracyPct:
            trimOutcomes.length > 0
              ? Math.round((trimCorrect / trimOutcomes.length) * 100)
              : null,
          examsCount: trimExams.length,
          examAvgPct:
            trimExams.length > 0
              ? Math.round(
                  trimExams.reduce((acc, e) => acc + e.masteryPct, 0) /
                    trimExams.length,
                )
              : null,
          firstLessonId: trimLessons[0]?.id,
        };
      }) as [
        TrimesterSubjectProgress,
        TrimesterSubjectProgress,
        TrimesterSubjectProgress,
      ];

      subjectTrimesterRows.push({
        grade: level.grade,
        gradeLabel: level.label,
        subjectId: subj.id,
        subjectName: subj.name,
        totalLessons,
        completedLessons,
        completionPct,
        examAvgPct,
        trimesters,
      });
    }
  }

  return {
    totalExams,
    averageExamPct,
    averageGrade20,
    totalExercisesAnswered,
    exerciseAccuracyPct,
    completedLessonsCount: progress.completedLessons.length,
    examsNewestFirst,
    examsChronological,
    scoreTrendDelta,
    subjectInsights,
    strugglingSubjects,
    reviewContents,
    recommendedExercises,
    subjectTrimesterRows,
    studiedGrades,
  };
}
