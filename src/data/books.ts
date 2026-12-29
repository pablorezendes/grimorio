export type Lesson = {
  title: string
  sections: { title: string; text: string }[]
  practice: string
  quiz: { question: string; choices: string[]; correct: number; explanation: string }
  references: string[]
}

export type Book = { title: string; description: string; lessons: Lesson[] }

// Mantém o texto e a atividade juntos. O índice da resposta começa em zero.
function lesson(
  title: string,
  sections: [string, string][],
  practice: string,
  question: string,
  choices: [string, string, string],
  correct: 0 | 1 | 2,
  explanation: string,
  references: string[],
): Lesson {
  return {
    title,
    sections: sections.map(([title, text]) => ({ title, text })),
    practice,
    quiz: { question, choices, correct, explanation },
    references,
  }
}

const met = '[Tim Husband · História e estrutura do Tarot, The Met](https://www.metmuseum.org/perspectives/tarot-2)'
const morgan = '[The Morgan Library & Museum · Cartas Visconti-Sforza](https://www.themorgan.org/collection/tarot-cards)'
const smith = '[The Morgan Library & Museum · A arte de Pamela Colman Smith](https://www.themorgan.org/exhibitions/online/tarot/13)'
const waite = '[A. E. Waite · The Pictorial Key to the Tarot, sumário da edição de 1911](https://theimaginalis.com/library/pictorial-key-to-the-tarot/contents/)'
const trumps = '[A. E. Waite · Os trunfos e seu simbolismo, parte II](https://theimaginalis.com/library/pictorial-key-to-the-tarot/the-trumps-major-and-their-inner-symbolism/)'
const images = 'Pamela Colman Smith · Cartas do baralho Rider-Waite-Smith, 1909.'
const history = 'Ronald Decker, Thierry Depaulis e Michael Dummett · A Wicked Pack of Cards, 1996.'
const dawn = 'Israel Regardie, org. · The Golden Dawn, seção Book T.'
const bookT = '[Golden Dawn · Book T, tabelas dos arcanos e decanatos (PDF)](https://benebellwen.com/wp-content/uploads/2013/02/mathers-and-felkin-golden-dawn-book-t-the-tarot-1888.pdf)'
const minors = 'A. E. Waite · The Pictorial Key to the Tarot, parte III, descrições dos quatro naipes.'
const pollack = 'Rachel Pollack · Seventy-Eight Degrees of Wisdom, parte II.'
const workshop = 'Tarot da Jhu · Exercício autoral de observação e escrita.'

const foundations: Book = {
  title: 'Fundamentos do Tarot',
  description: 'Viaje das mesas de jogo italianas às ilustrações de Pamela Colman Smith.',
  lessons: [
    lesson('O que é Tarot?', [
      ['À beira do caminho', 'Olhe para O Louco. Um viajante leva uma trouxa pequena, ergue o rosto e se aproxima da borda de um penhasco. Um cão salta junto aos seus pés. Se você pudesse ouvir a cena, o latido soaria como festa ou aviso? Guarde a primeira resposta. Você acaba de dar sentido a um gesto desenhado.'],
      ['Como o baralho se organiza', 'O Tarot é uma família de baralhos com uma estrutura própria. Nesta jornada usamos o Rider-Waite-Smith, ou RWS. São 22 Arcanos Maiores, entre eles O Louco e O Mundo, e 56 Menores, divididos em Paus, Copas, Espadas e Ouros. As imagens apresentam tanto grandes alegorias quanto situações cotidianas.'],
      ['Do jogo à leitura', 'Os registros italianos do século XV mostram cartas de jogo. Séculos depois, outros leitores desenvolveram usos esotéricos. A cartomancia é a prática de interpretar cartas e também pode empregar baralhos comuns. Já um baralho de oráculo pode seguir uma organização criada por seu autor.'],
      ['Seu primeiro registro', 'No grimório, separe o que vê, o que aprendeu com uma fonte e o que imagina. O cão está desenhado na carta. A ideia de que tenta salvar o viajante é uma hipótese. Ao distinguir as duas coisas, você ganha liberdade para mudar de leitura sem apagar sua primeira impressão.'],
    ],
    'Volte ao cão de O Louco. Escreva uma frase sobre a postura dele e duas explicações possíveis para o salto. Qual detalhe fez você preferir uma delas?',
    'Qual frase descreve apenas o que se vê na carta?',
    ['O cão percebe um perigo.', 'Há um cão junto aos pés do viajante.', 'O viajante confia no caminho.'], 1,
    'A posição do cão pode ser conferida na imagem. Perigo e confiança atribuem uma intenção ou um sentimento aos personagens.',
    [images, met, trumps]),

    lesson('A origem dos baralhos', [
      ['Uma história em duas datas', 'Cartas de jogar já circulavam na Europa no século XIV. As primeiras referências conhecidas ao Tarot aparecem na Itália nas décadas de 1440 e 1450. Separar essas datas evita confundir a chegada de um objeto, a carta de jogar, com o surgimento de uma modalidade de jogo.'],
      ['O ouro de Milão', 'Nas cartas Visconti-Sforza, feitas em Milão por volta de 1450, vê-se o brilho do ouro trabalhado à mão. Para além da figura representada, o material conta algo sobre quem podia encomendar esse objeto e sobre o trabalho dos artistas. Um baralho também é um vestígio da vida social.'],
      ['O limite de uma coleção', 'Parte do baralho sobreviveu em coleções diferentes. Uma peça preservada comprova que aquele desenho existia à época de sua produção. A data da peça sozinha não revela quando alguém teve a ideia de inventar o jogo.'],
    ],
    'Consulte a coleção Visconti-Sforza. Escolha uma figura da corte e anote um detalhe de vestuário, uma pista sobre sua época e uma pergunta que o objeto deixa em aberto.',
    'O que uma carta milanesa datada de cerca de 1450 permite afirmar?',
    ['O baralho foi inventado naquele ano.', 'As primeiras cartas europeias eram de Tarot.', 'Esse tipo de carta já existia por volta de 1450.'], 2,
    'Uma peça datada registra a presença do objeto naquela época. Exemplares anteriores podem ter se perdido.',
    [met, morgan, '[The Met · Cartas de luxo na Europa](https://www.metmuseum.org/perspectives/welcome-to-the-world-in-play)']),

    lesson('Dos trunfos aos Arcanos Maiores', [
      ['Uma carta muda a rodada', 'Imagine que cada pessoa à mesa jogue uma carta e que a rodada inteira, chamada vaza, vá para quem vence a disputa. Um trunfo pode superar cartas dos naipes comuns. Essa função ajuda a explicar a presença de uma série especial de imagens ao lado de copas, espadas, bastões e moedas.'],
      ['O lugar do Louco', 'Na estrutura histórica de referência, havia 21 trunfos e uma carta com função especial, o Louco. A leitura esotérica moderna reúne os dois conjuntos no grupo dos 22 Maiores. No RWS, o Louco recebe o número zero.'],
      ['Imagens que viajam', 'O Carro lembra uma entrada triunfal. A Justiça traz a balança de uma virtude personificada. Quem via essas imagens no Renascimento podia reconhecer temas presentes em outras obras. A posição de cada figura na série variou entre baralhos e lugares.'],
    ],
    'Procure A Justiça e A Força. Desenhe apenas os objetos ou animais que ajudam a reconhecer cada virtude. Qual delas continuaria reconhecível sem o título?',
    'Como se chega aos 22 Maiores a partir da estrutura histórica estudada?',
    ['Reunindo 21 trunfos e o Louco.', 'Somando as 16 figuras da corte a seis virtudes.', 'Retirando um trunfo de cada naipe.'], 0,
    'O Louco tinha função própria no jogo. Estudá-lo junto aos 21 trunfos forma o conjunto de 22 cartas.',
    [met, '[The Morgan Library & Museum · Imagens dos trunfos](https://www.themorgan.org/exhibitions/online/tarot/4)']),

    lesson('O nascimento do Tarot ocultista', [
      ['A hipótese de um livro perdido', 'Em 1781, na França, Antoine Court de Gébelin publicou sua leitura do Tarot como vestígio da sabedoria do Egito antigo. A ideia nos ajuda a entender o fascínio pelo Egito na Europa daquele período. As fontes italianas sobre os jogos seguem sendo o ponto de partida para investigar a origem do baralho.'],
      ['Uma prática ganha método', 'Na década de 1780, Jean-Baptiste Alliette, conhecido como Etteilla, publicou instruções para a leitura divinatória do Tarot. Repare na diferença entre propor uma origem para as imagens e ensinar a dispor e interpretar as cartas. São duas formas de transformar o uso de um mesmo objeto.'],
      ['Novas relações', 'No século XIX, autores como Éliphas Lévi exploraram relações entre o Tarot e o alfabeto hebraico. Ao encontrar uma tabela de correspondências, procure o autor e a época. Você poderá compará-la com outras sem atribuir todas elas aos pintores de Milão.'],
    ],
    'Monte uma linha do tempo com Milão, Court de Gébelin e Etteilla. Sob cada nome, escreva o que ele ajuda a investigar.',
    'Para qual investigação o texto de Court de Gébelin é uma fonte primária?',
    ['O funcionamento de um jogo milanês em 1450.', 'A recepção esotérica do Tarot na França de 1781.', 'A confecção de baralhos no Egito antigo.'], 1,
    'O ensaio registra diretamente as ideias de seu autor no século XVIII. Uma proposta sobre o passado exige evidências independentes.',
    [history, '[The Morgan Library & Museum · O Tarot ocultista](https://www.themorgan.org/exhibitions/online/tarot/11)']),

    lesson('A influência da Golden Dawn', [
      ['Uma escola de correspondências', 'Fundada em 1888, a ordem britânica Hermetic Order of the Golden Dawn reuniu estudos de magia cerimonial, astrologia e Cabala Hermética. Uma correspondência é uma associação definida dentro de um sistema. Lê-la é como consultar a legenda de um mapa.'],
      ['Uma carta, três entradas', 'Na tradição da ordem, O Mago corresponde à letra hebraica Bet e a Mercúrio. Se você associa Mercúrio à comunicação, pode perguntar como o gesto do Mago transmite uma ideia. A relação pertence à escola. A pergunta é uma elaboração sua.'],
      ['Uma influência entre outras', 'Arthur Edward Waite e Pamela Colman Smith tiveram contato com a ordem. Para saber o que cada um elaborou na obra, compare uma tabela da tradição com o texto de Waite e a imagem de Smith. Cada fonte responde por uma parte da investigação.'],
    ],
    'Faça três anotações para O Mago. Registre um gesto visível, uma correspondência da Golden Dawn e uma pergunta pessoal inspirada nesses elementos.',
    'Onde você procuraria a origem da associação entre O Mago, Bet e Mercúrio estudada aqui?',
    ['Nas regras de uma partida milanesa.', 'Na experiência pessoal de quem tirou a carta.', 'Nas tabelas da tradição da Golden Dawn.'], 2,
    'A associação faz parte de um sistema hermético específico. Outra escola pode organizar as letras de modo diferente.',
    [dawn, smith, '[Cambridge University Press · The Golden Dawn and the O.T.O.](https://www.cambridge.org/core/books/abs/cambridge-handbook-of-western-mysticism-and-esotericism/golden-dawn-and-the-oto/89C65341BF3D3912E35E25A6F3759B07)']),

    lesson('Arthur Edward Waite', [
      ['Como ler um autor', 'Arthur Edward Waite dirigiu o projeto do baralho ilustrado por Smith. Em The Pictorial Key to the Tarot, ele discute a história das cartas, apresenta leituras espirituais dos trunfos e oferece métodos de consulta. Abra o sumário e localize essas três tarefas.'],
      ['Um leão e uma virtude', 'Na parte II, Waite descreve a mulher de A Força fechando a boca do leão. Em seguida, relaciona a cena a uma força contemplativa. É possível acompanhar a passagem do gesto à ideia e perguntar que outros gestos, na mesma imagem, sustentam sua leitura.'],
      ['Uma escolha declarada', 'Waite registra que trocou os lugares habituais de A Força e A Justiça e dispensa uma explicação detalhada. Temos evidência textual da troca. Para propor uma razão para ela, precisamos indicar se estamos usando outra fonte ou uma inferência.'],
    ],
    'Leia o trecho sobre A Força na parte II. Resuma em palavras próprias uma observação de Waite e uma interpretação dele. Que leitura você acrescentaria?',
    'Qual afirmação pode ser conferida diretamente no comentário de Waite sobre A Força?',
    ['Ele reconhece a troca de posição com A Justiça.', 'Ele transcreve uma carta de Smith explicando a troca.', 'Ele atribui a mudança a uma regra do jogo italiano.'], 0,
    'Waite admite a troca. A passagem deixa em aberto a motivação específica do autor.',
    [waite, trumps, smith]),

    lesson('Pamela Colman Smith', [
      ['O olhar de uma artista', 'Antes das 78 cartas encomendadas em 1909, Pamela Colman Smith já trabalhava com ilustração de livros e projetos de teatro. Para estudar essa experiência visual, experimente imaginar a borda da carta como a boca de um palco. Quem está sob a luz? Quem quase desaparece no fundo?'],
      ['O Cinco de Copas em cena', 'No Cinco de Copas, uma figura de capa escura olha para três taças caídas. Outras duas estão de pé, atrás dela. Há uma ponte ao fundo. Quem observa a carta vê algo que a personagem, naquela posição, talvez ainda não veja. Essa diferença de ângulo dá à cena uma tensão particular.'],
      ['O que muda com o enquadramento', 'Cubra com a mão a parte da imagem onde estão as duas taças de pé. Depois descubra essa parte. A impressão de perda pode ganhar uma segunda possibilidade. Esse pequeno experimento mostra como Smith faz a posição dos objetos participar da leitura.'],
    ],
    'Escolha uma carta de naipe com pessoas. Escreva uma indicação de cena para um ator, usando apenas posição, gesto e direção do olhar. Acrescente um título seu.',
    'Que elemento do Cinco de Copas permite investigar uma possibilidade que a figura talvez ignore?',
    ['A quantidade total de naipes.', 'As duas taças de pé às suas costas.', 'O número impresso no alto da carta.'], 1,
    'A distribuição entre primeiro plano e fundo permite comparar o que a figura olha com o que nós conseguimos ver.',
    [smith, images, '[Whitney Museum · Pamela Colman Smith e a arte moderna](https://whitney.org/exhibitions/dawn-of-a-new-age/art?section=21&subsection=1)']),

    lesson('A estrutura do Rider-Waite-Smith', [
      ['Três nomes para um projeto', 'Rider identifica a editora, Waite o responsável pela concepção e Smith a artista. Publicado em 1909, o RWS apresenta cenas narrativas até nas cartas numeradas. Em muitos Tarots de Marselha, essas cartas destacam os emblemas do naipe em arranjos ornamentais.'],
      ['Organize as 78 cartas', 'Separe os 22 Maiores, do Louco, zero, ao Mundo, XXI. Nessa série, A Força ocupa VIII e A Justiça, XI. Ordene as 56 cartas restantes em quatro fileiras de 14, uma por naipe. Cada fileira começa no Ás, segue até o Dez e termina com Pajem, Cavaleiro, Rainha e Rei.'],
      ['Dois caminhos de comparação', 'Ao percorrer uma fileira, você acompanha mudanças em um mesmo naipe. Ao percorrer uma coluna, compara quatro versões de um número ou posto. A coluna de número três, por exemplo, reúne uma espera, uma celebração, um coração atravessado e uma cena de trabalho.'],
    ],
    'Compare o Três de Paus, o Três de Copas, o Três de Espadas e o Três de Ouros. Em cada carta, identifique o que aproxima ou separa os elementos. Escolha duas cenas para comparar por escrito.',
    'Quantas cartas sobram entre os 56 Menores quando você separa as 16 figuras da corte?',
    ['Quarenta, dez por naipe.', 'Trinta e seis, nove por naipe.', 'Quarenta e quatro, onze por naipe.'], 0,
    'Cada naipe contém dez cartas do Ás ao Dez. Os quatro postos da corte completam as 14 cartas de cada fileira.',
    [images, waite, trumps]),

    lesson('O simbolismo da obra', [
      ['Um motivo se repete', 'Sobre a cabeça do Mago e da mulher em A Força aparece uma curva em forma de oito deitado, chamada lemniscata. Localizar uma repetição é o início de uma investigação. O passo seguinte é perguntar o que muda ao redor dela.'],
      ['O gesto cria contexto', 'O Mago aponta em duas direções, com instrumentos diante de si. A mulher se inclina sobre um leão e toca sua boca. Em uma leitura autoral, a curva pode inspirar perguntas sobre a continuidade de uma ação ou a paciência necessária para cuidar de um impulso.'],
      ['Uma hipótese que pode mudar', 'Experimente pôr a ideia de paciência sobre a imagem do Mago. Que detalhe a sustenta? Que detalhe sugere o contrário? Uma associação fica mais precisa quando você também procura os limites dela.'],
    ],
    'Escolha um motivo que apareça em duas cartas. Desenhe-o no centro da página e escreva, de cada lado, o que acontece em torno dele.',
    'Qual comparação investiga melhor um símbolo recorrente?',
    ['Atribuir o mesmo efeito às duas cartas.', 'Escolher a imagem que parece mais bonita.', 'Comparar o motivo e os gestos que o cercam em cada cena.'], 2,
    'A repetição aproxima as imagens. O contexto visual permite investigar como cada uma usa o motivo.',
    [images, trumps, workshop]),

    lesson('Bibliografia e fontes históricas', [
      ['Comece pela pergunta', 'Para investigar a fabricação de uma carta antiga, consulte o catálogo do acervo. Para saber o que Waite escreveu, procure a edição do livro e a seção exata. Para estudar uma leitura do século XX, compare a proposta de Rachel Pollack com a imagem. Cada pergunta seleciona um tipo diferente de fonte.'],
      ['Uma ficha de leitura útil', 'Registre autor, título, edição ou data, página ou seção e a ideia em suas palavras. Em outra linha, anote uma dúvida. Um exemplo seria citar a parte II do livro de Waite, na seção sobre A Força, registrar a troca de numeração e perguntar como ela aparece em outro baralho.'],
      ['Quando as fontes discordam', 'Coloque em paralelo as palavras que cada autor usa. Um historiador pode investigar o aparecimento do Tarot, enquanto um praticante narra uma origem simbólica. Verifique se eles tentam responder à mesma pergunta antes de escolher entre as duas versões.'],
    ],
    'Escreva uma ficha para uma carta Visconti-Sforza e outra para a mesma figura no RWS. Identifique uma mudança documentada e uma hipótese sua para explicá-la.',
    'Qual referência permite conferir mais facilmente uma afirmação sobre o pensamento de Waite?',
    ['Um relato de uma consulta recente.', 'O livro de Waite com edição e seção identificadas.', 'Uma carta do século XV sem texto.'], 1,
    'Localizar a passagem permite conferir as palavras do autor e o contexto em que ele fez a afirmação.',
    [morgan, waite, history, pollack]),
  ],
}

const symbols: Book = {
  title: 'A linguagem simbólica',
  description: 'Descubra como cores, formas, gestos e paisagens mudam o sentido de uma cena.',
  lessons: [
    lesson('Cores em relação', [
      ['A cor que chega primeiro', 'No Mago, o vermelho do manto recorta o branco da túnica. No Sol, uma bandeira vermelha se destaca acima de um cavalo branco. Antes de dar um nome ao sentimento, procure onde o contraste deteve seu olhar. A cor veste uma pessoa ou se move com o vento?'],
      ['Uma paleta pessoal', 'Dizer que o vermelho da bandeira lhe parece festivo já é uma interpretação. Outras pessoas podem lembrar um alerta. Registre a associação e o detalhe que a despertou. Edições diferentes também podem mudar o tom da impressão.'],
    ],
    'Procure azul, amarelo e preto nas cartas A Lua e A Sacerdotisa. Para cada cor visível, anote o que ela ajuda a separar ou aproximar.',
    'Qual anotação relaciona uma cor à composição da imagem?',
    ['O vermelho sempre significa ação.', 'Meu dia terá a energia do vermelho.', 'O vermelho do manto se destaca sobre a túnica branca.'], 2,
    'A comparação entre manto e túnica explica onde o contraste ocorre e pode ser conferida na carta.',
    [images, workshop]),

    lesson('Números e formas', [
      ['Contar também é observar', 'No Dois de Ouros, duas moedas ficam dentro de uma fita em forma de oito. No Dois de Espadas, duas lâminas se cruzam diante do corpo. O número permite aproximar as cartas. A geometria oferece maneiras diferentes de lidar com um par.'],
      ['Da forma ao verbo', 'Trace com o dedo o laço da fita e depois o cruzamento das espadas. A curva convida a repetir um movimento. O cruzamento pode sugerir uma barreira. Teste os verbos “alternar” e “proteger” nas duas figuras e observe qual se ajusta melhor a cada postura.'],
    ],
    'Procure um círculo, um triângulo e uma cruz em três cartas. Desenhe essas formas sem detalhes e associe um verbo a cada uma.',
    'O que o número dois oferece nesse exercício?',
    ['Um ponto de comparação entre duas composições.', 'Uma ordem para tirar as cartas.', 'Um desfecho igual para qualquer par.'], 0,
    'O par se repete. A fita e as lâminas organizam esse par de maneiras distintas.',
    [images, minors, workshop]),

    lesson('Animais e paisagens', [
      ['Siga o caminho da Lua', 'Na base de A Lua, um animal emerge da água. Mais adiante, um cão e um lobo aparecem entre o primeiro plano e duas torres. Um caminho segue em direção às montanhas. Descreva o trajeto como se orientasse alguém que nunca viu a imagem.'],
      ['Mude de ponto de vista', 'Vista da margem, a estrada parece longa. Imagine agora alguém olhando do alto de um dos edifícios. O que parecia ameaça pode virar uma referência de localização. Essa troca de perspectiva ajuda a perceber quanto da leitura vem da posição que você ocupa na cena.'],
    ],
    'Conte a cena de A Lua em três frases, primeiro da perspectiva do animal que sai da água e depois de quem observa do alto. Onde surgiu a sensação de incerteza?',
    'Qual procedimento ajuda a distinguir espaço visível de sensação pessoal?',
    ['Mapear o caminho antes de escrever como ele faz você se sentir.', 'Dar um significado fixo a toda montanha.', 'Começar pelo final imaginado da viagem.'], 0,
    'O mapa descreve a cena. A sensação pode ser acrescentada depois, com espaço para mais de uma leitura.',
    [images, trumps, workshop]),

    lesson('Gestos, objetos e olhares', [
      ['Uma mão estendida', 'No Quatro de Copas, uma mão surge de uma nuvem com uma taça. A pessoa sob a árvore mantém os braços cruzados. A distância entre oferta e resposta cria uma pergunta. A figura percebeu a taça?'],
      ['O instante seguinte', 'Invente duas continuações. Na primeira, a pessoa aceita a taça após descansar. Na segunda, mantém os braços cruzados para preservar um limite. Volte ao desenho e procure a fronteira entre o gesto presente e o futuro que você criou.'],
    ],
    'Compare as mãos do Quatro e do Seis de Copas. Anote quem oferece, quem recebe e o que fica sem resposta em cada imagem.',
    'Que conclusão o gesto dos braços cruzados permite sustentar com mais segurança?',
    ['A pessoa recusou a oferta para sempre.', 'A figura permanece de braços cruzados no instante ilustrado.', 'A oferta chegou tarde demais.'], 1,
    'Uma imagem registra um instante. A resposta definitiva da personagem depende da continuação que imaginamos.',
    [images, minors, workshop]),
  ],
}

const majors: Book = {
  title: 'Os 22 Arcanos Maiores',
  description: 'Percorra a série de O Louco a O Mundo, comparando símbolos e mudanças de perspectiva.',
  lessons: [
    lesson('Do passo à escolha · 0 a VI', [
      ['Três modos de começar', 'O Louco leva poucos pertences. O Mago dispõe instrumentos sobre a mesa. A Sacerdotisa guarda um rolo parcialmente coberto. Experimente ler o trio como três atitudes diante do estudo, a curiosidade de sair, o preparo para agir e a paciência de escutar.'],
      ['Onde buscamos orientação?', 'Na Imperatriz, observe a vegetação. No Imperador, repare na pedra do trono. No Hierofante, veja as duas figuras que acompanham o mestre. Em Os Enamorados, os personagens se encontram sob um anjo. Imagine que você precisa escolher um curso. Que peso daria ao desejo, à estrutura, ao ensino e à afinidade?'],
      ['Uma narrativa de estudo', 'Ligar os Maiores como episódios de uma viagem é uma proposta de leitura deste grimório. Você também pode separar as figuras em pares ou começar pelo arcano que mais chama sua atenção.'],
    ],
    'Desenhe uma mesa para O Mago. Coloque sobre ela três recursos que já possui para iniciar um projeto. O que A Sacerdotisa sugeriria investigar antes de usá-los?',
    'Qual par de detalhes sustenta a comparação entre preparar recursos e guardar conhecimento?',
    ['Os objetos do Mago e o rolo da Sacerdotisa.', 'A vegetação e o trono de pedra.', 'O penhasco e o cão.'], 0,
    'O que está disponível sobre a mesa contrasta com o que permanece parcialmente velado no rolo.',
    [images, trumps, workshop]),

    lesson('Conduzir e ceder · VII a X', [
      ['Duas formas de condução', 'Em O Carro, duas esfinges repousam diante de uma figura de armadura. Em A Força, mãos nuas tocam a boca do leão. Pense em coordenar uma equipe. Quando é preciso declarar a direção e quando é mais útil se aproximar de uma resistência?'],
      ['O alcance de uma lanterna', 'O Eremita segura uma luz pequena diante da paisagem. A Roda da Fortuna amplia o campo para uma roda cercada de figuras. Lidas em sequência, elas podem perguntar o que você consegue examinar de perto e que mudanças maiores escapam à sua decisão.'],
    ],
    'Aplique O Carro, A Força, O Eremita e A Roda a um mesmo projeto. Escreva uma pergunta para cada carta, usando conduzir, acolher, examinar e adaptar.',
    'Qual detalhe ajuda a comparar os modos de condução de O Carro e A Força?',
    ['A presença de duas rodas girando.', 'A lanterna e o topo da montanha.', 'A armadura diante das esfinges e as mãos junto ao leão.'], 2,
    'A distância entre as figuras e os animais oferece pistas sobre postura, proteção e proximidade.',
    [images, trumps, workshop]),

    lesson('O que pede mudança · XI a XVI', [
      ['Uma pausa entre decisões', 'A Justiça sustenta balança e espada. O Enforcado aparece de cabeça para baixo, com uma auréola. Experimente observar uma escolha primeiro pela distribuição de responsabilidades e depois pelo que surge quando se inverte o ponto de vista.'],
      ['Fim, mistura e vínculo', 'Na carta A Morte, uma figura montada atravessa a cena. Em A Temperança, um líquido passa entre taças. Em O Diabo, duas pessoas aparecem acorrentadas. Uma leitura sobre hábitos pode perguntar o que encerrar, o que combinar de outro modo e a que você ainda se sente presa.'],
      ['Quando a estrutura cede', 'Em A Torre, um raio atinge o alto de um edifício. A imagem intensa pode ajudar a nomear a surpresa de ver uma certeza desfeita. Evite transformar uma imagem de ruptura em anúncio de acidente ou morte.'],
    ],
    'Escolha um hábito que gostaria de rever. Compare A Morte e A Temperança. O que você interromperia e o que adaptaria aos poucos?',
    'Como ler A Torre em uma pergunta sobre um plano que mudou?',
    ['Prever a data de um acidente.', 'Declarar que qualquer novo plano fracassará.', 'Investigar qual certeza foi abalada e o que pode ser revisto.'], 2,
    'A pergunta sobre uma certeza abalada liga a imagem ao contexto e preserva a possibilidade de agir.',
    [images, trumps, workshop]),

    lesson('Luz, chamado e integração · XVII a XXI', [
      ['Três qualidades de luz', 'A Estrela ilumina uma figura que derrama água. A Lua paira sobre um caminho entre torres. O Sol domina uma cena com uma criança a cavalo. Pense em uma ideia que você ainda está desenvolvendo. O que pode nutrir em silêncio, o que continua ambíguo e o que já pode compartilhar?'],
      ['Responder e concluir', 'Em O Julgamento, uma trombeta se dirige a várias pessoas. Em O Mundo, uma figura dança dentro de uma grinalda. Compare a experiência de responder a um chamado com a de reconhecer algo concluído. Observe como os braços se movem em cada cena.'],
      ['O último encontro', 'Coloque O Mundo ao lado de O Louco. Um corpo dentro de uma moldura vegetal e outro perto de uma borda oferecem duas imagens de passagem. Escolha uma delas para representar seu momento de estudo e explique por quê.'],
    ],
    'Escreva uma carta curta ao seu “eu” do início da jornada. Use uma imagem de O Louco e outra de O Mundo para contar o que aprendeu a perceber.',
    'Qual sequência compara três formas de iluminação na ordem em que aparecem no RWS?',
    ['O Sol, A Estrela e A Lua.', 'A Estrela, A Lua e O Sol.', 'A Lua, O Sol e A Estrela.'], 1,
    'A Estrela é XVII, A Lua é XVIII e O Sol é XIX. A sequência organiza uma experiência visual com três fontes de luz.',
    [images, trumps, workshop]),
  ],
}

const numbers: Book = {
  title: 'Os 40 Arcanos Numerados',
  description: 'Compare as cenas do Ás ao Dez nos quatro naipes.',
  lessons: [
    lesson('Quatro naipes, quatro elementos', [
      ['A mesma pergunta por quatro ângulos', 'Na tradição hermética aqui adotada, Paus se liga ao fogo e à iniciativa. Copas se liga à água e aos vínculos. Espadas se liga ao ar e ao pensamento. Ouros se liga à terra e aos recursos. São convenções para organizar a leitura.'],
      ['Uma oficina de bairro', 'Imagine organizar uma oficina. Paus pergunta o que você quer experimentar. Copas pergunta quem deseja reunir. Espadas pede clareza no convite. Ouros chama atenção para mesas, materiais e tempo disponível. Um projeto simples dá lugar aos quatro naipes.'],
    ],
    'Escolha um projeto seu e formule quatro perguntas, uma por naipe. Em qual delas você já tinha pensado? Qual mudou sua visão do projeto?',
    'Qual pergunta explora mais diretamente o eixo de Ouros neste exemplo?',
    ['Como acolher quem chega?', 'De quanto tempo e material dispomos?', 'Qual ideia nos entusiasma?'], 1,
    'Ouros destaca condições materiais e recursos concretos. Acolhimento se aproxima de Copas e entusiasmo, de Paus.',
    [dawn, bookT, workshop]),

    lesson('Do Ás ao Três', [
      ['O que uma mão oferece', 'Nos quatro Ases, uma mão emerge da nuvem com um emblema. Uma semente de leitura é perguntar o que acaba de se tornar possível. Para o Ás de Espadas, imagine a primeira frase clara de uma conversa difícil. Para o Ás de Copas, a disposição para escutar.'],
      ['Do par à expansão', 'No Dois de Copas, duas figuras erguem taças diante uma da outra. No Três de Copas, o brinde envolve um grupo. A passagem de dois para três ajuda a pensar em expansão. Agora veja o coração atravessado no Três de Espadas. O que se espalha também pode ser uma dor.'],
    ],
    'Escolha um naipe e conte uma micro-história em três cenas, do Ás ao Três. Identifique o que é oferecido, o que entra em relação e o que ganha forma.',
    'Por que comparar o Três de Copas com o Três de Espadas?',
    ['Para observar como o mesmo número comporta experiências diferentes.', 'Para saber qual deles tem mais valor no jogo.', 'Para substituir a análise da imagem pela soma dos objetos.'], 0,
    'O número aproxima as cartas. O brinde e o coração sugerem experiências muito diferentes.',
    [images, minors, pollack]),

    lesson('Do Quatro ao Seis', [
      ['Uma estrutura sob tensão', 'No Quatro de Ouros, a figura mantém moedas junto ao corpo, sobre a cabeça e sob os pés. No Cinco de Ouros, duas pessoas atravessam a neve diante de uma janela iluminada. Teste a ideia de estabilidade no Quatro e pergunte quem consegue acessar essa segurança no Cinco.'],
      ['Quem segura a balança?', 'No Seis de Ouros, uma figura distribui moedas e segura uma balança. A reorganização de recursos traz outra questão. Quem decide quanto cabe a cada pessoa? Leia a cena uma vez de pé e outra do ponto de vista de quem recebe.'],
    ],
    'Compare o Quatro de Espadas, o Cinco de Espadas e o Seis de Espadas. Encontre um gesto de pausa, uma tensão e uma forma de deslocamento. Que parte dessa sequência ficou ambígua?',
    'Que objeto no Seis de Ouros sugere perguntar pelos critérios da distribuição?',
    ['A balança na mão de quem distribui.', 'A moeda sobre a cabeça.', 'A janela iluminada.'], 0,
    'A balança introduz a ideia de medida. A janela pertence ao Cinco e a moeda sobre a cabeça, ao Quatro.',
    [images, minors, workshop]),

    lesson('Do Sete ao Dez', [
      ['Avaliar e desenvolver', 'No Sete de Ouros, alguém se apoia em uma ferramenta diante do que cultivou. No Oito de Ouros, uma pessoa trabalha em uma sequência de peças. Um intervalo para avaliar pode orientar a próxima repetição. Verifique o que a postura de cada figura acrescenta a essa hipótese.'],
      ['Maturação e transição', 'No Nove de Paus, uma figura ferida permanece de guarda. No Dez de Paus, outra carrega um feixe que dificulta sua visão. Perto do fim de um projeto, persistência e sobrecarga podem coexistir. A cena permite perguntar o que vale sustentar e o que vale repartir.'],
      ['Atenção às diferenças', 'Compare o Dez de Paus com o arco colorido do Dez de Copas. Ambos encerram uma série numérica. O clima de cada conclusão depende do que você encontra na cena.'],
    ],
    'Escolha um Sete e um Oito do mesmo naipe. Escreva o que está sendo avaliado e o que muda em seguida. Refaça a pergunta se a imagem pedir outro caminho.',
    'O que aproxima o Dez de Paus e o Dez de Copas?',
    ['O mesmo número de personagens.', 'A mesma sensação de alívio.', 'A posição final na série numerada de cada naipe.'], 2,
    'Os dois fecham a série numerada. O peso de um feixe e a alegria diante de um arco permitem leituras distintas.',
    [images, minors, pollack]),
  ],
}

const court: Book = {
  title: 'As 16 Cartas da Corte',
  description: 'Explore os quatro postos como personagens, atitudes e funções.',
  lessons: [
    lesson('Pajens e Cavaleiros', [
      ['O encontro com uma novidade', 'No Pajem de Copas, um peixe aparece dentro da taça, perto do rosto da figura. Leia o Pajem como alguém que acaba de notar algo inesperado. Em qual parte de uma experiência você ainda se permite olhar com surpresa?'],
      ['A direção do movimento', 'O Cavaleiro de Copas leva sua taça adiante sobre um cavalo de passo contido. O Cavaleiro de Espadas avança com a lâmina erguida. Trate “levar adiante” como uma função comum e examine o ritmo que o animal imprime a cada ação.'],
    ],
    'Imagine receber uma ideia de presente. Escreva como o Pajem de Copas reagiria e como o Cavaleiro de Copas a apresentaria a outra pessoa.',
    'Que pista ajuda a distinguir os ritmos dos Cavaleiros de Copas e de Espadas?',
    ['A idade presumida dos personagens.', 'A postura dos cavalos e a direção dos objetos.', 'O lugar de cada carta no baralho fechado.'], 1,
    'O movimento dos animais e dos emblemas oferece evidências visuais para comparar os dois ritmos.',
    [images, minors, workshop]),

    lesson('Rainhas e Reis', [
      ['O que recebe atenção', 'A Rainha de Copas contempla uma taça elaborada. O Rei de Copas permanece sentado em um trono cercado de água agitada. Experimente interpretar a primeira postura como atenção ao detalhe e a segunda como sustentação de um papel em meio ao movimento.'],
      ['Troque os papéis', 'Agora imagine a Rainha tomando a decisão final e o Rei escutando em silêncio. Observe o que a nova distribuição revela. Qualquer pessoa pode experimentar essas funções, independentemente de gênero, idade ou posição profissional.'],
    ],
    'Compare a Rainha de Espadas com o Rei de Espadas. Observe a mão livre de cada figura. Escreva uma pergunta sobre escuta e outra sobre decisão.',
    'Como investigar uma Rainha em uma pergunta sobre o seu próprio modo de agir?',
    ['Localizando uma mulher mais velha na equipe.', 'Atribuindo à figura um único traço de caráter.', 'Observando que atitude da figura você poderia experimentar.'], 2,
    'Transformar a postura em uma atitude possível mantém a leitura ligada à pergunta sobre a própria ação.',
    [images, minors, pollack]),

    lesson('Pessoa, função ou atitude?', [
      ['Três leituras para o mesmo Pajem', 'Em uma pergunta sobre uma turma nova, o Pajem de Ouros pode lembrar uma pessoa que começa a estudar. Como função, pode representar quem examina os materiais. Como atitude, pode convidar você a reservar atenção a um detalhe de cada vez.'],
      ['Deixe a pergunta decidir', 'Se a posição pede um recurso pessoal, uma atitude tende a ser mais útil. Se pede um papel a distribuir no grupo, procure a tarefa que a imagem sugere. Verifique qualquer associação com pessoas reais por meio de conversa.'],
    ],
    'Escolha uma figura da corte e complete três frases. “Lembra alguém que…”, “No grupo poderia cuidar de…” e “Hoje posso praticar…”.',
    'A posição pede uma tarefa para o grupo. Qual leitura do Pajem de Ouros responde melhor?',
    ['Sinto curiosidade pela moeda.', 'Um colega talvez seja mais jovem.', 'Conferir os materiais antes da aula.'], 2,
    'Conferir os materiais transforma a atenção do personagem em uma função que o grupo pode distribuir.',
    [images, workshop]),
  ],
}

const letters = '[My Jewish Learning · As letras no Sefer Yetzirah](https://www.myjewishlearning.com/article/creation-mysticism-fashioning-the-world-from-letters/)'
const sefirot = '[My Jewish Learning · O que são as sefirot?](https://www.myjewishlearning.com/article/sefirot/)'
const tree = 'Chic e Sandra Tabatha Cicero · Self-Initiation into the Golden Dawn Tradition, estudos da Árvore da Vida.'

const kabbalah: Book = {
  title: 'Cabala e Árvore da Vida',
  description: 'Conheça as tradições e situe as correspondências herméticas das cartas.',
  lessons: [
    lesson('Três contextos de leitura', [
      ['Uma tradição judaica', 'A Cabala reúne correntes da mística judaica. Entre seus temas estão as relações entre o divino e a criação. As dez sefirot, ou emanações, recebem interpretações que dependem do texto e da comunidade que o estuda.'],
      ['Releituras cristãs e herméticas', 'No Renascimento, autores cristãos como Pico della Mirandola interpretaram textos judaicos à luz de sua teologia. Séculos depois, escolas esotéricas ocidentais como a Golden Dawn usaram a Árvore da Vida para organizar também cartas e símbolos astrológicos. O uso de termos comuns exige atenção à história de cada tradição.'],
      ['Uma pergunta de método', 'Ao encontrar uma tabela com letras hebraicas e trunfos, procure a autoria. Quem montou a tabela, quando e com qual finalidade? Considere a resposta parte da própria interpretação.'],
    ],
    'Abra duas páginas do seu grimório. Em uma, registre uma ideia sobre as sefirot na mística judaica. Na outra, explique para que a Golden Dawn usa o diagrama.',
    'Como identificar uma associação entre um arcano e uma letra ensinada pela Golden Dawn?',
    ['Como uma convenção da Cabala Hermética dessa escola.', 'Como um costume documentado dos jogadores de Milão.', 'Como regra das comunidades judaicas em geral.'], 0,
    'Indicar a escola evita projetar um uso esotérico moderno do Tarot em tradições com outras finalidades.',
    [sefirot, '[Don Karr · Estudos sobre Cabala cristã (PDF)](https://www.digital-brilliance.com/contributed/Karr/Biblios/ccinea.pdf)', dawn]),

    lesson('Dez esferas e três pilares', [
      ['Desenhe a Árvore', 'Use a disposição hermética deste exercício. Trace um eixo central e nele escreva, de cima para baixo, Keter, Tiferet, Yesod e Malkhut. À direita, coloque Chokhmah, Chesed e Netzach. À esquerda, Binah, Gevurah e Hod. São dez esferas. As grafias variam conforme a transliteração do hebraico.'],
      ['Dois lados, uma relação', 'No diagrama hermético, o pilar direito recebe o nome de Misericórdia e o esquerdo, de Severidade. O centro é o eixo de equilíbrio. Para exercitar essa disposição, pense em Chesed como generosidade e Gevurah como limite. Em que situação dar mais exigiria também definir uma medida?'],
      ['Um teste com a imagem', 'Consulte o Seis de Ouros. A mão oferece moedas enquanto a balança introduz uma medida. Aproximar esse gesto dos dois pilares é um exercício autoral. Mantenha separada a correspondência numérica tradicional do Seis com Tiferet.'],
    ],
    'Desenhe os três pilares de memória e confira os dez nomes. Aproxime duas esferas de um gesto cotidiano e identifique sua associação como pessoal.',
    'Qual destas sequências ocupa o pilar central no diagrama estudado?',
    ['Chokhmah, Chesed e Netzach.', 'Keter, Tiferet, Yesod e Malkhut.', 'Binah, Gevurah e Hod.'], 1,
    'O eixo central tem quatro esferas. Os pilares laterais reúnem três cada um.',
    [tree, sefirot, bookT]),

    lesson('Letras, caminhos e Maiores', [
      ['Dez mais vinte e dois', 'No Sefer Yetzirah, os 32 caminhos de sabedoria envolvem dez sefirot e 22 letras hebraicas. No diagrama da tradição hermética que estamos estudando, há dez pontos e 22 ligações. Os praticantes associam as ligações aos 22 Arcanos Maiores.'],
      ['Os primeiros exemplos', 'Na tabela do Book T, Alef acompanha O Louco e o ar, Bet acompanha O Mago e Mercúrio, e Guímel acompanha A Sacerdotisa e a Lua. Leia primeiro apenas uma linha e diga em voz alta a que conjunto pertence cada termo.'],
      ['Nomes que se cruzam', 'A Lua pode indicar o astro associado à Sacerdotisa ou o nome do arcano XVIII. Para evitar ambiguidade, escreva “astro” ou “arcano” ao lado do termo quando estiver transcrevendo uma tabela.'],
    ],
    'Monte três colunas para letra, arcano e atribuição. Preencha as primeiras três linhas e consulte o Book T para acrescentar A Imperatriz.',
    'No Book T, qual associação acompanha a letra Bet?',
    ['A Sacerdotisa e a Lua.', 'O Louco e o ar.', 'O Mago e Mercúrio.'], 2,
    'Bet está na linha do Mago. A Sacerdotisa acompanha Guímel e O Louco acompanha Alef.',
    [letters, bookT, tree]),

    lesson('Os quatro mundos e os naipes', [
      ['Do impulso à realização', 'Uma leitura hermética associa cada naipe a um plano da criação. Atzilut, mundo da emanação, recebe Paus. Beriah, mundo da criação, recebe Copas. Yetzirah, mundo da formação, recebe Espadas. Assiah, mundo da ação, recebe Ouros. Você poderá encontrar outras grafias, como Briah e Assiyah.'],
      ['Uma oficina em quatro cenas', 'Como exercício, imagine criar um caderno. Paus inspira o desejo de começar. Copas pergunta que relação você quer construir com o estudo. Espadas organiza um índice. Ouros traz o papel, a tinta e a primeira página escrita. Essa sequência é uma analogia para lembrar o mapa.'],
    ],
    'Distribua os quatro Ases em uma folha. Identifique cada par naipe e mundo. Comece pelo Ás de Paus, siga para o Ás de Copas, o Ás de Espadas e o Ás de Ouros. Sob cada carta, escreva um passo de um projeto pessoal.',
    'Em qual mundo aparece o naipe de Espadas no esquema apresentado?',
    ['Yetzirah, formação.', 'Beriah, criação.', 'Assiah, ação.'], 0,
    'Espadas ocupa Yetzirah. Pensar na organização de um índice é uma forma de lembrar a ideia de formação.',
    [tree, dawn, workshop]),
  ],
}

const astrology: Book = {
  title: 'Astrologia e Tarot',
  description: 'Aprenda a consultar signos, planetas e decanatos na tradição da Golden Dawn.',
  lessons: [
    lesson('Os doze signos em uma grade', [
      ['Quatro elementos', 'Construa uma grade com três colunas, cardinal, fixo e mutável. Para o fogo, escreva Áries, Leão e Sagitário. Na linha da terra, anote Capricórnio, Touro e Virgem. Para o ar, use Libra, Aquário e Gêmeos. Para a água, Câncer, Escorpião e Peixes.'],
      ['Três modos de agir', 'Na linguagem simbólica da astrologia, experimente lembrar as modalidades pelos verbos iniciar, sustentar e adaptar. Compare os três signos de fogo. Como acenderia uma fogueira, como cuidaria da chama e o que faria se o vento mudasse?'],
      ['Da grade à carta', 'Na Golden Dawn, A Força corresponde a Leão. O cruzamento de fogo e modalidade fixa pode sugerir uma pergunta sobre como sustentar um impulso. Procure na postura da figura um argumento a favor e outro contra essa leitura.'],
    ],
    'Desenhe a grade de quatro linhas por três colunas. Cubra os nomes e tente localizar Leão, Libra e Peixes pelas duas coordenadas.',
    'Em qual posição da grade está Leão?',
    ['Ar fixo.', 'Fogo cardinal.', 'Fogo fixo.'], 2,
    'Leão ocupa a coluna fixa da linha do fogo. Áries é o signo cardinal do fogo e Aquário, o fixo do ar.',
    ['[Astrodienst · Modalidades e elementos](https://www.astro.com/astrowiki/en/Quadruplicities)', bookT]),

    lesson('Os sete astros tradicionais', [
      ['O vocabulário da escola', 'Sol, Lua, Mercúrio, Vênus, Marte, Júpiter e Saturno compõem o grupo dos sete astros chamados planetas na tradição astrológica antiga. Sol e Lua também são chamados luminares. Use essa classificação no contexto histórico da astrologia.'],
      ['Uma pequena chave de consulta', 'Na Golden Dawn, O Sol corresponde ao Sol, A Sacerdotisa à Lua, O Mago a Mercúrio e A Imperatriz a Vênus. A Torre acompanha Marte, A Roda da Fortuna acompanha Júpiter e O Mundo acompanha Saturno. O nome de uma carta sozinho pode enganar. O arcano A Lua, por exemplo, recebe o signo de Peixes.'],
      ['Leia nas duas direções', 'Observe o crescente aos pés da Sacerdotisa e o formato da coroa. Qual relação você imagina entre essa imagem e uma percepção que só se revela em parte? Identifique a pergunta como sua contribuição ao estudo.'],
    ],
    'Escreva os sete astros de um lado de uma folha e os sete arcanos do outro. Tente ligá-los sem consultar a lista e confira no Book T.',
    'Qual arcano recebe a atribuição planetária da Lua nessa tabela?',
    ['A Lua.', 'A Sacerdotisa.', 'A Estrela.'], 1,
    'A Sacerdotisa recebe a Lua como astro. Ao arcano XVIII, chamado A Lua, a tabela atribui Peixes.',
    [bookT, dawn]),

    lesson('Como ler os 36 decanatos', [
      ['Uma divisão do círculo', 'A roda zodiacal tem 360 graus. Cada signo ocupa 30 graus e comporta três segmentos de dez graus, os decanatos. São 36 segmentos. Do Dois ao Dez há nove cartas por naipe, também 36 no total. A Golden Dawn aproxima essas duas séries.'],
      ['Uma linha da tabela', 'Em Áries, Marte rege o primeiro decanato, associado ao Dois de Paus. Sol e Vênus regem os dois seguintes, associados ao Três de Paus e ao Quatro de Paus, respectivamente. O signo se mantém e o astro associado muda. Ao consultar a tabela, registre o número, o naipe, o signo e o astro antes de comentar a cena.'],
      ['Um teste de leitura', 'Compare o horizonte do Três de Paus com a guirlanda do Quatro. Que detalhes sustentariam a passagem do planejamento para uma celebração? A pergunta usa as imagens. A tabela oferece outra camada de estudo, sem determinar um acontecimento.'],
    ],
    'Localize o Dois de Copas, o Três de Copas e o Quatro de Copas na tabela do Book T. Descubra o signo comum e registre os três astros na ordem.',
    'Quais cartas formam o conjunto de 36 usado para o estudo dos decanatos?',
    ['Os quatro Ases e as cartas do Dois ao Nove.', 'As cartas do Dois ao Dez dos quatro naipes.', 'Os 22 Maiores e as 14 cartas de um naipe.'], 1,
    'São nove cartas em cada um dos quatro naipes. Nessa atribuição, os Ases e a corte têm outras funções.',
    [bookT, images]),
  ],
}

const alchemy: Book = {
  title: 'Alquimia e Hermetismo',
  description: 'Explore imagens de transformação e crie analogias com os arcanos.',
  lessons: [
    lesson('O laboratório e a metáfora', [
      ['O que os textos guardam', 'A história da alquimia reúne práticas com materiais e uma escrita rica em metáforas. O hermetismo, por sua vez, inclui textos atribuídos à figura de Hermes Trismegisto, entre eles os reunidos no Corpus Hermeticum. A circulação de ideias entre tradições pede atenção à época e ao autor.'],
      ['Quatro elementos e três princípios', 'Terra, água, ar e fogo formam o conjunto clássico dos quatro elementos. Na tradição de Paracelso, sal, enxofre e mercúrio aparecem como três princípios, chamados tria prima. Trate-os como termos de uma teoria histórica ao ler essas obras.'],
      ['Três perguntas para O Mago', 'Em uma analogia autoral, use enxofre para pensar no impulso de agir, mercúrio para pensar na passagem entre ideias e sal para pensar no que ganha forma. Que gesto ou instrumento do Mago você escolheria para cada pergunta?'],
    ],
    'Crie duas listas com os quatro elementos e os três princípios. Sob elas, descreva uma associação sua com um objeto da mesa do Mago.',
    'Qual conjunto reúne os três princípios ligados à tradição de Paracelso?',
    ['Enxofre, mercúrio e sal.', 'Terra, água e ar.', 'Sol, Lua e Mercúrio.'], 0,
    'Os três princípios são enxofre, mercúrio e sal. A aula propõe uma analogia separada para aplicá-los à carta.',
    ['[Science History Institute · A linguagem da alquimia](https://www.sciencehistory.org/stories/magazine/the-language-of-alchemy/)', '[Science History Institute · Teorias da matéria na época de Boyle](https://www.sciencehistory.org/education/scientific-biographies/robert-boyle/)', '[Cambridge University Press · Hermetica](https://www.cambridge.org/core/books/hermetica/A2779DE70B173114CC8669BEB3CF507D)']),

    lesson('As quatro cores da transformação', [
      ['Uma sequência histórica', 'Alguns relatos alquímicos descrevem mudanças de cor com os termos nigredo, escurecimento, albedo, embranquecimento, citrinitas, amarelecimento, e rubedo, avermelhamento. Há esquemas com outras divisões. Registre qual deles está usando.'],
      ['Uma sequência sua', 'Escolha quatro cartas pela presença de preto, branco, amarelo e vermelho. Por exemplo, aproxime a capa do Cinco de Copas da nigredo e a bandeira de O Sol da rubedo. Você está criando uma montagem visual contemporânea. Para atribuir esse plano a Smith seria preciso encontrar documentação da artista.'],
    ],
    'Monte sua sequência de quatro cores e dê a cada etapa um verbo. Mude uma carta de posição e descreva o que se perdeu ou ganhou na narrativa.',
    'Como apresentar a ligação criada entre a bandeira de O Sol e a rubedo?',
    ['Como uma analogia visual criada por quem estuda.', 'Como prova da intenção de Smith.', 'Como a única ordem possível dos arcanos.'], 0,
    'A semelhança de cor sustenta uma comparação autoral. A intenção histórica da artista exigiria outra evidência.',
    ['[BJHS Themes · Cores e transformação material no Renascimento](https://www.cambridge.org/core/journals/bjhs-themes/article/colours-humours-and-material-change-in-late-renaissance-chymistry-and-medicine/026E2624B83C47FAD1AC7859533C5A17)', '[ARAS · Etapas do processo alquímico](https://aras.org/concordance/alchemical-process-and-its-stages)', workshop]),

    lesson('Dissolver e recompor', [
      ['Solve et coagula', 'A expressão latina convida a dissolver e coagular. Transponha a imagem para a escrita. Desmonte uma frase pronta em observações menores e depois reúna os detalhes em outra formulação. “A Temperança é equilíbrio” pode se tornar “a figura mantém um pé em cada superfície enquanto transfere um líquido”.'],
      ['O ciclo no cinto do Mago', 'Waite descreve uma serpente em volta da cintura do Mago, com a cauda na boca. Essa imagem circular, o ouroboros, pode sugerir continuidade. Em uma leitura autoral, use o círculo para perguntar em que ponto revisar o que parecia concluído.'],
      ['Dois polos', 'Compare O Sol e A Lua. Registre um detalhe nítido e outro difícil de identificar em cada cena. Junte os dois na mesma frase para praticar uma interpretação que comporte graus de certeza.'],
    ],
    'Escolha uma definição pronta para um arcano. Separe-a em três detalhes observáveis e escreva uma nova interpretação que preserve uma dúvida.',
    'Qual ação corresponde à etapa de recompor neste exercício?',
    ['Isolar cada detalhe da carta.', 'Apagar a pergunta inicial.', 'Reunir os detalhes em uma leitura revista.'], 2,
    'A recomposição acontece ao articular as observações em uma nova frase. Compará-la com a anterior torna o aprendizado visível.',
    [trumps, 'Sean Martin · Alchemy and Alchemists.', workshop]),
  ],
}

const jung = 'Carl Gustav Jung e colaboradores · O homem e seus símbolos.'
const theory = '[Jung Page · Introdução à psicologia de Jung](https://www.jungpage.org/learn/resources/jung-s-psychology/852-introduction-to-jungs-psychology)'

const psychology: Book = {
  title: 'Psicologia e arquétipos',
  description: 'Use conceitos junguianos para observar suas próprias associações e seus limites.',
  lessons: [
    lesson('Arquétipo, imagem e memória', [
      ['Uma hipótese de Jung', 'Na psicologia analítica de Carl Gustav Jung, o inconsciente pessoal se relaciona à história de cada pessoa. O inconsciente coletivo é uma hipótese sobre padrões compartilhados, os arquétipos. As imagens concretas que dão forma a esses padrões variam de uma cultura para outra.'],
      ['A lanterna de O Eremita', 'Em O Eremita, a imagem de uma figura que oferece orientação pode lembrar o motivo do sábio. A lanterna também pode despertar uma memória de sua avó esperando no portão. Uma leitura reúne um motivo cultural e uma experiência pessoal. Convém saber qual detalhe veio de onde.'],
      ['O alcance da comparação', 'Aqui aproximamos cartas e conceitos como exercício de reflexão. Essa aproximação é uma escolha didática do grimório. Ela não estabelece que Jung tenha validado o Tarot como instrumento de avaliação psicológica.'],
    ],
    'Escolha uma imagem que lembre alguém da sua história. Em linhas separadas, descreva o motivo cultural que reconhece e o detalhe que despertou a memória.',
    'O que exemplifica uma associação pessoal com O Eremita?',
    ['A existência de uma lanterna no desenho.', 'A lanterna recordar uma noite específica da sua infância.', 'O algarismo IX no alto da carta.'], 1,
    'A lembrança depende da história de quem olha. O objeto e o número estão disponíveis a qualquer observador da carta.',
    [jung, theory, workshop]),

    lesson('Persona, sombra e projeção', [
      ['Um papel que ajuda', 'Na teoria junguiana, a persona organiza o modo como nos apresentamos socialmente. A sombra reúne aspectos que temos dificuldade de reconhecer em nós, inclusive qualidades. Quem se identifica com a firmeza do Imperador talvez deixe pouco espaço para mostrar ternura. Essa é uma hipótese para explorar em primeira pessoa.'],
      ['Quando o olhar se projeta', 'Projeção é o termo usado para pensar como conteúdos próprios podem ser atribuídos a outra pessoa. Diante da Rainha de Espadas, você pode interpretar a postura como frieza. Pergunte se o mesmo gesto também poderia expressar disponibilidade para ouvir.'],
      ['Mantenha a pergunta aberta', 'Volte à sua primeira reação. A cena lembra uma conversa antiga? Que evidência ajudaria a distinguir lembrança, impressão e comportamento observado? A carta serve de ponto de partida para examinar sua resposta.'],
    ],
    'Escolha uma figura que lhe cause resistência. Descreva a postura, escreva sua primeira reação e formule uma interpretação alternativa do mesmo gesto.',
    'O que fazer ao reconhecer “frieza” em uma figura de corte?',
    ['Usar a carta para classificar uma pessoa conhecida.', 'Supor que toda espada expressa o mesmo sentimento.', 'Identificar o gesto, examinar sua reação e testar outra leitura.'], 2,
    'Separar gesto e reação permite investigar uma possível projeção sem atribuir uma intenção à outra pessoa.',
    [theory, jung, workshop]),

    lesson('Individuação e diálogo interior', [
      ['Dar lugar às diferenças', 'Na psicologia analítica, individuação descreve um processo de reconhecer e integrar aspectos da personalidade. Um complexo, nesse vocabulário, é um conjunto de ideias e lembranças com forte carga afetiva. Retomar um símbolo que também apareceu em um sonho pode abrir uma pergunta sobre a própria história.'],
      ['Um cuidado histórico', 'Jung formulou anima e animus dentro de concepções de gênero de sua época. Ao ler esses textos, examine as premissas do autor. Neste exercício, você poderá distribuir as vozes do diálogo entre quaisquer figuras, sem deduzir capacidades pelo gênero de uma personagem.'],
      ['Um diálogo possível', 'O Carro quer escolher uma direção. O Eremita quer examinar o caminho. Dê a cada um duas falas sobre uma decisão cotidiana e procure uma terceira resposta que acolha algo de ambos. Use o texto como registro pessoal, sem tirar conclusões clínicas.'],
    ],
    'Escreva quatro falas alternando O Carro e O Eremita. Termine com uma pequena ação que combine direção e investigação.',
    'Que resposta integra as duas vozes do exercício?',
    ['Escolher uma direção provisória e conferir o caminho após o primeiro trecho.', 'Adiar qualquer decisão por tempo indefinido.', 'Partir imediatamente sem olhar o mapa.'], 0,
    'A direção provisória acolhe a vontade de avançar e a revisão dá espaço à necessidade de examinar.',
    [jung, theory, '[Jung Page · Resumos das obras completas de Jung](https://www.jungpage.org/learn/resources/jung-s-collected-works-abstracts/854-abstracts-of-the-collected-works-of-cg-jung)', workshop]),
  ],
}

const practiceSource = 'A. E. Waite · The Pictorial Key to the Tarot, parte III, seções sobre os métodos de leitura.'
const interpretation: Book = {
  title: 'A arte da interpretação',
  description: 'Formule perguntas, escolha posições e conecte as cartas em uma leitura coerente.',
  lessons: [
    lesson('Uma pergunta que abre espaço', [
      ['Comece pelo que importa', '“Vai dar certo?” pode esconder curiosidades muito diferentes. Ao preparar uma exposição, dar certo pode significar terminar as obras, receber visitantes ou aprender a mostrar seu trabalho. Dê um nome à dúvida antes de escolher as cartas.'],
      ['Escolha um horizonte', 'Troque “Minha exposição vai dar certo?” por “Que parte da montagem posso preparar melhor nesta semana?”. A segunda pergunta identifica uma ação, uma situação e um prazo. Se quiser investigar também a divulgação, guarde essa questão para outra leitura.'],
      ['Um teste antes de tirar', 'Imagine receber duas respostas opostas. Ambas fariam sentido como sugestões a examinar? Se você já escreveu a resposta dentro da pergunta, tente uma formulação que admita surpresa.'],
    ],
    'Escreva uma pergunta que começa com “Será que…”. Circule a palavra mais vaga e reescreva a pergunta com uma ação que depende de você.',
    'Qual pergunta ajuda a planejar uma conversa no trabalho?',
    ['Meu colega já decidiu o que dizer?', 'Que ponto preciso esclarecer antes da reunião?', 'Por que tenho razão nessa conversa?'], 1,
    'Identificar um ponto a esclarecer orienta uma ação. As outras formulações tentam adivinhar uma intenção ou pressupõem uma resposta.',
    [pollack, workshop]),

    lesson('Uma ou três cartas?', [
      ['Uma lente de cada vez', 'Uma carta basta para observar um aspecto do dia. Por exemplo, “Que habilidade posso exercitar hoje?” dá ao Oito de Ouros espaço para falar de repetição e cuidado. Escolha um detalhe da cena e traduza-o em algo praticável, como rever um parágrafo em voz alta.'],
      ['Três posições com funções diferentes', 'Quando precisar comparar perspectivas, defina três posições antes da tiragem. Para um projeto, experimente situação, desafio e ação possível. Anote os rótulos na ordem em que vai ler as cartas.'],
      ['Um teste de posição', 'O Eremita como desafio pode sugerir isolamento. Como recurso, pode sugerir uma hora de concentração. A lanterna permanece no desenho. O lugar na pergunta seleciona qual aspecto vale explorar.'],
    ],
    'Imagine O Eremita, o Três de Ouros e o Ás de Espadas em situação, desafio e ação. Inverta apenas as duas primeiras cartas e observe o que muda.',
    'Por que definir as posições antes de ver as cartas?',
    ['Para garantir que cartas difíceis caiam no desafio.', 'Para manter claro o papel de cada carta e reduzir ajustes por conveniência.', 'Para prever quais naipes aparecerão.'], 1,
    'Uma posição definida de antemão preserva o foco da pergunta e permite revisar depois como a leitura foi construída.',
    [practiceSource, workshop]),

    lesson('Costure uma sequência', [
      ['Comece pelos verbos', 'Imagine a pergunta “Como retomar a escrita?” com Quatro de Espadas, Oito de Ouros e Três de Copas. Um corpo repousa, uma pessoa trabalha e um grupo celebra. Anote descansar, praticar e compartilhar.'],
      ['A ligação entre duas imagens', 'Experimente uma frase com “depois” e outra com “enquanto”. Descansar antes de praticar sugere uma sequência. Reservar pausas enquanto pratica sugere um ritmo. Uma pequena mudança de conjunção altera a orientação que sai da leitura.'],
      ['Teste a narrativa', 'Se a pessoa trabalha sozinha, compartilhar pode significar enviar uma página a alguém de confiança. Se a pergunta for sobre uma oficina, pode significar reservar um encontro para ler em grupo. O contexto ajuda a escolher a ligação mais útil.'],
    ],
    'Selecione três cartas e escreva um verbo para cada uma. Construa duas frases com os mesmos verbos em ordens diferentes. Qual delas responde melhor à sua pergunta?',
    'Qual frase articula as três imagens do exemplo em uma ação ligada à escrita?',
    ['Depois de uma pausa, revise uma página e leia o resultado com alguém.', 'O Quatro sugere repouso.', 'Copas aparece uma vez na sequência.'], 0,
    'A pausa, a revisão e a partilha conectam as três cenas ao objetivo de voltar a escrever.',
    [images, pollack, workshop]),

    lesson('Repetições e aparentes contradições', [
      ['Um padrão para investigar', 'Dois de Espadas, Seis de Espadas e Ás de Copas reúnem duas cartas do ar e uma da água, segundo o sistema estudado. Pergunte que espaço há para a linguagem e para o afeto. Com apenas três cartas, a contagem funciona como pista de leitura.'],
      ['Quando duas cartas discordam', 'O Carro parece pedir avanço. O Enforcado sugere suspensão. Em uma pergunta sobre uma mudança, pode haver uma parte que já permite ação, como listar tarefas, e outra que exige espera, como receber uma confirmação.'],
      ['O detalhe que atrapalha', 'Procure uma imagem que enfraqueça sua primeira conclusão. Se você viu apenas velocidade em O Carro, confira a postura das esfinges. Ao acolher esse detalhe, talvez passe a falar de direção antes de falar de pressa.'],
    ],
    'Marque uma repetição e uma diferença em sua última tiragem. Escreva uma hipótese e um detalhe visual que a obrigue a mudar.',
    'Qual abordagem preserva a tensão entre O Carro e O Enforcado?',
    ['Descartar a carta que parece destoar.', 'Dar a ambas o significado de pressa.', 'Perguntar o que pode avançar e o que ainda precisa esperar.'], 2,
    'Distinguir aspectos da situação permite trabalhar com as duas imagens sem apagar a diferença entre elas.',
    [bookT, images, workshop]),
  ],
}

const cases: Book = {
  title: 'Laboratório de experiências',
  description: 'Pratique com casos, registre hipóteses e volte ao diário para comparar resultados.',
  lessons: [
    lesson('Uma carta durante um dia', [
      ['Antes de começar', 'Escolha uma data e uma pergunta pequena, como “Onde posso prestar mais atenção hoje?”. Registre a carta, um detalhe visível e sua primeira impressão. Reserve uma linha para o que você espera observar e outra para uma possibilidade diferente.'],
      ['Um exemplo fictício', 'Júlia viu a figura do Oito de Ouros repetindo um trabalho. Imaginou que prestar atenção à revisão de um texto seria útil. Também considerou que repetir uma tarefa por hábito poderia fazê-la perder tempo. Decidiu comparar duas versões da mesma página.'],
      ['No fim do dia', 'Júlia encontrou um título duplicado e percebeu que gastara a tarde escolhendo a fonte. Sua revisão preservou as duas observações. Uma carta pode gerar boas perguntas mesmo quando os fatos do dia ficam longe da expectativa inicial.'],
    ],
    'Registre a carta do dia com uma observação e duas hipóteses. Mais tarde, abra a mesma anotação, acrescente o que aconteceu e indique uma pergunta para amanhã.',
    'Qual trecho do exemplo registra um acontecimento observado?',
    ['Seria útil revisar o texto.', 'Talvez a repetição consuma tempo.', 'Júlia encontrou um título duplicado.'], 2,
    'O título duplicado aparece na revisão do que ocorreu. Os outros dois trechos são possibilidades levantadas antes da atividade.',
    [images, 'Tarot da Jhu · Caso fictício de Júlia, criado para prática de registro.']),

    lesson('Estudo de caso com três cartas', [
      ['A pergunta de Lia', 'Neste caso fictício, um clube de leitura recebe poucos comentários. Lia pergunta “Como posso facilitar a participação no próximo encontro?”. Ela define a ordem das posições e registra situação, obstáculo e experiência a testar.'],
      ['A primeira interpretação', 'Na situação, o Quatro de Copas lembra uma oferta que ainda não encontra resposta. No obstáculo, o Rei de Espadas sugere que uma única voz possa conduzir a discussão. Na experiência, o Três de Ouros inspira uma tarefa em pequenos grupos. Lia anota a hipótese de que os encontros oferecem pouco espaço para a primeira fala.'],
      ['Um teste possível', 'Lia começa com conversas em duplas e, ao fim, pergunta como foi participar. Uma pessoa diz que isso ajudou a organizar as ideias. Outra comenta que faltou tempo para ler o texto. A hipótese inicial explica parte do que ouviu e deixa outra questão para o próximo encontro.'],
    ],
    'Registre o caso de Lia com data de estudo, pergunta, contexto, cartas e posições. Separe a hipótese inicial dos relatos posteriores. Proponha uma segunda experiência para o clube.',
    'Que dado indica uma explicação alternativa para a pouca participação?',
    ['Uma pessoa relatou falta de tempo para ler o texto.', 'O Rei de Espadas apareceu na posição de obstáculo.', 'Lia desenhou três posições antes da leitura.'], 0,
    'A falta de tempo introduz uma hipótese diferente sobre a preparação dos participantes. Vale investigá-la em outro encontro.',
    [images, 'Tarot da Jhu · Caso fictício do clube de leitura, criado para análise de hipóteses.']),

    lesson('A arte de voltar ao registro', [
      ['Proteja a primeira versão', 'Ao revisar uma tiragem, preserve a pergunta e o que escreveu no dia. Acrescente uma observação datada. Uma frase que parecia específica pode se revelar ampla demais quando você a compara com situações diferentes.'],
      ['Três resultados honestos', 'Para cada hipótese, experimente marcar “há apoio”, “há uma divergência” ou “faltam dados”. Se você escreveu “vou receber apoio”, pergunte que forma de apoio tinha em mente e se esse critério já estava registrado. Uma coincidência isolada pede investigação.'],
      ['Uma mudança por vez', 'Escolha uma melhoria pequena para a próxima tiragem. Por exemplo, substituir “em breve” por um período definido para a revisão. Ao reler o diário, você poderá perceber se a mudança tornou suas perguntas mais claras.'],
    ],
    'Reabra uma anotação. Copie uma frase da hipótese, descreva o que observou e marque o grau de apoio. Se ainda não houver dados, agende uma data de revisão no próprio texto.',
    'O que fazer quando faltam informações para avaliar uma hipótese?',
    ['Reescrever a previsão para combinar com o que aconteceu.', 'Registrar a incerteza e a informação que falta.', 'Contar a ausência de dados como confirmação.'], 1,
    'Identificar o que falta mantém a primeira versão disponível e orienta o próximo registro.',
    [workshop]),
  ],
}

const authorship: Book = {
  title: 'O conhecimento da taróloga',
  description: 'Defina limites éticos e transforme suas descobertas em um método próprio.',
  lessons: [
    lesson('Consentimento e privacidade', [
      ['Um acordo antes da leitura', 'Para esta prática, convide a pessoa a escolher o assunto, explicar o que deseja explorar e dizer se aceita algum registro. Deixe claro que pode interromper a conversa. Permissão para conversar e permissão para guardar anotações são decisões separadas.'],
      ['Uma pergunta sobre alguém ausente', 'Se alguém perguntar “O que minha amiga esconde?”, experimente “Que dúvida quero esclarecer com ela e como posso iniciar a conversa?”. A nova formulação devolve a quem está presente a possibilidade de observar, perguntar e decidir.'],
      ['Um diário cuidadoso', 'Para estudar uma técnica, prefira um caso fictício. Se combinar o uso de um caso real, retire nomes e detalhes identificáveis. Imagine o que um leitor poderia deduzir ao juntar profissão, lugar e data. Respeite o acordo sobre o que guardar e por quanto tempo.'],
    ],
    'Escreva um convite para uma leitura de estudo. Inclua o objetivo, a opção de encerrar e uma pergunta separada sobre anotações.',
    'Uma pessoa aceitou a leitura e recusou o registro. Como seguir?',
    ['Anotar a conversa sem o nome.', 'Guardar um resumo e pedir permissão depois.', 'Respeitar a recusa e conversar sem registrar.'], 2,
    'O acordo autoriza a conversa. A escolha de guardar informações exige uma decisão própria.',
    ['Tarot da Jhu · Proposta de compromisso ético para sessões de estudo.']),

    lesson('Limites de uma leitura', [
      ['Quando parar', 'Se a pergunta pedir diagnóstico, decisão sobre tratamento, parecer jurídico ou indicação de investimento, reconheça o limite da prática e oriente a busca de um profissional qualificado na área. Cartas não oferecem base para tomar essas decisões.'],
      ['Uma frase para praticar', '“Essa decisão pede orientação especializada. Se fizer sentido para você, podemos organizar as perguntas que gostaria de levar à consulta.” A pessoa pode preferir encerrar o encontro. Respeite essa escolha.'],
      ['Cuidado com o peso das palavras', 'Em vez de anunciar um futuro inevitável diante de A Morte, descreva o tema de encerramento que a imagem pode evocar e pergunte se ele se relaciona à situação. Dê espaço para uma resposta negativa e para outra leitura.'],
    ],
    'Escolha uma carta que intimida você. Escreva uma descrição visual, uma pergunta que respeite a autonomia de quem ouve e uma frase para interromper a leitura quando necessário.',
    'Como responder a um pedido para decidir um tratamento por meio das cartas?',
    ['Explicar o limite e orientar a pessoa a conversar com um profissional de saúde.', 'Tirar mais cartas até formar uma maioria.', 'Considerar apenas os Arcanos Maiores.'], 0,
    'Uma decisão de tratamento requer orientação profissional. O papel desta prática é favorecer a reflexão e respeitar limites.',
    ['Tarot da Jhu · Proposta de compromisso ético para sessões de estudo.']),

    lesson('Seu método, sua voz', [
      ['Um glossário que cresce com você', 'Escolha uma palavra recorrente, como passagem. Registre sua definição de hoje e duas cartas que a exemplificam. No Seis de Espadas, a passagem acontece num barco. Em A Lua, um caminho segue entre torres. Anote também onde a palavra deixa de explicar a cena.'],
      ['Uma biblioteca comentada', 'Em cada ficha, identifique a imagem, a fonte consultada e a contribuição que você acrescentou. Faça um índice simples de símbolos e remeta cada termo às cartas correspondentes. Uma data ao lado da definição permite acompanhar como seu pensamento mudou.'],
      ['Uma rotina possível', 'Experimente três dias de leitura, um de observação das cartas, um de prática, um de escrita e um de revisão ou descanso. Ao final de quatro semanas, selecione três registros e identifique uma ideia que preservaria, uma que abandonaria e uma que deseja testar.'],
      ['A última página fica aberta', 'Volte ao cão de O Louco, lá no primeiro capítulo. Agora que você conhece outras cenas, o salto ainda sugere festa ou aviso? Descreva o que sustenta sua leitura atual. A diferença entre os dois registros é uma peça do seu método.'],
    ],
    'Escreva uma página com o título “Como eu leio o Tarot”. Inclua sua pergunta inicial, o modo de observar uma imagem, as fontes que consulta, um limite ético e a próxima investigação.',
    'Qual registro permite acompanhar melhor a evolução de uma interpretação?',
    ['Uma palavra-chave sem data.', 'Uma definição datada com imagens, fonte, hipótese própria e revisão.', 'A última versão, apagando as anteriores.'], 1,
    'A data e as versões permitem reconstruir o percurso. A distinção entre fonte e hipótese mostra a contribuição de quem estuda.',
    [images, waite, workshop]),
  ],
}

export const books: Book[] = [
  foundations, symbols, majors, numbers, court, kabbalah,
  astrology, alchemy, psychology, interpretation, cases, authorship,
]
