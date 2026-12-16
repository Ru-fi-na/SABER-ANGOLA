import type { ContentOverrides, GradeLevel, Subject } from '../types/study.ts';
import { buildPrimaryLessons } from './lessonsPrimary.ts';
import { buildSecondaryLessons } from './lessonsSecondary.ts';
import { enrichLessonPedagogy } from './pedagogyEnricher.ts';

interface SubjectMeta {
  area?: string;
  description: string;
}

const SUBJECT_CATALOG: Record<string, SubjectMeta> = {
  'Língua Portuguesa': {
    description: 'Leitura, gramática, interpretação e produção escrita.',
  },
  Matemática: {
    description: 'Cálculo, álgebra, geometria e resolução de problemas.',
  },
  'Estudo do Meio': {
    description: 'Descoberta da natureza, saúde, comunidade e ambiente.',
  },
  'Ciências da Natureza': {
    description: 'Seres vivos, água, energia e corpo humano.',
  },
  'Educação Moral e Cívica': {
    description: 'Valores cívicos, cidadania, convivência e ética escolar.',
  },
  'Educação Manual e Plástica': {
    description: 'Expressão artística, desenho e atividades manuais.',
  },
  'Educação Visual e Plástica': {
    description: 'Desenho técnico, composição visual e artes plásticas.',
  },
  'Educação Musical': {
    description: 'Ritmo, canto, sons e cultura musical angolana.',
  },
  'Educação Física': {
    description: 'Atividade motora, saúde, desporto e trabalho em equipa.',
  },
  História: {
    description: 'Reinos angolanos, lutas de libertação e história mundial.',
  },
  Geografia: {
    description: 'Território de Angola, clima, rios, população e economia.',
  },
  'Língua Inglesa': {
    description: 'Vocabulário, gramática essencial e compreensão de leitura.',
  },
  'Língua Francesa': {
    description: 'Comunicação básica, estruturas verbais e leitura.',
  },
  Biologia: {
    description: 'Organização celular, fisiologia, genética e ecologia.',
  },
  Física: {
    description: 'Mecânica, energia, eletricidade e fenómenos físicos.',
  },
  Química: {
    description: 'Matéria, estrutura atómica, ligações e reações químicas.',
  },
  'Educação Laboral': {
    description: 'Técnicas práticas, organização do trabalho e ofícios.',
  },
  Geologia: {
    area: 'Ciências Físicas e Biológicas',
    description: 'Minerais, rochas, tectónica e recursos geológicos.',
  },
  Filosofia: {
    area: 'Tronco Comum',
    description: 'Pensamento crítico, lógica argumentativa e ética.',
  },
  'Introdução à Economia': {
    area: 'Ciências Económicas e Jurídicas',
    description: 'Mercados, produção, moeda e economia angolana.',
  },
  'Introdução ao Direito': {
    area: 'Ciências Económicas e Jurídicas',
    description: 'Constituição, normas jurídicas e cidadania.',
  },
  Empreendedorismo: {
    area: 'Tronco Comum',
    description: 'Iniciativa, gestão financeira básica e projetos locais.',
  },
};

function makeSubject(grade: number, name: string, areaOverride?: string): Subject {
  const meta = SUBJECT_CATALOG[name] ?? {
    description: `Conteúdos essenciais de ${name} para a ${grade}.ª classe.`,
  };
  const slug = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-');

  const rawLessons =
    grade <= 6
      ? buildPrimaryLessons(grade, name)
      : buildSecondaryLessons(grade, name);

  return {
    id: `${grade}-${slug}`,
    name,
    area: areaOverride ?? meta.area,
    description: meta.description,
    lessons: rawLessons.map((lesson) => enrichLessonPedagogy(lesson, grade, name)),
  };
}

function getSubjectsForGrade(grade: number): Subject[] {
  if (grade <= 2) {
    return [
      'Língua Portuguesa',
      'Matemática',
      'Estudo do Meio',
      'Educação Manual e Plástica',
      'Educação Musical',
      'Educação Física',
    ].map((name) => makeSubject(grade, name));
  }

  if (grade <= 4) {
    return [
      'Língua Portuguesa',
      'Matemática',
      'Estudo do Meio',
      'Educação Moral e Cívica',
      'Educação Manual e Plástica',
      'Educação Musical',
      'Educação Física',
    ].map((name) => makeSubject(grade, name));
  }

  if (grade <= 6) {
    return [
      'Língua Portuguesa',
      'Matemática',
      'Ciências da Natureza',
      'História',
      'Geografia',
      'Educação Moral e Cívica',
      'Educação Visual e Plástica',
      'Educação Física',
    ].map((name) => makeSubject(grade, name));
  }

  if (grade <= 9) {
    const names = [
      'Língua Portuguesa',
      'Matemática',
      'Língua Inglesa',
      'Língua Francesa',
      'Biologia',
      'Física',
      'Química',
      'História',
      'Geografia',
      'Educação Moral e Cívica',
      'Educação Visual e Plástica',
      'Educação Laboral',
      'Educação Física',
    ];
    return names.map((name) => makeSubject(grade, name));
  }

  return [
    makeSubject(grade, 'Língua Portuguesa', 'Tronco Comum'),
    makeSubject(grade, 'Matemática', 'Tronco Comum'),
    makeSubject(grade, 'Língua Inglesa', 'Tronco Comum'),
    makeSubject(grade, 'Filosofia', 'Tronco Comum'),
    makeSubject(grade, 'Empreendedorismo', 'Tronco Comum'),
    makeSubject(grade, 'Educação Física', 'Tronco Comum'),
    makeSubject(grade, 'Física', 'Ciências Físicas e Biológicas'),
    makeSubject(grade, 'Química', 'Ciências Físicas e Biológicas'),
    makeSubject(grade, 'Biologia', 'Ciências Físicas e Biológicas'),
    makeSubject(grade, 'Geologia', 'Ciências Físicas e Biológicas'),
    makeSubject(grade, 'Introdução à Economia', 'Ciências Económicas e Jurídicas'),
    makeSubject(grade, 'Introdução ao Direito', 'Ciências Económicas e Jurídicas'),
    makeSubject(grade, 'História', 'Ciências Humanas'),
    makeSubject(grade, 'Geografia', 'Ciências Humanas'),
    makeSubject(grade, 'Língua Francesa', 'Ciências Humanas'),
  ];
}

export const CURRICULUM: GradeLevel[] = Array.from({ length: 12 }, (_, idx) => {
  const grade = idx + 1;
  const cycle = grade <= 6 ? 'primario' : grade <= 9 ? 'ciclo1' : 'ciclo2';
  const cycleLabel =
    cycle === 'primario'
      ? 'Ensino Primário'
      : cycle === 'ciclo1'
        ? 'I Ciclo do Ensino Secundário'
        : 'II Ciclo do Ensino Secundário';

  const summary =
    grade <= 2
      ? 'Iniciação à leitura, escrita e cálculo.'
      : grade <= 4
        ? 'Consolidação da leitura, operações e meio ambiente.'
        : grade <= 6
          ? 'Base científica, história e geografia.'
          : grade <= 9
            ? 'Formação geral multidisciplinar do I Ciclo.'
            : 'Preparação pré-universitária por áreas do II Ciclo.';

  return {
    grade,
    label: `${grade}.ª Classe`,
    cycle,
    cycleLabel,
    summary,
    subjects: getSubjectsForGrade(grade),
  };
});

export function applyContentOverrides(
  baseLevels: GradeLevel[],
  overrides?: ContentOverrides | null,
  options?: { includeUnapproved?: boolean },
): GradeLevel[] {
  if (!overrides) return baseLevels;
  const deletedSet = new Set(overrides.deletedLessonIds || []);
  const customEntries = overrides.customLessons || [];
  const reviewMap = new Map(
    (overrides.lessonReviews || []).map((r) => [
      `${r.grade}:${r.subjectId}:${r.lessonId}`,
      r,
    ]),
  );
  const includeUnapproved = Boolean(options?.includeUnapproved);

  return baseLevels.map((level) => ({
    ...level,
    subjects: level.subjects.map((subject) => {
      const matchingCustom = customEntries.filter(
        (entry) => entry.grade === level.grade && entry.subjectId === subject.id,
      );
      const customById = new Map(
        matchingCustom.map((entry) => [
          entry.lesson.id,
          enrichLessonPedagogy(
            { ...entry.lesson, isCustom: true },
            level.grade,
            subject.name,
          ),
        ]),
      );

      const attachReview = (lesson: typeof subject.lessons[number]) => {
        const rev = reviewMap.get(`${level.grade}:${subject.id}:${lesson.id}`);
        if (!rev) return lesson;
        return {
          ...lesson,
          reviewStatus: rev.status,
          reviewedBy: rev.reviewedBy,
          reviewedAt: rev.reviewedAt,
          reviewNotes: rev.reviewNotes,
        };
      };

      const baseFiltered = subject.lessons
        .filter((lesson) => !deletedSet.has(lesson.id))
        .map((lesson) => attachReview(customById.get(lesson.id) ?? lesson));

      const baseIds = new Set(subject.lessons.map((l) => l.id));
      const newCustoms = matchingCustom
        .filter(
          (entry) =>
            !baseIds.has(entry.lesson.id) && !deletedSet.has(entry.lesson.id),
        )
        .map((entry) =>
          attachReview(
            enrichLessonPedagogy(
              { ...entry.lesson, isCustom: true },
              level.grade,
              subject.name,
            ),
          ),
        );

      const merged = [...baseFiltered, ...newCustoms]
        .filter((lesson) =>
          includeUnapproved ? true : (lesson.reviewStatus ?? 'aprovado') === 'aprovado',
        )
        .sort((a, b) => a.trimester - b.trimester);

      return {
        ...subject,
        lessons: merged,
      };
    }),
  }));
}

export interface SearchHit {
  type: 'grade' | 'subject' | 'lesson';
  grade: number;
  gradeLabel: string;
  subjectId?: string;
  subjectName?: string;
  lessonId?: string;
  trimester?: number;
  title: string;
  subtitle: string;
}

export function searchCurriculum(
  query: string,
  levels: GradeLevel[] = CURRICULUM,
): SearchHit[] {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[.ªº]/g, '')
      .trim();

  const normalized = norm(query);
  if (!normalized) return [];

  const hits: SearchHit[] = [];

  for (const level of levels) {
    const gradeText = `${level.grade} ${level.grade}a ${level.label} ${level.cycleLabel}`;
    if (norm(gradeText).includes(normalized)) {
      hits.push({
        type: 'grade',
        grade: level.grade,
        gradeLabel: level.label,
        title: level.label,
        subtitle: `${level.cycleLabel} · ${level.subjects.length} disciplinas`,
      });
    }

    for (const subject of level.subjects) {
      if (norm(`${subject.name} ${subject.description}`).includes(normalized)) {
        hits.push({
          type: 'subject',
          grade: level.grade,
          gradeLabel: level.label,
          subjectId: subject.id,
          subjectName: subject.name,
          title: subject.name,
          subtitle: `${level.label} · ${subject.lessons.length} ${subject.lessons.length === 1 ? 'conteúdo' : 'conteúdos'}`,
        });
      }

      for (const lesson of subject.lessons) {
        if (norm(`${lesson.title} ${lesson.summary}`).includes(normalized)) {
          hits.push({
            type: 'lesson',
            grade: level.grade,
            gradeLabel: level.label,
            subjectId: subject.id,
            subjectName: subject.name,
            lessonId: lesson.id,
            trimester: lesson.trimester,
            title: lesson.title,
            subtitle: `${level.label} · ${subject.name} · ${lesson.trimester}.º Trimestre`,
          });
        }
      }
    }
  }

  return hits.slice(0, 12);
}
