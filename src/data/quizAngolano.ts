export type AngolaQuizCategoryId =
  | 'historia'
  | 'geografia'
  | 'cultura'
  | 'linguas'
  | 'personalidades'
  | 'desporto'
  | 'curiosidades';

export type AngolaQuizDifficulty = 'facil' | 'medio' | 'dificil';

export interface AngolaQuizCategory {
  id: AngolaQuizCategoryId;
  label: string;
  description: string;
}

export interface AngolaQuizQuestion {
  id: string;
  category: AngolaQuizCategoryId;
  difficulty: AngolaQuizDifficulty;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export const ANGOLA_QUIZ_CATEGORIES: AngolaQuizCategory[] = [
  {
    id: 'historia',
    label: 'História de Angola',
    description: 'Reinos antigos, luta de libertação, independência e marcos históricos.',
  },
  {
    id: 'geografia',
    label: 'Geografia e províncias',
    description: 'Províncias, capitais, rios, fronteiras e relevo de Angola.',
  },
  {
    id: 'cultura',
    label: 'Cultura e tradições',
    description: 'Música, dança, gastronomia, património e expressões culturais.',
  },
  {
    id: 'linguas',
    label: 'Línguas nacionais',
    description: 'Línguas de origem bantu, distribuição regional e vocabulário.',
  },
  {
    id: 'personalidades',
    label: 'Personalidades angolanas',
    description: 'Escritores, líderes históricos, músicos e figuras de destaque.',
  },
  {
    id: 'desporto',
    label: 'Desporto angolano',
    description: 'Basquetebol, andebol, futebol, atletismo e conquistas olímpicas.',
  },
  {
    id: 'curiosidades',
    label: 'Curiosidades de Angola',
    description: 'Fauna, flora endémica, monumentos naturais e factos notáveis.',
  },
];

export const ANGOLA_QUIZ_QUESTIONS: AngolaQuizQuestion[] = [
  // ================= HISTÓRIA DE ANGOLA =================
  {
    id: 'hist-f1',
    category: 'historia',
    difficulty: 'facil',
    question: 'Em que data foi proclamada a Independência Nacional de Angola?',
    options: [
      '11 de Novembro de 1975',
      '4 de Fevereiro de 1961',
      '17 de Setembro de 1979',
      '4 de Abril de 2002',
    ],
    correctIndex: 0,
    explanation:
      'A Independência de Angola foi proclamada a 11 de Novembro de 1975 em Luanda, por António Agostinho Neto.',
  },
  {
    id: 'hist-f2',
    category: 'historia',
    difficulty: 'facil',
    question: 'Quem foi o primeiro Presidente da República de Angola?',
    options: [
      'António Agostinho Neto',
      'Holden Roberto',
      'Jonas Savimbi',
      'Viriato da Cruz',
    ],
    correctIndex: 0,
    explanation:
      'António Agostinho Neto, médico, poeta e líder nacionalista, assumiu como primeiro Presidente de Angola em 1975.',
  },
  {
    id: 'hist-f3',
    category: 'historia',
    difficulty: 'facil',
    question: 'Que antiga capital do Reino do Kongo está localizada na atual província do Zaire?',
    options: ['Mbanza Kongo', 'Cuito', 'Ondjiva', 'Ndalatando'],
    correctIndex: 0,
    explanation:
      'Mbanza Kongo foi o centro político e espiritual do Reino do Kongo e hoje é a capital da província do Zaire.',
  },
  {
    id: 'hist-m1',
    category: 'historia',
    difficulty: 'medio',
    question: 'Que soberana liderou a resistência dos reinos do Ndongo e da Matamba no século XVII?',
    options: [
      'Rainha Njinga Mbandi',
      'Rainha Lueji A’Nkonde',
      'Deolinda Rodrigues',
      'Kimpa Vita',
    ],
    correctIndex: 0,
    explanation:
      'Njinga Mbandi (Rainha Ginga) destacou-se pela estratégia militar e diplomática na defesa do Ndongo e da Matamba contra o domínio colonial.',
  },
  {
    id: 'hist-m2',
    category: 'historia',
    difficulty: 'medio',
    question: 'Qual foi o navegador português que chegou à foz do rio Zaire (Congo) em 1482?',
    options: [
      'Diogo Cão',
      'Vasco da Gama',
      'Bartolomeu Dias',
      'Pedro Álvares Cabral',
    ],
    correctIndex: 0,
    explanation:
      'Diogo Cão alcançou a foz do rio Zaire em 1482, estabelecendo os primeiros contactos oficiais entre Portugal e o Reino do Kongo.',
  },
  {
    id: 'hist-m3',
    category: 'historia',
    difficulty: 'medio',
    question: 'Que data marca em Angola o Dia da Paz e Reconciliação Nacional, assinado em 2002?',
    options: [
      '4 de Abril',
      '11 de Novembro',
      '25 de Maio',
      '8 de Janeiro',
    ],
    correctIndex: 0,
    explanation:
      'O Memorando de Entendimento do Luena foi assinado em 4 de Abril de 2002, encerrando o conflito armado interno.',
  },
  {
    id: 'hist-d1',
    category: 'historia',
    difficulty: 'dificil',
    question: 'Em que ano foi fundada a cidade de São Paulo da Assunção de Luanda por Paulo Dias de Novais?',
    options: ['1576', '1482', '1617', '1750'],
    correctIndex: 0,
    explanation:
      'Paulo Dias de Novais fundou São Paulo da Assunção de Luanda em 1576, tornando-se o principal porto colonial na costa angolana.',
  },
  {
    id: 'hist-d2',
    category: 'historia',
    difficulty: 'dificil',
    question: 'Como se chamava o acordo assinado em janeiro de 1975 entre Portugal e os movimentos de libertação angolanos?',
    options: [
      'Acordo do Alvor',
      'Acordo de Bicesse',
      'Protocolo de Lusaka',
      'Tratado de Simulambuco',
    ],
    correctIndex: 0,
    explanation:
      'O Acordo do Alvor, assinado a 15 de janeiro de 1975 no Algarve, definiu a transição para a independência de Angola.',
  },
  {
    id: 'hist-d3',
    category: 'historia',
    difficulty: 'dificil',
    question: 'Em que ano foi assinado o Tratado de Simulambuco, envolvendo o território de Cabinda?',
    options: ['1885', '1911', '1840', '1956'],
    correctIndex: 0,
    explanation:
      'O Tratado de Simulambuco foi assinado a 1 de fevereiro de 1885 entre representantes locais de Cabinda e a Coroa Portuguesa.',
  },

  // ================= GEOGRAFIA E PROVÍNCIAS =================
  {
    id: 'geo-f1',
    category: 'geografia',
    difficulty: 'facil',
    question: 'Qual é o oceano que banha toda a costa ocidental de Angola?',
    options: [
      'Oceano Atlântico',
      'Oceano Índico',
      'Oceano Pacífico',
      'Oceano Ártico',
    ],
    correctIndex: 0,
    explanation:
      'Angola possui uma extensa faixa costeira de cerca de 1.650 km voltada para o Oceano Atlântico Sul.',
  },
  {
    id: 'geo-f2',
    category: 'geografia',
    difficulty: 'facil',
    question: 'Quantas províncias passou a ter Angola com a entrada em vigor da Lei n.º 14/24 em janeiro de 2025?',
    options: ['21 províncias', '18 províncias', '16 províncias', '24 províncias'],
    correctIndex: 0,
    explanation:
      'A nova Divisão Político-Administrativa (Lei n.º 14/24), em vigor desde 1 de janeiro de 2025, reorganizou o país em 21 províncias.',
  },
  {
    id: 'geo-f3',
    category: 'geografia',
    difficulty: 'facil',
    question: 'Qual é a cidade capital da província da Huíla?',
    options: ['Lubango', 'Menongue', 'Namibe', 'Huambo'],
    correctIndex: 0,
    explanation:
      'Lubango, situada no planalto da Huíla junto à Serra da Leba, é a capital da província da Huíla.',
  },
  {
    id: 'geo-m1',
    category: 'geografia',
    difficulty: 'medio',
    question: 'Qual é o ponto mais alto de Angola, situado na província do Huambo?',
    options: [
      'Morro do Moco',
      'Serra da Leba',
      'Serra da Chela',
      'Monte Mocoena',
    ],
    correctIndex: 0,
    explanation:
      'O Morro do Moco, localizado no município do Londuimbali (Huambo), atinge cerca de 2.620 metros de altitude.',
  },
  {
    id: 'geo-m2',
    category: 'geografia',
    difficulty: 'medio',
    question: 'Quais são os quatro países que fazem fronteira terrestre com Angola?',
    options: [
      'RDC, República do Congo, Zâmbia e Namíbia',
      'RDC, Gabão, Zâmbia e Botswana',
      'Tanzânia, Zâmbia, Namíbia e África do Sul',
      'República do Congo, Camarões, Zâmbia e Malawi',
    ],
    correctIndex: 0,
    explanation:
      'Angola faz fronteira terrestre com a República Democrática do Congo (RDC), República do Congo (Brazzaville), Zâmbia e Namíbia.',
  },
  {
    id: 'geo-m3',
    category: 'geografia',
    difficulty: 'medio',
    question: 'Qual é o maior rio inteiramente angolano, que nasce no planalto central e desagua perto de Luanda?',
    options: ['Rio Kwanza (Cuanza)', 'Rio Cunene', 'Rio Cubango', 'Rio Zambeze'],
    correctIndex: 0,
    explanation:
      'O rio Kwanza nasce no planalto central (província do Bié) e percorre cerca de 960 km inteiramente em território angolano até ao Atlântico.',
  },
  {
    id: 'geo-d1',
    category: 'geografia',
    difficulty: 'dificil',
    question: 'Na divisão em 21 províncias (2025), qual passou a ser a capital da nova província de Icolo e Bengo?',
    options: ['Catete', 'Caxito', 'Viana', 'Muxima'],
    correctIndex: 0,
    explanation:
      'A província de Icolo e Bengo, formada com municípios anteriormente integrados em Luanda, tem como capital a vila de Catete.',
  },
  {
    id: 'geo-d2',
    category: 'geografia',
    difficulty: 'dificil',
    question: 'Quais são as duas novas províncias resultantes da subdivisão do antigo Cuando Cubango em 2025?',
    options: [
      'Cuando (Mavinga) e Cubango (Menongue)',
      'Cuando Sul e Cubango Norte',
      'Cuito e Mavinga',
      'Okavango e Cunene Leste',
    ],
    correctIndex: 0,
    explanation:
      'O antigo Cuando Cubango deu origem às províncias de Cuando (capital Mavinga) e Cubango (capital Menongue).',
  },
  {
    id: 'geo-d3',
    category: 'geografia',
    difficulty: 'dificil',
    question: 'Qual é a capital da província do Moxico Leste, criada na nova Divisão Político-Administrativa?',
    options: ['Cazombo', 'Luena', 'Dundo', 'Saurimo'],
    correctIndex: 0,
    explanation:
      'A província do Moxico Leste, resultante da divisão do Moxico, tem como sede provincial a vila de Cazombo (Alto Zambeze).',
  },

  // ================= CULTURA E TRADIÇÕES =================
  {
    id: 'cult-f1',
    category: 'cultura',
    difficulty: 'facil',
    question: 'Qual é o ritmo musical e de dança tradicional nascido em Luanda cujo nome deriva da palavra kimbundu para umbigada?',
    options: ['Semba', 'Funana', 'Marrabenta', 'Coladeira'],
    correctIndex: 0,
    explanation:
      'O Semba é um género musical e de dança emblemático de Angola, cujo nome deriva de "masemba" (umbigada).',
  },
  {
    id: 'cult-f2',
    category: 'cultura',
    difficulty: 'facil',
    question: 'Como se chama o prato tradicional angolano preparado com farinha de mandioca ou de milho cozida até ganhar consistência firme?',
    options: ['Funge', 'Cachupa', 'Moqueca', 'Matapa'],
    correctIndex: 0,
    explanation:
      'O funge (ou pirão de mandioca/milho) é a base de grande parte das refeições tradicionais angolanas, acompanhado por muamba ou calulu.',
  },
  {
    id: 'cult-f3',
    category: 'cultura',
    difficulty: 'facil',
    question: 'Qual destes instrumentos musicais tradicionais é feito de cabaça e lâminas ou teclas, muito usado na música angolana?',
    options: ['Marimba / Kissange', 'Bandolim', 'Acordeão', 'Harpa celta'],
    correctIndex: 0,
    explanation:
      'A marimba e o kissange (lamelofone tradicional) fazem parte da organologia clássica da música tradicional angolana.',
  },
  {
    id: 'cult-m1',
    category: 'cultura',
    difficulty: 'medio',
    question: 'Em que ano foi o Centro Histórico de Mbanza Kongo inscrito como Património Mundial da UNESCO?',
    options: ['2017', '2005', '2011', '2021'],
    correctIndex: 0,
    explanation:
      'A 8 de julho de 2017, Mbanza Kongo tornou-se o primeiro sítio angolano inscrito na lista do Património Mundial da UNESCO.',
  },
  {
    id: 'cult-m2',
    category: 'cultura',
    difficulty: 'medio',
    question: 'Que tecido colorido estampado faz parte do vestuário tradicional feminino em várias regiões de Angola?',
    options: ['Pano (samakaka / besanha)', 'Kilt escocês', 'Sari indiano', 'Quimono'],
    correctIndex: 0,
    explanation:
      'Os panos tradicionais, como a samakaka e a besanha, são símbolos marcantes da identidade cultural e do vestuário angolano.',
  },
  {
    id: 'cult-m3',
    category: 'cultura',
    difficulty: 'medio',
    question: 'Que género musical urbano surgiu em Luanda no final dos anos 1990 e início de 2000 misturando ritmos eletrónicos com influências angolanas?',
    options: ['Kuduro', 'Tarrachinha clássica', 'Morna', 'Bossa nova'],
    correctIndex: 0,
    explanation:
      'O Kuduro nasceu em Luanda nos anos 1990, tornando-se um fenómeno cultural e de dança internacional.',
  },
  {
    id: 'cult-d1',
    category: 'cultura',
    difficulty: 'dificil',
    question: 'Que figura feminina em bronze e marfim do povo Chokwe é considerada um símbolo nacional das artes angolanas?',
    options: [
      'O Pensador (Mwana Pwo / Pensador Chokwe)',
      'A Esfinge do Kwanza',
      'O Busto da Muxima',
      'A Estátua da Leba',
    ],
    correctIndex: 0,
    explanation:
      'A escultura tradicional Chokwe "O Pensador" (e a máscara Mwana Pwo) representa a sabedoria e a estética clássica do leste angolano.',
  },
  {
    id: 'cult-d2',
    category: 'cultura',
    difficulty: 'dificil',
    question: 'Como se designa a tradição dos desenhos na areia do povo Chokwe do leste de Angola, reconhecida como património cultural?',
    options: ['Sona', 'Dikanza', 'Ngoma', 'Kibaku'],
    correctIndex: 0,
    explanation:
      'Os desenhos Sona são traçados geométricos na areia realizados pelos contadores de histórias Chokwe para transmitir ensinamentos e provérbios.',
  },
  {
    id: 'cult-d3',
    category: 'cultura',
    difficulty: 'dificil',
    question: 'Em que santuário na província de Icolo e Bengo se realiza anualmente uma das maiores peregrinações religiosas de Angola?',
    options: [
      'Nossa Senhora da Muxima',
      'São José de Malanje',
      'Santuário do Huambo',
      'Ermida de Benguela',
    ],
    correctIndex: 0,
    explanation:
      'O Santuário de Nossa Senhora da Conceição da Muxima, às margens do rio Kwanza, recebe todos os anos centenas de milhares de peregrinos.',
  },

  // ================= LÍNGUAS NACIONAIS =================
  {
    id: 'ling-f1',
    category: 'linguas',
    difficulty: 'facil',
    question: 'Qual é a única língua oficial estabelecida pela Constituição da República de Angola?',
    options: ['Português', 'Umbundu', 'Kimbundu', 'Francês'],
    correctIndex: 0,
    explanation:
      'O Artigo 19.º da Constituição estabelece o português como língua oficial, enquanto o Estado protege e promove as línguas nacionais.',
  },
  {
    id: 'ling-f2',
    category: 'linguas',
    difficulty: 'facil',
    question: 'Qual é a língua nacional de origem africana com maior número de falantes em Angola?',
    options: ['Umbundu', 'Kikongo', 'Chokwe', 'Kwanyama'],
    correctIndex: 0,
    explanation:
      'O Umbundu é a língua nacional mais falada em Angola, com forte presença no planalto central e em todo o país.',
  },
  {
    id: 'ling-f3',
    category: 'linguas',
    difficulty: 'facil',
    question: 'O que significa a palavra "Kamba", de origem kimbundu e umbundu, muito usada no quotidiano angolano?',
    options: ['Amigo ou companheiro', 'Montanha', 'Chuva forte', 'Dinheiro'],
    correctIndex: 0,
    explanation:
      'Em kimbundu e umbundu, "kamba" significa amigo, camarada ou companheiro.',
  },
  {
    id: 'ling-m1',
    category: 'linguas',
    difficulty: 'medio',
    question: 'Em que região de Angola é tradicionalmente mais falada a língua nacional Kikongo?',
    options: [
      'Norte (como Uíge, Zaire e Cabinda)',
      'Sul (como Cunene e Namibe)',
      'Leste (como Lunda Sul e Moxico)',
      'Planalto Central (como Huambo e Bié)',
    ],
    correctIndex: 0,
    explanation:
      'O Kikongo tem maior concentração histórica nas províncias do norte de Angola, como Uíge, Zaire e parte de Cabinda.',
  },
  {
    id: 'ling-m2',
    category: 'linguas',
    difficulty: 'medio',
    question: 'Qual é o significado da palavra kimbundu "Muxima"?',
    options: ['Coração', 'Estrela', 'Rio', 'Caminho'],
    correctIndex: 0,
    explanation:
      '"Muxima" significa coração em kimbundu, dando nome à vila da Muxima e à célebre canção tradicional angolana.',
  },
  {
    id: 'ling-m3',
    category: 'linguas',
    difficulty: 'medio',
    question: 'Em que região do país predomina a língua nacional Chokwe (Tchokwé)?',
    options: [
      'Leste de Angola (Lunda Norte, Lunda Sul e Moxico)',
      'Faixa atlântica sul',
      'Noroeste junto ao Congo',
      'Ilha de Luanda',
    ],
    correctIndex: 0,
    explanation:
      'O Chokwe é falado sobretudo nas províncias do leste de Angola, como Lunda Norte, Lunda Sul, Moxico e Moxico Leste.',
  },
  {
    id: 'ling-d1',
    category: 'linguas',
    difficulty: 'dificil',
    question: 'A que grande família linguística africana pertencem o Umbundu, Kimbundu, Kikongo e Chokwe?',
    options: [
      'Línguas Bantu (Níger-Congo)',
      'Línguas Khoisan',
      'Línguas Semíticas',
      'Línguas Nilo-Saarianas',
    ],
    correctIndex: 0,
    explanation:
      'A maioria das línguas nacionais angolanas pertence ao ramo Bantu da família linguística Níger-Congo.',
  },
  {
    id: 'ling-d2',
    category: 'linguas',
    difficulty: 'dificil',
    question: 'No vocabulário kimbundu e umbundu, qual é um dos sentidos tradicionais da palavra "Kalunga"?',
    options: [
      'O mar, o infinito ou o destino espiritual',
      'Apenas uma árvore de pequeno porte',
      'Um instrumento de sopro',
      'A colheita do milho verde',
    ],
    correctIndex: 0,
    explanation:
      'Na tradição bantu, "Kalunga" designa o mar vasto, o mistério espiritual, o destino ou uma saudação de profundo respeito.',
  },
  {
    id: 'ling-d3',
    category: 'linguas',
    difficulty: 'dificil',
    question: 'Além das línguas bantu, que grupo linguístico minoritário também existe historicamente no sul de Angola?',
    options: [
      'Línguas Khoisan (como o Khwe e o !Kung)',
      'Línguas Celtas',
      'Línguas Dravídicas',
      'Línguas Esquimó-Aleútes',
    ],
    correctIndex: 0,
    explanation:
      'No sul de Angola existem comunidades falantes de línguas Khoisan (não bantu), caracterizadas por sons de clique.',
  },

  // ================= PERSONALIDADES ANGOLANAS =================
  {
    id: 'pers-f1',
    category: 'personalidades',
    difficulty: 'facil',
    question: 'Que escritor angolano venceu o Prémio Camões em 1997, com obras como "Mayombe" e "Yaka"?',
    options: ['Pepetela', 'José Luandino Vieira', 'Ondjaki', 'Manuel Rui'],
    correctIndex: 0,
    explanation:
      'Pepetela (Artur Carlos Maurício Pestana dos Santos) foi o primeiro escritor angolano distinguido com o Prémio Camões, em 1997.',
  },
  {
    id: 'pers-f2',
    category: 'personalidades',
    difficulty: 'facil',
    question: 'Que modelo angolana foi coroada Miss Universo em 2011?',
    options: [
      'Leila Lopes',
      'Maria Borges',
      'Sharam Diniz',
      'Micaela Reis',
    ],
    correctIndex: 0,
    explanation:
      'Leila Lopes, natural de Benguela, venceu o concurso Miss Universo a 12 de setembro de 2011 em São Paulo.',
  },
  {
    id: 'pers-f3',
    category: 'personalidades',
    difficulty: 'facil',
    question: 'Quem é o célebre cantor angolano conhecido pela voz rouca, pelo uso da dikanza e por temas como "Mona Ki Ngi Xica"?',
    options: ['Bonga', 'Paulo Flores', 'Waldemar Bastos', 'Teta Lando'],
    correctIndex: 0,
    explanation:
      'José Adelino Barceló de Carvalho, conhecido por Bonga, é um dos maiores embaixadores da música popular angolana.',
  },
  {
    id: 'pers-m1',
    category: 'personalidades',
    difficulty: 'medio',
    question: 'Qual destes poetas e nacionalistas angolanos foi autor do célebre poema "Carta dum Contratado"?',
    options: [
      'António Jacinto',
      'Mário Pinto de Andrade',
      'Henrique Abranches',
      'Uanhenga Xitu',
    ],
    correctIndex: 0,
    explanation:
      'António Jacinto escreveu "Carta dum Contratado" (ou "Carta de um Contratado"), marco da poesia de intervenção angolana.',
  },
  {
    id: 'pers-m2',
    category: 'personalidades',
    difficulty: 'medio',
    question: 'Qual escritor angolano, autor da célebre obra "Luuanda", foi distinguido com o Prémio Camões em 2006?',
    options: [
      'José Luandino Vieira',
      'Agostinho Neto',
      'Óscar Ribas',
      'Arnaldo Santos',
    ],
    correctIndex: 0,
    explanation:
      'José Luandino Vieira, autor da obra "Luuanda", foi galardoado com o Prémio Camões em 2006.',
  },
  {
    id: 'pers-m3',
    category: 'personalidades',
    difficulty: 'medio',
    question: 'Quem foi a jovem nacionalista e combatente da OMA homenageada no Dia da Mulher Angolana (2 de Março)?',
    options: [
      'Deolinda Rodrigues',
      'Alda Lara',
      'Ana Paula Tavares',
      'Lourdes Van-Dúnem',
    ],
    correctIndex: 0,
    explanation:
      'Deolinda Rodrigues e as suas companheiras do Esquadrão Kamy são recordadas a 2 de Março, Dia da Mulher Angolana.',
  },
  {
    id: 'pers-d1',
    category: 'personalidades',
    difficulty: 'dificil',
    question: 'Que escritor e etnólogo angolano, autor de "Uanga" e "Missosso", ficou cego na juventude e dedicou a vida a recolher tradições orais?',
    options: [
      'Óscar Ribas',
      'Rui Duarte de Carvalho',
      'Boaventura Cardoso',
      'João Melo',
    ],
    correctIndex: 0,
    explanation:
      'Óscar Ribas (1909–2004) foi um pioneiro da etnografia e da literatura angolana, registando contos e tradições orais de Angola.',
  },
  {
    id: 'pers-d2',
    category: 'personalidades',
    difficulty: 'dificil',
    question: 'Qual escritor angolano contemporâneo venceu o Prémio José Saramago em 2013 com o romance "Os Transparentes"?',
    options: [
      'Ondjaki',
      'José Eduardo Agualusa',
      'Kalaf Epalanga',
      'Lopito Feijóo',
    ],
    correctIndex: 0,
    explanation:
      'Ondjaki (Ndalu de Almeida) conquistou o Prémio Literário José Saramago em 2013 com o romance "Os Transparentes", passado em Luanda.',
  },
  {
    id: 'pers-d3',
    category: 'personalidades',
    difficulty: 'dificil',
    question: 'Em que ano faleceu em Luanda a poetisa Alda Lara, nascida em Benguela e autora de "Regresso"?',
    options: ['1962', '1975', '1950', '1984'],
    correctIndex: 0,
    explanation:
      'Alda Lara nasceu em Benguela em 1930 e faleceu precocemente em 1962, deixando uma obra poética marcante da literatura angolana.',
  },

  // ================= DESPORTO ANGOLANO =================
  {
    id: 'desp-f1',
    category: 'desporto',
    difficulty: 'facil',
    question: 'Qual é o nome pelo qual é carinhosamente conhecida a seleção masculina de futebol de Angola?',
    options: [
      'Palancas Negras',
      'Leões de Luanda',
      'Águias do Kwanza',
      'Tubarões Azuis',
    ],
    correctIndex: 0,
    explanation:
      'A seleção principal masculina de futebol de Angola chama-se "Palancas Negras", em homenagem ao antílope símbolo do país.',
  },
  {
    id: 'desp-f2',
    category: 'desporto',
    difficulty: 'facil',
    question: 'Em que ano a seleção de futebol de Angola participou pela primeira vez num Campeonato do Mundo da FIFA?',
    options: ['2006 (Alemanha)', '2002 (Coreia/Japão)', '2010 (África do Sul)', '1998 (França)'],
    correctIndex: 0,
    explanation:
      'Angola qualificou-se pela primeira vez para o Mundial da FIFA em 2006, disputado na Alemanha.',
  },
  {
    id: 'desp-f3',
    category: 'desporto',
    difficulty: 'facil',
    question: 'Como é conhecida a principal liga nacional de futebol de Angola?',
    options: ['Girabola', 'Taça Kwanza', 'Liga Benguela', 'Super Angola'],
    correctIndex: 0,
    explanation:
      'O Girabola é a primeira divisão do campeonato nacional de futebol masculino organizado pela Federação Angolana de Futebol.',
  },
  {
    id: 'desp-m1',
    category: 'desporto',
    difficulty: 'medio',
    question: 'Quantos títulos do AfroBasket soma a seleção masculina de basquetebol de Angola após a conquista de 2025?',
    options: ['12 títulos', '8 títulos', '6 títulos', '15 títulos'],
    correctIndex: 0,
    explanation:
      'Com a vitória em 2025, Angola ampliou o seu recorde continental para 12 títulos do AfroBasket masculino.',
  },
  {
    id: 'desp-m2',
    category: 'desporto',
    difficulty: 'medio',
    question: 'Qual modalidade coloca a seleção feminina angolana ("As Pérolas") como recordista absoluta africana com 16 títulos do CAN?',
    options: ['Andebol feminino', 'Voleibol de praia', 'Hóquei em patins', 'Atletismo'],
    correctIndex: 0,
    explanation:
      'A seleção feminina de andebol de Angola ("As Pérolas") detém 16 títulos do Campeonato Africano das Nações (CAN).',
  },
  {
    id: 'desp-m3',
    category: 'desporto',
    difficulty: 'medio',
    question: 'Em que ano Angola se estreou nos Jogos Olímpicos de Verão?',
    options: ['1980 (Moscovo)', '1976 (Montreal)', '1984 (Los Angeles)', '1988 (Seul)'],
    correctIndex: 0,
    explanation:
      'Angola fez a sua primeira participação olímpica nos Jogos de Moscovo em 1980, com atletas de atletismo, boxe e natação.',
  },
  {
    id: 'desp-d1',
    category: 'desporto',
    difficulty: 'dificil',
    question: 'Quem marcou de cabeça o golo decisivo frente ao Rwanda em 8 de outubro de 2005 que apurou Angola para o Mundial de 2006?',
    options: ['Akwá', 'Flávio Amado', 'Pedro Mantorras', 'Mateus Galiano'],
    correctIndex: 0,
    explanation:
      'O capitão Fabrice "Akwá" Maieco marcou o golo da vitória por 1–0 frente ao Rwanda, selando a histórica ida ao Mundial de 2006.',
  },
  {
    id: 'desp-d2',
    category: 'desporto',
    difficulty: 'dificil',
    question: 'Qual atleta paralímpico angolano conquistou medalhas de ouro nos Jogos Paralímpicos em provas de velocidade?',
    options: [
      'José Sayovo',
      'Bruno Fernandes',
      'João Ntyamba',
      'Carlos Morais',
    ],
    correctIndex: 0,
    explanation:
      'José Armando Sayovo é o atleta paralímpico mais medalhado da história de Angola, com múltiplos ouros em Atenas 2004 e Londres 2012.',
  },
  {
    id: 'desp-d3',
    category: 'desporto',
    difficulty: 'dificil',
    question: 'Em que ano Angola organizou pela primeira vez a fase final do Campeonato Africano das Nações (CAN) de futebol?',
    options: ['2010', '2006', '2013', '2017'],
    correctIndex: 0,
    explanation:
      'Angola foi o país anfitrião do CAN 2010, com jogos realizados em Luanda, Benguela, Lubango e Cabinda.',
  },

  // ================= CURIOSIDADES DE ANGOLA =================
  {
    id: 'cur-f1',
    category: 'curiosidades',
    difficulty: 'facil',
    question: 'Qual é o nome da planta pré-histórica do Deserto do Namibe que pode viver mais de mil anos?',
    options: [
      'Welwitschia mirabilis',
      'Imbondeiro gigante',
      'Acácia branca',
      'Mussivi',
    ],
    correctIndex: 0,
    explanation:
      'A Welwitschia mirabilis cresce exclusivamente no deserto do Namibe (entre Angola e a Namíbia) e produz apenas duas folhas contínuas durante toda a vida.',
  },
  {
    id: 'cur-f2',
    category: 'curiosidades',
    difficulty: 'facil',
    question: 'Qual é a moeda oficial da República de Angola?',
    options: ['Kwanza (AOA)', 'Escudo', 'Metical', 'Dobra'],
    correctIndex: 0,
    explanation:
      'A moeda oficial de Angola é o Kwanza (código AOA), cujo nome homenageia o maior rio inteiramente angolano.',
  },
  {
    id: 'cur-f3',
    category: 'curiosidades',
    difficulty: 'facil',
    question: 'Em que província ficam situadas as famosas Quedas de Kalandula?',
    options: ['Malanje', 'Bié', 'Uíge', 'Cuanza Sul'],
    correctIndex: 0,
    explanation:
      'As Quedas de Kalandula, no rio Lucala, estão localizadas na província de Malanje e estão entre as maiores quedas de água de África em volume.',
  },
  {
    id: 'cur-m1',
    category: 'curiosidades',
    difficulty: 'medio',
    question: 'Em que parque nacional angolano vive a rara Palanca Negra Gigante (Hippotragus niger variani)?',
    options: [
      'Parque Nacional de Cangandala (e Reserva do Luando)',
      'Parque Nacional da Quiçama',
      'Parque Nacional do Iona',
      'Parque Nacional da Cameia',
    ],
    correctIndex: 0,
    explanation:
      'A Palanca Negra Gigante, espécie endémica de Angola, encontra proteção principal no Parque Nacional de Cangandala e na Reserva Natural Integral do Luando.',
  },
  {
    id: 'cur-m2',
    category: 'curiosidades',
    difficulty: 'medio',
    question: 'Quais são as três cores principais da Bandeira da República de Angola?',
    options: [
      'Vermelho, preto e amarelo',
      'Verde, amarelo e azul',
      'Vermelho, branco e azul',
      'Preto, verde e branco',
    ],
    correctIndex: 0,
    explanation:
      'A bandeira nacional de Angola apresenta duas faixas horizontais (vermelha e preta) com o emblema amarelo ao centro.',
  },
  {
    id: 'cur-m3',
    category: 'curiosidades',
    difficulty: 'medio',
    question: 'Qual é a emblemática estrada sinuosa com curvas em ziguezague que liga o Namibe ao Lubango pela escarpa da Chela?',
    options: [
      'Serra da Leba',
      'Pedras Negras de Pungo Andongo',
      'Miradouro da Lua',
      'Fenda da Tundavala',
    ],
    correctIndex: 0,
    explanation:
      'A estrada da Serra da Leba é uma das obras viárias mais fotografadas de Angola, vencendo o desnível da escarpa entre a Huíla e o Namibe.',
  },
  {
    id: 'cur-d1',
    category: 'curiosidades',
    difficulty: 'dificil',
    question: 'Como se chamam as imponentes formações rochosas monolíticas situadas no município de Cacuso, em Malanje?',
    options: [
      'Pedras Negras de Pungo Andongo',
      'Grutas do Nzenzo',
      'Arco do Namibe',
      'Cachoeiras do Binga',
    ],
    correctIndex: 0,
    explanation:
      'As Pedras Negras de Pungo Andongo são gigantescos monólitos escuros de milhões de anos ligados à história do Reino do Ndongo.',
  },
  {
    id: 'cur-d2',
    category: 'curiosidades',
    difficulty: 'dificil',
    question: 'Que espetacular miradouro natural abre-se num abismo com mais de mil metros de desnível a cerca de 18 km do Lubango?',
    options: [
      'Fenda da Tundavala',
      'Miradouro da Lua',
      'Cabo Ledo',
      'Vale do Bentiaba',
    ],
    correctIndex: 0,
    explanation:
      'A Fenda da Tundavala, na Serra da Leba (Huíla), oferece uma vista vertiginosa a cerca de 2.200 metros de altitude sobre a planície do Namibe.',
  },
  {
    id: 'cur-d3',
    category: 'curiosidades',
    difficulty: 'dificil',
    question: 'Que linha férrea histórica atravessa Angola do Atlântico (Lobito) até à fronteira leste com a RDC (Luau)?',
    options: [
      'Caminho de Ferro de Benguela (CFB)',
      'Caminho de Ferro de Moçâmedes',
      'Caminho de Ferro de Luanda',
      'Linha do Alto Zambeze',
    ],
    correctIndex: 0,
    explanation:
      'O Caminho de Ferro de Benguela (CFB) liga o Porto do Lobito, no Atlântico, até ao Luau no leste, formando o Corredor do Lobito.',
  },
];
