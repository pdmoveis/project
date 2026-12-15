export const GENERAL_SUGGESTED_QUESTIONS = [
  'Monte um plano de revisão de 30 minutos para minhas provas desta semana.',
  'Qual a melhor forma de usar o método ativo com os PDFs das disciplinas?',
  'Como posso organizar meu tempo entre Programação Web e Banco de Dados?',
];

export const DISCIPLINES = [
  {
    id: 'programacao-web',
    code: 'PW-101',
    name: 'Programação Web',
    shortName: 'Prog. Web',
    teacher: 'Prof. Ana Souza',
    semester: '2026.1',
    icon: 'code-slash-outline',
    summary:
      'Construção de interfaces web semânticas, responsivas e interativas com HTML5, CSS Flexbox/Grid e JavaScript no DOM.',
    suggestedQuestions: [
      'Qual a diferença prática entre Flexbox e CSS Grid?',
      'Explique HTML5 semântico com um exemplo de formulário acessível.',
      'Me passe 2 exercícios rápidos sobre manipulação do DOM em JavaScript.',
    ],
    contents: [
      {
        id: 'pw-1',
        type: 'Link',
        title: 'Introdução ao HTML e CSS (MDN)',
        description: 'Guia oficial da MDN com estrutura de documentos, tags semânticas e seletores CSS.',
        duration: '25 min',
        url: 'https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Getting_started/Your_first_website',
        suggestedPrompt:
          'Estou estudando o material "Introdução ao HTML e CSS (MDN)". Quais tags semânticas devo priorizar em uma página inicial?',
      },
      {
        id: 'pw-2',
        type: 'Link',
        title: 'Guia Visual de Flexbox',
        description: 'Referência interativa de alinhamento em eixo principal e cruzado com Flexbox.',
        duration: '15 min',
        url: 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/',
        suggestedPrompt:
          'Sobre o material "Guia Visual de Flexbox", explique a diferença entre justify-content e align-items.',
      },
      {
        id: 'pw-3',
        type: 'Vídeo',
        title: 'Layouts Responsivos com CSS na Prática',
        description: 'Videoaula sobre media queries, unidades relativas e abordagem mobile-first.',
        duration: '18 min',
        url: 'https://www.youtube.com/results?search_query=curso+em+video+html+css+responsivo',
        suggestedPrompt:
          'No conteúdo de "Layouts Responsivos", como aplicar mobile-first com @media (min-width: 768px)?',
      },
      {
        id: 'pw-4',
        type: 'PDF',
        title: 'Referência Rápida de JavaScript e DOM',
        description: 'Documentação de consulta sobre eventos, querySelector e fetch assíncrono.',
        duration: '20 min',
        url: 'https://developer.mozilla.org/pt-BR/docs/Web/API/Document_Object_Model/Introduction',
        suggestedPrompt:
          'No material de JavaScript e DOM, como validar um formulário no submit usando event.preventDefault()?',
      },
    ],
  },
  {
    id: 'matematica-aplicada',
    code: 'MAT-104',
    name: 'Matemática Aplicada',
    shortName: 'Matemática',
    teacher: 'Prof. Marcos Lima',
    semester: '2026.1',
    icon: 'analytics-outline',
    summary:
      'Funções afim, quadrática, exponencial e logarítmica, restrições de domínio, leitura gráfica e sistemas lineares.',
    suggestedQuestions: [
      'Como encontrar o domínio real de uma função com raiz e fração?',
      'Explique passo a passo como achar o vértice de uma parábola.',
      'Me dê um exemplo prático de função exponencial aplicada à computação.',
    ],
    contents: [
      {
        id: 'mat-1',
        type: 'Link',
        title: 'Funções e Gráficos (Khan Academy)',
        description: 'Módulo interativo sobre domínio, imagem, taxa de variação e função afim.',
        duration: '30 min',
        url: 'https://pt.khanacademy.org/math/algebra/x2f8bb11595b61c86:functions',
        suggestedPrompt:
          'No material "Funções e Gráficos", como identifico se um gráfico representa uma função e qual é a sua imagem?',
      },
      {
        id: 'mat-2',
        type: 'Vídeo',
        title: 'Resolução de Equações e Função Quadrática',
        description: 'Aula guiada sobre discriminante, raízes reais e cálculo do vértice.',
        duration: '22 min',
        url: 'https://pt.khanacademy.org/math/algebra/x2f8bb11595b61c86:quadratic-functions-equations',
        suggestedPrompt:
          'Estou revisando "Função Quadrática". Resolva passo a passo f(x) = x² - 6x + 8 encontrando raízes e vértice.',
      },
      {
        id: 'mat-3',
        type: 'PDF',
        title: 'Guia de Logaritmos e Exponenciais',
        description: 'Resumo de propriedades operatórias de exponenciais e logaritmos.',
        duration: '20 min',
        url: 'https://pt.khanacademy.org/math/algebra2/x2ec2f6f830c9fb89:logs',
        suggestedPrompt:
          'Sobre "Logaritmos e Exponenciais", qual a relação entre busca binária O(log n) e a função logarítmica?',
      },
    ],
  },
  {
    id: 'banco-de-dados',
    code: 'BD-202',
    name: 'Banco de Dados',
    shortName: 'Banco de Dados',
    teacher: 'Prof. Carla Mendes',
    semester: '2026.1',
    icon: 'server-outline',
    summary:
      'Modelagem conceitual (MER/DER), modelo relacional, integridade referencial, normalização (1FN a 3FN) e consultas SQL.',
    suggestedQuestions: [
      'Qual a diferença entre 1FN, 2FN e 3FN com um exemplo simples?',
      'Quando devo usar LEFT JOIN em vez de INNER JOIN?',
      'Explique a diferença entre WHERE e HAVING no SQL.',
    ],
    contents: [
      {
        id: 'bd-1',
        type: 'Link',
        title: 'SQLBolt — Lições Interativas de SQL',
        description: 'Ambiente prático no navegador para treinar SELECT, WHERE, JOIN e agregações.',
        duration: '30 min',
        url: 'https://sqlbolt.com/',
        suggestedPrompt:
          'Estou praticando no "SQLBolt". Mostre um exemplo comentado usando LEFT JOIN com COUNT e GROUP BY.',
      },
      {
        id: 'bd-2',
        type: 'PDF',
        title: 'Modelagem Relacional e Chaves (PostgreSQL Docs)',
        description: 'Material de referência sobre tabelas, chaves primárias, estrangeiras e constraints.',
        duration: '25 min',
        url: 'https://www.postgresql.org/docs/current/ddl-constraints.html',
        suggestedPrompt:
          'Sobre "Modelagem Relacional e Chaves", como transformar um relacionamento N:N entre Aluno e Disciplina em tabelas?',
      },
      {
        id: 'bd-3',
        type: 'Vídeo',
        title: 'Normalização na Prática (1FN, 2FN e 3FN)',
        description: 'Estudo dirigido para eliminar redundâncias e anomalias de atualização.',
        duration: '20 min',
        url: 'https://www.youtube.com/results?search_query=normalizacao+banco+de+dados+1fn+2fn+3fn',
        suggestedPrompt:
          'No tópico "Normalização na Prática", como identificar uma dependência transitiva na 3FN?',
      },
    ],
  },
];

export const CHAT_CONTEXTS = [
  {
    id: 'geral',
    name: 'Geral',
    shortName: 'Geral',
    icon: 'sparkles-outline',
    description: 'Dúvidas gerais de estudo, organização acadêmica e revisão no IFPE.',
    suggestedQuestions: GENERAL_SUGGESTED_QUESTIONS,
  },
  ...DISCIPLINES.map((discipline) => ({
    id: discipline.id,
    name: discipline.name,
    shortName: discipline.shortName,
    icon: discipline.icon,
    description: discipline.summary,
    suggestedQuestions: discipline.suggestedQuestions,
  })),
];

export function getDisciplineById(id) {
  return DISCIPLINES.find((item) => item.id === id) || null;
}

export function getChatContextById(id) {
  return CHAT_CONTEXTS.find((item) => item.id === id) || CHAT_CONTEXTS[0];
}
