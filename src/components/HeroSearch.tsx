import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { searchCurriculum, type SearchHit } from '../data/curriculum';
import type { GradeLevel } from '../types/study';

interface HeroSearchProps {
  curriculum: GradeLevel[];
  query: string;
  onQueryChange: (value: string) => void;
  onSelectHit: (hit: SearchHit) => void;
  compact?: boolean;
}

export function HeroSearch({
  curriculum,
  query,
  onQueryChange,
  onSelectHit,
  compact = false,
}: HeroSearchProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [emblemError, setEmblemError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const results = useMemo(
    () => searchCurriculum(query, curriculum),
    [query, curriculum],
  );
  const hasQuery = query.trim().length > 0;

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (results.length > 0) {
      setDropdownOpen(false);
      onSelectHit(results[0]);
    }
  };

  return (
    <section
      className={`mx-auto max-w-3xl px-6 text-center transition-all ${
        compact ? 'pt-8 pb-6' : 'pt-12 pb-12 sm:pt-16 sm:pb-14'
      }`}
    >
      {!compact && (
        <>
          {!emblemError ? (
            <motion.img
              src="/assets/aistudio/image_ad9e0789.png"
              alt="Insígnia da República de Angola"
              referrerPolicy="no-referrer"
              onError={() => setEmblemError(true)}
              initial={{ opacity: 0, y: 10, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto mb-5 h-24 w-auto sm:h-28 object-contain"
            />
          ) : (
            <div className="mx-auto mb-5 flex w-14 overflow-hidden rounded-full">
              <span className="h-1 w-1/2 bg-[#E52421]" />
              <span className="h-1 w-1/2 bg-white/30" />
            </div>
          )}
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl leading-[1.12] [text-wrap:balance]"
          >
            Aprender hoje, construir o amanhã.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-4 max-w-xl text-base text-white/70 sm:text-lg leading-relaxed"
          >
            Conteúdos claros e exercícios práticos da 1.ª à 12.ª classe, organizados para o seu ritmo de estudo.
          </motion.p>
        </>
      )}

      <motion.div
        ref={containerRef}
        initial={compact ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: compact ? 0 : 0.16, ease: [0.16, 1, 0.3, 1] }}
        className={`relative mx-auto max-w-xl ${compact ? 'mt-0' : 'mt-8'}`}
      >
        <form onSubmit={handleSubmit} role="search" aria-label="Pesquisar conteúdos escolares">
          <div className="flex h-13 items-center rounded-lg border border-white/15 bg-[#141417] px-4 transition-colors focus-within:border-[#E52421]">
            <Search className="h-4 w-4 shrink-0 text-white/50" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onFocus={() => setDropdownOpen(true)}
              onChange={(e) => {
                onQueryChange(e.target.value);
                setDropdownOpen(true);
              }}
              placeholder="Pesquisar classe, disciplina ou tema (ex: 10.ª, Matemática, Frações)..."
              className="w-full bg-transparent px-3 text-sm sm:text-base text-white placeholder:text-white/40 focus:outline-none"
              aria-label="Pesquisar classe, disciplina ou tema"
            />
            {hasQuery && (
              <button
                type="button"
                onClick={() => {
                  onQueryChange('');
                  setDropdownOpen(false);
                }}
                aria-label="Limpar pesquisa"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-white/55 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>

        <AnimatePresence>
          {hasQuery && dropdownOpen && (
            <motion.div
              aria-live="polite"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-2 rounded-lg border border-white/15 bg-[#141417] text-left shadow-2xl overflow-hidden"
            >
              {results.length === 0 ? (
                <p className="px-4 py-5 text-sm text-white/65">
                  Nenhum resultado encontrado para &ldquo;{query.trim()}&rdquo;. Experimente pesquisar por uma disciplina ou classe.
                </p>
              ) : (
                <ul className="divide-y divide-white/10 max-h-80 overflow-y-auto">
                  {results.map((hit, idx) => (
                    <li key={`${hit.type}-${hit.grade}-${hit.subjectId ?? ''}-${hit.lessonId ?? ''}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => {
                          setDropdownOpen(false);
                          onSelectHit(hit);
                        }}
                        className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-white/[0.04] cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {hit.title}
                          </p>
                          <p className="truncate text-xs text-white/60 mt-0.5">
                            {hit.subtitle}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#FF4D4A]" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
