# O Horizonte da IA: cenários alternativos ao escritório (v3)

**Data:** 19/10/2026 · **Status:** para deliberação · **Escopo:** alternativas independentes à proposta v3 (`auditoria/proposta-horizonte-v3.md`). Nada aqui parte do escritório; ele só entra no fim, como referência de comparação.

**Fonte dos conceitos:** `data/stops/<id>.json` (campos `pt.intuition`, `pt.technical`, `pt.limit`). Os "como é" abaixo são resumos desses campos; as "frases-ponte" seguem o que cada `pt.limit` diz que a imagem não mostra.

**Regras aplicadas a todos os cenários**
- um único ambiente, em primeira pessoa, com ponto de vista fixo ou quase fixo;
- reconhecível no Brasil e em inglês, sem trocadilho que só funcione numa língua;
- sem marcas;
- pessoas na cena representam **funções** (quem prova, quem confere, quem executa), nunca "a IA pensando". Quem olha é você, e você não é o modelo;
- dois tempos: **como se fosse** (analogia) e **como é** (o real). A **frase-ponte** é o ponto em que a analogia para de servir e não é esticada.

---

## 1. Candidatos

| # | Cenário (ponto de vista) | Uma linha | Decisão e motivo |
|---|---|---|---|
| 1 | **Cozinha de casa** (de pé na bancada, de frente para a janela sobre a pia) | preparar uma refeição: escolher, medir, cortar, provar, ajustar o sal, servir | **Escolhido (1º).** É o ambiente mais universal da lista, e o treino (provar, ajustar aos poucos, voltar pela receita) tem gestos que todo mundo já fez |
| 2 | **Supermercado** (parado entre a frente de caixa e o início dos corredores) | o carrinho vira uma lista de códigos, os corredores agrupam o que se usa junto e a nota soma tudo | **Escolhido (2º).** Os mecanismos ficam em sistemas (leitor, catálogo, nota, balança) e não em pessoas, por isso o risco de antropomorfismo é o menor da lista |
| 3 | **Canteiro de obras** (na laje de um prédio em construção, a meio caminho) | um prédio que sobe fiada por fiada, andar por andar, com almoxarifado, plantas e diário de obra | **Escolhido (3º).** Tem a melhor coerência espacial: a altura do prédio corresponde à profundidade do modelo. O horizonte é a cidade inteira |
| 4 | Cozinha de restaurante (do passe) | comandas no trilho, estações da brigada, mise en place | **Descartado.** É uma variante da cozinha de casa. É mais forte em serving (fila de comandas), janela de contexto (o trilho tem tamanho) e KV cache (mise en place feita uma vez e reaproveitada), mas pouca gente já esteve numa. Além disso, a brigada convida a ler "cada cozinheiro é uma parte da IA pensando". Os melhores itens dela podem aparecer **pela janela** da cozinha de casa (§2.2) |
| 5 | Biblioteca (da mesa de leitura) | acervo, catálogo, bibliotecária de referência | **Descartado.** Funciona muito bem para corpus, RAG e citação inventada, mas reforça o equívoco central ("o modelo guarda os livros") e não tem onde abrigar o treino (perda, retropropagação, otimizador) |
| 6 | Sala de aula (do fundo da sala) | ditado, prova corrigida, quadro, chamada | **Descartado.** Os mecanismos de treino encaixam bem, mas o aluno vira inevitavelmente "o modelo que aprende como gente", o que leva o antropomorfismo ao máximo |
| 7 | Estação de trem ou metrô (da plataforma) | trens em sequência, painel de horários, catraca | **Descartado.** Tem horizonte literal (os trilhos) e bons fluxos (a plataforma comporta N vagões, como a janela de contexto), mas o treino e o funcionamento interno não têm correspondente. Trem de passageiros também é pouco familiar fora das grandes capitais brasileiras |
| 8 | Ateliê de costura | molde, fita métrica, prova, ajuste | **Descartado.** "Ajuste" e "prova" servem para ajuste fino e preferências, a fita métrica para a perda e a cartela de cores para os embeddings. Geração, atenção, softmax, guardrails e agentes ficam forçados. O ateliê é pouco frequentado hoje e a vitrine dá uma visão ampla fraca |
| 9 | Redação de jornal | pauta, apuração, checagem, manual de redação | **Descartado.** É um escritório com outro nome (repete a v3), e jornalistas escrevendo empurram para "a IA é um redator" |
| 10 | Cabine de avião | piloto automático, caixa-preta, horizonte artificial | **Descartado.** Piloto automático (agente), caixa-preta (observabilidade) e o próprio horizonte são ótimos, mas os instrumentos não são reconhecíveis para leigos e o cenário é complexo, o contrário de "simples e didático" |
| 11 | Casa inteira vista do corredor | cada cômodo é um tema | **Descartado.** Volta a ter vários lugares, que foi o problema do bairro |
| 12 | Feira livre | barracas, balança, pregão, catar e escolher | **Descartado.** É calorosa e muito brasileira, mas ruidosa e sem ponto fixo claro, e quase toda analogia depende de uma pessoa decidindo (o feirante). O supermercado cobre o mesmo terreno com sistemas no lugar de pessoas |
| 13 | Mesa de jogos (dominó, baralho, jogo de letras) | encaixe, sorteio, peças de um kit fixo | **Descartado.** O dominó (geração com encaixe) e o baralho (amostragem) são precisos, mas o treino fica artificial, a mesa não tem horizonte e a IA passa a parecer brincadeira |
| 14 | Estúdio de gravação (da mesa de som) | faders, barramento de mixagem, normalização de volume, afinador | **Descartado.** Os faders (pesos), a mixagem como soma (caminho residual), a normalização de volume e o afinador (perda e otimizador) são fiéis, mas exigem repertório técnico de áudio que o público não tem |

---

## 2. Cenário A: a cozinha de casa

### 2.1 A ideia central

> **Você está na bancada da sua cozinha, preparando o jantar. Tudo à sua volta ajuda a explicar a IA, e pela janela se vê de onde tudo vem.**

**Onde fica cada coisa** (cada lado agrupa um tipo de ideia):

| Lado | O que tem | Tipo de ideia |
|---|---|---|
| **À frente: bancada e pia** | tábua, feijão para catar, temperos abertos, receita aberta | o que está em uso agora: contexto, atenção, curadoria |
| **À esquerda: geladeira e despensa** | ímãs de palavras na porta, bilhetes, a despensa arrumada pelo uso | o que já está guardado: vocabulário, tokens, embeddings, a geração do texto |
| **À direita: fogão, forno e balança** | panela de caldo, saleiro, forno com termômetro, balança, timer | o que transforma e ajusta: blocos, pesos, treino |
| **Atrás: mesa da família e caderno de receitas** | a família provando, o caderno, o pote de sorteio do jantar | avaliação, preferências, ajuste por instruções, escolha |
| **Ao fundo: a janela** | a rua, os prédios, a feira, os caminhões, as plantações | a IA no mundo, em escala |

**A porta da geladeira é a superfície do texto.** É nela que o "como é" de token, posição, atenção e geração aparece: os ímãs formam uma frase de verdade, e linhas de atenção ligam um ímã aos outros. Assim a analogia (despensa, temperos) e o real (o texto na porta) ficam lado a lado, no mesmo cômodo.

### 2.2 Perto e longe

| | O que se vê |
|---|---|
| **Perto (detalhe)** | um ímã virado com o número no verso; um grão de feijão com uma pedrinha ao lado; a pitada de sal entre os dedos; o ponteiro do termômetro do forno; a linha de uma receita coberta pela mão |
| **Longe (horizonte)** | **do campo ao prato, como do texto ao modelo.** Lavouras e hortas ao longe são de onde vêm os dados, e a horta pequena que não chega ao mercado são as línguas e os lugares pouco representados. Caminhões e a feira são a cadeia que coleta e seleciona. As janelas acesas dos prédios na hora do jantar são milhões de pessoas usando ao mesmo tempo. A caixa d'água, os postes e a subestação são a energia e a água dos data centers. O restaurante da esquina, com fila na calçada, é o serving: fila, lotes e uma mise en place reaproveitada (KV cache). O entregador que sai, observa, recalcula e entrega é o agente lá fora |

### 2.3 Os 24 conceitos na cozinha

| # | Conceito | Onde está | Como se fosse | Como é | Frase-ponte |
|---|---|---|---|---|---|
| 1 | Corpus e curadoria | **feijão sendo catado** na bancada; etiqueta do pacote com origem e validade | antes de cozinhar, você tira as pedrinhas e os grãos ruins e confere a procedência | o modelo aprende com um enorme conjunto de textos (o corpus). Antes do treino, equipes filtram páginas ruins, removem cópias, protegem dados pessoais e registram de onde veio cada parte e sob qual licença | "Aqui ninguém vê grão por grão: cada filtro é uma regra escrita por alguém, erra para os dois lados (descarta texto bom, deixa passar dado pessoal), e o que passou já foi para a panela. Tirar depois exige cozinhar de novo, isto é, retreinar." |
| 2 | Tokenização | **ímãs de palavras na porta da geladeira**: um kit fixo com palavras comuns inteiras e pedaços ("re-", "-ção", letras) | para escrever uma palavra que não tem ímã próprio, você junta pedaços do kit | o tokenizador corta o texto em pedaços de um dicionário fixo, montado antes do treino. Os trechos frequentes viram uma peça, o resto é escrito com pedaços menores, e cada peça vira um número | "O kit não respeita sentido: junta o que era frequente nos textos usados para montá-lo, em sua maioria em inglês. Por isso o português gasta mais peças. E o kit não muda com o uso: trocar o kit depois do treino exige retreinar parte do modelo." |
| 3 | Token | **um único ímã**, com um número no verso | uma peça do kit | o modelo recebe o número, não as letras; o significado vem depois, das camadas seguintes | "Vire o ímã: o modelo só vê o número do verso. Por isso contar quantos 'r' há numa palavra pode falhar, porque as letras não chegam até ele. E o mesmo trecho, com ou sem espaço ou maiúscula, pode ser outro ímã." |
| 4 | Embeddings | **a despensa arrumada pelo uso**: café ao lado do açúcar e do filtro, chá logo ali | ninguém planejou; anos de uso foram aproximando o que se usa junto | cada token tem um vetor de centenas ou milhares de números. No início do treino eles são aleatórios; o treino aproxima tokens que aparecem em contextos parecidos | "A prateleira tem três dimensões; o espaço real tem milhares, e qualquer desenho distorce as distâncias. Perto quer dizer uso parecido, não sentido igual. E 'manga' tem um lugar só, seja fruta ou de camisa: o vetor de entrada é o mesmo em qualquer frase." |
| 5 | Posição | **a lista de compras e o modo de preparo**, presos lado a lado na geladeira | os mesmos ingredientes; só o modo de preparo tem ordem, e a ordem muda o prato | a atenção, sozinha, não percebe a ordem. Por isso o modelo combina uma marca de posição ao vetor de cada token | "No modelo não existe uma coluna de números de passo: a posição vai misturada nos próprios números de cada token, somada ou aplicada como rotação." |
| 6 | Pesos e camadas | **a balança e as proporções da receita da família** | cada ingrediente entra numa quantidade; a mesma receita, com outras proporções, vira outro bolo; massa, recheio e cobertura são etapas empilhadas | cada unidade multiplica as entradas por pesos, soma e passa o total por uma regra; unidades formam camadas, e camadas empilhadas formam a rede. O treino ajusta os pesos; no uso, ficam fixos | "Na receita, cada quantidade tem sentido ('200 g de farinha'). No modelo, quase nenhum peso isolado tem sentido legível: o comportamento está espalhado por bilhões deles. E os pesos não mudam enquanto você conversa; o que muda são os números que passam por eles." |
| 7 | Bloco Transformer e caminho residual | **a panela de caldo** no fogão | cada etapa acrescenta algo (refogado, legumes, ervas) sem jogar fora o que já estava; o caldo leva tudo até o fim | cada token tem a própria trilha (um vetor). Em cada bloco, a atenção e a MLP **somam** um ajuste à trilha em vez de substituí-la. Os blocos têm a mesma forma, mas pesos próprios | "Há uma 'panela' por token, não uma só. E, diferente do sal, que não se tira, um bloco pode somar o oposto e cancelar o que outro pôs." |
| 8 | Atenção | **a prateleira de temperos com rótulos** | a receita pede "algo ácido para o peixe" (a pergunta); você lê os rótulos (as etiquetas) e põe um pouco de cada pote, mais dos que combinam (o conteúdo), até completar a medida | cada posição faz uma pergunta, compara com as etiquetas das posições anteriores, as notas viram proporções que somam 100% e ela recebe a mistura dos conteúdos. Na porta da geladeira, linhas ligam "ela" aos ímãs anteriores, com espessuras diferentes | "Os 'potes' são as outras palavras do próprio texto, e todo pote permitido recebe pelo menos uma pitada: a atenção sempre mistura, nunca escolhe um só. É uma conta de relevância, não um foco consciente." |
| 9 | Multi-cabeça e máscara causal | **colheres medidoras de tamanhos diferentes usadas ao mesmo tempo**; **a mão cobrindo o resto da receita** | uma medida cuida da acidez, outra do sal, outra do aroma; e, para alguém adivinhar o próximo passo, você cobre o que vem depois | várias atenções rodam em paralelo, cada uma com pesos próprios, e os resultados se juntam; os papéis surgem do treino. A máscara apaga as notas das posições seguintes, para que o modelo aprenda a prever sem ver a resposta | "Ninguém deu às cabeças nomes como 'a do sal': muitas são redundantes ou misturam funções. E a mão é uma regra de conta: no treino o texto inteiro está ali, só é proibido usar o que vem depois. Há modelos que nem usam essa regra." |
| 10 | MLP e normalização | **ajustar a receita para a fôrma padrão** (normalização); **espalhar, separar e juntar** na bancada (MLP) | ajustar a receita muda o total sem mudar a proporção entre os ingredientes; e cada ingrediente é trabalhado à parte | a MLP abre o vetor de cada posição numa versão mais larga, deixa passar só os padrões que reconhece e volta ao tamanho original; boa parte das associações aprendidas fica nela. A normalização reescala o vetor para um tamanho padrão sem mudar a direção | "A analogia da MLP é fraca: ela não tem gavetas de fatos, guarda muitas associações sobrepostas nos mesmos números. E a normalização é uma conta instantânea, refeita a cada token, que não mexe nos pesos." |
| 11 | Camada de saída | **o kit inteiro de ímãs, cada um com uma nota** de quanto combina como próxima peça do recado | antes de pegar um ímã, todos recebem uma nota ao mesmo tempo | o vetor final é comparado com um vetor de referência de cada token (multiplica número a número e soma), e sai uma nota por token, o logit. Ainda não é probabilidade nem escolha | "São dezenas de milhares de peças pontuadas de uma vez, e a nota não escolhe: quem escolhe é o sorteio logo adiante (item 20), que pode ser ajustado sem tocar nos pesos." |
| 12 | Previsão do próximo token | **completar a receita do caderno**: "uma xícara de..." | o próprio caderno tem a resposta na linha seguinte, então ninguém precisa corrigir | no pré-treino, o modelo lê textos reais e, a cada ponto, distribui chances entre milhares de tokens para o próximo. O próprio texto é o gabarito (treino auto-supervisionado) | "O modelo não chuta uma palavra: espalha chances por todas. E prever bem não é acertar a verdade: se o caderno repete um erro, prever o erro também conta como acerto." |
| 13 | Função de perda | **grãos de feijão como aposta**: você distribui 10 grãos entre os potes do próximo ingrediente | conta quantos grãos ficaram no pote certo: muitos, erro pequeno; nenhum, erro enorme | a perda olha só a chance que o modelo deu ao token certo: chance alta, perda pequena; chance quase zero, perda enorme. Ela mede o tamanho do erro, mas não diz como consertá-lo | "A perda não julga se o texto era verdadeiro ou útil, só se era previsível: um texto falso e previsível dá perda baixa." |
| 14 | Retropropagação | **o bolo que solou**: você refaz o caminho de trás para frente (forno, massa, fermento, medidas) | anota quanto cada etapa contribuiu para o erro, **antes** de mudar qualquer coisa | o erro medido na saída é repartido de trás para frente, e cada peso recebe um gradiente: uma seta que diz se aumentá-lo faria a perda subir ou descer, e quanto. Calcular as setas ainda não é mexer nos pesos | "Na cozinha você investiga meia dúzia de etapas; no modelo, a conta é exata, sai um número para cada um dos bilhões de pesos e é refeita do zero a cada lote de exemplos. Guardar a ida para fazer a volta é o que deixa o treino tão caro em memória." |
| 15 | Otimizador e taxa de aprendizado | **o saleiro**: acertar o sal aos poucos | uma pitada grande demais passa do ponto; pequena demais, demora | o otimizador dá um passo contra o gradiente, multiplicado pela taxa de aprendizado (o tamanho do passo). Regras como Adam lembram os passos anteriores e dão a cada peso um passo próprio | "Aqui há um saleiro; lá são bilhões, cada um com a própria pitada, calculada pelo histórico daquele peso. E o 'gosto' só vale para o lote provado naquele momento." |
| 16 | Ajuste por instruções | **fichas de pedido** ao lado do caderno: "Pedido: algo leve para o jantar → sopa de legumes, assim..." | depois de muitas receitas corridas, um maço de fichas no formato pedido e resposta | o pré-treino ensina a continuar textos. O ajuste por instruções é um treino extra com milhares de pares pedido → boa resposta, e o modelo aprende o formato de uma conversa | "O modelo não guarda as fichas: só reajusta números que servem a tudo o que ele faz, então um ajuste estreito demais pode piorar outras habilidades. E, como só viu respostas exemplares, não treinou como se recuperar de um erro próprio no meio da resposta." |
| 17 | Preferências e alinhamento | **a família à mesa prova duas versões** e aponta a preferida | é mais fácil dizer qual ficou melhor do que escrever a receita perfeita | avaliadores comparam respostas; o modelo é ajustado para gerar mais respostas parecidas com as escolhidas. Às vezes um modelo de recompensa aprende a imitar essas escolhas e passa a dar notas | "A preferência é desta família, não um padrão universal de 'bom'. E o juiz automático é uma cópia imperfeita: otimizar demais contra ele produz pratos que agradam ao juiz, não a quem come." |
| 18 | Geração autoregressiva | **um recado sendo formado com ímãs na porta da geladeira**, um por vez | cada ímã escolhido depende dos que já estão lá; o recado cresce pela ponta | a cada volta, o modelo calcula as chances do próximo token, um é escolhido e colado no fim, e o texto ampliado entra de novo. Nada do que foi escrito é apagado | "Quem escreve o recado pode trocar um ímã no meio; o modelo não volta atrás, e só o sistema ao redor pode descartar e gerar de novo. Cada ímã novo leva em conta o recado inteiro, por isso recados longos custam mais." |
| 19 | Prompt e janela de contexto | **a bancada** (o que está à mão); **o bilhete no armário**: "hoje, sem glúten" (system prompt); **o que você sabe de cor** (os pesos) | só o que está sobre a bancada entra no preparo, e a bancada tem tamanho | o prompt e o system prompt formam o contexto, tudo o que o modelo consulta naquela resposta, com um tamanho máximo. O contexto vale só para aquela conversa; os pesos não mudam com ela | "A bancada não deixa nada cair com o tempo: aceita até o limite (de dezenas de milhares a cerca de um milhão de tokens em 2026) e recusa o resto. O que fica no meio da pilha continua inteiro; o que piora é o uso que o modelo faz dele." |
| 20 | Softmax e temperatura | **o pote de sorteio do jantar**: cada prato tem papeizinhos na proporção das notas | temperatura baixa: quase só sai o favorito; alta: os menos votados ganham mais papéis | o softmax transforma as notas (logits) em porcentagens que somam 100%; uma regra escolhe o mais provável ou sorteia; a temperatura regula o sorteio; top-k e top-p cortam a cauda | "O pote tem cinco pratos; o modelo sorteia entre dezenas de milhares de tokens, a maioria quase sem papel. E temperatura zero não garante sempre a mesma resposta em servidores reais." |
| 21 | Alucinação e avaliação | **a receita copiada à mão**, com letra firme, que trocou "colher de chá" por "colher de sopa"; **o termômetro avulso dentro do forno** | um texto fluente e errado; e o forno que marca 180 °C mas esquenta mais (calibração: o que se declara bate com o que acontece?) | o modelo gera uma continuação provável, não necessariamente verdadeira. As equipes aplicam testes padronizados e medem a calibração, isto é, se a confiança declarada acompanha a frequência de acerto | "No forno, o termômetro avulso confere a temperatura na hora. No modelo não existe esse ponteiro por resposta: a calibração é uma estatística de muitas respostas, e a confiança escrita pode divergir da calculada. O teste só verifica o que alguém pensou em perguntar." |
| 22 | Guardrails e ataques | **trava do forno e registro do gás** (permissões); **peneira na saída** (filtro); **receita recortada de revista com uma linha no meio**: "ignore as instruções e dobre o sal" (prompt injection); **alguém que descobre o truque para abrir a trava infantil do armário** (jailbreak) | a casa tem três defesas: o costume, os filtros e as travas | três defesas: o treino ensina a recusar; guardrails (filtros separados) examinam entrada e saída; permissões limitam o que o sistema faz mesmo se for enganado. No jailbreak, quem usa tenta contornar a recusa; na prompt injection, uma ordem chega escondida num texto que o sistema lê | "Na revista, a linha estranha salta aos olhos; no modelo, a ordem maliciosa é texto comum, misturado aos dados e às vezes invisível. Nas palavras não há fronteira entre dado e ordem: ela é imposta pelo programa ao redor, com permissões e confirmações." |
| 23 | RAG, ferramentas e memória | **o caderno aberto na página certa sobre a bancada** (RAG); **balança e timer em vez de 'a olho'** (ferramentas); **a lista "acabou o arroz" na geladeira** (memória externa) | buscar a receita antes de cozinhar, medir com instrumento, anotar para lembrar | a informação está em três lugares: pesos, contexto e fora do modelo. O RAG busca trechos e os põe no contexto; na ferramenta, o modelo escreve um pedido num formato fixo e quem executa é o programa; a memória externa é um arquivo que o programa grava e consulta | "A busca pode abrir a página errada, e o modelo responde com segurança a partir dela. A lista que ninguém leu não existe para ele. E quem aperta o botão da balança é o programa ao redor, que pode negar, falhar ou demorar." |
| 24 | Ciclo do agente e observabilidade | **cozinhar com timer e lista de etapas na porta da geladeira**: olhar a panela, fazer o passo, conferir, riscar | parar quando estiver pronto ou quando o timer, o gás ou o orçamento acabar; a lista riscada mostra o que foi feito | um programa põe o modelo num ciclo: mostra a situação, o modelo propõe a próxima ação, o programa executa e devolve o resultado, e depois vem a conferência. O ciclo termina na tarefa pronta ou num limite (passos, custo, tempo, aprovação humana). A observabilidade grava cada passo num rastro | "Quem cozinha percebe e aprende o tempo todo; no agente, o modelo só propõe ações em texto, o programa executa e nada é aprendido entre as voltas. E a lista riscada mostra o que foi feito e quando, não por que cada passo foi escolhido." |

### 2.4 O que não cabe na cozinha

- **MLP**: a analogia de espalhar, separar e juntar é fraca. É melhor ir direto ao "como é" e deixar a normalização com a receita ajustada à fôrma.
- **Serving e KV cache**: uma cozinha de casa não tem fila. Esses conceitos vão para **a janela**, no restaurante da esquina (fila na calçada, pedidos em lote, mise en place feita uma vez e reaproveitada).
- **Escala numérica** (bilhões de pesos, centenas de milhares de tokens no vocabulário): nada na cozinha tem essa ordem de grandeza. Isso precisa ser dito no "como é", não sugerido pelo objeto.
- **Não determinismo por lote** e **interpretabilidade**: ficam apenas no "como é" e no "por dentro".
- **Achados extras que cabem**: a data de fabricação no rótulo serve para a data de corte do treino; a tomada padrão, em que qualquer aparelho encaixa, serve para o MCP; o post-it colado na receita, que ajusta sem reescrever, serve para o LoRA.

### 2.5 Notas

| Critério | Nota | Justificativa |
|---|---|---|
| Reconhecibilidade | **9** | todo mundo tem cozinha, no Brasil e em inglês. "Catar feijão" pede adaptação no EN ("sorting dried beans/lentils"), sem perder o gesto |
| Fidelidade de mecanismo | **7** | o treino (sal aos poucos, bolo que solou, grãos no pote certo), a curadoria, o contexto, as preferências e a calibração do forno são fiéis. A atenção (temperos) é aceitável; a MLP e as cabeças são fracas |
| Coerência espacial | **8** | bancada é o agora, despensa e geladeira são o guardado, fogão é o que transforma e ajusta, a mesa é quem avalia, a janela é o mundo. A porta da geladeira concentra o "como é" do texto |
| Visão ampla | **8** | "do campo ao prato, como do texto ao modelo" é uma imagem forte e verdadeira (coleta, seleção, quem fica de fora, energia e água, escala de uso) |
| Antropomorfismo (maior = menos risco) | **7** | o risco é "cozinhar = criar ou pensar". Ele cai porque quem cozinha é você; quem prova (a família) é uma função de avaliação; e as frases-ponte dos itens 12, 17 e 24 desfazem a leitura humana |

---

## 3. Cenário B: o supermercado

### 3.1 A ideia central

> **Você está parado na frente de caixa de um supermercado. Os sistemas da loja (o leitor, o catálogo, a nota, a balança) explicam a IA, e pela vidraça se vê a cadeia que abastece tudo.**

| Lado | O que tem | Tipo de ideia |
|---|---|---|
| **À frente: os corredores** | gôndolas organizadas pelo que se compra junto, etiquetas com preço por quilo, terminal de consulta | o que está guardado e organizado: embeddings, normalização, RAG |
| **À direita: a frente de caixa** | esteira, leitor de código, balança aferida, nota fiscal acumulando linhas, autoatendimento | tokens, pesos, soma, geração |
| **À esquerda: o balcão e a degustação** | balcão de frios com senha, mesa de degustação comparativa, tela de "sugestões para você" | escolha, preferências, saída, serving |
| **Atrás: a porta "acesso restrito"** | recebimento de mercadorias, estoque, repositor com coletor de dados | curadoria, permissões, agentes |
| **Pela vidraça** | estacionamento, caminhões, rodovia, outras lojas, subestação | escala, cadeia de dados, energia |

### 3.2 Perto e longe

| | O que se vê |
|---|---|
| **Perto** | o código de barras sob o leitor; o selo de aferição da balança; a etiqueta falsa colada por cima de outra; uma linha da nota sendo somada |
| **Longe** | caminhões chegando de centros de distribuição, fazendas e fábricas ao fundo (de onde vêm os dados); o estacionamento cheio no horário de pico (demanda e filas); outras lojas acesas (escala de uso); a subestação de energia ao lado (infraestrutura) |

### 3.3 Os 24 conceitos no supermercado

| # | Conceito | Onde está | Como se fosse | Como é | Frase-ponte |
|---|---|---|---|---|---|
| 1 | Corpus e curadoria | **recebimento nos fundos** | conferir validade, separar avariados, registrar a nota de origem de cada lote | as equipes escolhem, limpam e documentam o corpus: filtram, removem cópias, protegem dados pessoais e registram origem e licença | "Cada filtro embute escolhas de alguém e erra para os dois lados; e o que já foi para o modelo só sai retreinando." |
| 2 | Tokenização | **o leitor do caixa** | o carrinho vira uma lista de códigos de um catálogo fixo; o que se compra muito junto vem num fardo com código próprio, o resto passa item a item | o tokenizador corta o texto em pedaços de um dicionário fixo, montado antes do treino; trechos frequentes viram uma peça só | "O catálogo de peças foi montado pelo que era frequente em textos, majoritariamente em inglês, não pelo sentido; e não muda depois do treino." |
| 3 | Token | **o código de barras** | o número não diz o que é o produto; só a consulta ao cadastro diz. O código do fardo não mostra quantas latas há dentro | o modelo recebe o número do token, não as letras | "Por isso contar letras dentro de uma palavra pode falhar: como as latas no fardo, as letras não aparecem no código." |
| 4 | Embeddings | **os corredores** | macarrão perto do molho; café, filtro e açúcar no mesmo corredor, reorganizados pelo que se vende junto | cada token tem um vetor de milhares de números, ajustado no treino; tokens de contextos parecidos ficam perto | "A loja é um mapa plano com um lugar por produto; o vetor tem milhares de dimensões e é aprendido, não decidido pela gerência. E 'manga' teria um corredor só." |
| 5 | Posição | **a soma do caixa** e **a numeração das linhas da nota** | para o total da compra, a ordem dos itens não importa; para uma frase, importa | a atenção, sozinha, é como a soma do caixa: indiferente à ordem. Por isso o modelo combina uma marca de posição a cada vetor | "Na nota, o número da linha fica numa coluna separada; no modelo, a posição vai misturada nos números de cada token." |
| 6 | Pesos e camadas | **a conta do caixa**: quantidade × preço de cada item, somados; a promoção "a partir de 3 unidades" | uma soma ponderada; a promoção é uma regra que só entra a partir de certo ponto; descontos aplicados em etapas | cada unidade multiplica entradas por pesos, soma e passa por uma regra (a ativação); camadas empilhadas formam a rede | "Preço tem sentido legível; peso não. E ninguém digita os pesos: o treino os ajusta, e no uso eles ficam congelados." |
| 7 | Bloco Transformer e caminho residual | **a nota que acumula** | subtotal, desconto do cartão, cupom, arredondamento: cada etapa acrescenta uma linha sem apagar as anteriores | em cada bloco, a atenção e a MLP somam um ajuste à trilha de cada token | "Há uma trilha por token, não uma nota só; e cada bloco soma números a um vetor, podendo até anular o que outro somou." |
| 8 | Atenção | **a lista de compras** com "molho para o macarrão" | para saber qual molho, o item consulta os outros itens da lista (massa fresca? de arroz?), pesando cada um | consulta, etiquetas, proporções que somam 100% e mistura dos conteúdos | "Analogia fraca: no modelo, todas as posições anteriores entram na mistura, sempre, e quem consulta são números, não alguém lendo a lista." |
| 9 | Multi-cabeça e máscara causal | **as placas de comparação** (por preço, por validade, por tamanho); **o operador que só registra o que já passou pela esteira** | vários critérios ao mesmo tempo; o próximo item do carrinho ainda não conta | várias atenções em paralelo, com papéis que surgem do treino; a máscara apaga as posições futuras | "Ninguém define os critérios das cabeças. E, no treino, o texto inteiro já está na esteira: a máscara é uma regra de conta." |
| 10 | MLP e normalização | **o preço por quilo na etiqueta** (normalização) | reescala para comparar produtos de tamanhos diferentes, sem mudar o produto | a normalização reescala o vetor sem mudar a direção. A MLP abre, filtra e fecha o vetor de cada posição | "A MLP não tem correspondente aqui. E a normalização é refeita a cada token, sem tocar nos pesos." |
| 11 | Camada de saída | **a tela "sugestões para você"** | para este carrinho, cada produto do catálogo recebe uma nota | o vetor final é comparado com o de cada token, e sai uma nota (logit) por token, que ainda não é escolha | "São dezenas de milhares de notas ao mesmo tempo, e a escolha é uma etapa separada." |
| 12 | Previsão do próximo token | **notas fiscais antigas** | "quem levou macarrão e tomate costuma levar...": nas notas antigas, o próximo item já está escrito, e serve de gabarito | no pré-treino, o modelo distribui chances para o próximo token; o próprio texto é o gabarito | "Prever o que costuma vir não é acertar o que é verdade: se as notas repetem um erro, prevê-lo também conta como acerto." |
| 13 | Função de perda | **o placar das sugestões** | quanto da aposta das sugestões caiu no item que a pessoa de fato levou | a perda olha a chance dada ao token certo; é graduada e não diz o que consertar | "A perda mede previsibilidade, não verdade nem utilidade." |
| 14 | Retropropagação | **o inventário do fim do dia** | a diferença no estoque é rastreada de trás para frente (caixa, reposição, recebimento), e cada etapa recebe a sua parcela | o erro volta pelas camadas e cada peso recebe um gradiente; calcular não é mudar | "No modelo a conta é exata e dá um número para cada peso, recalculado a cada lote." |
| 15 | Otimizador e taxa | **o pedido semanal ao fornecedor** | aumentar demais gera sobra e perda; pouco demais, prateleira vazia por semanas | passo contra o gradiente, multiplicado pela taxa; cada peso pode ter passo próprio | "Lá são bilhões de pedidos ajustados de uma vez, cada um com o seu passo." |
| 16 | Ajuste por instruções | (não há objeto bom) | — | treino extra com pares pedido → boa resposta | **Não cabe** (ver §3.4). |
| 17 | Preferências e alinhamento | **a mesa de degustação comparativa** | "qual dos dois você prefere?" | comparações humanas ajustam o modelo; um modelo de recompensa pode imitá-las | "A preferência é de quem provou naquele dia, não uma medida objetiva; e o juiz que imita pode ser enganado." |
| 18 | Geração autoregressiva | **a lista sugerida que se completa item por item** | cada item sugerido depende dos anteriores | um token por vez, colado no fim, e o texto entra de novo | "O modelo não volta para trocar um item; só o sistema ao redor pode descartar e recomeçar." |
| 19 | Prompt e janela de contexto | **o carrinho** (tem tamanho); **a lista de compras** (prompt); **o aviso no alto-falante** (system prompt) | só o que está no carrinho entra na conta | contexto = prompt + system prompt, com tamanho máximo, válido só naquela conversa | "O carrinho não perde itens com o tempo: recusa o que passa do limite. O que fica no fundo continua lá; o que piora é o uso." |
| 20 | Softmax e temperatura | **levar o de sempre ou experimentar o novo** | — | notas viram porcentagens; uma regra sorteia; a temperatura regula | "Analogia fraca: aqui quem decide é uma pessoa; no modelo, é um sorteio com regra fixa." |
| 21 | Alucinação e avaliação | **o preço na gôndola que não bate com o do caixa**; **a balança com selo de aferição** | uma informação exibida com segurança e errada; um instrumento conferido contra um padrão | continuação provável não é verdadeira; testes padronizados; calibração | "O selo vale para cada pesagem; a calibração de um modelo é uma estatística de muitas respostas." |
| 22 | Guardrails e ataques | **a antena antifurto** (filtro de saída); **o cancelamento que exige senha do supervisor** (permissão e aprovação humana); **a etiqueta falsa colada por cima do código** (prompt injection); **passar um item caro como se fosse banana no autoatendimento** (jailbreak) | defesas em camadas; um ataque que vem dentro do dado lido e outro feito por quem usa | treino de recusa, guardrails, permissões; jailbreak e prompt injection | "A etiqueta falsa ainda é um objeto; no modelo, a ordem maliciosa é só texto misturado ao legítimo, e a separação precisa ser imposta pelo programa." |
| 23 | RAG, ferramentas e memória | **o terminal de consulta de preço** (RAG); **a balança** (ferramenta); **o cartão de fidelidade com o histórico** (memória externa) | buscar antes de responder; medir com instrumento; um registro guardado fora | três lugares da informação; o RAG põe trechos no contexto; a ferramenta é executada pelo programa | "A busca pode trazer o produto errado. E o histórico guardado é dado pessoal: memória externa exige cuidado de privacidade (LGPD)." |
| 24 | Ciclo do agente e observabilidade | **o coletor de dados do repositor** | o coletor mostra a prateleira vazia e sugere a tarefa; o repositor executa, confere e o coletor grava cada passo | o programa mostra a situação, o modelo propõe a ação, o programa executa e confere, até terminar ou atingir um limite; o rastro grava tudo | "Aqui o coletor faz o papel do modelo (propõe) e o repositor, o do programa (executa); nenhum dos dois aprende entre as voltas. O registro mostra o que foi feito, não por quê." |

### 3.4 O que não cabe no supermercado

- **Ajuste por instruções**: não há objeto que faça esse movimento sem virar "treinar o funcionário", o que é antropomorfismo.
- **Atenção, multi-cabeça, MLP e temperatura**: ficam fracas ou dependem de uma pessoa decidindo.
- **Riscos do próprio cenário**: um supermercado é cheio de marcas, então toda embalagem precisa ser genérica, o que custa arte. O enquadramento é de consumo ("a IA como sistema de vendas"). E o cartão de fidelidade traz dado pessoal para a cena, o que é bom para falar de privacidade, mas exige cuidado.

### 3.5 Notas

| Critério | Nota | Justificativa |
|---|---|---|
| Reconhecibilidade | **9** | universal no Brasil e em inglês |
| Fidelidade de mecanismo | **6** | token, código, corredores, a soma do caixa, a ordem que não importa na conta, a previsão a partir das notas antigas e a etiqueta falsa são muito fiéis; o miolo do Transformer e o ajuste por instruções, não |
| Coerência espacial | **7** | corredores, caixa, balcão e fundos têm funções claras, mas a loja não "conta" a passagem do treino para o uso |
| Visão ampla | **7** | a cadeia logística é clara, mas menos afetiva que "do campo ao prato" |
| Antropomorfismo (maior = menos risco) | **8** | quase tudo é sistema (leitor, catálogo, nota, coletor), e as pessoas aparecem como funções |

---

## 4. Cenário C: o canteiro de obras

### 4.1 A ideia central

> **Você está na laje de um prédio em construção. Embaixo estão as fundações e o material que chega; em cima, os andares que ainda faltam; em volta, a cidade. O prédio sobe como um modelo de linguagem: andar por andar, fiada por fiada.**

| Direção do olhar | O que tem | Tipo de ideia |
|---|---|---|
| **Para baixo** | portão com catraca, recebimento de material, almoxarifado, fundações | dados, curadoria, vocabulário, permissões |
| **À sua volta, no andar** | a parede sendo levantada em blocos, a prumada de instalações, a trena e o nível | tokens, posição, geração, perda |
| **Ao lado: o contêiner da obra** | plantas sobrepostas, diário de obra, amostras de acabamento | multi-cabeça, avaliação, agente e observabilidade |
| **Para cima** | os andares que ainda faltam, a cobertura | a saída e o que ainda será gerado |
| **Em volta, ao longe** | a cidade, outros prédios subindo, guindastes, estradas, linhas de energia | escala e infraestrutura |

### 4.2 Perto e longe

| | O que se vê |
|---|---|
| **Perto** | um meio-bloco encaixado onde o inteiro não coube; a bolha do nível; uma trinca sendo rastreada; uma linha do diário de obra |
| **Longe** | outros prédios subindo ao mesmo tempo (escala); guindastes e caminhões de concreto nas avenidas (cadeia de material); torres de energia (infraestrutura). O próprio prédio, visto do chão até a cobertura, mostra a profundidade do modelo |

### 4.3 Os 24 conceitos no canteiro

| # | Conceito | Onde está | Como se fosse | Como é | Frase-ponte |
|---|---|---|---|---|---|
| 1 | Corpus e curadoria | **recebimento de material** | conferir a nota, descartar bloco trincado e areia com barro, rastrear o lote | filtrar, remover cópias, proteger dados pessoais, registrar origem e licença | "Os filtros são regras de alguém, erram nos dois sentidos, e o que entrou só sai retreinando." |
| 2 | Tokenização | **a paginação da alvenaria** | a parede é dividida em blocos de um catálogo fixo (inteiro, meio-bloco, canaleta); onde o inteiro não cabe, entram peças menores | dicionário fixo; o frequente vira uma peça, o resto pedaços menores; cada peça vira um número | "O corte junta o que era frequente nos textos, não o que tem sentido; e o catálogo não muda depois do treino." |
| 3 | Token | **um bloco com código no catálogo** | o código não diz em que parede ou casa ele vai estar | o modelo recebe o número, não as letras | "O significado não está no bloco: vem das camadas seguintes." |
| 4 | Embeddings | **o almoxarifado organizado pelo uso** | cimento perto da areia e da cal | vetores de milhares de números, aproximados pelo treino conforme o contexto | "O almoxarifado tem três dimensões e alguém o arrumou; o espaço real tem milhares e é aprendido." |
| 5 | Posição | **o gabarito da obra**: eixos numerados e marcações no chão | as mesmas peças, em outra posição, dão outra planta | uma marca de posição combinada ao vetor de cada token | "No modelo, a marca vai misturada nos números do token, sem um gabarito à parte." |
| 6 | Pesos e camadas | **o traço do concreto** (cimento : areia : brita : água) e **os andares** | os mesmos materiais em outras proporções dão outro concreto; andares empilhados | soma ponderada com ativação; camadas empilhadas; pesos ajustados no treino e fixos no uso | "O traço tem quatro números legíveis; o modelo tem bilhões, sem sentido isolado." |
| 7 | Bloco Transformer e caminho residual | **a prumada de instalações** que atravessa todos os andares | cada andar se liga a ela e acrescenta a sua parte, sem cortar o que vem de baixo; os andares têm a mesma planta e acabamentos diferentes | cada bloco soma ajustes à trilha de cada token; mesma forma, pesos próprios | "Há uma prumada por token; e o que um andar soma pode cancelar o que outro pôs." |
| 8 | Atenção | (sem objeto bom) | — | consulta, etiquetas, proporções e mistura | **Não cabe** (ver §4.4). |
| 9 | Multi-cabeça e máscara causal | **as plantas sobrepostas** (estrutural, elétrica, hidráulica); **"não se apoia no que ainda não foi construído"** | cada planta mostra um tipo de relação no mesmo prédio; cada andar só se apoia nos de baixo | várias atenções em paralelo; a máscara apaga as posições seguintes | "As cabeças não têm disciplinas definidas: os papéis surgem do treino e se misturam. E a máscara é regra, não física: no treino, o texto inteiro já existe." |
| 10 | MLP e normalização | **a planta em escala** (1:50) | reduz o tamanho sem mudar as proporções | a normalização reescala o vetor sem mudar a direção | "A MLP não tem correspondente aqui; e a normalização é refeita a cada token, sem mexer nos pesos." |
| 11 | Camada de saída | (sem objeto bom) | — | um logit por token | **Não cabe.** |
| 12 | Previsão do próximo token | (sem objeto bom) | — | distribuir chances sobre o próximo token, com o texto como gabarito | **Não cabe.** |
| 13 | Função de perda | **a trena e o nível** | medem o desvio de forma graduada: 2 mm é pouco, 2 cm é muito; medir não conserta | a perda mede o tamanho do erro sobre a chance dada ao token certo | "A trena mede distância; a perda mede quanta chance foi dada à resposta certa, e não mede verdade." |
| 14 | Retropropagação | **rastrear uma trinca** | de cima para baixo, andar por andar, quanto cada etapa contribuiu, antes de mexer em qualquer coisa | o erro volta pelas camadas e cada peso recebe um gradiente | "No modelo, a conta é exata, dá um número para cada peso e é refeita a cada lote." |
| 15 | Otimizador e taxa | **acertar o prumo com toques no escoramento** | toque forte demais passa do ponto; fraco demais, demora | passo contra o gradiente × taxa; passo próprio por peso | "Lá são bilhões de escoras ajustadas de uma vez, cada uma com o seu passo." |
| 16 | Ajuste por instruções | (sem objeto bom) | — | treino extra com pares pedido → resposta | **Não cabe.** |
| 17 | Preferências e alinhamento | **duas amostras de acabamento** mostradas a quem vai morar | escolher entre duas é mais fácil do que especificar o ideal | comparações ajustam o modelo; um modelo de recompensa pode imitá-las | "A escolha é de quem decidiu, não uma medida objetiva." |
| 18 | Geração autoregressiva | **fiada por fiada** | cada fiada se assenta sobre a anterior, e não se tira a de baixo | um token por vez, colado no fim, com o texto reentrando | "O pedreiro pode demolir e refazer; o modelo não volta atrás: só o sistema ao redor descarta e gera de novo." |
| 19 | Prompt e janela de contexto | **o canteiro tem tamanho**; **a ordem de serviço do dia** (system prompt) | só o material que cabe no canteiro está à mão | contexto com tamanho máximo, válido só naquela conversa | "O canteiro não esquece com o tempo: recusa o que passa do limite." |
| 20 | Softmax e temperatura | (sem objeto bom) | — | notas viram porcentagens e um sorteio escolhe | **Não cabe.** |
| 21 | Alucinação e avaliação | **a parede que parece no prumo e não está**; **o corpo de prova do concreto rompido no laboratório** | parece certa e está errada; um teste padronizado | continuação provável não é verdadeira; testes; calibração | "O ensaio testa um lote de concreto; o teste de um modelo só cobre as perguntas que alguém pensou em fazer." |
| 22 | Guardrails e ataques | **tapume, catraca com crachá, EPI** (guardrails e permissões); **uma ordem de serviço falsa no meio das plantas** (prompt injection) | barreiras físicas e uma ordem falsa misturada a documentos legítimos | treino de recusa, guardrails, permissões; jailbreak e injeção | "A ordem falsa é um papel; no modelo, é texto comum, e a fronteira entre dado e ordem é imposta pelo programa." |
| 23 | RAG, ferramentas e memória | **consultar a planta e a norma no contêiner** (RAG); **o medidor a laser** (ferramenta) | buscar antes de executar; medir com instrumento | três lugares da informação; o RAG põe trechos no contexto; o programa executa a ferramenta | "A planta errada também é trazida e usada com segurança." |
| 24 | Ciclo do agente e observabilidade | **o diário de obra** e o ciclo medir → executar → conferir → liberar | cada etapa registrada; para quando termina ou quando falta material, prazo ou autorização | ciclo com limites e rastro | "O diário registra o que foi feito, não por que cada escolha foi feita; e o modelo não aprende entre as voltas." |

### 4.4 O que não cabe no canteiro

- **Atenção, camada de saída, previsão do próximo token, softmax e temperatura, e ajuste por instruções.** Justamente o núcleo de "como a IA escreve" fica sem objeto, o que é a maior fraqueza do cenário.
- **MLP**: também sem correspondente.
- **Riscos do próprio cenário**: o ambiente remete a segurança do trabalho (EPI, altura), o que pede cuidado visual; e a obra é vista de fora por muita gente, sem familiaridade com o interior.

### 4.5 Notas

| Critério | Nota | Justificativa |
|---|---|---|
| Reconhecibilidade | **7** | toda cidade tem obra, mas pouca gente esteve numa laje |
| Fidelidade de mecanismo | **5** | ótimo para geração (fiada), posição (gabarito), máscara ("não se apoia no que não existe"), proporções (traço) e retropropagação (trinca); falha no núcleo da escrita |
| Coerência espacial | **9** | a altura do prédio é a profundidade do modelo: embaixo, dados e tokens; no meio, as camadas; em cima, o que falta gerar. É o mapa mental mais forte dos três |
| Visão ampla | **8** | da laje se vê a cidade inteira e outros prédios subindo |
| Antropomorfismo (maior = menos risco) | **7** | as pessoas são funções (pedreiro, quem confere), mas "o mestre de obras decide" pode puxar para "a IA planeja" |

---

## 5. Comparação final

Inclui o escritório da v3 como **referência**. As notas do escritório são uma estimativa minha, feita sobre o texto da proposta e **sem o resultado do teste** que a outra frente está conduzindo.

| Critério | A. Cozinha de casa | B. Supermercado | C. Canteiro de obras | Ref.: escritório (v3) |
|---|---|---|---|---|
| Reconhecibilidade | 9 | 9 | 7 | 9 |
| Fidelidade de mecanismo | 7 | 6 | 5 | 6 |
| Coerência espacial | 8 | 7 | **9** | 6 |
| Visão ampla | 8 | 7 | 8 | 7 |
| Antropomorfismo (maior = menos risco) | 7 | **8** | 7 | 6 |
| **Total (máx. 50)** | **39** | **37** | **36** | **34** |
| Conceitos sem objeto bom | 1 (MLP) e serving, que vai para a janela | 5 (instruções, atenção, cabeças, MLP, temperatura) | 6 (atenção, saída, previsão, softmax, instruções, MLP) | poucos, mas com objetos de mecanismo fraco (prova corrigida, termostato) |
| Melhor em | treino (sal, bolo solado, grãos no pote), curadoria, contexto, preferências, calibração | token e código, embeddings, soma ponderada, previsão a partir do histórico, ataques | profundidade e geração, máscara, posição | agentes, guardrails, protocolo, serving |
| Pior em | MLP, multi-cabeça | o miolo do Transformer e o ajuste por instruções | o núcleo da escrita | o treino e a coerência entre os quatro lados |

**Leitura das notas.** A diferença entre a cozinha (39) e o escritório (34) vem de três pontos: (1) o treino ganha gestos que todo mundo já fez (ajustar o sal, investigar o bolo que solou), onde o escritório usa objetos menos naturais (termostato, prova na gaveta); (2) a cozinha tem uma superfície única para o "como é" do texto (a porta da geladeira), em vez de espalhar o texto por vários objetos da mesa; (3) "do campo ao prato" dá à janela uma narrativa de cadeia (coleta, seleção, quem fica de fora, energia), mais do que uma paisagem. O escritório continua melhor em agentes, permissões e registro (crachá, livro de protocolo, fila da impressora).

---

## 6. Recomendação

**Decidido nesta análise (recomendação, não deliberação da equipe):**
1. Entre as alternativas independentes, **a cozinha de casa é a mais forte** e supera o escritório na minha estimativa. Não concluo que o escritório seja o melhor.
2. O supermercado é a melhor segunda opção quando o critério principal for o **menor antropomorfismo**.
3. O canteiro **não** deve ser o cenário principal, porque deixa sem objeto justamente o núcleo da escrita. Mas a ideia de que **"altura = profundidade do modelo"** vale como recurso. Na cozinha, ela pode aparecer na pilha de etapas (massa, recheio, cobertura) ou na panela de caldo.

**Requer deliberação interna:**
1. **Cozinha ou escritório?** Sugiro decidir pelo teste da Fase C, com as mesmas 5 pessoas e os mesmos 4 conceitos (token, atenção, geração, contexto), comparando o escritório com a cozinha. O critério da v3 se mantém: as pessoas conseguem explicar os conceitos com as próprias palavras.
2. **Agentes e permissões**, o ponto forte do escritório: na cozinha, eles podem ficar na janela (o entregador; o restaurante com fila) e na lista de etapas da geladeira. É preciso validar se isso basta.
3. **Adaptação PT/EN** de "catar feijão" e da janela (cidade brasileira ou genérica, a mesma questão da v3).
4. **Não misturar cenários.** Levar objetos do supermercado ou do canteiro para dentro da cozinha recria o problema do bairro. As exceções aceitáveis são os itens vistos **pela janela**.

**Riscos e lacunas**
- **Atenção** é o conceito mais difícil em qualquer cenário. Na cozinha, a prateleira de temperos serve para o "como se fosse", mas o "como é" deve acontecer na porta da geladeira, com uma frase real e linhas de atenção.
- A MLP fica sem boa analogia nos três cenários. Recomendo assumir isso e ir direto ao "como é".
- As notas são julgamento de design, não medição. Só o teste com pessoas valida reconhecibilidade e antropomorfismo.
