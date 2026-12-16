import { motion } from 'motion/react';
import type { GradeLevel } from '../types/study';

interface GradeGridProps {
  curriculum: GradeLevel[];
  selectedGrade: number | null;
  onSelectGrade: (grade: number) => void;
  completedLessons: string[];
}

export function GradeGrid({
  curriculum,
  selectedGrade,
  onSelectGrade,
  completedLessons,
}: GradeGridProps) {
  return (
    <section aria-labelledby="classes-heading" className="mx-auto max-w-5xl px-6 pb-16">
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2
          id="classes-heading"
          className="font-display text-lg font-semibold text-white"
        >
          Selecione a sua classe
        </h2>
        <span className="text-xs text-white/55 tabular-nums">
          1.ª à 12.ª Classe
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {curriculum.map((level, index) => {
          const isSelected = selectedGrade === level.grade;
          const totalLessons = level.subjects.reduce(
            (sum, s) => sum + s.lessons.length,
            0,
          );
          const completedInGrade = level.subjects.reduce(
            (sum, s) =>
              sum +
              s.lessons.filter((l) => completedLessons.includes(l.id)).length,
            0,
          );

          const shortCycle =
            level.cycle === 'primario'
              ? 'Ensino Primário'
              : level.cycle === 'ciclo1'
                ? 'I Ciclo'
                : 'II Ciclo';

          return (
            <motion.button
              key={level.grade}
              type="button"
              onClick={() => onSelectGrade(level.grade)}
              aria-pressed={isSelected}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.25,
                delay: Math.min(index * 0.025, 0.25),
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className={`group flex flex-col justify-between rounded-lg border p-5 text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[#E52421] bg-[#E52421] text-white'
                  : 'border-white/12 bg-[#141417] text-white hover:border-[#E52421]'
              }`}
            >
              <div>
                <span
                  className={`block text-xs ${
                    isSelected ? 'text-white/90' : 'text-white/55'
                  }`}
                >
                  {shortCycle}
                </span>
                <span className="mt-2 block font-display text-xl font-bold tracking-tight tabular-nums">
                  {level.label}
                </span>
              </div>

              <div
                className={`mt-4 flex items-center gap-1.5 text-xs tabular-nums ${
                  isSelected ? 'text-white/90' : 'text-white/60'
                }`}
              >
                <span>{level.subjects.length} disciplinas</span>
                {completedInGrade > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className={isSelected ? 'text-white font-semibold' : 'text-[#FF4D4A] font-medium'}>
                      {completedInGrade}/{totalLessons}
                    </span>
                  </>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
