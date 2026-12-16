import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  History,
  MessageSquare,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { StudyHistoryEntry, StudyProgressState } from '../types/study';
import {
  buildMergedHistory,
  formatHistoryTimestamp,
  historyTypeLabel,
} from '../utils/history';

interface HistorySectionProps {
  progress: StudyProgressState;
  onNavigateToEntry: (entry: StudyHistoryEntry) => void;
  onOpenFullHistory: () => void;
}

function EntryIcon({ type }: { type: StudyHistoryEntry['type'] }) {
  switch (type) {
    case 'completed':
      return <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF4D4A]" />;
    case 'assessment':
      return <GraduationCap className="h-4 w-4 shrink-0 text-white/85" />;
    case 'ai':
      return <MessageSquare className="h-4 w-4 shrink-0 text-[#FF4D4A]" />;
    case 'lesson':
    default:
      return <BookOpen className="h-4 w-4 shrink-0 text-white/85" />;
  }
}

export function HistorySection({
  progress,
  onNavigateToEntry,
  onOpenFullHistory,
}: HistorySectionProps) {
  const entries = buildMergedHistory(progress);
  const recentEntries = entries.slice(0, 4);

  return (
    <section
      aria-labelledby="history-heading"
      className="mx-auto max-w-5xl px-6 pb-16"
    >
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h2
          id="history-heading"
          className="font-display text-lg font-semibold text-white"
        >
          Histórico de estudo
        </h2>

        <button
          type="button"
          onClick={onOpenFullHistory}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FF4D4A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>
            {entries.length > 0 ? `Ver todo (${entries.length})` : 'Abrir histórico'}
          </span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {recentEntries.length === 0 ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-white/12 bg-[#141417] p-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E52421]/15 text-[#FF4D4A]">
              <History className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">
                Ainda sem atividade registada
              </p>
              <p className="mt-0.5 text-xs text-white/65 leading-relaxed">
                As matérias abertas, provas realizadas e explicações do Professor SABER ficam guardadas aqui para retomar quando quiser.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <motion.ul
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="divide-y divide-white/10 rounded-lg border border-white/12 bg-[#141417] overflow-hidden"
        >
          {recentEntries.map((entry) => {
            const canNavigate = Boolean(entry.grade && entry.subjectId);
            const timeLabel = formatHistoryTimestamp(entry.timestampIso);

            return (
              <li key={entry.id}>
                {canNavigate ? (
                  <button
                    type="button"
                    onClick={() => onNavigateToEntry(entry)}
                    className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-white/[0.03] cursor-pointer"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5">
                        <EntryIcon type={entry.type} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white group-hover:text-[#FF4D4A] transition-colors">
                          {entry.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-white/60 tabular-nums">
                          {historyTypeLabel(entry.type)} · {entry.subtitle}
                          {timeLabel ? ` · ${timeLabel}` : ''}
                        </p>
                        {entry.detail && (
                          <p className="mt-1 truncate text-xs text-white/75">
                            {entry.detail}
                          </p>
                        )}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-white/40 transition-transform group-hover:translate-x-0.5 group-hover:text-[#FF4D4A]" />
                  </button>
                ) : (
                  <div className="flex items-start gap-3 px-5 py-4">
                    <span className="mt-0.5">
                      <EntryIcon type={entry.type} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {entry.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-white/60 tabular-nums">
                        {historyTypeLabel(entry.type)} · {entry.subtitle}
                        {timeLabel ? ` · ${timeLabel}` : ''}
                      </p>
                      {entry.detail && (
                        <p className="mt-1 line-clamp-2 text-xs text-white/75">
                          {entry.detail}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </motion.ul>
      )}
    </section>
  );
}
