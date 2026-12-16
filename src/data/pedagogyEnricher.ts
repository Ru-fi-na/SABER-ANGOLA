import type {
  ConceptItem,
  DifficultyLevel,
  Lesson,
  QuizQuestion,
  WorkedExample,
} from '../types/study.ts';

function extractTermDefinition(point: string, fallbackIndex: number): ConceptItem {
  const colonIdx = point.indexOf(':');
  if (colonIdx > 2 && colonIdx < 48) {
    const term = point.slice(0, colonIdx).trim();
    const definition = point.slice(colonIdx + 1).trim();
    if (term && definition) {
      return { term, definition };
    }
  }
  const eqIdx = point.indexOf('=');
  if (eqIdx > 2 && eqIdx < 42) {
    const term = point.slice(0, eqIdx).trim();
    const definition = point.slice(eqIdx + 1).trim();
    if (term && definition) {
      return { term, definition };
    }
  }
  return {
    term: `Conceito ${fallbackIndex + 1}`,
    definition: point,
  };
}

function buildStepByStepFromSolution(example: WorkedExample): WorkedExample {
  if (example.steps && example.steps.length > 0) {
    return example;
  }

  const rawSolution = example.solution.trim();
  const explicitParts = rawSolution
    .split(/(?:(?:\d+\.º|\d+\))\s+)|(?:\s*→\s*)|(?:\.\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9]))/)
    .map((s) => s.trim().replace(/^[.;,\s]+/, ''))
    .filter((s) => s.length > 3);

  const steps =
    explicitParts.length >= 2
      ? explicitParts.map((part, idx) => `Passo ${idx + 1}: ${part}`)
      : [
          `Passo 1: Identificar os dados do problema — ${example.problem}`,
          `Passo 2: Aplicar o raciocínio explicado na aula — ${rawSolution}`,
          'Passo 3: Confirmar se a resposta responde diretamente ao que foi pedido.',
        ];

  return {
    ...example,
    steps,
  };
}

function ensureDifficultyDistribution(
  lesson: Lesson,
  concepts: ConceptItem[],
  subjectName: string,
): QuizQuestion[] {
  const existing = (lesson.questions || []).map((q, idx): QuizQuestion => {
    const defaultDiff: DifficultyLevel =
      idx === 0 ? 'facil' : idx === 1 ? 'medio' : 'dificil';
    return {
      ...q,
      difficulty: q.difficulty ?? defaultDiff,
      skill:
        q.skill ??
        (idx === 0 ? 'compreensao' : idx === 1 ? 'aplicacao' : 'analise'),
      conceptTag:
        q.conceptTag ??
        concepts[idx % Math.max(1, concepts.length)]?.term ??
        lesson.title,
    };
  });

  const hasDiff = (d: DifficultyLevel) => existing.some((q) => q.difficulty === d);
  const firstConcept = concepts[0];
  const secondConcept = concepts[1] ?? concepts[0];
  const primaryExample = lesson.workedExamples?.[0] ?? lesson.workedExample;

  if (!hasDiff('facil')) {
    existing.push({
      id: `${lesson.id}-auto-facil`,
      difficulty: 'facil',
      skill: 'compreensao',
      conceptTag: firstConcept?.term ?? lesson.title,
      question: `Qual afirmação traduz corretamente o objetivo central do tema "${lesson.title}"?`,
      options: [
        lesson.objective || lesson.summary,
        `Ignorar os conceitos de ${subjectName} e decorar palavras isoladas.`,
        'Aplicar fórmulas sem verificar o enunciado do problema.',
        'Substituir a explicação por opiniões sem relação com o tema.',
      ],
      correctIndex: 0,
      explanation: `Correto. O objetivo deste conteúdo é: ${lesson.objective || lesson.summary}`,
    });
  }

  if (!hasDiff('medio')) {
    const targetConcept = secondConcept ?? {
      term: lesson.title,
      definition: lesson.summary,
    };
    existing.push({
      id: `${lesson.id}-auto-medio`,
      difficulty: 'medio',
      skill: 'aplicacao',
      conceptTag: targetConcept.term,
      question: `Ao aplicar o conceito "${targetConcept.term}" num exercício de ${subjectName}, qual explicação está correta?`,
      options: [
        'Não há relação entre este conceito e os exemplos práticos.',
        targetConcept.definition,
        'Deve ser usado apenas quando não existem dados no problema.',
        'Contraria totalmente o que foi estudado no resumo da aula.',
      ],
      correctIndex: 1,
      explanation: `Na prática de ${subjectName}, "${targetConcept.term}" significa: ${targetConcept.definition}`,
    });
  }

  if (!hasDiff('dificil')) {
    const problemSnippet = primaryExample
      ? primaryExample.problem
      : `Uma situação nova de ${subjectName} envolvendo ${lesson.title}`;
    const solutionSnippet = primaryExample
      ? primaryExample.solution
      : lesson.keyPoints[0] ?? lesson.summary;

    existing.push({
      id: `${lesson.id}-auto-dificil`,
      difficulty: 'dificil',
      skill: 'analise',
      conceptTag: firstConcept?.term ?? lesson.title,
      question: `Analise o problema: "${problemSnippet}" Qual procedimento conduz à resposta correta sem erros de raciocínio?`,
      options: [
        'Escolher o primeiro número ou termo visível sem analisar o contexto.',
        'Saltar a etapa de verificação para ganhar tempo.',
        `Seguir o raciocínio estruturado que leva a: ${solutionSnippet}`,
        'Misturar regras de outro trimestre que não se aplicam a este caso.',
      ],
      correctIndex: 2,
      explanation: `A análise exige identificar o método certo antes de concluir: ${solutionSnippet}`,
    });
  }

  const order: Record<DifficultyLevel, number> = {
    facil: 0,
    medio: 1,
    dificil: 2,
  };
  return existing.sort(
    (a, b) =>
      order[a.difficulty ?? 'facil'] - order[b.difficulty ?? 'facil'],
  );
}

function buildFinalAssessment(
  lesson: Lesson,
  concepts: ConceptItem[],
  subjectName: string,
): QuizQuestion[] {
  if (lesson.finalAssessment && lesson.finalAssessment.length > 0) {
    return lesson.finalAssessment;
  }

  const conceptA = concepts[0] ?? {
    term: lesson.title,
    definition: lesson.summary,
  };
  const conceptB = concepts[1] ?? conceptA;
  const example = lesson.workedExamples?.[0] ?? lesson.workedExample;

  return [
    {
      id: `${lesson.id}-eval-1`,
      difficulty: 'medio',
      skill: 'compreensao',
      conceptTag: conceptA.term,
      question: `Num exame de ${subjectName}, porque não basta memorizar "${conceptA.term}" sem o compreender?`,
      options: [
        `Porque compreender permite aplicar "${conceptA.term}" (${conceptA.definition}) em problemas novos e distintos dos exemplos do caderno.`,
        'Porque a memorização impede o aluno de ler o enunciado até ao fim.',
        'Porque os conceitos mudam de significado em cada exercício.',
        'Porque não é necessário conhecer o significado dos termos usados.',
      ],
      correctIndex: 0,
      explanation: `Compreender "${conceptA.term}" garante que o estudante sabe identificar quando e como utilizá-lo corretamente em qualquer contexto novo.`,
    },
    {
      id: `${lesson.id}-eval-2`,
      difficulty: 'dificil',
      skill: 'analise',
      conceptTag: conceptB.term,
      question: example
        ? `Ao rever o raciocínio de "${example.title}", qual verificação final confirma que a resposta está correta?`
        : `Ao concluir um exercício sobre "${lesson.title}", como validar se a solução está coerente?`,
      options: [
        'Confiar apenas na intuição sem reler o enunciado.',
        'Verificar se cada passo respeita as regras do tema e se a conclusão responde exatamente ao problema proposto.',
        'Copiar apenas a última linha de um exercício anterior.',
        'Descartar os dados iniciais do enunciado após o primeiro cálculo.',
      ],
      correctIndex: 1,
      explanation: example
        ? `A verificação passo a passo confirma a coerência lógica entre os dados ("${example.problem}") e a solução ("${example.solution}").`
        : 'Confirmar a coerência entre os passos e o enunciado evita erros de distração e consolida a aprendizagem.',
    },
  ];
}

export function enrichLessonPedagogy(
  lesson: Lesson,
  grade: number,
  subjectName: string,
): Lesson {
  const objectives =
    lesson.objectives && lesson.objectives.length > 0
      ? lesson.objectives
      : [
          lesson.objective || lesson.summary,
          ...(lesson.keyPoints.slice(0, 2).map((kp) => `Aplicar corretamente: ${kp}`)),
        ];

  const concepts =
    lesson.concepts && lesson.concepts.length > 0
      ? lesson.concepts
      : lesson.keyPoints.slice(0, 3).map((kp, i) => extractTermDefinition(kp, i));

  const baseExamples =
    lesson.workedExamples && lesson.workedExamples.length > 0
      ? lesson.workedExamples
      : lesson.workedExample
        ? [lesson.workedExample]
        : [];

  const workedExamples = baseExamples.map(buildStepByStepFromSolution);
  const questions = ensureDifficultyDistribution(lesson, concepts, subjectName);
  const finalAssessment = buildFinalAssessment(
    { ...lesson, workedExamples },
    concepts,
    subjectName,
  );

  return {
    ...lesson,
    objectives,
    concepts,
    workedExample: workedExamples[0],
    workedExamples,
    questions,
    finalAssessment,
    reviewStatus: lesson.reviewStatus ?? 'aprovado',
    verifiedSource:
      lesson.verifiedSource ??
      `Base Verificada SABER ANGOLA · ${grade}.ª Classe · ${subjectName}`,
  };
}
