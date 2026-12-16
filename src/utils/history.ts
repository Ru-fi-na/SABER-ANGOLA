import type { StudyHistoryEntry, StudyProgressState } from '../types/study';

export function buildMergedHistory(progress: StudyProgressState): StudyHistoryEntry[] {
  const entries: StudyHistoryEntry[] = [...(progress.studyHistory ?? [])];

  // Include legacy assessmentHistory items not yet mirrored in studyHistory
  const existingKeys = new Set(
    entries.map((e) => `${e.type}:${e.id}:${e.timestampIso.slice(0, 16)}`),
  );

  const clearedAtMs = progress.historyClearedAt
    ? new Date(progress.historyClearedAt).getTime()
    : 0;

  for (const assessment of progress.assessmentHistory ?? []) {
    const assessmentMs = new Date(assessment.dateIso).getTime();
    if (clearedAtMs > 0 && !Number.isNaN(assessmentMs) && assessmentMs <= clearedAtMs) {
      continue;
    }
    const key = `assessment:${assessment.id}:${assessment.dateIso.slice(0, 16)}`;
    if (!existingKeys.has(key)) {
      entries.push({
        id: assessment.id,
        type: 'assessment',
        title: `Prova de ${assessment.subjectName}`,
        subtitle: `${assessment.grade}.ª Classe${assessment.trimester ? ` · ${assessment.trimester}.º Trimestre` : ''}`,
        detail: `Resultado: ${assessment.score}/${assessment.total} (${assessment.masteryPct}%)`,
        grade: assessment.grade,
        subjectId: assessment.subjectId,
        startQuiz: true,
        timestampIso: assessment.dateIso,
      });
      existingKeys.add(key);
    }
  }

  return entries.sort(
    (a, b) => new Date(b.timestampIso).getTime() - new Date(a.timestampIso).getTime(),
  );
}

export function formatHistoryTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfItem = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  ).getTime();

  const dayDiff = Math.round((startOfToday - startOfItem) / (24 * 60 * 60 * 1000));
  const timeStr = date.toLocaleTimeString('pt-PT', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (dayDiff === 0) return `Hoje, ${timeStr}`;
  if (dayDiff === 1) return `Ontem, ${timeStr}`;

  const dateStr = date.toLocaleDateString('pt-PT', {
    day: '2-digit',
    month: '2-digit',
  });
  return `${dateStr}, ${timeStr}`;
}

export function historyTypeLabel(type: StudyHistoryEntry['type']): string {
  switch (type) {
    case 'completed':
      return 'Matéria concluída';
    case 'assessment':
      return 'Prova realizada';
    case 'ai':
      return 'Professor IA';
    case 'lesson':
    default:
      return 'Matéria estudada';
  }
}
