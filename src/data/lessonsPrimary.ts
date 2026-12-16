import type { Lesson, Trimester } from '../types/study.ts';

function ensureThreeTrimesters(
  key: string,
  grade: number,
  subjectName: string,
  lessons: Lesson[],
): Lesson[] {
  const result = [...lessons];
  const existing = new Set(result.map((l) => l.trimester));

  const domainTrimesters = getPrimaryDomainTrimesters(key, grade, subjectName);

  for (const t of [1, 2, 3] as Trimester[]) {
    if (!existing.has(t)) {
      result.push(domainTrimesters[t]);
    }
  }

  return result.sort((a, b) => a.trimester - b.trimester);
}

function getPrimaryDomainTrimesters(
  key: string,
  grade: number,
  subjectName: string,
): Record<Trimester, Lesson> {
  if (subjectName === 'Estudo do Meio' || subjectName === 'Ciências da Natureza') {
    return {
      1: {
        id: `${key}-t1`,
        trimester: 1,
        title: 'O Corpo Humano e a Saúde na Comunidade',
        summary: 'Órgãos dos sentidos, alimentação equilibrada e prevenção de doenças comuns.',
        durationMinutes: 14,
        objective: 'Reconhecer os cuidados básicos de higiene e nutrição para crescer saudável.',
        explanation: [
          'O nosso corpo precisa de alimentos variados, água potável, descanso e higiene diária para funcionar bem e combater doenças.',
          'Em Angola, prevenir a malária e doenças diarreicas começa com hábitos simples: usar rede mosquiteira, ferver ou tratar a água e lavar as mãos com sabão.',
        ],
        keyPoints: [
          'Higiene pessoal: lavar as mãos antes de comer e escovar os dentes.',
          'Alimentação equilibrada: combinar hidratos, proteínas, frutas e legumes.',
          'Água segura: beber apenas água filtrada, fervida ou tratada.',
        ],
        workedExample: {
          title: 'Prevenção de doenças hídricas',
          problem: 'Numa casa sem água canalizada tratada, que passo garante água segura para beber?',
          steps: [
            'Passo 1: Coar a água num pano limpo para retirar impurezas visíveis.',
            'Passo 2: Ferver a água durante alguns minutos ou aplicar desinfetante próprio.',
            'Passo 3: Guardar em recipiente limpo e bem tapado.',
          ],
          solution: 'Filtrar/coar e ferver ou desinfetar a água, guardando-a em recipiente tapado.',
        },
        questions: [
          {
            id: `${key}-t1-q1`,
            difficulty: 'facil',
            skill: 'compreensao',
            conceptTag: 'Higiene e Água Segura',
            question: 'Qual medida ajuda a evitar doenças transmitidas por água contaminada?',
            options: [
              'Ferver ou filtrar a água antes de beber',
              'Deixar os baldes destapados ao sol',
              'Beber diretamente de charcos',
              'Guardar água sem lavar o recipiente',
            ],
            correctIndex: 0,
            explanation: 'Ferver ou filtrar elimina microrganismos nocivos presentes na água não tratada.',
          },
        ],
      },
      2: {
        id: `${key}-t2`,
        trimester: 2,
        title: 'Seres Vivos, Cadeias Alimentares e Clima',
        summary: 'Relações entre plantas, animais e fatores do ambiente como luz, solo e água.',
        durationMinutes: 15,
        objective: 'Compreender como produtores, consumidores e decompositores mantêm o equilíbrio natural.',
        explanation: [
          'As plantas verdes produzem o seu próprio alimento através da fotossíntese usando luz solar, água e dióxido de carbono. Por isso são chamadas produtoras.',
          'Os animais alimentam-se de plantas (herbívoros) ou de outros animais (carnívoros), formando cadeias alimentares equilibradas nos rios, savanas e florestas de Angola.',
        ],
        keyPoints: [
          'Produtores: plantas verdes que realizam fotossíntese.',
          'Consumidores: animais herbívoros, carnívoros e omnívoros.',
          'Decompositores: fungos e bactérias que reciclam nutrientes do solo.',
        ],
        workedExample: {
          title: 'Construir uma cadeia alimentar',
          problem: 'Ordene numa cadeia alimentar simples: leão, capim, gazela.',
          steps: [
            'Passo 1: Identificar o produtor (planta que fabrica o próprio alimento): capim.',
            'Passo 2: Identificar quem se alimenta da planta (herbívoro): gazela.',
            'Passo 3: Identificar o predador seguinte (carnívoro): leão.',
          ],
          solution: 'Capim → Gazela → Leão.',
        },
        questions: [
          {
            id: `${key}-t2-q1`,
            difficulty: 'medio',
            skill: 'aplicacao',
            conceptTag: 'Cadeia Alimentar',
            question: 'Numa cadeia alimentar "Milho → Gafanhoto → Ave", qual ser vivo é o produtor?',
            options: ['Milho', 'Gafanhoto', 'Ave', 'Nenhum deles'],
            correctIndex: 0,
            explanation: 'O milho é uma planta que realiza fotossíntese, iniciando a cadeia alimentar.',
          },
        ],
      },
      3: {
        id: `${key}-t3`,
        trimester: 3,
        title: 'Proteção Ambiental e Energia no Quotidiano',
        summary: 'Conservação das florestas, solos e fontes de energia renováveis e não renováveis.',
        durationMinutes: 14,
        objective: 'Distinguir práticas sustentáveis de ações que degradam o solo e a água.',
        explanation: [
          'Queimadas descontroladas e abate excessivo de árvores empobrecem o solo, reduzem a biodiversidade e favorecem a erosão quando chegam as chuvas.',
          'Em Angola, a energia hidroelétrica gerada em rios como o Kwanza e o aproveitamento solar são exemplos de energia renovável que ajudam o desenvolvimento sustentável.',
        ],
        keyPoints: [
          'Energia renovável: solar, hídrica e eólica (renovam-se na natureza).',
          'Reflorestação protege o solo contra a erosão das chuvas.',
          'Separar e reduzir resíduos mantém as cidades e bairros saudáveis.',
        ],
        workedExample: {
          title: 'Avaliar impacto ambiental',
          problem: 'Porque plantar árvores numa encosta evita deslizamentos na época das chuvas?',
          steps: [
            'Passo 1: Analisar o papel das raízes na terra.',
            'Passo 2: Relacionar raízes com a força da água da chuva.',
          ],
          solution: 'As raízes seguram o solo e as folhas reduzem o impacto direto das gotas de chuva, diminuindo a erosão.',
        },
        questions: [
          {
            id: `${key}-t3-q1`,
            difficulty: 'dificil',
            skill: 'analise',
            conceptTag: 'Conservação do Solo',
            question: 'Qual prática protege mais eficazmente um terreno agrícola contra a erosão pelas chuvas?',
            options: [
              'Manter cobertura vegetal e plantar árvores em volta',
              'Queimar toda a vegetação antes das chuvas',
              'Retirar todas as raízes do terreno',
              'Deixar o solo sempre nu e inclinado',
            ],
            correctIndex: 0,
            explanation: 'A cobertura vegetal amortece a água da chuva e as raízes fixam as partículas do solo.',
          },
        ],
      },
    };
  }

  if (subjectName === 'História') {
    return {
      1: {
        id: `${key}-t1`,
        trimester: 1,
        title: 'Povos, Reinos e Cultura em Angola',
        summary: 'Origens dos reinos históricos e organização social das comunidades.',
        durationMinutes: 14,
        objective: 'Compreender a organização política, económica e cultural dos antigos reinos.',
        explanation: [
          'Os antigos reinos em território angolano desenvolviam agricultura, cerâmica, tecelagem, trabalho do ferro e trocas comerciais entre o interior e o litoral.',
          'A tradição oral transmitida pelos mais velhos preserva a memória, os provérbios e a história das comunidades.',
        ],
        keyPoints: [
          'Metalurgia do ferro fortaleceu a agricultura e os ofícios.',
          'Tradição oral transmite valores e memória coletiva.',
        ],
        workedExample: {
          title: 'Analisar fontes históricas',
          problem: 'Para além de documentos escritos, que outra fonte ajuda a estudar a história antiga de Angola?',
          steps: [
            'Passo 1: Recordar o que preservam as comunidades sem escrita antiga.',
            'Passo 2: Incluir vestígios arqueológicos e relatos orais.',
          ],
          solution: 'A tradição oral e os vestígios arqueológicos (cerâmica, instrumentos de ferro e ruínas como em Mbanza Kongo).',
        },
        questions: [
          {
            id: `${key}-t1-q1`,
            difficulty: 'facil',
            skill: 'compreensao',
            conceptTag: 'Fontes Históricas',
            question: 'Que papel desempenha a tradição oral na História de Angola?',
            options: [
              'Preserva memórias, linhagens e ensinamentos transmitidos entre gerações',
              'Substitui todos os factos por ficção recente',
              'Serve apenas para contar números matemáticos',
              'Impede o estudo dos monumentos históricos',
            ],
            correctIndex: 0,
            explanation: 'A tradição oral é uma fonte histórica essencial reconhecida pelos historiadores africanos.',
          },
        ],
      },
      2: {
        id: `${key}-t2`,
        trimester: 2,
        title: 'Resistência Anticolonial e Luta pela Liberdade',
        summary: 'A resistência ao domínio colonial e o despertar nacionalista angolano.',
        durationMinutes: 15,
        objective: 'Relacionar a resistência histórica à organização da luta de libertação nacional.',
        explanation: [
          'Desde o século XVII, figuras como a Rainha Nzinga Mbandi resistiram às tentativas de dominação estrangeira usando estratégia política e militar.',
          'No século XX, o movimento nacionalista organizou a luta pela autodeterminação, marcada pelo início da luta armada em 4 de Fevereiro de 1961.',
        ],
        keyPoints: [
          'Resistência secular: da defesa dos reinos ao nacionalismo moderno.',
          '4 de Fevereiro de 1961: marco histórico do início da luta armada.',
        ],
        workedExample: {
          title: 'Relação de causa e efeito',
          problem: 'Porque o estudo da resistência é fundamental para compreender a Independência de Angola?',
          steps: [
            'Passo 1: Identificar o desejo contínuo de soberania desde os reinos antigos.',
            'Passo 2: Ligar a mobilização do século XX à conquista de 1975.',
          ],
          solution: 'Mostra que a Independência foi resultado de uma longa trajetória de defesa da dignidade e soberania do povo angolano.',
        },
        questions: [
          {
            id: `${key}-t2-q1`,
            difficulty: 'medio',
            skill: 'compreensao',
            conceptTag: 'Luta de Libertação',
            question: 'O que marcou o dia 4 de Fevereiro de 1961 na história de Angola?',
            options: [
              'O início da luta armada de libertação nacional',
              'A assinatura dos acordos de paz em 2002',
              'A fundação da cidade de Benguela',
              'A criação da SADC',
            ],
            correctIndex: 0,
            explanation: '4 de Fevereiro de 1961 assinala o início da luta armada pela independência de Angola.',
          },
        ],
      },
      3: {
        id: `${key}-t3`,
        trimester: 3,
        title: 'Independência Nacional, Paz e Cidadania',
        summary: 'De 1975 à conquista da paz definitiva em 2002 e os deveres da cidadania.',
        durationMinutes: 15,
        objective: 'Compreender o valor da paz, da unidade nacional e dos símbolos da República.',
        explanation: [
          'Com a Independência proclamada em 11 de Novembro de 1975, Angola tornou-se um Estado soberano com Bandeira, Insígnia e Hino próprios.',
          'A conquista da paz em 4 de Abril de 2002 permitiu reunir famílias, reabrir estradas e escolas e concentrar esforços no desenvolvimento do país.',
        ],
        keyPoints: [
          '11 de Novembro de 1975: Independência Nacional.',
          '4 de Abril de 2002: Dia da Paz e Reconciliação Nacional.',
          'Símbolos Nacionais: Bandeira, Insígnia e Hino Nacional ("Angola Avante").',
        ],
        workedExample: {
          title: 'Cidadania no dia a dia',
          problem: 'Como um estudante do Ensino Primário contribui para a paz e unidade nacional?',
          steps: [
            'Passo 1: Respeitar colegas de todas as províncias e culturas.',
            'Passo 2: Resolver conflitos pelo diálogo e cuidar dos espaços escolares.',
          ],
          solution: 'Praticando o respeito mútuo, a solidariedade e a preservação do património comum.',
        },
        questions: [
          {
            id: `${key}-t3-q1`,
            difficulty: 'medio',
            skill: 'aplicacao',
            conceptTag: 'Paz e Unidade Nacional',
            question: 'Porque a data de 4 de Abril de 2002 é celebrada em todo o país?',
            options: [
              'Porque marca a conquista da paz e da reconciliação nacional em Angola',
              'Porque foi o dia do primeiro censo agrícola',
              'Porque assinala apenas um evento desportivo regional',
              'Porque marca o início da estação das chuvas',
            ],
            correctIndex: 0,
            explanation: 'A 4 de Abril de 2002 foi selada a paz definitiva em Angola, permitindo a reconciliação nacional.',
          },
        ],
      },
    };
  }

  if (subjectName === 'Geografia') {
    return {
      1: {
        id: `${key}-t1`,
        trimester: 1,
        title: 'Localização e Divisão Político-Administrativa de Angola',
        summary: 'Limites geográficos, oceano e organização das províncias.',
        durationMinutes: 14,
        objective: 'Localizar Angola na África Austral e identificar os países vizinhos.',
        explanation: [
          'Angola localiza-se na África Austral, com extensa costa no Oceano Atlântico. Tem fronteiras terrestres com a República do Congo, República Democrática do Congo, Zâmbia e Namíbia.',
          'O território está organizado em províncias e municípios para facilitar a administração e o atendimento às populações.',
        ],
        keyPoints: [
          'Oceano Atlântico banha o oeste de Angola.',
          'Fronteiras a Norte/Nordeste: Rep. do Congo e RDC; Leste: Zâmbia; Sul: Namíbia.',
        ],
        workedExample: {
          title: 'Orientação no mapa',
          problem: 'Se um viajante sair do Huambo em direção ao mar, para que ponto cardeal deve seguir?',
          steps: [
            'Passo 1: Localizar o Oceano Atlântico em relação ao território angolano (lado oeste).',
            'Passo 2: Concluir a direção necessária a partir do planalto central.',
          ],
          solution: 'Para Oeste (em direção ao litoral atlântico, como Benguela/Lobito).',
        },
        questions: [
          {
            id: `${key}-t1-q1`,
            difficulty: 'facil',
            skill: 'compreensao',
            conceptTag: 'Fronteiras de Angola',
            question: 'Qual país faz fronteira com Angola a sul?',
            options: ['Namíbia', 'Zâmbia', 'República do Congo', 'África do Sul'],
            correctIndex: 0,
            explanation: 'A Namíbia situa-se a sul de Angola (províncias do Namibe, Cunene e Cuando Cubango).',
          },
        ],
      },
      2: {
        id: `${key}-t2`,
        trimester: 2,
        title: 'Relevo, Hidrografia e Clima de Angola',
        summary: 'Planaltos, desertos, bacias hidrográficas e as duas estações anuais.',
        durationMinutes: 15,
        objective: 'Relacionar altitude, chuva e rede hidrográfica nas diferentes regiões do país.',
        explanation: [
          'O relevo angolano eleva-se do litoral para o interior, formando vastos planaltos centrais onde nascem rios importantes como o Kwanza, o Cunene e o Cubango.',
          'A altitude influencia a temperatura: cidades planálticas como Huambo e Lubango têm noites mais frescas durante o cacimbo do que o litoral norte.',
        ],
        keyPoints: [
          'Planalto Central: zona de maior altitude média, onde nascem grandes rios.',
          'Cacimbo (maio–agosto): estação seca e fresca.',
          'Estação das chuvas (setembro–abril): período quente e chuvoso.',
        ],
        workedExample: {
          title: 'Relacionar relevo e clima',
          problem: 'Porque o cacimbo é mais frio no Huambo do que em Luanda?',
          steps: [
            'Passo 1: Comparar a altitude de Luanda (nível do mar) com o Huambo (acima de 1700 m).',
            'Passo 2: Aplicar a regra geográfica de que a temperatura diminui com a altitude.',
          ],
          solution: 'Porque o Huambo está situado a maior altitude no Planalto Central, o que reduz a temperatura média.',
        },
        questions: [
          {
            id: `${key}-t2-q1`,
            difficulty: 'medio',
            skill: 'analise',
            conceptTag: 'Clima e Altitude',
            question: 'Qual fator explica que cidades no Planalto Central tenham temperaturas mais amenas que cidades costeiras na mesma latitude?',
            options: [
              'A maior altitude do planalto',
              'A proximidade direta ao Oceano Atlântico',
              'A ausência de rios no interior',
              'O número de habitantes da cidade',
            ],
            correctIndex: 0,
            explanation: 'Quanto maior a altitude em relação ao nível do mar, mais fresca tende a ser a temperatura.',
          },
        ],
      },
      3: {
        id: `${key}-t3`,
        trimester: 3,
        title: 'População, Atividades Económicas e Transportes',
        summary: 'Agricultura, pescas, indústria, comércio e caminhos de ferro de Angola.',
        durationMinutes: 14,
        objective: 'Identificar as principais atividades económicas e vias de ligação entre o litoral e o interior.',
        explanation: [
          'As populações distribuem-se de forma desigual pelo território, concentrando-se mais nas cidades costeiras e nas áreas agrícolas férteis dos planaltos.',
          'Agricultura (milho, mandioca, feijão, café), pescas no litoral atlântico e transportes ferroviários e rodoviários ligam a produção ao consumo.',
        ],
        keyPoints: [
          'Litoral atlântico favorece a pesca e o comércio portuário (Luanda, Lobito, Namibe).',
          'Planalto central destaca-se na produção agrícola nacional.',
        ],
        workedExample: {
          title: 'Importância dos transportes',
          problem: 'Como os caminhos de ferro ajudam o agricultor do interior de Angola?',
          steps: [
            'Passo 1: Identificar onde se produz parte significativa dos alimentos (interior/planaltos).',
            'Passo 2: Identificar onde estão grandes mercados e portos (litoral).',
          ],
          solution: 'Facilitam o escoamento de produtos agrícolas do interior para as cidades e portos em maior quantidade e menor custo.',
        },
        questions: [
          {
            id: `${key}-t3-q1`,
            difficulty: 'medio',
            skill: 'aplicacao',
            conceptTag: 'Atividades Económicas',
            question: 'Porque os portos de Luanda, Lobito e Namibe são estratégicos para a economia angolana?',
            options: [
              'Porque permitem a ligação marítima para exportação, importação e distribuição interna',
              'Porque ficam no deserto sem contacto com o oceano',
              'Porque funcionam apenas durante o cacimbo',
              'Porque substituem completamente a agricultura',
            ],
            correctIndex: 0,
            explanation: 'Os portos articulam o comércio marítimo internacional com as linhas terrestres para o interior.',
          },
        ],
      },
    };
  }

  return {
    1: {
      id: `${key}-t1`,
      trimester: 1,
      title: `Bases e Regras Essenciais de ${subjectName} (${grade}.ª Classe)`,
      summary: `Introdução estruturada aos fundamentos práticos e conceitos de ${subjectName}.`,
      durationMinutes: 12,
      objective: `Reconhecer os princípios iniciais de ${subjectName} e aplicá-los em atividades guiadas.`,
      explanation: [
        `No 1.º trimestre de ${subjectName} na ${grade}.ª classe, o estudante desenvolve técnicas fundamentais, vocabulário próprio da disciplina e hábitos de organização.`,
        'A prática orientada, feita passo a passo, evita erros repetitivos e reforça a confiança ao longo do ano.',
      ],
      keyPoints: [
        `Compreensão dos conceitos iniciais de ${subjectName}.`,
        'Execução cuidada das tarefas respeitando instruções e segurança.',
      ],
      workedExample: {
        title: 'Resolução guiada inicial',
        problem: `Qual é a forma correta de executar uma atividade básica de ${subjectName}?`,
        steps: [
          'Passo 1: Ler ou ouvir atentamente a orientação inicial.',
          'Passo 2: Preparar o material adequado ao exercício.',
          'Passo 3: Executar com calma e confirmar o resultado.',
        ],
        solution: 'Seguir a sequência preparar → executar com atenção → rever o resultado.',
      },
      questions: [
        {
          id: `${key}-t1-q1`,
          difficulty: 'facil',
          skill: 'compreensao',
          conceptTag: `Fundamentos de ${subjectName}`,
          question: `O que garante melhor aprendizagem no início do ano em ${subjectName}?`,
          options: [
            'Compreender cada passo antes de acelerar a execução',
            'Saltar as instruções básicas',
            'Evitar a prática regular',
            'Não corrigir os erros iniciais',
          ],
          correctIndex: 0,
          explanation: 'Consolidar cada passo inicial evita dificuldades acumuladas nos trimestres seguintes.',
        },
      ],
    },
    2: {
      id: `${key}-t2`,
      trimester: 2,
      title: `Desenvolvimento Prático em ${subjectName}`,
      summary: `Aplicação orientada das competências de ${subjectName} em situações do quotidiano escolar.`,
      durationMinutes: 13,
      objective: `Aplicar os conhecimentos iniciais de ${subjectName} em exercícios variados e trabalho em equipa.`,
      explanation: [
        `No 2.º trimestre de ${subjectName}, as atividades tornam-se mais completas: o estudante combina o que aprendeu no 1.º trimestre com novas técnicas e maior autonomia.`,
        'Trabalhar em grupo com respeito, atenção ao ritmo dos colegas e verificação dos resultados melhora o desempenho individual e coletivo.',
      ],
      keyPoints: [
        'Ligação entre teoria básica e prática quotidiana.',
        'Cooperação e rigor na apresentação das tarefas.',
      ],
      workedExample: {
        title: 'Aplicação prática em grupo',
        problem: `Como resolver uma tarefa prática de ${subjectName} em equipa sem desorganização?`,
        steps: [
          'Passo 1: Compreender o objetivo comum da tarefa.',
          'Passo 2: Distribuir funções de forma justa entre os colegas.',
          'Passo 3: Rever o trabalho em conjunto antes da entrega.',
        ],
        solution: 'Combinar planeamento, divisão clara de papéis e revisão coletiva.',
      },
      questions: [
        {
          id: `${key}-t2-q1`,
          difficulty: 'medio',
          skill: 'aplicacao',
          conceptTag: `Prática em ${subjectName}`,
          question: `Ao realizar uma atividade prática de ${subjectName} com colegas, qual atitude melhora o resultado final?`,
          options: [
            'Dividir responsabilidades e rever o trabalho em conjunto',
            'Trabalhar sem combinar objetivos',
            'Ignorar as dificuldades de quem precisa de apoio',
            'Entregar a tarefa sem verificar o que foi feito',
          ],
          correctIndex: 0,
          explanation: 'A colaboração organizada permite detetar falhas e alcançar um resultado mais completo.',
        },
      ],
    },
    3: {
      id: `${key}-t3`,
      trimester: 3,
      title: `Consolidação e Síntese Anual de ${subjectName}`,
      summary: `Integração dos temas dos três trimestres em ${subjectName} com revisão orientada.`,
      durationMinutes: 14,
      objective: `Demonstrar domínio global dos conteúdos essenciais de ${subjectName} na ${grade}.ª classe.`,
      explanation: [
        `O 3.º trimestre consolida todas as aprendizagens construídas em ${subjectName}, relacionando os primeiros conceitos às tarefas mais exigentes do final do ano.`,
        'Identificar em que ponto houve mais dificuldade permite rever exatamente esse tema antes da avaliação final.',
      ],
      keyPoints: [
        'Síntese progressiva: ligar 1.º, 2.º e 3.º trimestres.',
        'Autocorreção: aprender com a explicação de cada erro.',
      ],
      workedExample: {
        title: 'Diagnóstico e revisão orientada',
        problem: `Um estudante acertou os exercícios fáceis de ${subjectName}, mas errou os de análise. O que deve rever?`,
        steps: [
          'Passo 1: Reconhecer que a base inicial está compreendida.',
          'Passo 2: Reler os exemplos resolvidos passo a passo.',
          'Passo 3: Praticar novos exercícios explicando o porquê de cada escolha.',
        ],
        solution: 'Rever os exemplos resolvidos e justificar cada resposta antes de avançar.',
      },
      questions: [
        {
          id: `${key}-t3-q1`,
          difficulty: 'dificil',
          skill: 'analise',
          conceptTag: `Consolidação de ${subjectName}`,
          question: `Porque justificar cada passo num exercício de ${subjectName} é mais eficaz do que decorar a resposta final?`,
          options: [
            'Porque permite resolver questões novas e diferentes na avaliação final',
            'Porque elimina a necessidade de ler o enunciado',
            'Porque impede a revisão dos trimestres anteriores',
            'Porque torna desnecessários os exemplos práticos',
          ],
          correctIndex: 0,
          explanation: 'Compreender o raciocínio torna o aluno capaz de transferir o conhecimento para problemas inéditos.',
        },
      ],
    },
  };
}


export function buildPrimaryLessons(grade: number, subjectName: string): Lesson[] {
  const key = `${grade}-${subjectName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  switch (subjectName) {
    case 'Língua Portuguesa': {
      if (grade <= 2) {
        return ensureThreeTrimesters(key, grade, subjectName, [
          {
            id: `${key}-alfabeto`,
            trimester: 1,
            title: grade === 1 ? 'Vogais, Consoantes e Sílabas' : 'Formação de Frases Simples',
            summary:
              grade === 1
                ? 'Reconhecer as vogais, formar sílabas simples e ler as primeiras palavras do dia a dia.'
                : 'Construir frases corretas com maiúscula inicial, ponto final e concordância básica.',
            durationMinutes: 10,
            objective:
              grade === 1
                ? 'Identificar as 5 vogais e juntá-las com consoantes para formar sílabas claras.'
                : 'Organizar palavras em frases completas com sentido claro.',
            explanation: [
              grade === 1
                ? 'Na língua portuguesa usamos cinco vogais principais: A, E, I, O, U. Quando juntamos uma consoante com uma vogal, formamos uma sílaba, como em "ma", "pe", "lu" ou "ba".'
                : 'Uma frase é um conjunto de palavras organizadas que transmite uma ideia completa. Começa sempre com letra maiúscula e termina com um sinal de pontuação, como o ponto final (.).',
              grade === 1
                ? 'Com poucas sílabas já conseguimos ler palavras conhecidas em Angola, como "bola", "casa", "mapa" e "Luanda".'
                : 'Para a frase fazer sentido, o sujeito e a ação devem concordar. Por exemplo: "A menina lê o livro" (singular) e "As meninas leem os livros" (plural).',
            ],
            keyPoints:
              grade === 1
                ? [
                    'As vogais são: A, E, I, O, U.',
                    'Consoante + vogal forma uma sílaba (ex.: L + u = Lu).',
                    'A leitura em voz alta ajuda a ouvir cada sílaba.',
                  ]
                : [
                    'Toda frase começa com letra maiúscula.',
                    'O ponto final (.) encerra uma frase declarativa.',
                    'O ponto de interrogação (?) indica uma pergunta.',
                  ],
            workedExample:
              grade === 1
                ? {
                    title: 'Separar e juntar sílabas',
                    problem: 'Quantas sílabas tem a palavra "ma-pa" e quais são as suas vogais?',
                    solution: 'A palavra "mapa" divide-se em 2 sílabas: "ma" e "pa". A vogal presente nas duas sílabas é a letra A.',
                  }
                : {
                    title: 'Ordenar uma frase',
                    problem: 'Organize as palavras: "estuda / O / João / na / escola".',
                    solution: 'Frase correta: "O João estuda na escola." (Começa com maiúscula e termina com ponto final).',
                  },
            questions: [
              {
                id: `${key}-q1`,
                question:
                  grade === 1
                    ? 'Qual grupo apresenta apenas vogais?'
                    : 'Qual frase está escrita corretamente?',
                options:
                  grade === 1
                    ? ['A, E, I, O, U', 'B, C, D, F, G', 'A, B, I, M, U', 'E, L, O, P, U']
                    : [
                        'o menino foi à escola',
                        'O menino foi à escola.',
                        'o Menino foi à escola?',
                        'Menino o escola foi à.',
                      ],
                correctIndex: grade === 1 ? 0 : 1,
                explanation:
                  grade === 1
                    ? 'As cinco vogais do alfabeto português são A, E, I, O e U.'
                    : 'Uma frase correta inicia com letra maiúscula e termina com pontuação adequada.',
              },
              {
                id: `${key}-q2`,
                question:
                  grade === 1
                    ? 'Quantas sílabas tem a palavra "casa"?'
                    : 'Que sinal usamos no fim de uma pergunta?',
                options:
                  grade === 1
                    ? ['1 sílaba', '2 sílabas (ca-sa)', '3 sílabas', '4 sílabas']
                    : ['Ponto final (.)', 'Vírgula (,)', 'Ponto de interrogação (?)', 'Dois pontos (:)'],
                correctIndex: grade === 1 ? 1 : 2,
                explanation:
                  grade === 1
                    ? 'A palavra "casa" pronuncia-se em dois tempos: ca-sa.'
                    : 'O ponto de interrogação (?) coloca-se no final de frases interrogativas.',
              },
            ],
          },
          {
            id: `${key}-leitura`,
            trimester: 2,
            title: 'Leitura e Interpretação de Pequenos Textos',
            summary: 'Compreender a ideia principal de histórias curtas e identificar personagens.',
            durationMinutes: 12,
            objective: 'Responder a perguntas diretas sobre quem, onde e o que acontece num texto curto.',
            explanation: [
              'Ler com atenção significa perceber o que o texto nos conta, e não apenas juntar letras rapidamente. Ao terminar um parágrafo, pergunte a si mesmo: quem participa na história?',
              'Nos textos escolares em Angola, encontramos muitas histórias sobre a escola, a família, a amizade e o respeito pelos mais velhos.',
            ],
            keyPoints: [
              'Identifique o título para saber o assunto do texto.',
              'Sublinhe ou memorize os nomes das personagens.',
              'Releia a frase quando tiver dúvida numa palavra nova.',
            ],
            workedExample: {
              title: 'Leitura orientada',
              problem: 'Texto: "A Ana levou dois cadernos novos para a escola em Benguela." Onde está a Ana?',
              solution: 'Segundo o texto, a Ana foi para a escola em Benguela.',
            },
            questions: [
              {
                id: `${key}-q3`,
                question: 'O que devemos observar primeiro para saber o tema de um texto?',
                options: ['O título', 'A última letra', 'O número da página', 'A capa do caderno'],
                correctIndex: 0,
                explanation: 'O título apresenta o assunto central do texto antes da leitura.',
              },
            ],
          },
          {
            id: `${key}-escrita-t3`,
            trimester: 3,
            title: 'Produção de Pequenas Frases e Ditado',
            summary: 'Escrever frases simples com ortografia cuidada e pontuação correta.',
            durationMinutes: 12,
            objective: 'Aplicar letra maiúscula em nomes próprios e organizar ideias curtas por escrito.',
            explanation: [
              'Para escrever bem, pensamos primeiro na ideia que queremos transmitir e depois escrevemos palavra por palavra, deixando espaço entre elas.',
              'Nomes de pessoas, cidades e países escrevem-se sempre com letra maiúscula inicial, como "Luanda", "Huambo" e "Maria".',
            ],
            keyPoints: [
              'Deixe espaço claro entre cada palavra.',
              'Use maiúscula inicial em nomes próprios e no início da frase.',
              'Leia a frase no fim para confirmar que faz sentido.',
            ],
            workedExample: {
              title: 'Corrigir uma frase',
              problem: 'Corrija: "o pedro vive no huambo"',
              solution: '"O Pedro vive no Huambo."',
            },
            questions: [
              {
                id: `${key}-t3-q1`,
                question: 'Qual palavra deve começar sempre com letra maiúscula?',
                options: ['caderno', 'benguela', 'lápis', 'mesa'],
                correctIndex: 1,
                explanation: 'Benguela é um nome próprio de lugar, logo escreve-se com maiúscula: Benguela.',
              },
            ],
          },
        ]);
      }

      if (grade <= 4) {
        return ensureThreeTrimesters(key, grade, subjectName, [
          {
            id: `${key}-classes-palavras`,
            trimester: 1,
            title: grade === 3 ? 'Substantivos e Adjetivos' : 'Tempos Verbais no Presente, Passado e Futuro',
            summary:
              grade === 3
                ? 'Distinguir nomes de pessoas, lugares e objetos das palavras que indicam qualidades.'
                : 'Conjugar verbos regulares para situar ações no tempo correto.',
            durationMinutes: 14,
            objective:
              grade === 3
                ? 'Classificar substantivos comuns e próprios e associar adjetivos adequados.'
                : 'Identificar e aplicar o presente, o pretérito perfeito e o futuro do presente.',
            explanation: [
              grade === 3
                ? 'Substantivos são palavras que dão nome a pessoas, animais, lugares e objetos. Os substantivos próprios escrevem-se sempre com inicial maiúscula (ex.: Angola, Huambo, Mariana).'
                : 'Os verbos indicam ações, estados ou fenómenos da natureza. Mudam de forma consoante o tempo em que a ação acontece: ontem (passado), hoje (presente) ou amanhã (futuro).',
              grade === 3
                ? 'Adjetivos são palavras que caracterizam o substantivo, indicando cor, tamanho ou qualidade: "rio longo", "caderno limpo", "cidade acolhedora".'
                : 'Por exemplo, com o verbo "estudar": Eu estudei (passado), Eu estudo (presente), Eu estudarei (futuro).',
            ],
            keyPoints:
              grade === 3
                ? [
                    'Substantivo próprio: nome específico com letra maiúscula (Luanda, Cunene).',
                    'Substantivo comum: nome geral em minúscula (rio, livro, professor).',
                    'Adjetivo: acompanha o substantivo e concorda em género e número.',
                  ]
                : [
                    'Presente: ação que acontece agora (nós aprendemos).',
                    'Pretérito perfeito: ação já concluída (nós aprendemos ontem).',
                    'Futuro: ação que ainda vai acontecer (nós aprenderemos amanhã).',
                  ],
            workedExample:
              grade === 3
                ? {
                    title: 'Identificar substantivo e adjetivo',
                    problem: 'Na frase "O rio Kwanza é extenso.", qual é o substantivo próprio e qual é o adjetivo?',
                    solution: '"Kwanza" é substantivo próprio (nome do rio, com maiúscula) e "extenso" é o adjetivo que o caracteriza.',
                  }
                : {
                    title: 'Mudar o tempo do verbo',
                    problem: 'Passe a frase "Os alunos escrevem a redação." para o futuro.',
                    solution: 'No futuro fica: "Os alunos escreverão a redação."',
                  },
            questions: [
              {
                id: `${key}-q1`,
                question:
                  grade === 3
                    ? 'Qual destas palavras é um substantivo próprio?'
                    : 'Em que tempo verbal está a frase "Ontem visitámos o museu."?',
                options:
                  grade === 3
                    ? ['caderno', 'Lubango', 'bonito', 'rápido']
                    : ['Presente', 'Pretérito perfeito (passado)', 'Futuro', 'Infinitivo'],
                correctIndex: 1,
                explanation:
                  grade === 3
                    ? '"Lubango" é o nome específico de uma cidade angolana, por isso é substantivo próprio.'
                    : 'A palavra "ontem" e a forma verbal "visitámos" indicam uma ação concluída no passado.',
              },
              {
                id: `${key}-q2`,
                question:
                  grade === 3
                    ? 'Na expressão "escola organizada", a palavra "organizada" é:'
                    : 'Qual opção completa a frase no futuro: "Amanhã eu ___ a lição."?',
                options:
                  grade === 3
                    ? ['Um verbo', 'Um adjetivo', 'Um pronome', 'Um numeral']
                    : ['revi', 'revejo', 'reverei', 'revia'],
                correctIndex: grade === 3 ? 1 : 2,
                explanation:
                  grade === 3
                    ? '"Organizada" atribui uma qualidade ao substantivo "escola", logo é um adjetivo.'
                    : '"Reverei" está no futuro do presente, combinando com o marcador temporal "Amanhã".',
              },
            ],
          },
          {
            id: `${key}-ortografia`,
            trimester: 2,
            title: 'Acentuação Gráfica e Sinais de Pontuação',
            summary: 'Usar corretamente o acento agudo, circunflexo, til e vírgula em enumerações.',
            durationMinutes: 12,
            objective: 'Distinguir sons abertos e fechados nas palavras acentuadas.',
            explanation: [
              'O acento agudo (´) marca a sílaba tónica com som aberto, como em "água", "lápis" e "história". O acento circunflexo (^) marca um som fechado, como em "avô", "ciência" e "português".',
              'O til (~) indica nasalidade em palavras como "mão", "coração" e "lições".',
            ],
            keyPoints: [
              'Acento agudo (´): som aberto (café, fácil).',
              'Acento circunflexo (^): som fechado (lâmpada, três).',
              'Vírgula (,): separa elementos de uma lista.',
            ],
            workedExample: {
              title: 'Pontuar uma lista',
              problem: 'Insira vírgulas na frase: "Na mochila levo livros cadernos lápis e borracha."',
              solution: '"Na mochila levo livros, cadernos, lápis e borracha." (Antes do último "e" não se coloca vírgula).',
            },
            questions: [
              {
                id: `${key}-q3`,
                question: 'Qual palavra recebe acento circunflexo por ter som fechado?',
                options: ['Lápis', 'Português', 'Café', 'Árvore'],
                correctIndex: 1,
                explanation: 'Em "português", o "ê" tem timbre fechado, marcado pelo acento circunflexo.',
              },
            ],
          },
        ]);
      }

      // 5ª e 6ª classe
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-sintaxe`,
          trimester: 1,
          title: grade === 5 ? 'Classes Gramaticais e Sinónimos' : 'Sujeito, Predicado e Redação Narrativa',
          summary:
            grade === 5
              ? 'Ampliar o vocabulário com sinónimos, antónimos e uso correto dos pronomes.'
              : 'Analisar os termos essenciais da oração e estruturar textos narrativos com início, meio e fim.',
          durationMinutes: 15,
          objective:
            grade === 5
              ? 'Evitar repetições na escrita usando pronomes e sinónimos adequados.'
              : 'Identificar o sujeito e o predicado em orações simples e produzir narrativas coesas.',
          explanation: [
            grade === 5
              ? 'Sinónimos são palavras de sentido semelhante (ex.: iniciar / começar; bonito / belo). Antónimos são palavras de sentido contrário (ex.: claro / escuro; entrar / sair).'
              : 'Toda oração organizada em torno de um verbo divide-se normalmente em dois termos essenciais: o sujeito (de quem ou do que se fala) e o predicado (aquilo que se diz sobre o sujeito).',
            grade === 5
              ? 'Os pronomes pessoais (eu, tu, ele, nós, vós, eles) substituem os nomes para tornar o texto mais fluido e elegante.'
              : 'Num texto narrativo, apresentamos as personagens e o lugar na introdução, desenvolvemos o conflito no desenvolvimento e resolvemos a história na conclusão.',
          ],
          keyPoints:
            grade === 5
              ? [
                  'Sinónimos enriquecem a redação evitando repetir a mesma palavra.',
                  'Pronomes substituem substantivos já mencionados.',
                  'Antónimos exprimem ideias opostas.',
                ]
              : [
                  'Sujeito: ser que pratica ou sofre a ação.',
                  'Predicado: contém o verbo e informa algo sobre o sujeito.',
                  'Narrativa bem estruturada: Introdução, Desenvolvimento e Conclusão.',
                ],
          workedExample:
            grade === 5
              ? {
                  title: 'Substituição por pronome',
                  problem: 'Melhore a frase: "O Paulo comprou um livro e o Paulo leu o livro todo."',
                  solution: '"O Paulo comprou um livro e ele leu-o todo."',
                }
              : {
                  title: 'Separar sujeito e predicado',
                  problem: 'Identifique o sujeito e o predicado em: "Os estudantes de Cabinda venceram o torneio."',
                  solution: 'Sujeito: "Os estudantes de Cabinda". Predicado: "venceram o torneio."',
                },
          questions: [
            {
              id: `${key}-q1`,
              question:
                grade === 5
                  ? 'Qual é um sinónimo adequado para a palavra "corajoso"?'
                  : 'Na frase "A professora explicou a matéria.", qual é o predicado?',
              options:
                grade === 5
                  ? ['Medroso', 'Valente', 'Lento', 'Triste']
                  : ['A professora', 'explicou a matéria.', 'A professora explicou', 'a matéria'],
              correctIndex: 1,
              explanation:
                grade === 5
                  ? '"Valente" tem significado equivalente a "corajoso".'
                  : 'O predicado inclui o verbo ("explicou") e o seu complemento ("a matéria").',
            },
            {
              id: `${key}-q2`,
              question: 'Qual é o antónimo da palavra "abundante"?',
              options: ['Muito', 'Farto', 'Escasso', 'Enorme'],
              correctIndex: 2,
              explanation: 'O oposto de abundante (em grande quantidade) é escasso (em pouca quantidade).',
            },
          ],
        },
        {
          id: `${key}-texto`,
          trimester: 2,
          title: 'Interpretação de Texto e Coesão',
          summary: 'Compreender textos informativos e identificar ideias principais e secundárias.',
          durationMinutes: 14,
          objective: 'Extrair informações explícitas e implícitas de textos educativos.',
          explanation: [
            'Um texto bem construído organiza cada ideia num parágrafo. O primeiro período costuma apresentar o tópico central, enquanto as frases seguintes dão exemplos ou explicações.',
            'Para resumir um texto, mantenha apenas as informações essenciais e ligue as frases com conectores como "além disso", "portanto" e "no entanto".',
          ],
          keyPoints: [
            'Cada parágrafo desenvolve uma ideia central.',
            'Conectores ("portanto", "mas", "porque") dão lógica ao texto.',
            'O resumo deve ser fiel às ideias do autor, sem inventar factos.',
          ],
          workedExample: {
            title: 'Uso de conector lógico',
            problem: 'Complete: "Estudou com dedicação durante o trimestre, ___ obteve ótimo resultado."',
            solution: 'Conector correto: "portanto" (exprime conclusão/consequência).',
          },
          questions: [
            {
              id: `${key}-q3`,
              question: 'Que conector exprime oposição ou contraste?',
              options: ['Portanto', 'Porque', 'No entanto', 'Além disso'],
              correctIndex: 2,
              explanation: '"No entanto" introduz uma ideia contrária ou contrastante em relação à anterior.',
            },
          ],
        },
      ]);
    }

    case 'Matemática': {
      if (!grade || grade <= 2) {
        return ensureThreeTrimesters(key, grade, subjectName, [
          {
            id: `${key}-adicao-subtracao`,
            trimester: 1,
            title: grade === 1 ? 'Números Naturais até 100 e Adição' : 'Adição, Subtração e Dobro',
            summary:
              grade === 1
                ? 'Contar até 100, ordenar quantidades e resolver somas simples.'
                : 'Efetuar adições e subtrações com reserva e calcular o dobro de um número.',
            durationMinutes: 12,
            objective:
              grade === 1
                ? 'Somar dois números naturais e reconhecer dezenas e unidades.'
                : 'Resolver problemas práticos de compra e troco usando adição e subtração.',
            explanation: [
              grade === 1
                ? 'Os números servem para contar e ordenar objetos. Um número com dois algarismos, como 24, tem 2 dezenas (20) e 4 unidades (4).'
                : 'Quando somamos números grandes, alinhamos unidades por baixo de unidades e dezenas por baixo de dezenas. Se a soma das unidades chegar a 10 ou mais, levamos 1 dezena para a coluna da esquerda.',
              grade === 1
                ? 'Adicionar significa juntar quantidades. Por exemplo, se tem 5 lápis e recebe mais 3, fica com 5 + 3 = 8 lápis.'
                : 'Subtrair significa tirar ou comparar quantidades para descobrir quanto resta ou qual é a diferença.',
            ],
            keyPoints:
              grade === 1
                ? [
                    '1 dezena vale 10 unidades.',
                    'Sinal de mais (+) junta quantidades; sinal de menos (-) retira.',
                    'A ordem na adição não altera a soma: 4 + 3 = 3 + 4.',
                  ]
                : [
                    'Alinhe sempre unidades com unidades e dezenas com dezenas.',
                    'O dobro de um número obtém-se somando-o consigo mesmo (2 × n).',
                    'A subtração é a operação inversa da adição.',
                  ],
            workedExample:
              grade === 1
                ? {
                    title: 'Contar dezenas e unidades',
                    problem: 'A Maria tem 10 cadernos numa caixa e 6 em cima da mesa. Quantos cadernos tem no total?',
                    solution: '10 + 6 = 16 cadernos (1 dezena e 6 unidades).',
                  }
                : {
                    title: 'Calcular o troco',
                    problem: 'Um lanche custa 350 Kz. O aluno paga com uma nota de 500 Kz. Quanto recebe de troco?',
                    solution: '500 - 350 = 150 Kz de troco.',
                  },
            questions: [
              {
                id: `${key}-q1`,
                question: grade === 1 ? 'Quanto é 14 + 5?' : 'Quanto é 48 + 27?',
                options: grade === 1 ? ['18', '19', '20', '17'] : ['65', '75', '74', '85'],
                correctIndex: 1,
                explanation:
                  grade === 1
                    ? '14 + 5 = 19 (1 dezena e 9 unidades).'
                    : '8 + 7 = 15 (fica 5 e vai 1); 4 + 2 + 1 = 7. Resultado: 75.',
              },
              {
                id: `${key}-q2`,
                question: grade === 1 ? 'Quantas unidades formam 2 dezenas?' : 'Qual é o dobro de 15?',
                options: grade === 1 ? ['12', '20', '200', '10'] : ['20', '25', '30', '45'],
                correctIndex: grade === 1 ? 1 : 2,
                explanation:
                  grade === 1
                    ? 'Cada dezena vale 10 unidades, logo 2 × 10 = 20.'
                    : 'O dobro de 15 é 15 + 15 = 30.',
              },
            ],
          },
          {
            id: `${key}-formas`,
            trimester: 2,
            title: 'Formas Geométricas no Dia a Dia',
            summary: 'Identificar triângulos, quadrados, retângulos e círculos ao nosso redor.',
            durationMinutes: 10,
            objective: 'Contar os lados e vértices das figuras geométricas planas.',
            explanation: [
              'As figuras geométricas estão por todo o lado: uma janela tem forma de retângulo, uma roda tem forma de círculo e uma placa triangular tem 3 lados.',
              'O quadrado tem 4 lados todos iguais; o retângulo também tem 4 lados, sendo os lados opostos iguais entre si.',
            ],
            keyPoints: [
              'Triângulo: 3 lados e 3 vértices.',
              'Quadrado: 4 lados iguais.',
              'Círculo: linha curva fechada sem lados retos.',
            ],
            workedExample: {
              title: 'Comparar figuras',
              problem: 'Se juntar 2 triângulos iguais por um dos lados, que figura de 4 lados posso formar?',
              solution: 'Pode formar um quadrado ou um retângulo, dependendo da forma dos triângulos.',
            },
            questions: [
              {
                id: `${key}-q3`,
                question: 'Quantos lados tem um triângulo?',
                options: ['2 lados', '3 lados', '4 lados', '5 lados'],
                correctIndex: 1,
                explanation: 'O prefixo "tri" significa três: todo triângulo tem 3 lados e 3 ângulos.',
              },
            ],
          },
        ]);
      }

      if (grade <= 4) {
        return ensureThreeTrimesters(key, grade, subjectName, [
          {
            id: `${key}-mult-div`,
            trimester: 1,
            title: grade === 3 ? 'Multiplicação e Tabuada' : 'Divisão Exata e Medidas de Comprimento',
            summary:
              grade === 3
                ? 'Compreender a multiplicação como soma de parcelas iguais e dominar a tabuada.'
                : 'Efetuar divisões por um algarismo e converter metros em centímetros.',
            durationMinutes: 14,
            objective:
              grade === 3
                ? 'Resolver problemas com multiplicação até 10 × 10.'
                : 'Repartir quantidades igualmente e calcular perímetros em metros e centímetros.',
            explanation: [
              grade === 3
                ? 'Multiplicar é somar a mesma quantidade várias vezes. Em vez de escrever 6 + 6 + 6 + 6, escrevemos 4 × 6 = 24.'
                : 'Dividir significa repartir uma quantidade em partes iguais. Os termos da divisão são: dividendo, divisor, quociente e resto.',
              grade === 3
                ? 'Memorizar a tabuada torna muito mais rápidos os cálculos de preços, distâncias e áreas.'
                : 'Nas medidas de comprimento, 1 metro (m) equivale a 100 centímetros (cm), e 1 quilómetro (km) equivale a 1000 metros.',
            ],
            keyPoints:
              grade === 3
                ? [
                    'Todo número multiplicado por 0 dá 0.',
                    'Todo número multiplicado por 1 mantém o seu valor.',
                    '3 × 7 = 7 × 3 = 21 (propriedade comutativa).',
                  ]
                : [
                    'Divisão exata tem resto igual a 0.',
                    '1 m = 100 cm; 1 km = 1000 m.',
                    'Prova real da divisão: divisor × quociente + resto = dividendo.',
                  ],
            workedExample:
              grade === 3
                ? {
                    title: 'Problema de multiplicação',
                    problem: 'Uma sala tem 5 filas com 7 carteiras cada. Quantas carteiras há na sala?',
                    solution: '5 × 7 = 35 carteiras.',
                  }
                : {
                    title: 'Repartição igual',
                    problem: 'Uma escola recebeu 96 livros para distribuir igualmente por 4 turmas. Quantos livros recebe cada turma?',
                    solution: '96 ÷ 4 = 24 livros por turma (resto 0).',
                  },
            questions: [
              {
                id: `${key}-q1`,
                question: grade === 3 ? 'Quanto é 8 × 6?' : 'Quanto é 84 ÷ 4?',
                options: grade === 3 ? ['42', '48', '54', '46'] : ['20', '21', '22', '24'],
                correctIndex: 1,
                explanation:
                  grade === 3
                    ? '8 × 6 = 48.'
                    : '80 ÷ 4 = 20 e 4 ÷ 4 = 1, logo 84 ÷ 4 = 21.',
              },
              {
                id: `${key}-q2`,
                question: grade === 3 ? 'Qual o resultado de 9 × 0?' : 'Quantos centímetros tem 3 metros?',
                options: grade === 3 ? ['9', '1', '0', '90'] : ['30 cm', '300 cm', '3000 cm', '103 cm'],
                correctIndex: grade === 3 ? 2 : 1,
                explanation:
                  grade === 3
                    ? 'Qualquer número multiplicado por zero é sempre zero.'
                    : 'Como 1 m = 100 cm, 3 m = 3 × 100 = 300 cm.',
              },
            ],
          },
          {
            id: `${key}-perimetro`,
            trimester: 2,
            title: 'Perímetro de Polígonos e Leitura das Horas',
            summary: 'Calcular o contorno de terrenos e salas e ler o relógio analógico.',
            durationMinutes: 12,
            objective: 'Somar os comprimentos de todos os lados de um polígono.',
            explanation: [
              'O perímetro é a medida do contorno de uma figura plana. Basta somar o comprimento de todos os seus lados na mesma unidade.',
              'Por exemplo, se uma horta retangular tem 6 m de comprimento e 4 m de largura, o perímetro é 6 + 4 + 6 + 4 = 20 m.',
            ],
            keyPoints: [
              'Perímetro = soma de todos os lados.',
              'Num quadrado de lado L, o perímetro é 4 × L.',
              '1 hora tem 60 minutos; meia hora tem 30 minutos.',
            ],
            workedExample: {
              title: 'Perímetro de um terreno quadrado',
              problem: 'Qual é o perímetro de um pátio quadrado cujo lado mede 9 metros?',
              solution: 'Perímetro = 4 × 9 m = 36 metros.',
            },
            questions: [
              {
                id: `${key}-q3`,
                question: 'Um retângulo tem lados de 5 cm e 3 cm. Qual é o seu perímetro?',
                options: ['8 cm', '15 cm', '16 cm', '12 cm'],
                correctIndex: 2,
                explanation: '5 + 3 + 5 + 3 = 16 cm.',
              },
            ],
          },
        ]);
      }

      // 5ª e 6ª classe
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-fracoes`,
          trimester: 1,
          title: grade === 5 ? 'Frações e Números Decimais' : 'Percentagens, Razões e Área de Figuras',
          summary:
            grade === 5
              ? 'Representar partes de um todo com frações e relacioná-las com números decimais.'
              : 'Calcular percentagens do dia a dia e áreas de retângulos e triângulos.',
          durationMinutes: 16,
          objective:
            grade === 5
              ? 'Somar frações com o mesmo denominador e converter frações decimais.'
              : 'Resolver problemas de descontos, aproveitamento escolar e cálculo de área.',
          explanation: [
            grade === 5
              ? 'Uma fração representa uma divisão ou parte de um inteiro dividido em partes iguais. O número de cima é o numerador (quantas partes tomamos) e o de baixo é o denominador (em quantas partes dividimos o todo).'
              : 'Percentagem significa "por cada cem" (simbolizada por %). Assim, 25% equivale à fração 25/100 ou a 0,25.',
            grade === 5
              ? 'Para somar frações com o mesmo denominador, somamos os numeradores e mantemos o denominador: 2/5 + 1/5 = 3/5.'
              : 'A área mede a superfície interior de uma figura: no retângulo, Área = base × altura; no triângulo, Área = (base × altura) ÷ 2.',
          ],
          keyPoints:
            grade === 5
              ? [
                  'Numerador em cima; denominador em baixo (diferente de zero).',
                  '1/2 = 0,5 (metade) e 1/4 = 0,25 (um quarto).',
                  'Frações equivalentes representam a mesma quantidade (1/2 = 2/4).',
                ]
              : [
                  '10% de um valor obtém-se dividindo por 10; 50% é metade.',
                  'Área do quadrado: lado × lado (em m² ou cm²).',
                  'Área do triângulo: (base × altura) ÷ 2.',
                ],
          workedExample:
            grade === 5
              ? {
                  title: 'Soma de frações',
                  problem: 'Um agricultor plantou milho em 3/8 do terreno e feijão em 2/8. Que fração do terreno foi plantada?',
                  solution: '3/8 + 2/8 = 5/8 do terreno.',
                }
              : {
                  title: 'Calcular percentagem de desconto',
                  problem: 'Um livro custa 2000 Kz e tem 15% de desconto. Quanto custa após o desconto?',
                  solution: '15% de 2000 = (15 ÷ 100) × 2000 = 300 Kz. Preço final: 2000 - 300 = 1700 Kz.',
                },
          questions: [
            {
              id: `${key}-q1`,
              question:
                grade === 5
                  ? 'Qual é o resultado de 3/7 + 2/7?'
                  : 'Quanto é 25% de 400 Kz?',
              options:
                grade === 5
                  ? ['5/14', '5/7', '6/7', '1/7']
                  : ['50 Kz', '100 Kz', '150 Kz', '200 Kz'],
              correctIndex: 1,
              explanation:
                grade === 5
                  ? 'Com denominadores iguais, soma-se apenas os numeradores: 3 + 2 = 5, mantendo 7.'
                  : '25% corresponde a 1/4 de 400, ou seja, 400 ÷ 4 = 100 Kz.',
            },
            {
              id: `${key}-q2`,
              question:
                grade === 5
                  ? 'Qual número decimal corresponde à fração 1/2?'
                  : 'Qual é a área de um triângulo com base de 10 cm e altura de 6 cm?',
              options:
                grade === 5
                  ? ['0,2', '0,5', '1,2', '2,0']
                  : ['16 cm²', '60 cm²', '30 cm²', '20 cm²'],
              correctIndex: grade === 5 ? 1 : 2,
              explanation:
                grade === 5
                  ? '1 dividido por 2 é igual a 0,5.'
                  : 'Área = (10 × 6) ÷ 2 = 60 ÷ 2 = 30 cm².',
            },
          ],
        },
        {
          id: `${key}-mmc`,
          trimester: 2,
          title: 'Múltiplos, Divisores e Expressões Numéricas',
          summary: 'Aplicar a ordem correta das operações e identificar números primos.',
          durationMinutes: 14,
          objective: 'Resolver expressões numéricas respeitando parênteses e prioridades.',
          explanation: [
            'Numa expressão numérica, resolvemos primeiro o que está dentro de parênteses (), depois multiplicações e divisões (da esquerda para a direita) e, por fim, adições e subtrações.',
            'Um número primo maior que 1 só tem dois divisores naturais: o 1 e ele próprio (ex.: 2, 3, 5, 7, 11, 13).',
          ],
          keyPoints: [
            'Ordem: Parênteses → Multiplicação/Divisão → Adição/Subtração.',
            'O número 2 é o único número primo par.',
            'Todo número terminado em 0 ou 5 é divisível por 5.',
          ],
          workedExample: {
            title: 'Ordem das operações',
            problem: 'Calcule o valor de: 4 + 3 × (10 - 6).',
            solution: '1.º Parênteses: 10 - 6 = 4. 2.º Multiplicação: 3 × 4 = 12. 3.º Adição: 4 + 12 = 16.',
          },
          questions: [
            {
              id: `${key}-q3`,
              question: 'Qual é o valor da expressão 2 + 5 × 4?',
              options: ['28', '22', '20', '11'],
              correctIndex: 1,
              explanation: 'A multiplicação tem prioridade: 5 × 4 = 20; depois 2 + 20 = 22.',
            },
          ],
        },
      ]);
    }

    case 'Estudo do Meio':
    case 'Ciências da Natureza':
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-corpo-ambiente`,
          trimester: 1,
          title: grade <= 3 ? 'Os Sentidos, Higiene e Plantas' : 'O Corpo Humano, Água e Ecossistemas de Angola',
          summary:
            grade <= 3
              ? 'Cuidados essenciais com o corpo e partes principais de uma planta.'
              : 'Compreender o ciclo da água, a importância da preservação ambiental e os sistemas do corpo.',
          durationMinutes: 12,
          objective:
            grade <= 3
              ? 'Reconhecer hábitos de higiene diária e funções da raiz, caule e folhas.'
              : 'Explicar as fases do ciclo da água e os cuidados para evitar doenças hídricas.',
          explanation: [
            grade <= 3
              ? 'As plantas são seres vivos: nascem, crescem, reproduzem-se e morrem. A raiz fixa a planta e absorve água; o caule sustenta os ramos; a folha produz o alimento com a luz solar.'
              : 'A água na natureza circula continuamente: evapora dos rios e do mar com o calor do sol, condensa em nuvens, cai como chuva (precipitação) e regressa ao solo e aos rios.',
            grade <= 3
              ? 'Lavar as mãos antes das refeições e beber água tratada protege o nosso corpo contra doenças.'
              : 'Em Angola, grandes rios como o Kwanza, o Cunene e o Cubango são fontes vitais para a água potável, a agricultura e a produção de energia hidroelétrica.',
          ],
          keyPoints: [
            grade <= 3 ? 'Raiz absorve água e sais minerais.' : 'Evaporação → Condensação → Precipitação.',
            grade <= 3 ? 'Folhas realizam a fotossíntese com a luz do sol.' : 'Ferver ou filtrar água previne doenças.',
            'Preservar árvores e rios garante o futuro das comunidades.',
          ],
          workedExample: {
            title: 'Aplicação prática',
            problem: 'Porque devemos cobrir os recipientes de água em casa?',
            solution: 'Para evitar a contaminação por poeira, insetos e mosquitos transmissores de doenças como a malária.',
          },
          questions: [
            {
              id: `${key}-q1`,
              question:
                grade <= 3
                  ? 'Qual parte da planta absorve água do solo?'
                  : 'Como se chama a passagem da água líquida para vapor pelo calor do sol?',
              options:
                grade <= 3
                  ? ['Flor', 'Raiz', 'Fruto', 'Semente']
                  : ['Condensação', 'Precipitação', 'Evaporação', 'Solidificação'],
              correctIndex: grade <= 3 ? 1 : 2,
              explanation:
                grade <= 3
                  ? 'A raiz fixa a planta na terra e absorve água e nutrientes.'
                  : 'O aquecimento transforma a água líquida em vapor: esse processo é a evaporação.',
            },
          ],
        },
      ]);

    case 'História':
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-historia-angola`,
          trimester: 1,
          title: 'Raízes Históricas e Património de Angola',
          summary: 'Conhecer os antigos reinos do território angolano e os marcos da Independência Nacional.',
          durationMinutes: 14,
          objective: 'Identificar factos fundamentais dos reinos do Kongo e Ndongo e o significado de 11 de Novembro de 1975.',
          explanation: [
            'Antes da chegada dos europeus, existiam em território angolano reinos organizados com comércio, metalurgia do ferro e governação própria, como o Reino do Kongo (Mbanza Kongo), o Reino do Ndongo e a Matamba.',
            'Figuras como Nzinga Mbandi destacaram-se pela diplomacia e resistência na defesa da soberania. A luta pela liberdade culminou na proclamação da Independência de Angola em 11 de Novembro de 1975.',
          ],
          keyPoints: [
            'Mbanza Kongo foi a capital histórica do Reino do Kongo (Património Mundial).',
            'Rainha Nzinga Mbandi simboliza a resistência e liderança estratégica.',
            '11 de Novembro de 1975: Dia da Independência Nacional de Angola.',
          ],
          workedExample: {
            title: 'Linha do tempo',
            problem: 'Organize por ordem cronológica: Independência de Angola; Reino do Kongo; Luta de Libertação.',
            solution: '1.º Reino do Kongo → 2.º Luta de Libertação → 3.º Independência de Angola (1975).',
          },
          questions: [
            {
              id: `${key}-q1`,
              question: 'Em que data foi proclamada a Independência de Angola?',
              options: ['4 de Fevereiro de 1961', '11 de Novembro de 1975', '17 de Setembro de 1922', '4 de Abril de 2002'],
              correctIndex: 1,
              explanation: 'A Independência de Angola foi proclamada a 11 de Novembro de 1975.',
            },
          ],
        },
      ]);

    case 'Geografia':
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-geografia-angola`,
          trimester: 1,
          title: 'Províncias, Clima e Rios de Angola',
          summary: 'Localizar Angola em África e conhecer os principais elementos do relevo, clima e hidrografia.',
          durationMinutes: 14,
          objective: 'Compreender os limites geográficos de Angola e as características das duas estações climáticas.',
          explanation: [
            'Angola situa-se na costa ocidental da África Austral. Faz fronteira a norte com a República do Congo e a República Democrática do Congo (RDC), a leste com a Zâmbia, a sul com a Namíbia e a oeste é banhada pelo Oceano Atlântico.',
            'O clima divide-se em duas estações principais: a estação das chuvas (quente, geralmente de setembro a abril) e o cacimbo (estação seca e mais fresca, de maio a agosto).',
          ],
          keyPoints: [
            'Costa oeste banhada pelo Oceano Atlântico.',
            'Duas estações: estação das chuvas e cacimbo.',
            'Principais rios: Kwanza, Cunene, Cubango, Zaire (Congo) e Zambeze.',
          ],
          workedExample: {
            title: 'Identificar fronteiras',
            problem: 'Qual oceano banha o litoral de Angola de Cabinda ao Namibe?',
            solution: 'O Oceano Atlântico.',
          },
          questions: [
            {
              id: `${key}-q1`,
              question: 'Como se chama a estação seca e mais fresca em Angola?',
              options: ['Estação das chuvas', 'Cacimbo', 'Inverno polar', 'Monção'],
              correctIndex: 1,
              explanation: 'Em Angola, o período seco e de temperaturas mais amenas é conhecido como cacimbo.',
            },
          ],
        },
      ]);

    default:
      return ensureThreeTrimesters(key, grade, subjectName, [
        {
          id: `${key}-fundamentos`,
          trimester: 1,
          title: `Fundamentos de ${subjectName} (${grade}.ª Classe)`,
          summary: `Conceitos essenciais, valores cívicos e atividades práticas de ${subjectName}.`,
          durationMinutes: 10,
          objective: `Desenvolver competências práticas e valores cidadãos na disciplina de ${subjectName}.`,
          explanation: [
            `${subjectName} na ${grade}.ª classe estimula a criatividade, o trabalho em equipa, a disciplina e o respeito pelos símbolos nacionais e pela convivência escolar.`,
            'A prática regular de observação, expressão artística, cooperação ou exercício físico contribui para o desenvolvimento integral do estudante.',
          ],
          keyPoints: [
            'Participação ativa e respeito pelos colegas.',
            'Aplicação prática dos conhecimentos na escola e na comunidade.',
            'Organização do material e constância no estudo.',
          ],
          workedExample: {
            title: 'Prática orientada',
            problem: `Como aplicar ${subjectName} no quotidiano escolar?`,
            solution: 'Através da cooperação nas tarefas de grupo, cumprimento das regras de convivência e valorização da cultura angolana.',
          },
          questions: [
            {
              id: `${key}-q1`,
              question: `Qual atitude ajuda mais a aprender em ${subjectName}?`,
              options: [
                'Praticar com atenção e respeitar as regras do grupo',
                'Deixar o material desorganizado',
                'Não participar nas atividades',
                'Ignorar as orientações do professor',
              ],
              correctIndex: 0,
              explanation: 'A participação ativa e o respeito mútuo são a base da aprendizagem.',
            },
          ],
        },
      ]);
  }
}
