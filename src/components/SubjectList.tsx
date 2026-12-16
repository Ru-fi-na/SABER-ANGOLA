import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import type { GradeLevel, Subject } from '../types/study';

interface SubjectListProps {
  gradeLevel: GradeLevel;
  completedLessons: string[];
  onBackToGrades: () => void;
  onSelectSubject: (subject: Subject) => void;
}

export function SubjectList({
  gradeLevel,
  completedLessons,
  onBackToGrades,
  onSelectSubject,
}: SubjectListProps) {
  const [selectedArea, setSelectedArea] = useState<string>('Todas');

  const areas = useMemo(() => {
    const unique = Array.from(
      new Set(
        gradeLevel.subjects
          .map((s) => s.area)
          .filter((a): a is string => Boolean(a)),
      ),
    );
    return unique.length > 0 ? ['Todas', ...unique] : [];
  }, [gradeLevel.subjects]);

  const visibleSubjects = useMemo(() => {
    if (selectedArea === 'Todas' || areas.length === 0) {
      return gradeLevel.subjects;
    }
    return gradeLevel.subjects.filter((s) => s.area === selectedArea);
  }, [gradeLevel.subjects, selectedArea, areas]);

  return (
    <section
      aria-labelledby="selected-grade-heading"
      className="mx-auto max-w-5xl px-6 py-10 sm:py-12"
    >
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <button
            type="button"
            onClick={onBackToGrades}
            className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-white/65 transition-colors hover:text-[#FF4D4A] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Voltar às classes</span>
          </button>

          <h2
            id="selected-grade-heading"
            className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            {gradeLevel.label}
          </h2>
          <p className="mt-1 text-sm text-white/65">
            {gradeLevel.cycleLabel} · {gradeLevel.summary}
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs text-white/55 tabular-nums">
            {gradeLevel.subjects.length} disciplinas
          </span>
        </div>
      </div>

      {areas.length > 0 && (
        <div
          role="tablist"
          aria-label="Filtrar disciplinas por área"
          className="mb-6 flex flex-wrap items-center gap-2"
        >
          {areas.map((area) => {
            const active = selectedArea === area;
            return (
              <button
                key={area}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedArea(area)}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#E52421] text-white'
                    : 'border border-white/15 bg-[#141417] text-white/75 hover:border-[#E52421] hover:text-white'
                }`}
              >
                {area}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleSubjects.map((subject, index) => {
          const total = subject.lessons.length;
          const done = subject.lessons.filter((l) =>
            completedLessons.includes(l.id),
          ).length;

          return (
            <motion.button
              key={subject.id}
              type="button"
              onClick={() => onSelectSubject(subject)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.22,
                delay: Math.min(index * 0.03, 0.25),
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              className="group flex flex-col justify-between rounded-lg border border-white/12 bg-[#141417] p-5 text-left transition-colors hover:border-[#E52421] cursor-pointer"
            >
              <div>
                {subject.area && (
                  <p className="mb-1.5 text-xs text-white/55">
                    {subject.area}
                  </p>
                )}
                <h3 className="font-display text-lg font-semibold text-white group-hover:text-[#FF4D4A] transition-colors">
                  {subject.name}
                </h3>
                <p className="mt-2 text-sm text-white/70 leading-relaxed">
                  {subject.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs text-white/60 tabular-nums">
                <span>
                  1.º – 3.º Trimestre · {total}{' '}
                  {total === 1 ? 'conteúdo' : 'conteúdos'}
                  {done > 0 && (
                    <span className="text-[#FF4D4A] font-medium">
                      {' '}
                      · {done} {done === 1 ? 'concluído' : 'concluídos'}
                    </span>
                  )}
                </span>
                <ArrowRight className="h-4 w-4 text-white/50 transition-transform group-hover:translate-x-0.5 group-hover:text-[#FF4D4A]" />
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
