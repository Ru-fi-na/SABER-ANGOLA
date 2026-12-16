import type {
  CognitiveSkill,
  DifficultyLevel,
  GradeLevel,
  QuestionOutcome,
  StudyProgressState,
  Trimester,
} from '../types/study.ts';

export interface StatBucket {
  key: string;
  label: string;
  correct: number;
  total: number;
  pct: number;
}

export interface DiagnosticRecommendation {
  grade: number;
  gradeLabel: string;
  subjectId: string;
  subjectName: string;
  trimester: Trimester;
  lessonId: string;
  lessonTitle: string;
  conceptTag: string;
  reason: string;
  errorCount: number;
}

export interface SubjectEvolution {
  grade: number;
  subjectId: string;
  subjectName: string;
  correct: number;
  total: number;
  pct: number;
  completedLessons: number;
  totalLessons: number;
}

export interface StudentDiagnosticReport {
  totalAnswered: number;
  totalCorrect: number;
  overallAccuracy: number;
  bySkill: StatBucket[];
  byDifficulty: StatBucket[];
  weakConcepts: Array<{
    conceptTag: string;
    subjectName: string;
    grade: number;
    lessonId: string;
    subjectId: string;
    trimester: Trimester;
    lessonTitle: string;
    wrongCount: number;
    totalCount: number;
    accuracyPct: number;
  }>;
  recommendations: DiagnosticRecommendation[];
  subjectEvolution: SubjectEvolution[];
  recentAssessments: NonNullable<StudyProgressState['assessmentHistory']>;
}

const SKILL_LABELS: Record<CognitiveSkill, string> = {
  compreensao: 'Compreensão',
  aplicacao: 'Aplicação',
  analise: 'Análise e Raciocínio',
};

const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  facil: 'Fácil',
  medio: 'Médio',
  dificil: 'Difícil',
};

export function buildDiagnosticReport(
  progress: StudyProgressState,
  curriculum: GradeLevel[],
): StudentDiagnosticReport {
  const outcomes = Object.values(progress.questionOutcomes ?? {});
  const totalAnswered = outcomes.length;
  const totalCorrect = outcomes.filter((o) => o.correct).length;
  const overallAccuracy =
    totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const bySkill: StatBucket[] = (
    ['compreensao', 'aplicacao', 'analise'] as CognitiveSkill[]
  ).map((skill) => {
    const items = outcomes.filter((o) => o.skill === skill);
    const correct = items.filter((o) => o.correct).length;
    return {
      key: skill,
      label: SKILL_LABELS[skill],
      correct,
      total: items.length,
      pct: items.length > 0 ? Math.round((correct / items.length) * 100) : 0,
    };
  });

  const byDifficulty: StatBucket[] = (
    ['facil', 'medio', 'dificil'] as DifficultyLevel[]
  ).map((diff) => {
    const items = outcomes.filter((o) => o.difficulty === diff);
    const correct = items.filter((o) => o.correct).length;
    return {
      key: diff,
      label: DIFFICULTY_LABELS[diff],
      correct,
      total: items.length,
      pct: items.length > 0 ? Math.round((correct / items.length) * 100) : 0,
    };
  });

  const conceptMap = new Map<
    string,
    {
      conceptTag: string;
      subjectName: string;
      grade: number;
      lessonId: string;
      subjectId: string;
      trimester: Trimester;
      lessonTitle: string;
      wrongCount: number;
      totalCount: number;
    }
  >();

  for (const outcome of outcomes) {
    const mapKey = `${outcome.subjectId}::${outcome.lessonId}::${outcome.conceptTag}`;
    const existing = conceptMap.get(mapKey) ?? {
      conceptTag: outcome.conceptTag,
      subjectName: outcome.subjectName,
      grade: outcome.grade,
      lessonId: outcome.lessonId,
      subjectId: outcome.subjectId,
      trimester: outcome.trimester,
      lessonTitle: outcome.lessonTitle,
      wrongCount: 0,
      totalCount: 0,
    };
    existing.totalCount += 1;
    if (!outcome.correct) {
      existing.wrongCount += 1;
    }
    conceptMap.set(mapKey, existing);
  }

  const weakConcepts = Array.from(conceptMap.values())
    .map((entry) => ({
      ...entry,
      accuracyPct: Math.round(
        ((entry.totalCount - entry.wrongCount) / entry.totalCount) * 100,
      ),
    }))
    .filter((entry) => entry.wrongCount > 0 || entry.accuracyPct < 70)
    .sort((a, b) => a.accuracyPct - b.accuracyPct || b.wrongCount - a.wrongCount);

  const recommendations: DiagnosticRecommendation[] = [];
  const seenLesson = new Set<string>();

  for (const weak of weakConcepts) {
    const lessonKey = `${weak.grade}:${weak.subjectId}:${weak.lessonId}`;
    if (seenLesson.has(lessonKey)) continue;
    seenLesson.add(lessonKey);

    const gradeObj = curriculum.find((g) => g.grade === weak.grade);
    recommendations.push({
      grade: weak.grade,
      gradeLabel: gradeObj?.label ?? `${weak.grade}.ª Classe`,
      subjectId: weak.subjectId,
      subjectName: weak.subjectName,
      trimester: weak.trimester,
      lessonId: weak.lessonId,
      lessonTitle: weak.lessonTitle,
      conceptTag: weak.conceptTag,
      reason: `Acertou ${weak.totalCount - weak.wrongCount} de ${weak.totalCount} neste conceito (${weak.accuracyPct}%). Recomenda-se rever a explicação e o exemplo passo a passo.`,
      errorCount: weak.wrongCount,
    });
  }

  const subjectStatsMap = new Map<
    string,
    {
      grade: number;
      subjectId: string;
      subjectName: string;
      correct: number;
      total: number;
    }
  >();

  for (const outcome of outcomes) {
    const sKey = `${outcome.grade}:${outcome.subjectId}`;
    const current = subjectStatsMap.get(sKey) ?? {
      grade: outcome.grade,
      subjectId: outcome.subjectId,
      subjectName: outcome.subjectName,
      correct: 0,
      total: 0,
    };
    current.total += 1;
    if (outcome.correct) current.correct += 1;
    subjectStatsMap.set(sKey, current);
  }

  const subjectEvolution: SubjectEvolution[] = Array.from(
    subjectStatsMap.values(),
  )
    .map((item) => {
      const gradeObj = curriculum.find((g) => g.grade === item.grade);
      const subjObj = gradeObj?.subjects.find((s) => s.id === item.subjectId);
      const totalLessons = subjObj?.lessons.length ?? 0;
      const completedLessons = subjObj
        ? subjObj.lessons.filter((l) =>
            progress.completedLessons.includes(l.id),
          ).length
        : 0;
      return {
        ...item,
        pct: item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0,
        completedLessons,
        totalLessons,
      };
    })
    .sort((a, b) => a.pct - b.pct);

  return {
    totalAnswered,
    totalCorrect,
    overallAccuracy,
    bySkill,
    byDifficulty,
    weakConcepts,
    recommendations: recommendations.slice(0, 6),
    subjectEvolution,
    recentAssessments: (progress.assessmentHistory ?? []).slice(0, 8),
  };
}

export function createQuestionOutcome(params: {
  questionId: string;
  correct: boolean;
  difficulty?: DifficultyLevel;
  skill?: CognitiveSkill;
  conceptTag?: string;
  subjectId: string;
  subjectName: string;
  grade: number;
  trimester: Trimester;
  lessonId: string;
  lessonTitle: string;
}): QuestionOutcome {
  return {
    questionId: params.questionId,
    correct: params.correct,
    difficulty: params.difficulty ?? 'medio',
    skill: params.skill ?? 'compreensao',
    conceptTag: params.conceptTag ?? params.lessonTitle,
    subjectId: params.subjectId,
    subjectName: params.subjectName,
    grade: params.grade,
    trimester: params.trimester,
    lessonId: params.lessonId,
    lessonTitle: params.lessonTitle,
    updatedAt: new Date().toISOString(),
  };
}
