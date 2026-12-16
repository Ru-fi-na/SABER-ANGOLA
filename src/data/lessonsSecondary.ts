import type { Lesson, Trimester } from '../types/study.ts';

function ensureThreeTrimesters(
  key: string,
  grade: number,
  subjectName: string,
  lessons: Lesson[],
): Lesson[] {
  const result = [...lessons];
  const existing = new Set(result.map((l) => l.trimester));

  const domainTrimesters = getSecondaryDomainTrimesters(key, grade, subjectName);

  for (const t of [1, 2, 3] as Trimester[]) {
    if (!existing.has(t)) {
      result.push(domainTrimesters[t]);
    }
  }

  return result.sort((a, b) => a.trimester - b.trimester);
}

function getSecondaryDomainTrimesters(
  key: string,
  grade: number,
  subjectName: string,
): Record<Trimester, Lesson> {
  const isCiclo2 = grade >= 10;

  if (subjectName === 'Língua Portuguesa') {
    return {
      1: {
        id: `${key}-t1`,
        trimester: 1,
        title: 'Gramática Funcional e Análise Textual',
        summary: 'Estudo das classes gramaticais, concordância e interpretação.',
        durationMinutes: 16,
        objective: 'Compreender e aplicar regras de concordância e análise textual.',
        explanation: ['O domínio da sintaxe garante clareza na expressão oral e escrita.'],
        keyPoints: ['Concordância verbal: o verbo concorda com o sujeito.', 'Coesão textual evita repetições.'],
        workedExample: {
          title: 'Concordância verbal',
          problem: 'Corrija: "Os estudantes de Luanda apresentou o projeto."',
          steps: ['Passo 1: Identificar o sujeito no plural ("Os estudantes de Luanda").', 'Passo 2: Flexionar o verbo na 3.ª pessoa do plural.'],
          solution: 'Os estudantes de Luanda apresentaram o projeto.',
        },
        questions: [],
      },
      2: {
        id: `${key}-t2`,
        trimester: 2,
        title: isCiclo2
          ? 'Texto Expositivo-Argumentativo e Coerência Discursiva'
          : 'Orações Subordinadas e Coesão Referencial',
        summary: isCiclo2
          ? 'Construir argumentos sólidos com contra-argumentação e conectores adequados.'
          : 'Articular orações por subordinação causal, temporal e final na produção de textos.',
        durationMinutes: 16,
        objective: isCiclo2
          ? 'Distinguir facto de opinião e sustentar uma tese com provas lógicas.'
          : 'Usar conjunções subordinativas para estabelecer relações de causa, tempo e consequência.',
        explanation: [
          isCiclo2
            ? 'Num texto argumentativo rigoroso, cada parágrafo de desenvolvimento defende uma razão específica através de exemplos concretos, dados ou citações verificáveis.'
            : 'As orações subordinadas completam ou explicam a oração principal: as causais indicam o motivo ("porque", "visto que") e as finais indicam o propósito ("para que").',
          'A coerência discursiva exige que não haja contradições entre a introdução e a conclusão.',
        ],
        keyPoints: [
          'Causa: porque, visto que, dado que.',
          'Consequência: de modo que, portanto, logo.',
          isCiclo2
            ? 'Argumento de autoridade vs. argumento de exemplificação.'
            : 'Concessão: embora, ainda que (admitem um obstáculo sem anular a ideia principal).',
        ],
        workedExample: {
          title: 'Articulação lógica de orações',
          problem: 'Ligue com sentido causal: "O estudante obteve boa classificação. Ele reviu todos os resumos."',
          steps: [
            'Passo 1: Identificar qual frase representa a consequência ("obteve boa classificação") e qual representa a causa ("reviu todos os resumos").',
            'Passo 2: Escolher um conector causal adequado ("porque" ou "visto que").',
          ],
          solution: 'O estudante obteve boa classificação porque reviu todos os resumos.',
        },
        questions: [
          {
            id: `${key}-t2-q1`,
            difficulty: 'medio',
            skill: 'aplicacao',
            conceptTag: 'Conectores e Subordinação',
            question: 'Em "Embora estivesse cansado, concluiu os exercícios", a oração destacada exprime:',
            options: ['Concessão (contraste)', 'Causa', 'Tempo futuro', 'Finalidade'],
            correctIndex: 0,
            explanation: '"Embora" introduz uma oração subordinada concessiva, indicando que a ação ocorreu apesar de um obstáculo.',
          },
        ],
      },
      3: {
        id: `${key}-t3`,
        trimester: 3,
        title: isCiclo2
          ? 'Leitura Crítica de Obras Angolanas e Síntese de Texto'
          : 'Interpretação Crítica, Resumo e Revisão Ortográfica',
        summary: 'Sintetizar textos longos mantendo a objetividade e analisar intenção comunicativa.',
        durationMinutes: 16,
        objective: 'Produzir resumos fiéis ao texto original e interpretar ironia e ponto de vista do autor.',
        explanation: [
          'Resumir um texto não é copiar frases soltas: é condensar as ideias essenciais com palavras próprias, sem acrescentar opiniões que não estejam no texto.',
          'A literatura angolana oferece retratos vivos da transformação social, da solidariedade comunitária e da memória histórica.',
        ],
        keyPoints: [
          'Resumo fiel: conserva a ideia central e exclui pormenores acessórios.',
          'Intenção comunicativa: informar, persuadir, emocionar ou instruir.',
        ],
        workedExample: {
          title: 'Redução de parágrafo para resumo',
          problem: 'Qual regra aplicar ao resumir um artigo de opinião de cinco parágrafos?',
          steps: [
            'Passo 1: Sublinhar a tese principal e os dois argumentos centrais.',
            'Passo 2: Eliminar exemplos secundários repetidos.',
            'Passo 3: Redigir em terceira pessoa sem emitir opinião própria.',
          ],
          solution: 'Manter tese e argumentos principais em terceira pessoa, preservando o sentido original.',
        },
        questions: [
          {
            id: `${key}-t3-q1`,
            difficulty: 'dificil',
            skill: 'analise',
            conceptTag: 'Síntese e Resumo Textual',
            question: 'O que torna um resumo textual tecnicamente incorreto?',
            options: [
              'Inserir críticas pessoais ou ideias que não constam no texto original',
              'Reduzir a extensão mantendo a ideia central',
              'Usar conectores para dar fluidez entre parágrafos',
              'Identificar a tese do autor logo no início',
            ],
            correctIndex: 0,
            explanation: 'O resumo deve refletir exclusivamente o conteúdo do texto-fonte, sem juízos externos.',
          },
        ],
      },
    };
  }

  if (subjectName === 'Matemática') {
    return {
      1: {
        id: `${key}-t1`,
        trimester: 1,
        title: `Estruturas Numéricas e Álgebra (${grade}.ª Classe)`,
        summary: 'Operações e resolução algébrica estruturada.',
        durationMinutes: 18,
        objective: 'Aplicar propriedades algébricas com rigor.',
        explanation: ['A álgebra generaliza relações numéricas através de variáveis e equações.'],
        keyPoints: ['Equação: igualdade com incógnita.', 'Simplificação: agrupar termos semelhantes.'],
        workedExample: {
          title: 'Isolar incógnita',
          problem: 'Resolva 4x - 8 = 12.',
          steps: ['Passo 1: Somar 8 aos dois membros: 4x = 20.', 'Passo 2: Dividir por 4: x = 5.'],
          solution: 'x = 5.',
        },
        questions: [],
      },
      2: {
        id: `${key}-t2`,
        trimester: 2,
        title: isCiclo2
          ? 'Geometria Analítica e Sistemas Lineares'
          : 'Proporcionalidade, Razões e Estatística Aplicada',
        summary: isCiclo2
          ? 'Equação da reta, distância entre pontos e resolução de sistemas.'
          : 'Aplicar grandezas proporcionais, percentagens e medidas de tendência central.',
        durationMinutes: 18,
        objective: isCiclo2
          ? 'Calcular distância entre dois pontos no plano e resolver sistemas lineares.'
          : 'Resolver problemas reais com regra de três, percentagem e média.',
        explanation: [
          isCiclo2
            ? 'No plano cartesiano, a distância entre A(x₁, y₁) e B(x₂, y₂) resulta diretamente do Teorema de Pitágoras: d = √[(x₂ - x₁)² + (y₂ - y₁)²].'
            : 'As razões e proporções permitem comparar grandezas em escala, misturas, mapas e variações percentuais.',
        ],
        keyPoints: [
          isCiclo2 ? 'Distância no plano: d² = Δx² + Δy².' : 'Regra de três simples: igualar produtos cruzados na proporção direta.',
          isCiclo2 ? 'Sistema possível e determinado tem solução única.' : 'Média aritmética representa o valor equilibrado dos dados.',
        ],
        workedExample: isCiclo2
          ? {
              title: 'Distância entre dois pontos',
              problem: 'Calcule a distância entre os pontos A(1, 2) e B(4, 6).',
              steps: [
                'Passo 1: Calcular Δx = 4 - 1 = 3 e Δy = 6 - 2 = 4.',
                'Passo 2: Aplicar d = √(3² + 4²) = √(9 + 16).',
                'Passo 3: Extrair a raiz: √25 = 5.',
              ],
              solution: 'd = 5 unidades.',
            }
          : {
              title: 'Escala cartográfica',
              problem: 'Num mapa de escala 1:1 000 000, 4 cm correspondem a quantos quilómetros reais?',
              steps: [
                'Passo 1: Multiplicar 4 cm × 1 000 000 = 4 000 000 cm.',
                'Passo 2: Converter cm para km dividindo por 100 000.',
              ],
              solution: '40 km reais.',
            },
        questions: [
          {
            id: `${key}-t2-q1`,
            difficulty: 'medio',
            skill: 'aplicacao',
            conceptTag: isCiclo2 ? 'Distância no Plano' : 'Escala e Proporção',
            question: isCiclo2
              ? 'Qual é a distância entre P(0, 0) e Q(6, 8)?'
              : 'Se um produto de 5 000 Kz sofre aumento de 10%, qual passa a ser o novo preço?',
            options: isCiclo2
              ? ['10', '14', '48', '7']
              : ['5 100 Kz', '5 500 Kz', '4 500 Kz', '5 050 Kz'],
            correctIndex: isCiclo2 ? 0 : 1,
            explanation: isCiclo2
              ? 'd = √(6² + 8²) = √(36 + 64) = √100 = 10.'
              : '10% de 5 000 = 500 Kz. Logo, 5 000 + 500 = 5 500 Kz.',
          },
        ],
      },
      3: {
        id: `${key}-t3`,
        trimester: 3,
        title: isCiclo2
          ? 'Otimização, Taxas de Variação e Interpretação Gráfica'
          : 'Geometria Espacial, Áreas, Volumes e Revisão Integrada',
        summary: isCiclo2
          ? 'Analisar variação de funções e aplicar cálculo em problemas de máximos e mínimos.'
          : 'Calcular áreas compostas e volumes de prismas e cilindros com unidades corretas.',
        durationMinutes: 18,
        objective: 'Interpretar modelos matemáticos aplicados a situações reais e validar unidades.',
        explanation: [
          isCiclo2
            ? 'Analisar um gráfico permite identificar intervalos de crescimento, concavidade e pontos extremos sem depender apenas de cálculos isolados.'
            : 'O volume de um prisma reto ou cilindro calcula-se multiplicando a área da base pela altura: V = A_base × h.',
        ],
        keyPoints: [
          isCiclo2 ? 'Máximo ou mínimo ocorre onde a variação muda de sinal.' : 'Volume mede-se em unidades cúbicas (cm³, m³) ou litros (1 dm³ = 1 L).',
          'Verificar sempre a coerência das unidades no resultado final.',
        ],
        workedExample: isCiclo2
          ? {
              title: 'Interpretação de crescimento',
              problem: 'Uma função tem f(2) = 5 e f(5) = 14. Qual é a taxa média de variação entre 2 e 5?',
              steps: [
                'Passo 1: Calcular a variação de f(x): 14 - 5 = 9.',
                'Passo 2: Calcular a variação de x: 5 - 2 = 3.',
                'Passo 3: Dividir Δy / Δx = 9 / 3 = 3.',
              ],
              solution: 'Taxa média de variação = 3.',
            }
          : {
              title: 'Volume de reservatório',
              problem: 'Um tanque retangular mede 2 m × 1,5 m × 1 m. Quantos litros de água comporta?',
              steps: [
                'Passo 1: Calcular volume em m³: 2 × 1,5 × 1 = 3 m³.',
                'Passo 2: Converter para litros (1 m³ = 1000 L).',
              ],
              solution: '3 000 litros.',
            },
        questions: [
          {
            id: `${key}-t3-q1`,
            difficulty: 'dificil',
            skill: 'analise',
            conceptTag: isCiclo2 ? 'Taxa de Variação' : 'Volume e Unidades',
            question: isCiclo2
              ? 'Se a taxa média de variação num intervalo é negativa, o que aconteceu ao valor da função?'
              : 'Quantos litros equivalem a 2,5 m³ de água?',
            options: isCiclo2
              ? ['Diminuiu nesse intervalo', 'Permaneceu constante', 'Aumentou necessariamente', 'Tornou-se indefinida']
              : ['250 litros', '2 500 litros', '25 litros', '25 000 litros'],
            correctIndex: isCiclo2 ? 0 : 1,
            explanation: isCiclo2
              ? 'Taxa média negativa significa que Δy < 0 para Δx > 0, logo o valor final é menor que o inicial.'
              : 'Como 1 m³ equivale a 1 000 litros, 2,5 × 1 000 = 2 500 litros.',
          },
        ],
      },
    };
  }

  if (subjectName === 'Física') {
    return {
      1: {
        id: `${key}-t1`,
        trimester: 1,
        title: 'Mecânica e Grandezas Físicas',
        summary: 'Leis do movimento e unidades do Sistema Internacional.',
        durationMinutes: 16,
        objective: 'Aplicar o Sistema Internacional na resolução de problemas.',
        explanation: ['Medir corretamente grandezas físicas exige distinguir valor numérico e unidade.'],
        keyPoints: ['Unidade SI de força: Newton (N).', 'Unidade SI de velocidade: m/s.'],
        workedExample: {
          title: 'Conversão SI',
          problem: 'Converta 36 km/h para m/s.',
          steps: ['Passo 1: Recordar que 1 m/s = 3,6 km/h.', 'Passo 2: Dividir 36 por 3,6.'],
          solution: '10 m/s.',
        },
        questions: [],
      },
      2: {
        id: `${key}-t2`,
        trimester: 2,
        title: isCiclo2 ? 'Termodinâmica, Calor e Energia Interna' : 'Pressão, Impulsão e Energia Térmica',
        summary: 'Distinguir calor de temperatura e calcular trocas térmicas e pressão.',
        durationMinutes: 17,
        objective: 'Compreender dilatação térmica, escalas de temperatura e pressão P = F / A.',
        explanation: [
          'Temperatura mede a agitação média das partículas de um corpo (em °C ou Kelvin, K = °C + 273); calor é energia em trânsito entre corpos a temperaturas diferentes.',
          'Pressão é a razão entre a força perpendicular aplicada e a área da superfície: P = F / A (unidade SI: Pascal, Pa).',
        ],
        keyPoints: [
          'Calor flui espontaneamente do corpo mais quente para o mais frio.',
          'Pressão: P = F / A (quanto menor a área de apoio, maior a pressão).',
          'Escala Kelvin: T(K) = t(°C) + 273.',
        ],
        workedExample: {
          title: 'Cálculo de pressão',
          problem: 'Uma caixa exerce uma força peso de 400 N sobre uma área de 2 m². Qual é a pressão exercida?',
          steps: [
            'Passo 1: Identificar os dados: F = 400 N e A = 2 m².',
            'Passo 2: Aplicar a fórmula P = F / A.',
            'Passo 3: Calcular 400 / 2 = 200 Pa.',
          ],
          solution: 'P = 200 Pa.',
        },
        questions: [
          {
            id: `${key}-t2-q1`,
            difficulty: 'medio',
            skill: 'compreensao',
            conceptTag: 'Calor e Temperatura',
            question: 'Qual é a diferença física entre temperatura e calor?',
            options: [
              'Temperatura indica o estado de agitação térmica; calor é energia transferida por diferença de temperatura',
              'São exatamente a mesma grandeza com unidades diferentes',
              'Calor só existe em sólidos congelados',
              'Temperatura é energia elétrica armazenada',
            ],
            correctIndex: 0,
            explanation: 'Um corpo possui temperatura, mas o calor só existe durante a transferência térmica entre corpos.',
          },
        ],
      },
      3: {
        id: `${key}-t3`,
        trimester: 3,
        title: isCiclo2 ? 'Eletromagnetismo, Circuitos e Lei de Ohm' : 'Eletricidade Básica, Corrente e Circuitos',
        summary: 'Relacionar tensão (U), resistência (R) e intensidade de corrente (I).',
        durationMinutes: 17,
        objective: 'Aplicar a Lei de Ohm (U = R · I) e distinguir ligações em série e paralelo.',
        explanation: [
          'A corrente elétrica é o movimento ordenado de cargas num condutor fechado (medida em Amperes, A). A tensão elétrica (Volts, V) impulsiona essas cargas e a resistência (Ohms, Ω) opõe-se à sua passagem.',
          'Num circuito em paralelo (como nas instalações domésticas), os aparelhos funcionam de forma independente e sob a mesma tensão.',
        ],
        keyPoints: [
          'Lei de Ohm: U = R · I.',
          'Circuito em série: mesma corrente, se um componente abrir todos param.',
          'Circuito em paralelo: mesma tensão em cada ramo.',
        ],
        workedExample: {
          title: 'Aplicação da Lei de Ohm',
          problem: 'Uma lâmpada de resistência 12 Ω é ligada a uma bateria de 24 V. Qual é a intensidade da corrente?',
          steps: [
            'Passo 1: Identificar U = 24 V e R = 12 Ω.',
            'Passo 2: Rearranjar U = R · I para I = U / R.',
            'Passo 3: Calcular I = 24 / 12 = 2 A.',
          ],
          solution: 'I = 2 A.',
        },
        questions: [
          {
            id: `${key}-t3-q1`,
            difficulty: 'dificil',
            skill: 'analise',
            conceptTag: 'Circuitos Elétricos',
            question: 'Porque nas habitações as lâmpadas e tomadas são ligadas em paralelo e não em série?',
            options: [
              'Para que cada aparelho funcione à tensão nominal e não se apague se outro for desligado',
              'Porque a ligação em paralelo elimina a necessidade de fios condutores',
              'Para que todas as lâmpadas se apaguem ao mesmo tempo quando uma fundir',
              'Porque em paralelo a resistência elétrica passa a ser infinita',
            ],
            correctIndex: 0,
            explanation: 'Em paralelo, cada ramo recebe a mesma tensão e opera de forma independente.',
          },
        ],
      },
    };
  }

  if (subjectName === 'Química') {
    return {
      1: {
        id: `${key}-t1`,
        trimester: 1,
        title: 'Estrutura da Matéria',
        summary: 'Átomos, moléculas e organização química.',
        durationMinutes: 16,
        objective: 'Identificar partículas fundamentais e leis ponderais.',
        explanation: ['A matéria é formada por átomos que se combinam em proporções definidas.'],
        keyPoints: ['Protão: carga +1.', 'Eletrão: carga -1.'],
        workedExample: {
          title: 'Identificar Z e A',
          problem: 'Um átomo tem 11 protões e 12 neutrões. Qual o seu número de massa A?',
          steps: ['Passo 1: A = protões + neutrões.', 'Passo 2: A = 11 + 12 = 23.'],
          solution: 'A = 23 (Sódio).',
        },
        questions: [],
      },
      2: {
        id: `${key}-t2`,
        trimester: 2,
        title: isCiclo2 ? 'Soluções, Concentração e pH' : 'Funções Inorgânicas: Ácidos, Bases e Sais',
        summary: 'Distinguir caráter ácido, neutro e básico e calcular concentrações de soluções.',
        durationMinutes: 16,
        objective: 'Interpretar a escala de pH (0 a 14) e identificar reações de neutralização.',
        explanation: [
          'Na escala de pH a 25 °C: soluções com pH < 7 são ácidas, pH = 7 são neutras (como a água pura) e pH > 7 são básicas ou alcalinas.',
          'Quando um ácido reage com uma base ocorre uma reação de neutralização, formando um sal e água.',
        ],
        keyPoints: [
          'pH < 7: ácido; pH = 7: neutro; pH > 7: básico.',
          'Concentração comum: C = massa do soluto (g) / volume da solução (L).',
          'Neutralização: Ácido + Base → Sal + Água.',
        ],
        workedExample: {
          title: 'Calcular concentração comum',
          problem: 'Dissolvem-se 20 g de sal em água até completar 0,5 L de solução. Qual é a concentração em g/L?',
          steps: [
            'Passo 1: Identificar m = 20 g e V = 0,5 L.',
            'Passo 2: Aplicar C = m / V = 20 / 0,5.',
          ],
          solution: 'C = 40 g/L.',
        },
        questions: [
          {
            id: `${key}-t2-q1`,
            difficulty: 'medio',
            skill: 'aplicacao',
            conceptTag: 'Escala de pH',
            question: 'Uma amostra de solo agrícola apresentou pH = 4,8. Como se classifica esse solo?',
            options: ['Ácido', 'Neutro', 'Fortemente básico', 'Alcalino ideal'],
            correctIndex: 0,
            explanation: 'Valores de pH abaixo de 7 indicam meio ácido.',
          },
        ],
      },
      3: {
        id: `${key}-t3`,
        trimester: 3,
        title: isCiclo2 ? 'Química Orgânica: Hidrocarbonetos e Funções' : 'Reações Químicas, Combustão e Conservação da Massa',
        summary: 'Acertar equações químicas e compreender compostos de carbono e combustão.',
        durationMinutes: 17,
        objective: 'Verificar a Lei de Lavoisier no acerto estequiométrico e reconhecer cadeias carbónicas.',
        explanation: [
          'Numa reação química nenhuma matéria é criada ou destruída: os átomos apenas se rearranjam em novas ligações.',
          'Os hidrocarbonetos (formados apenas por carbono e hidrogénio) são os principais componentes do petróleo e do gás natural, importantes recursos energéticos.',
        ],
        keyPoints: [
          'Carbono é tetravalente (forma 4 ligações covalentes).',
          'Combustão completa de hidrocarbonetos produz CO₂ e H₂O.',
        ],
        workedExample: {
          title: 'Acertar combustão do metano',
          problem: 'Acerte a equação: CH₄ + O₂ → CO₂ + H₂O.',
          steps: [
            'Passo 1: O carbono já está acertado (1 C nos dois lados).',
            'Passo 2: Para acertar os 4 H de CH₄, colocar coeficiente 2 em H₂O.',
            'Passo 3: Contar oxigénios nos produtos (2 + 2 = 4) e colocar 2 em O₂.',
          ],
          solution: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O.',
        },
        questions: [
          {
            id: `${key}-t3-q1`,
            difficulty: 'dificil',
            skill: 'analise',
            conceptTag: 'Lei de Lavoisier',
            question: 'Porque numa reação fechada entre 12 g de carbono e 32 g de oxigénio formam-se exatamente 44 g de CO₂?',
            options: [
              'Porque a massa total dos reagentes conserva-se integralmente nos produtos (Lei de Lavoisier)',
              'Porque o oxigénio não tem massa mensurável',
              'Porque metade dos átomos desaparece na reação',
              'Porque a energia térmica transforma-se em protões novos',
            ],
            correctIndex: 0,
            explanation: '12 g + 32 g = 44 g, ilustrando a conservação da massa numa reação química fechada.',
          },
        ],
      },
    };
  }

  // Fallback enriquecido e contextualizado para as restantes disciplinas secundárias
  return {
    1: {
      id: `${key}-t1`,
      trimester: 1,
      title: `Fundamentos e Conceitos-Chave de ${subjectName} (${grade}.ª Classe)`,
      summary: `Conceitos estruturantes do 1.º trimestre em ${subjectName} para construir base sólida.`,
      durationMinutes: 15,
      objective: `Compreender os conceitos iniciais de ${subjectName} na ${grade}.ª classe e aplicá-los com precisão.`,
      explanation: [
        `No 1.º trimestre de ${subjectName}, estabelecem-se as definições essenciais e os critérios de análise que sustentam toda a disciplina.`,
        'Dominar o significado exato dos conceitos evita interpretações vagas nas avaliações.',
      ],
      keyPoints: [
        `Terminologia base de ${subjectName}: compreender antes de aplicar.`,
        'Relação entre conceito teórico e realidade social, científica ou linguística de Angola.',
      ],
      workedExample: {
        title: 'Análise conceptual guiada',
        problem: `Como distinguir memorização mecânica de compreensão real em ${subjectName}?`,
        steps: [
          'Passo 1: Definir o conceito por palavras próprias sem perder precisão.',
          'Passo 2: Apresentar um exemplo concreto que ilustre o conceito.',
          'Passo 3: Explicar porque o exemplo obedece à regra estudada.',
        ],
        solution: 'Quando o aluno define, exemplifica e justifica o porquê, domina o conteúdo.',
      },
      questions: [
        {
          id: `${key}-t1-q1`,
          difficulty: 'facil',
          skill: 'compreensao',
          conceptTag: `Base de ${subjectName}`,
          question: `O que demonstra compreensão genuína de um conceito em ${subjectName}?`,
          options: [
            'Saber explicá-lo e aplicá-lo num exemplo novo',
            'Repetir uma frase sem saber o significado das palavras',
            'Ignorar o contexto em que o conceito se aplica',
            'Saltar os passos intermédios da análise',
          ],
          correctIndex: 0,
          explanation: 'A compreensão manifesta-se na capacidade de explicar e transferir o conhecimento para casos novos.',
        },
      ],
    },
    2: {
      id: `${key}-t2`,
      trimester: 2,
      title: `Análise Aplicada em ${subjectName} (${grade}.ª Classe)`,
      summary: `Resolução de problemas intermédios e interpretação crítica no 2.º trimestre de ${subjectName}.`,
      durationMinutes: 16,
      objective: `Relacionar os fundamentos do 1.º trimestre com situações reais e questões de interpretação.`,
      explanation: [
        `Durante o 2.º trimestre, ${subjectName} exige que o estudante compare causas, consequências, estruturas e argumentos com base nos conhecimentos já consolidados.`,
        'Leia sempre os dados completos do problema antes de selecionar uma estratégia ou resposta.',
      ],
      keyPoints: [
        'Interpretação rigorosa do enunciado: identificar dados, condição e pergunta.',
        'Comparação entre hipóteses antes de concluir.',
      ],
      workedExample: {
        title: 'Resolução de problema intermédio',
        problem: `Diante de uma questão de interpretação em ${subjectName}, como evitar armadilhas comuns?`,
        steps: [
          'Passo 1: Identificar a palavra-chave da pergunta (ex.: "causa", "consequência", "exceção").',
          'Passo 2: Eliminar opções que contradizem factos verificados da matéria.',
          'Passo 3: Confirmar a alternativa que responde exatamente ao que foi perguntado.',
        ],
        solution: 'Focar na pergunta exata e validar cada afirmação com base nos conceitos da aula.',
      },
      questions: [
        {
          id: `${key}-t2-q1`,
          difficulty: 'medio',
          skill: 'aplicacao',
          conceptTag: `Aplicação em ${subjectName}`,
          question: `Ao responder a uma questão de aplicação em ${subjectName}, qual é o passo decisivo antes de concluir?`,
          options: [
            'Confrontar a escolha com os conceitos e dados verificados do enunciado',
            'Escolher a resposta mais longa sem a ler por completo',
            'Basear-se apenas numa palavra isolada da frase',
            'Ignorar as condições apresentadas no problema',
          ],
          correctIndex: 0,
          explanation: 'Validar a coerência com os dados do enunciado evita distrações e erros conceituais.',
        },
      ],
    },
    3: {
      id: `${key}-t3`,
      trimester: 3,
      title: `Síntese Crítica e Preparação Final em ${subjectName}`,
      summary: `Integração dos conteúdos dos três trimestres de ${subjectName} com foco na compreensão global.`,
      durationMinutes: 16,
      objective: `Integrar os principais eixos de ${subjectName} na ${grade}.ª classe e diagnosticar pontos a reforçar.`,
      explanation: [
        `No 3.º trimestre de ${subjectName}, os conteúdos unem-se numa visão integrada que prepara o estudante para as provas finais e para o nível seguinte.`,
        'Utilize os exercícios graduais e a avaliação final para verificar se compreende tanto as bases quanto as questões de análise.',
      ],
      keyPoints: [
        'Visão integrada: conectar os temas do 1.º, 2.º e 3.º trimestres.',
        'Diagnóstico ativo: rever imediatamente os conceitos em que houver erro.',
      ],
      workedExample: {
        title: 'Revisão diagnóstica antes da prova',
        problem: `Como transformar erros de treino em melhoria real em ${subjectName}?`,
        steps: [
          'Passo 1: Identificar exatamente qual conceito originou o erro.',
          'Passo 2: Ler a correção explicativa e reler a explicação do conceito.',
          'Passo 3: Resolver uma nova questão do mesmo conceito para confirmar o domínio.',
        ],
        solution: 'Diagnosticar o conceito frágil, ler a correção explicativa e retestar.',
      },
      questions: [
        {
          id: `${key}-t3-q1`,
          difficulty: 'dificil',
          skill: 'analise',
          conceptTag: `Síntese de ${subjectName}`,
          question: `Numa avaliação que testa compreensão em ${subjectName}, porque uma resposta pode estar errada mesmo contendo termos verdadeiros?`,
          options: [
            'Porque pode responder a outra pergunta ou ligar os conceitos com relação de causa incorreta',
            'Porque termos verdadeiros nunca podem aparecer em provas',
            'Porque apenas definições decoradas contam como corretas',
            'Porque a análise lógica não se aplica a esta disciplina',
          ],
          correctIndex: 0,
          explanation: 'A precisão exige não só termos corretos, mas uma relação lógica fiel ao que foi perguntado.',
        },
      ],
    },
  };
}

export function buildSecondaryLessons(grade: number, subjectName: string): Lesson[] {
  const key = `${grade}-${subjectName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const isCiclo2 = grade >= 10;

  switch (subjectName) {
    case 'Matemática': {
      if (!isCiclo2) {
        const title =
          grade === 7
            ? 'Números Inteiros Relativos e Expressões Algébricas'
            : grade === 8
              ? 'Equações do 1.º Grau e Teorema de Pitágoras'
              : 'Equações do 2.º Grau e Funções Quadráticas';
        return ensureThreeTrimesters(key, grade, subjectName, [
          {
            id: `${key}-core`,
            trimester: 1,
            title,
            summary:
              grade === 7
                ? 'Operar com números positivos e negativos e simplificar expressões com variáveis.'
                : grade === 8
                  ? 'Resolver equações lineares e calcular catetos e hipotenusa num triângulo retângulo.'
                  : 'Aplicar a fórmula resolvente de Bhaskara e interpretar o discriminante.',
            durationMinutes: 18,
            objective:
              grade === 7
                ? 'Dominar a regra dos sinais na adição, subtração e multiplicação em Z.'
                : grade === 8
                  ? 'Isolar a incógnita corretamente e aplicar a² = b² + c².'
                  : 'Determinar as raízes reais de ax² + bx + c = 0.',
            explanation: [
              grade === 7
                ? 'O conjunto dos números inteiros relativos (Z) inclui os números negativos, o zero e os positivos: {..., -3, -2, -1, 0, 1, 2, 3, ...}. Na multiplicação e divisão, sinais iguais dão resultado positivo e sinais diferentes dão resultado negativo.'
                : grade === 8
                  ? 'Numa equação do 1.º grau (ax + b = 0), mantemos a igualdade ao aplicar a operação inversa dos dois lados. No triângulo retângulo, o quadrado da hipotenusa (lado maior) é igual à soma dos quadrados dos catetos: a² = b² + c².'
                  : 'Uma equação do 2.º grau tem a forma ax² + bx + c = 0 (com a ≠ 0). Calculamos primeiro o discriminante Δ = b² - 4ac. Se Δ > 0 existem duas raízes reais distintas; se Δ = 0 existe uma raiz real dupla; se Δ < 0 não existem raízes reais.',
              grade === 7
                ? 'Em expressões algébricas, só podemos somar ou subtrair termos semelhantes (mesma parte literal), como 3x + 5x = 8x.'
                : grade === 8
                  ? 'O Teorema de Pitágoras permite calcular distâncias em topografia, construção civil e navegação sem medir diretamente o lado inclinado.'
                  : 'As raízes são obtidas por x = (-b ± √Δ) / (2a).',
            ],
            keyPoints:
              grade === 7
                ? [
                    '(-) × (-) = (+) e (+) × (-) = (-).',
                    'Valor absoluto |−5| = 5.',
                    'Termos semelhantes mantêm a letra e somam os coeficientes.',
                  ]
                : grade === 8
                  ? [
                      'Teorema de Pitágoras: hipotenusa² = cateto₁² + cateto₂².',
                      'Triângulo 3-4-5 é um clássico triângulo retângulo.',
                      'Verifique sempre substituindo o valor encontrado na equação.',
                    ]
                  : [
                      'Δ = b² - 4ac determina a quantidade de raízes reais.',
                      'Fórmula resolvente: x = (-b ± √Δ) / (2a).',
                      'O gráfico de y = ax² + bx + c é uma parábola.',
                    ],
            workedExample:
              grade === 7
                ? {
                    title: 'Simplificação algébrica',
                    problem: 'Calcule e simplifique: (-4) × (-3) + 2x - 5x.',
                    solution: '(-4) × (-3) = +12. Termos com x: 2x - 5x = -3x. Resultado: 12 - 3x.',
                  }
                : grade === 8
                  ? {
                      title: 'Aplicação do Teorema de Pitágoras',
                      problem: 'Uma escada apoia-se num muro a 4 m de altura, com a base a 3 m do muro. Qual o comprimento da escada?',
                      solution: 'a² = 4² + 3² = 16 + 9 = 25 → a = √25 = 5 metros.',
                    }
                  : {
                      title: 'Resolver equação do 2.º grau',
                      problem: 'Resolva x² - 5x + 6 = 0.',
                      solution: 'a=1, b=-5, c=6. Δ = (-5)² - 4(1)(6) = 25 - 24 = 1. x = (5 ± 1)/2 → x₁ = 3 e x₂ = 2.',
                    },
            questions: [
              {
                id: `${key}-q1`,
                question:
                  grade === 7
                    ? 'Qual é o resultado de (-6) × (+4)?'
                    : grade === 8
                      ? 'Qual é a solução da equação 3x - 9 = 6?'
                      : 'Na equação x² - 4x + 4 = 0, quanto vale o discriminante Δ?',
                options:
                  grade === 7
                    ? ['24', '-24', '-10', '10']
                    : grade === 8
                      ? ['x = 1', 'x = 3', 'x = 5', 'x = 15']
                      : ['0', '4', '16', '-16'],
                correctIndex: grade === 7 ? 1 : grade === 8 ? 2 : 0,
                explanation:
                  grade === 7
                    ? 'Sinais diferentes na multiplicação originam resultado negativo: -24.'
                    : grade === 8
                      ? '3x = 6 + 9 → 3x = 15 → x = 5.'
                      : 'Δ = (-4)² - 4(1)(4) = 16 - 16 = 0 (uma raiz real dupla: x = 2).',
              },
              {
                id: `${key}-q2`,
                question:
                  grade === 7
                    ? 'Reduza a expressão 7a - 2a + 4:'
                    : grade === 8
                      ? 'Num triângulo retângulo de catetos 6 cm e 8 cm, quanto mede a hipotenusa?'
                      : 'Quantas raízes reais tem uma equação com Δ < 0?',
                options:
                  grade === 7
                    ? ['9a', '5a + 4', '9a + 4', '5a']
                    : grade === 8
                      ? ['10 cm', '12 cm', '14 cm', '48 cm']
                      : ['Duas raízes reais', 'Uma raiz real', 'Nenhuma raiz real', 'Infinitas raízes'],
                correctIndex: grade === 7 ? 1 : grade === 8 ? 0 : 2,
                explanation:
                  grade === 7
                    ? '7a - 2a = 5a; o termo independente 4 não se soma com a.'
                    : grade === 8
                      ? 'a² = 6² + 8² = 36 + 64 = 100 → a = 10 cm.'
                      : 'Quando Δ < 0, √Δ não existe no conjunto dos números reais.',
              },
            ],
          },
          {
            id: `${key}-estatistica`,
            trimester: 2,
            title: 'Proporcionalidade e Noções de Estatística',
            summary: 'Aplicar a regra de três simples e calcular médias aritméticas.',
            durationMinutes: 15,
            objective: 'Resolver problemas de grandezas diretamente proporcionais e interpretar médias.',
            explanation: [
              'Duas grandezas são diretamente proporcionais quando, ao duplicar uma, a outra também duplica na mesma razão. A regra de três simples resolve rapidamente problemas de consumo, velocidade e preços.',
              'A média aritmética de um conjunto de notas obtém-se somando todos os valores e dividindo pelo número de elementos.',
            ],
            keyPoints: [
              'Proporção direta: produto dos meios igual ao produto dos extremos.',
              'Média = (soma dos valores) ÷ (quantidade de valores).',
            ],
            workedExample: {
              title: 'Média trimestral',
              problem: 'Um aluno obteve 14, 16 e 15 nas provas de Matemática. Qual é a sua média?',
              solution: '(14 + 16 + 15) ÷ 3 = 45 ÷ 3 = 15 valores.',
            },
            questions: [
              {
                id: `${key}-q3`,
                question: 'Se 3 cadernos custam 1500 Kz, quanto custam 5 cadernos iguais?',
                options: ['2000 Kz', '2500 Kz', '3000 Kz', '2250 Kz'],
                correctIndex: 1,
                explanation: 'Cada caderno custa 1500 ÷ 3 = 500 Kz. Logo, 5 × 500 = 2500 Kz.',
              },
            ],
          },
        ]);
      }

      const title =
        grade === 10
          ? 'Funções Afins, Quadráticas e Trigonometria Básica'
          : grade === 11
            ? 'Logaritmos, Sucessões e Progressões'
            : 'Limites, Derivadas e Probabilidades';
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-analise`,
          trimester: 1,
          title,
          summary:
            grade === 10
              ? 'Analisar domínio, contradomínio, zeros de funções e razões trigonométricas.'
              : grade === 11
                ? 'Aplicar propriedades dos logaritmos e calcular termos de progressões aritméticas e geométricas.'
                : 'Calcular derivadas de funções polinomiais e determinar probabilidades em espaços amostrais.',
          durationMinutes: 20,
          objective:
            grade === 10
              ? 'Determinar zeros, monotonia e sinal de funções reais de variável real.'
              : grade === 11
                ? 'Resolver equações logarítmicas e somas de progressões.'
                : 'Interpretar a derivada como taxa de variação instantânea e declive da reta tangente.',
          explanation: [
            grade === 10
              ? 'Uma função f: A → B associa a cada elemento do domínio A um único elemento de B. Na função afim f(x) = mx + b, m é o declive (taxa de variação) e b é a ordenada na origem.'
              : grade === 11
                ? 'O logaritmo responde à pergunta: "a que expoente devo elevar a base a para obter b?". Isto é, logₐ(b) = x ⇔ aˣ = b (com a > 0, a ≠ 1 e b > 0).'
                : 'A derivada f\'(x) mede a taxa de variação instantânea de f(x). Para potências, aplica-se a regra: se f(x) = xⁿ, então f\'(x) = n · xⁿ⁻¹. A derivada de uma constante é zero.',
            grade === 10
              ? 'Num triângulo retângulo, sen(α) = cateto oposto / hipotenusa, cos(α) = cateto adjacente / hipotenusa e tg(α) = cateto oposto / cateto adjacente.'
              : grade === 11
                ? 'Numa Progressão Aritmética (PA), cada termo soma uma razão constante r: aₙ = a₁ + (n - 1)r. Numa Progressão Geométrica (PG), multiplica-se pela razão q: aₙ = a₁ · qⁿ⁻¹.'
                : 'Nos pontos críticos de máximo ou mínimo local de uma função derivável, a primeira derivada anula-se: f\'(x) = 0.',
          ],
          keyPoints:
            grade === 10
              ? [
                  'Zero da função: resolver f(x) = 0.',
                  'Relação fundamental da trigonometria: sen²(α) + cos²(α) = 1.',
                  'Se m > 0, f(x) = mx + b é estritamente crescente.',
                ]
              : grade === 11
                ? [
                    'log(A · B) = log(A) + log(B).',
                    'Termo geral da PA: aₙ = a₁ + (n - 1)r.',
                    'Soma dos n termos da PA: Sₙ = ((a₁ + aₙ) · n) / 2.',
                  ]
                : [
                    'Derivada de xⁿ é n · xⁿ⁻¹.',
                    'Probabilidade de Laplace: P(A) = casos favoráveis / casos possíveis.',
                    '0 ≤ P(A) ≤ 1.',
                  ],
          workedExample:
            grade === 10
              ? {
                  title: 'Zero e declive da função afim',
                  problem: 'Dada f(x) = 2x - 6, determine o zero da função e diga se é crescente ou decrescente.',
                  solution: '2x - 6 = 0 → x = 3 (zero). Como m = 2 > 0, a função é crescente.',
                }
              : grade === 11
                ? {
                    title: 'Termo de uma PA',
                    problem: 'Calcule o 10.º termo da PA (3, 7, 11, ...).',
                    solution: 'a₁ = 3, r = 7 - 3 = 4. a₁₀ = 3 + (10 - 1) × 4 = 3 + 36 = 39.',
                  }
                : {
                    title: 'Derivada de polinómio',
                    problem: 'Determine a derivada de f(x) = 3x² - 4x + 7 no ponto x = 2.',
                    solution: 'f\'(x) = 6x - 4. Para x = 2: f\'(2) = 6(2) - 4 = 8.',
                  },
          questions: [
            {
              id: `${key}-q1`,
              question:
                grade === 10
                  ? 'Qual é o zero da função f(x) = -3x + 12?'
                  : grade === 11
                    ? 'Quanto vale log₂(16)?'
                    : 'Qual é a derivada de f(x) = x³ + 5x?',
              options:
                grade === 10
                  ? ['x = -4', 'x = 4', 'x = 12', 'x = 3']
                  : grade === 11
                    ? ['2', '3', '4', '8']
                    : ['3x² + 5', 'x² + 5', '3x + 5', '3x³ + 5'],
              correctIndex: grade === 10 ? 1 : grade === 11 ? 2 : 0,
              explanation:
                grade === 10
                  ? '-3x + 12 = 0 → 3x = 12 → x = 4.'
                  : grade === 11
                    ? '2⁴ = 16, portanto log₂(16) = 4.'
                    : 'Aplicando a regra da potência: (x³)\' = 3x² e (5x)\' = 5.',
            },
            {
              id: `${key}-q2`,
              question:
                grade === 10
                  ? 'Se sen(α) = 0,6 num ângulo agudo, quanto vale cos(α)?'
                  : grade === 11
                    ? 'Qual é o 5.º termo da PG (2, 6, 18, ...)?'
                    : 'Num lançamento de um dado equilibrado (1 a 6), qual a probabilidade de sair um número par?',
              options:
                grade === 10
                  ? ['0,4', '0,8', '0,5', '1,0']
                  : grade === 11
                    ? ['54', '162', '81', '108']
                    : ['1/6', '1/3', '1/2', '2/3'],
              correctIndex: grade === 10 ? 1 : grade === 11 ? 1 : 2,
              explanation:
                grade === 10
                  ? '0,6² + cos²(α) = 1 → cos²(α) = 0,64 → cos(α) = 0,8.'
                  : grade === 11
                    ? 'Razão q = 3. a₅ = 2 × 3⁴ = 2 × 81 = 162.'
                    : 'Os números pares são {2, 4, 6} (3 casos favoráveis em 6 possíveis): 3/6 = 1/2.',
            },
          ],
        },
      ]);
    }

    case 'Língua Portuguesa':
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-literatura-gramatica`,
          trimester: 1,
          title: isCiclo2
            ? 'Literatura Angolana, Figuras de Estilo e Texto Argumentativo'
            : 'Análise Sintática, Concordância e Produção de Textos',
          summary: isCiclo2
            ? 'Analisar autores angolanos e estruturar dissertações argumentativas com rigor.'
            : 'Dominar orações coordenadas, subordinadas e regras de concordância verbal.',
          durationMinutes: 16,
          objective: isCiclo2
            ? 'Identificar recursos expressivos e defender uma tese com argumentos consistentes.'
            : 'Construir frases complexas sem erros de concordância ou regência.',
          explanation: [
            isCiclo2
              ? 'A literatura angolana moderna afirma a identidade cultural e social do país através de obras de autores como Agostinho Neto, Pepetela, Manuel Rui, Ondjaki e Luandino Vieira.'
              : 'Na análise sintática, distinguimos orações coordenadas (independentes ligadas por conjunções como "e", "mas", "logo") de orações subordinadas (que dependem sintaticamente de uma oração principal).',
            isCiclo2
              ? 'Num texto argumentativo, a introdução apresenta o tema e a tese; o desenvolvimento sustenta a tese com argumentos e exemplos; a conclusão sintetiza a posição defendida.'
              : 'O verbo concorda sempre em número e pessoa com o seu sujeito: "A maioria dos estudantes participou" ou "participaram" (concordância com o núcleo ou com o especificador plural).',
          ],
          keyPoints: isCiclo2
            ? [
                'Metáfora: comparação implícita entre dois elementos.',
                'Antítese: aproximação de ideias opostas (ex.: luz e sombra).',
                'Tese + Argumentos + Conclusão = estrutura base da dissertação.',
              ]
            : [
                'Conjunções adversativas ("mas", "porém", "contudo") indicam contraste.',
                'Conjunções conclusivas ("portanto", "logo") indicam consequência.',
                'Evitar o uso da vírgula entre o sujeito e o verbo.',
              ],
          workedExample: {
            title: isCiclo2 ? 'Identificar figura de estilo' : 'Corrigir pontuação',
            problem: isCiclo2
              ? 'Identifique a figura de estilo em: "A educação é a chave que abre o futuro."'
              : 'Corrija a frase: "Os alunos da 8.ª classe, entregaram os trabalhos ontem."',
            solution: isCiclo2
              ? 'Metáfora — compara implicitamente a educação a uma chave.'
              : 'Retira-se a vírgula entre sujeito e verbo: "Os alunos da 8.ª classe entregaram os trabalhos ontem."',
          },
          questions: [
            {
              id: `${key}-q1`,
              question: isCiclo2
                ? 'Qual recurso estilístico aproxima palavras de sentidos opostos na mesma frase?'
                : 'Qual destas conjunções introduz uma ideia de conclusão?',
              options: isCiclo2
                ? ['Hipérbole', 'Antítese', 'Aliteração', 'Pleonasmo']
                : ['Contudo', 'Embora', 'Portanto', 'Todavia'],
              correctIndex: isCiclo2 ? 1 : 2,
              explanation: isCiclo2
                ? 'A antítese contrapõe ideias opostas para reforçar o contraste expressivo.'
                : '"Portanto" é uma conjunção coordenativa conclusiva.',
            },
          ],
        },
      ]);

    case 'Física':
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-mecanica`,
          trimester: 1,
          title: isCiclo2 ? 'Leis de Newton, Trabalho e Energia' : 'Cinemática: Velocidade Média e Forças',
          summary:
            isCiclo2
              ? 'Relacionar força resultante, massa, aceleração e conservação de energia mecânica.'
              : 'Calcular velocidade média, converter km/h em m/s e representar forças.',
          durationMinutes: 18,
          objective:
            isCiclo2
              ? 'Aplicar F = m · a e calcular energia cinética e potencial gravítica.'
              : 'Aplicar a fórmula v = Δs / Δt em movimentos retilíneos uniformes.',
          explanation: [
            isCiclo2
              ? 'A 2.ª Lei de Newton estabelece que a força resultante aplicada a um corpo é igual ao produto da sua massa pela aceleração adquirida: F = m · a (unidade SI: Newton, N).'
              : 'A velocidade média mede a rapidez com que um móvel percorre uma distância num intervalo de tempo: v = Δs / Δt. No Sistema Internacional mede-se em m/s.',
            isCiclo2
              ? 'A energia cinética depende do movimento (Ec = ½ m · v²) e a energia potencial gravítica depende da altura (Ep = m · g · h).'
              : 'Para converter km/h para m/s dividimos por 3,6; para converter m/s para km/h multiplicamos por 3,6.',
          ],
          keyPoints: [
            'Sistema Internacional: massa em kg, tempo em s, força em N.',
            '1 m/s = 3,6 km/h.',
            isCiclo2 ? 'Energia mecânica total: Em = Ec + Ep.' : 'v = d / t.',
          ],
          workedExample: isCiclo2
            ? {
                title: 'Aplicação da 2.ª Lei de Newton',
                problem: 'Um bloco de 4 kg sofre uma força resultante de 20 N. Qual é a sua aceleração?',
                solution: 'a = F / m = 20 N / 4 kg = 5 m/s².',
              }
            : {
                title: 'Viagem entre províncias',
                problem: 'Um autocarro percorre 240 km em 3 horas. Qual é a velocidade média em km/h?',
                solution: 'v = 240 km / 3 h = 80 km/h.',
              },
          questions: [
            {
              id: `${key}-q1`,
              question: isCiclo2
                ? 'Que força é necessária para acelerar um corpo de 10 kg a 3 m/s²?'
                : 'A quantos m/s corresponde a velocidade de 72 km/h?',
              options: isCiclo2 ? ['13 N', '30 N', '3,3 N', '300 N'] : ['15 m/s', '20 m/s', '25 m/s', '36 m/s'],
              correctIndex: 1,
              explanation: isCiclo2
                ? 'F = m · a = 10 × 3 = 30 N.'
                : '72 ÷ 3,6 = 20 m/s.',
            },
          ],
        },
      ]);

    case 'Química':
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-atomo-reacoes`,
          trimester: 1,
          title: isCiclo2 ? 'Estequiometria, Mol e Equilíbrio Químico' : 'Estrutura Atómica, Tabela Periódica e Ligações',
          summary:
            isCiclo2
              ? 'Calcular massa molar, número de moles e acertar equações químicas.'
              : 'Compreender protões, neutrões, eletrões e distinguir ligações iónicas e covalentes.',
          durationMinutes: 17,
          objective:
            isCiclo2
              ? 'Relacionar massa, massa molar e quantidade de matéria (n = m / M).'
              : 'Identificar o número atómico (Z) e o número de massa (A) de um elemento.',
          explanation: [
            isCiclo2
              ? 'A mole (mol) representa 6,02 × 10²³ entidades elementares (Constante de Avogadro). A quantidade de substância calcula-se por n = m / M, onde m é a massa em gramas e M é a massa molar em g/mol.'
              : 'O átomo é constituído por um núcleo central (com protões de carga positiva e neutrões sem carga) rodeado pela nuvem eletrónica (eletrões de carga negativa).',
            isCiclo2
              ? 'Pela Lei de Lavoisier (conservação da massa), o número total de átomos de cada elemento nos reagentes tem de ser igual ao dos produtos.'
              : 'Na ligação iónica há transferência de eletrões (metal + não-metal); na ligação covalente há partilha de pares de eletrões entre não-metais.',
          ],
          keyPoints: [
            'Número atómico (Z) = número de protões.',
            'Número de massa (A) = protões + neutrões.',
            isCiclo2 ? 'n = m / M (quantidade química em mol).' : 'Ligação covalente = partilha de eletrões.',
          ],
          workedExample: isCiclo2
            ? {
                title: 'Cálculo do número de moles',
                problem: 'Quantas moles existem em 36 g de água (H₂O), sabendo que M(H₂O) = 18 g/mol?',
                solution: 'n = 36 g / 18 g/mol = 2 mol.',
              }
            : {
                title: 'Partículas subatómicas',
                problem: 'Um átomo neutro de Carbono-12 tem Z = 6 e A = 12. Quantos neutrões possui?',
                solution: 'N = A - Z = 12 - 6 = 6 neutrões.',
              },
          questions: [
            {
              id: `${key}-q1`,
              question: isCiclo2
                ? 'Qual é a massa de 2 mol de CO₂ (M = 44 g/mol)?'
                : 'Qual partícula atómica tem carga elétrica negativa?',
              options: isCiclo2 ? ['22 g', '44 g', '88 g', '66 g'] : ['Protão', 'Neutrão', 'Eletrão', 'Núcleo'],
              correctIndex: 2,
              explanation: isCiclo2
                ? 'm = n × M = 2 × 44 = 88 g.'
                : 'O eletrão possui carga elétrica negativa (-1).',
            },
          ],
        },
      ]);

    case 'Biologia':
    case 'Geologia':
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-vida-terra`,
          trimester: 1,
          title:
            subjectName === 'Geologia'
              ? 'Rochas, Minerais e Estrutura Interna da Terra'
              : isCiclo2
                ? 'Genética Mendeliana e Metabolismo Celular'
                : 'A Célula, Fotossíntese e Sistemas do Corpo',
          summary:
            subjectName === 'Geologia'
              ? 'Distinguir rochas magmáticas, sedimentares e metamórficas e compreender a tectónica de placas.'
              : isCiclo2
                ? 'Analisar cruzamentos genéticos (1.ª Lei de Mendel) e etapas da respiração celular.'
                : 'Diferenciar célula animal de célula vegetal e compreender organelos essenciais.',
          durationMinutes: 16,
          objective:
            subjectName === 'Geologia'
              ? 'Relacionar o ciclo das rochas com os processos internos e externos da Terra.'
              : isCiclo2
                ? 'Determinar genótipos e fenótipos num cruzamento monohíbrido.'
                : 'Identificar as funções da membrana celular, mitocôndria e cloroplasto.',
          explanation: [
            subjectName === 'Geologia'
              ? 'A Terra divide-se em crosta, manto e núcleo. As rochas classificam-se em magmáticas (arrefecimento do magma), sedimentares (deposição e compactação de sedimentos) e metamórficas (transformação por alta pressão e temperatura).'
              : isCiclo2
                ? 'Na genética, os alelos podem ser dominantes (representados por letra maiúscula, ex.: A) ou recessivos (minúscula, ex.: a). Um indivíduo Aa é heterozigótico e manifesta o fenótipo dominante.'
                : 'Todas as células possuem membrana plasmática, citoplasma e material genético (ADN). As células vegetais distinguem-se por apresentarem parede celular de celulose e cloroplastos para a fotossíntese.',
          ],
          keyPoints: [
            subjectName === 'Geologia'
              ? 'Rochas sedimentares guardam fósseis.'
              : isCiclo2
                ? 'Homozigótico: AA ou aa; Heterozigótico: Aa.'
                : 'Mitocôndria: produção de energia (respiração celular).',
            subjectName === 'Geologia'
              ? 'Angola possui importantes recursos minerais como diamantes, ferro e petróleo.'
              : 'ADN armazena a informação genética dos seres vivos.',
          ],
          workedExample: {
            title: subjectName === 'Geologia' ? 'Classificação rochosa' : 'Aplicação conceptual',
            problem:
              subjectName === 'Geologia'
                ? 'O granito forma-se pelo arrefecimento lento do magma em profundidade. Que tipo de rocha é?'
                : isCiclo2
                  ? 'Num cruzamento entre dois heterozigóticos (Aa × Aa), qual a probabilidade de nascer um descendente recessivo (aa)?'
                  : 'Porque uma célula animal não realiza fotossíntese?',
            solution:
              subjectName === 'Geologia'
                ? 'É uma rocha magmática intrusiva (plutónica).'
                : isCiclo2
                  ? 'As combinações possíveis são AA, Aa, Aa, aa. Logo, aa ocorre em 1 de 4 casos = 25%.'
                  : 'Porque não possui cloroplastos nem clorofila.',
          },
          questions: [
            {
              id: `${key}-q1`,
              question:
                subjectName === 'Geologia'
                  ? 'Em que tipo de rocha é mais frequente encontrar fósseis?'
                  : isCiclo2
                    ? 'Como se designa o conjunto de características visíveis de um organismo?'
                    : 'Qual organelo celular é responsável pela produção de energia (ATP)?',
              options:
                subjectName === 'Geologia'
                  ? ['Magmática', 'Sedimentar', 'Metamórfica', 'Vulcânica']
                  : isCiclo2
                    ? ['Genótipo', 'Fenótipo', 'Cromossoma', 'Alelo']
                    : ['Ribossoma', 'Mitocôndria', 'Vacúolo', 'Lisossoma'],
              correctIndex: 1,
              explanation:
                subjectName === 'Geologia'
                  ? 'As camadas de sedimentos depositam-se suavemente e preservam restos de seres vivos.'
                  : isCiclo2
                    ? 'Fenótipo é a expressão observável do genótipo em interação com o ambiente.'
                    : 'A mitocôndria realiza a respiração celular aeróbia, gerando ATP.',
            },
          ],
        },
      ]);

    case 'História':
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-historia`,
          trimester: 1,
          title: isCiclo2 ? 'Descolonização Africana e História Contemporânea de Angola' : 'Expansão, Resistência e Independência de Angola',
          summary: 'Analisar os movimentos de libertação, a unidade africana e a reconstrução nacional.',
          durationMinutes: 16,
          objective: 'Relacionar os marcos históricos de Angola com o contexto africano e mundial.',
          explanation: [
            'A resistência à ocupação colonial em Angola percorreu séculos, desde figuras históricas dos reinos pré-coloniais até à organização dos movimentos nacionalistas no século XX.',
            'Com o fim dos conflitos em 2002 (Acordos do Luena, 4 de Abril — Dia da Paz e Reconciliação Nacional), Angola consolidou a reconstrução das infraestruturas e a expansão do sistema educativo.',
          ],
          keyPoints: [
            '4 de Fevereiro de 1961: Início da Luta Armada de Libertação Nacional.',
            '11 de Novembro de 1975: Proclamação da Independência Nacional.',
            '4 de Abril de 2002: Dia da Paz e Reconciliação Nacional.',
          ],
          workedExample: {
            title: 'Interpretação histórica',
            problem: 'Qual a importância histórica de 4 de Abril de 2002 para Angola?',
            solution: 'Marca a assinatura do memorando de paz, encerrando o conflito armado e abrindo caminho à reconciliação e ao desenvolvimento nacional.',
          },
          questions: [
            {
              id: `${key}-q1`,
              question: 'O que se celebra em Angola no dia 4 de Abril?',
              options: [
                'Dia do Trabalhador',
                'Dia da Paz e Reconciliação Nacional',
                'Dia da Independência',
                'Dia de África',
              ],
              correctIndex: 1,
              explanation: 'A 4 de Abril de 2002 foi assinado o Memorando de Entendimento que selou a paz em Angola.',
            },
          ],
        },
      ]);

    case 'Geografia':
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-geografia`,
          trimester: 1,
          title: isCiclo2 ? 'Demografia, Recursos Naturais e Integração Regional (SADC)' : 'Relevo, Bacias Hidrográficas e Economia de Angola',
          summary: 'Estudar o potencial agrícola, energético e populacional das províncias angolanas.',
          durationMinutes: 15,
          objective: 'Analisar a distribuição da população e os principais recursos económicos de Angola.',
          explanation: [
            'Angola apresenta grande diversidade geográfica: da faixa costeira semiárida no sudoeste (Deserto do Namibe) ao planalto central (Huambo e Bié) e às florestas tropicais húmidas do norte (Cabinda e Uíge).',
            'Na esfera regional, Angola integra a SADC (Comunidade de Desenvolvimento da África Austral), cooperando em corredores logísticos como o Caminho de Ferro de Benguela (CFB) do Lobito ao interior do continente.',
          ],
          keyPoints: [
            'Morro do Moco (Huambo): ponto mais alto de Angola (2620 m).',
            'Corredor do Lobito liga o porto atlântico à RDC e à Zâmbia.',
            'SADC promove integração económica na África Austral.',
          ],
          workedExample: {
            title: 'Geografia física de Angola',
            problem: 'Em que província se localiza o Morro do Moco, ponto mais elevado de Angola?',
            solution: 'Na província do Huambo.',
          },
          questions: [
            {
              id: `${key}-q1`,
              question: 'Qual é o ponto mais alto de Angola?',
              options: ['Serra da Leba', 'Morro do Moco', 'Tundavala', 'Pedras Negras de Pungo Andongo'],
              correctIndex: 1,
              explanation: 'O Morro do Moco, no Huambo, atinge 2620 metros de altitude.',
            },
          ],
        },
      ]);

    case 'Filosofia':
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-filosofia`,
          trimester: 1,
          title: 'Introdução ao Pensamento Filosófico, Lógica e Ética',
          summary: 'Distinguir mito de logos, construir argumentos válidos e refletir sobre a ética cidadã.',
          durationMinutes: 15,
          objective: 'Identificar premissas, conclusões e valores éticos na vida em sociedade.',
          explanation: [
            'A Filosofia nasce da admiração e da dúvida perante o mundo, procurando explicações racionais (logos) em vez de meras narrativas míticas. Desenvolve o espírito crítico e a capacidade de argumentar com coerência.',
            'Na Lógica formal, um argumento válido garante que, se as premissas forem verdadeiras, a conclusão também será necessariamente verdadeira.',
          ],
          keyPoints: [
            'Logos: discurso racional fundamentado em argumentos.',
            'Ética: reflexão crítica sobre os princípios morais que orientam a ação humana.',
            'Silogismo: raciocínio dedutivo com duas premissas e uma conclusão.',
          ],
          workedExample: {
            title: 'Analisar um silogismo',
            problem: 'Premissa 1: Todos os cidadãos têm direitos. Premissa 2: A Ana é cidadã. Qual é a conclusão válida?',
            solution: 'Conclusão: Logo, a Ana tem direitos.',
          },
          questions: [
            {
              id: `${key}-q1`,
              question: 'Qual ramo da Filosofia estuda as regras do raciocínio válido?',
              options: ['Estética', 'Lógica', 'Metafísica', 'Ontologia'],
              correctIndex: 1,
              explanation: 'A Lógica analisa a estrutura dos argumentos e a validade das inferências.',
            },
          ],
        },
      ]);

    case 'Introdução à Economia':
    case 'Empreendedorismo':
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-economia`,
          trimester: 1,
          title: subjectName === 'Empreendedorismo' ? 'Plano de Negócio e Inovação Local' : 'Oferta, Procura e Circuito Económico',
          summary: 'Compreender como funcionam os mercados, os custos, a poupança e a criação de valor.',
          durationMinutes: 15,
          objective: 'Analisar o equilíbrio de mercado e calcular margens básicas de um empreendimento.',
          explanation: [
            'Na economia, os recursos são limitados face às necessidades humanas, exigindo escolhas eficientes (custo de oportunidade). Quando a procura por um bem aumenta e a oferta permanece igual, o preço tende a subir.',
            'Para empreender de forma sustentável é essencial calcular custos fixos e variáveis, definir um preço justo e manter uma reserva financeira.',
          ],
          keyPoints: [
            'Lucro = Receita Total - Custos Totais.',
            'Oferta e procura determinam o preço de equilíbrio.',
            'Custo de oportunidade é o valor da melhor alternativa não escolhida.',
          ],
          workedExample: {
            title: 'Cálculo de resultado mensal',
            problem: 'Uma pequena gráfica escolar fatura 150 000 Kz e tem custos totais de 95 000 Kz. Qual é o lucro?',
            solution: 'Lucro = 150 000 - 95 000 = 55 000 Kz.',
          },
          questions: [
            {
              id: `${key}-q1`,
              question: 'Se os custos totais são 80 000 Kz e a receita é 110 000 Kz, qual é o lucro?',
              options: ['20 000 Kz', '30 000 Kz', '190 000 Kz', '80 000 Kz'],
              correctIndex: 1,
              explanation: '110 000 - 80 000 = 30 000 Kz.',
            },
          ],
        },
      ]);

    case 'Introdução ao Direito':
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-direito`,
          trimester: 1,
          title: 'Constituição da República de Angola e Direitos Fundamentais',
          summary: 'Conhecer as fontes do Direito, a hierarquia das normas e os deveres de cidadania.',
          durationMinutes: 15,
          objective: 'Distinguir normas jurídicas de normas morais e compreender o papel da Constituição.',
          explanation: [
            'O Direito organiza a vida em sociedade através de normas jurídicas obrigatórias cuja violação acarreta sanções aplicadas pelo Estado.',
            'A Constituição da República de Angola é a Lei Fundamental do país: nenhuma outra lei pode contrariar os direitos, liberdades e garantias nela consagrados.',
          ],
          keyPoints: [
            'Constituição: lei suprema do ordenamento jurídico.',
            'Direitos e deveres caminham juntos na cidadania democrática.',
            'Separação de poderes: Legislativo, Executivo e Judicial.',
          ],
          workedExample: {
            title: 'Hierarquia das leis',
            problem: 'Se um regulamento administrativo contrariar a Constituição, qual norma prevalece?',
            solution: 'Prevalece sempre a Constituição, por estar no topo da hierarquia normativa.',
          },
          questions: [
            {
              id: `${key}-q1`,
              question: 'Qual é a lei fundamental no ordenamento jurídico angolano?',
              options: ['Código Civil', 'Constituição da República de Angola', 'Regulamento Escolar', 'Decreto Municipal'],
              correctIndex: 1,
              explanation: 'A Constituição ocupa o topo da hierarquia das leis.',
            },
          ],
        },
      ]);

    case 'Língua Inglesa':
    case 'Língua Francesa': {
      const isEnglish = subjectName === 'Língua Inglesa';
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-idiomas`,
          trimester: 1,
          title: isEnglish ? 'Verb Tenses, Vocabulary & Reading' : 'Conjugaison, Vocabulaire et Compréhension',
          summary: isEnglish
            ? 'Praticar Present Simple, Past Simple e interpretação de textos em inglês.'
            : 'Praticar estruturas essenciais de comunicação em língua francesa.',
          durationMinutes: 14,
          objective: isEnglish
            ? 'Formular frases afirmativas, negativas e interrogativas em inglês.'
            : 'Apresentar-se e construir frases simples no presente em francês.',
          explanation: isEnglish
            ? [
                'Em inglês, usamos o Present Simple para rotinas e factos gerais (ex.: "Students study every day"). Na 3.ª pessoa do singular (he, she, it) acrescentamos -s ao verbo ("She studies Mathematics").',
                'Para perguntas e negativas no Present Simple utilizamos os auxiliares "do" e "does".',
              ]
            : [
                'Em francês, os verbos fundamentais "être" (ser/estar) e "avoir" (ter) são a base da comunicação diária: "Je suis étudiant" / "J\'ai un livre".',
                'A leitura atenta dos artigos definidos ("le", "la", "les") ajuda a identificar género e número.',
              ],
          keyPoints: isEnglish
            ? ['He/She/It + verb + s (Present Simple).', 'Negative: do not (don\'t) / does not (doesn\'t).']
            : ['Être: je suis, tu es, il/elle est, nous sommes.', 'Avoir: j\'ai, tu as, il/elle a, nous avons.'],
          workedExample: isEnglish
            ? {
                title: '3.ª pessoa do singular',
                problem: 'Complete: "He ___ (go) to school in Lubango."',
                solution: 'He goes to school in Lubango.',
              }
            : {
                title: 'Uso do verbo être',
                problem: 'Complete: "Nous ___ élèves en Angola."',
                solution: 'Nous sommes élèves en Angola.',
              },
          questions: [
            {
              id: `${key}-q1`,
              question: isEnglish
                ? 'Choose the correct sentence:'
                : 'Complete: "Elle ___ un cahier neuf."',
              options: isEnglish
                ? ['She study every morning.', 'She studies every morning.', 'She studying every morning.', 'She are study every morning.']
                : ['suis', 'es', 'a', 'avons'],
              correctIndex: isEnglish ? 1 : 2,
              explanation: isEnglish
                ? 'Com "She", o verbo recebe -ies no Present Simple: "studies".'
                : 'Com "Elle" (3.ª pessoa singular), o verbo avoir conjuga-se "a".',
            },
          ],
        },
      ]);
    }

    default:
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-pratica`,
          trimester: 1,
          title: `${subjectName} — Prática e Metodologia (${grade}.ª Classe)`,
          summary: `Objetivos formativos, técnicas e trabalho prático em ${subjectName}.`,
          durationMinutes: 12,
          objective: `Consolidar competências práticas e cidadãs em ${subjectName}.`,
          explanation: [
            `A disciplina de ${subjectName} na ${grade}.ª classe reforça a autonomia do estudante, a ética cidadã, a criatividade técnica e o bem-estar físico e social.`,
          ],
          keyPoints: [
            'Planeamento e rigor na execução das atividades.',
            'Respeito pelas normas de segurança, saúde e convivência.',
          ],
          workedExample: {
            title: 'Aplicação prática',
            problem: `Como organizar um projeto ou rotina de ${subjectName}?`,
            solution: 'Definir metas claras, preparar os materiais necessários e avaliar os resultados obtidos.',
          },
          questions: [
            {
              id: `${key}-q1`,
              question: `Qual elemento é indispensável para um bom desempenho em ${subjectName}?`,
              options: ['Regularidade e preparação', 'Improvisação sem regras', 'Falta de atenção', 'Desorganização'],
              correctIndex: 0,
              explanation: 'A preparação contínua e o método garantem evolução consistente.',
            },
          ],
        },
      ]);
  }
}
