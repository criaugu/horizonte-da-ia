# Decisões das analogias ("como se fosse") — O Horizonte da IA

**Data:** 22/10/2026 · **Origem:** página "Analogias do Horizonte" (https://claude.ai/artifact/J1HoBn1PiEdL9YhpyX4Mc2), preenchida pelo usuário · **Estado:** aplicado em `data/worlds/*.json`

## Resumo

- O roteirista testou as 64 analogias dos 10 mundos com um critério novo: a comparação precisa ser verdadeira para o próprio objeto (um rio não traz livros). Os relatórios estão em `auditoria/horizonte/analogias-mundos-1-4.md`, `analogias-mundos-5-7.md` e `analogias-mundos-8-10.md`.
- 27 passaram e ficaram como estavam. 37 foram decididas pelo usuário: 15 com escolha explícita, 19 pela opção recomendada (item sem escolha), 3 mantidos como estavam; 16 tiveram a redação ajustada a partir da nota do usuário.
- Desenhos novos: a foto borrada (dados pessoais) e o copo do refil (KV cache), em `src/game/js/60e-sprites-analogias.js`.
- Nomes novos: "A foto borrada" (era "O triturador"), "O copo do refil" (era "A cozinha do servidor"), "O detector" (era "O porteiro").

## Decisão por elemento

### Mundo 1: O vale dos dados

#### A peneira (`curadoria`) — ajuste · opção A

- **Nota do usuário:** Gostei da A, mas use termos mais comuns. A malha, os grumos, não são termos muito utilizados
- **Como foi aplicado:** "Malha" e "grumos" viraram "furinhos" e "carocinhos".
- **Como se fosse (PT):** É como peneirar farinha para um bolo: o que passa pelos furinhos vai para a massa, e os carocinhos e as sujeirinhas ficam na peneira; quanto mais fina a peneira, mais coisa fica de fora.
- **Onde a comparação para (PT):** Diferente da peneira, que separa só pelo tamanho, cada filtro do corpus usa um critério que alguém escolheu, como o que conta como repetido, ruim ou pessoal, e erra para os dois lados: joga fora texto bom e deixa passar o que devia sair.
- **As if (EN):** It is like sifting flour for a cake: what goes through the little holes goes into the batter, and the lumps and specks stay in the sieve; the finer the sieve, the more gets left out.
- **Where the comparison stops (EN):** Unlike a sieve, which sorts only by size, each corpus filter uses a criterion someone chose, such as what counts as repeated, poor or personal, and it errs both ways: it throws out good text and lets through what should have gone.

#### Os repetidos (`repetidos`) — ajuste · opção A (recomendada; sem escolha explícita)

- **Nota do usuário:** Bordão não é uma palavra muito utilizada, use outro termo.
- **Como foi aplicado:** "Bordão" virou "música chiclete" na analogia e na ponte. O rótulo do laboratório da peneira também mudou ("A frase repetida demais").
- **Como se fosse (PT):** É como ouvir a mesma música chiclete mil vezes: ela gruda na cabeça.
- **Onde a comparação para (PT):** Diferente de uma pessoa, que enjoa da música, você não enjoa nem escolhe: no treino, cada repetição vai ser mais um ajuste na mesma direção, e o que se repete demais pode sair igualzinho numa resposta sua.
- **As if (EN):** It is like hearing the same catchy song a thousand times: it gets stuck in your head.
- **Where the comparison stops (EN):** Unlike a person, who gets sick of the song, you neither tire of it nor choose: in training, each repeat will be one more nudge in the same direction, and whatever repeats too much may come out word for word in one of your answers.

#### A foto borrada (`privacidade`) — troca · opção B

- **Como foi aplicado:** Nome novo: "A foto borrada"; desenho novo.
- **Como se fosse (PT):** É como borrar o rosto das pessoas e a placa do carro antes de postar uma foto: a foto continua servindo, mas fica difícil saber quem está nela.
- **Onde a comparação para (PT):** Diferente da foto, em que você vê cada rosto que borrou, aqui um programa procura nomes, telefones e documentos em bilhões de páginas e deixa escapar alguns; o que escapa pode ser memorizado e reaparecer numa resposta.
- **As if (EN):** It is like blurring people's faces and the number plate before posting a photo: the picture is still useful, but it is hard to tell who is in it.
- **Where the comparison stops (EN):** Unlike the photo, where you can see every face you blurred, here a program hunts for names, phone numbers and IDs across billions of pages and misses some; whatever slips through may be memorised and resurface in an answer.

#### Os dados sintéticos (`sinteticos`) — troca · opção A

- **Nota do usuário:** Muito jovens não sabe o que é uma Xerox. Acho que aqui podemos até trazer algo descontraído com a geração mais nova.
- **Como foi aplicado:** A xerox virou o meme printado e repostado: mesmo mecanismo (cópia de cópia perde detalhe), mais próximo de quem é jovem.
- **Como se fosse (PT):** É como um meme que foi printado e repostado mil vezes: cada print herda os borrões do anterior, e os detalhes mais finos, como as letras pequenas, são os primeiros a sumir.
- **Onde a comparação para (PT):** Diferente do meme, que só piora, texto gerado por outro modelo pode ajudar, se for conferido e misturado a texto escrito por pessoas; o risco está em treinar, rodada após rodada, só com ele.
- **As if (EN):** It is like a meme that has been screenshotted and reposted a thousand times: each screenshot inherits the blur of the one before, and the finest details, like small text, are the first to go.
- **Where the comparison stops (EN):** Unlike the meme, which only gets worse, text generated by another model can help if it is checked and mixed with text written by people; the risk lies in training on it alone, round after round.

#### Os vários tipos de dado (`multimodal`) — troca · opção B

- **Nota do usuário:** Acho que podemos usar a analogia de uma criptomoeda única. Algo como se o Bitcoin fosse a moeda universal e aí seguir a proposta da compra, você compra com dólar, euro, pesos e no final tudo é Bitcoin. Veja se faz sentido.
- **Como foi aplicado:** A sugestão do Bitcoin como moeda universal não entrou: o Bitcoin não é de fato uma moeda universal, então a imagem falharia no critério "verdadeira no próprio objeto". A casa de câmbio (opção B, a escolhida) já diz "tudo vira a mesma moeda". A ponte foi escrita para o câmbio, e o EN usa pesos como o PT.
- **Como se fosse (PT):** É como trocar dólares, euros e pesos numa casa de câmbio: cada moeda tem a sua cotação, mas tudo sai em reais, que cabem na mesma carteira.
- **Onde a comparação para (PT):** Diferente do câmbio, em que a cotação é exata, a conversão aqui perde detalhes: cada tipo de dado passa por um codificador próprio, também treinado, e o que ele não aprendeu a representar não chega até você.
- **As if (EN):** It is like changing dollars, euros and pesos at a bureau de change: each has its own rate, but it all comes out in one currency that fits in the same wallet.
- **Where the comparison stops (EN):** Unlike a bureau de change, where the rate is exact, the conversion here loses detail: each kind of data goes through its own encoder, which is also trained, and whatever it has not learned to represent never reaches you.

### Mundo 2: O mundo dos tokens

#### O tokenizador (`tokenizador`) — troca · opção A (recomendada; sem escolha explícita)

- **Nota do usuário:** Substitua só o "vira sempre", isso deveria virar um "geralmente".
- **Como foi aplicado:** "Vira sempre" virou "geralmente vira". Como o tokenizador corta sempre igual, a ponte passou a dizer isso: quem abrevia às vezes escreve por extenso, o tokenizador não.
- **Como se fosse (PT):** É como as abreviações de quem digita rápido no celular: “também” geralmente vira “tb”, “você” vira “vc”, “que” vira “q”.
- **Onde a comparação para (PT):** Diferente de quem abrevia, que às vezes escreve por extenso, o tokenizador corta o mesmo texto sempre do mesmo jeito; e não olha o sentido: corta pelo que foi frequente nos textos, e pode partir uma palavra onde ela não se divide, como “hondo”, do espanhol, em “h” + “ondo”.
- **As if (EN):** It is like the shorthand of someone texting fast: “because” usually becomes “bc”, “you” becomes “u”, “tomorrow” becomes “tmrw”.
- **Where the comparison stops (EN):** Unlike someone abbreviating, who sometimes writes words out in full, the tokenizer always cuts the same text the same way; and it ignores meaning: it cuts by what was frequent in its texts, and it can split a word where it has no natural break, like the Spanish “hondo” into “h” + “ondo”.

#### O token (`token`) — troca · opção A (recomendada; sem escolha explícita)

- **Como se fosse (PT):** É como o guarda-volumes: a mochila fica lá dentro, e você sai só com um número, que não mostra o que tem nela.
- **Onde a comparação para (PT):** Diferente do guarda-volumes, não há mochila para buscar depois: você só recebe o número, e o que vier a saber sobre as letras de cada pedaço terá de sair do treino; por isso contar os “r” de “arrastar” pode dar errado.
- **As if (EN):** It is like a cloakroom: the bag stays behind the counter, and you walk off with just a number, which does not show what is inside.
- **Where the comparison stops (EN):** Unlike a cloakroom, there is no bag to collect later: you only ever get the number, and whatever you come to know about each piece's letters will have to come from training; that is why counting the r's in “strawberry” can go wrong.

#### O vocabulário (`vocabulario`) — troca · opção A (recomendada; sem escolha explícita)

- **Nota do usuário:** Podemos incluir até expressões mais atuais ou gírias mais jovens: "Vamos embora" com "Vambora", "Você é louco" com "Seloko"
- **Como foi aplicado:** Entraram "vambora" e "seloko"; "em boa hora" > "embora" ficou como exemplo antigo. Em EN: gonna, dunno, goodbye.
- **Como se fosse (PT):** É como “vamos embora” ter virado “vambora”, “você é louco” ter virado “seloko” e, bem antes, “em boa hora” ter virado “embora”: de tanto aparecerem juntas, as partes acabaram virando uma só.
- **Onde a comparação para (PT):** Diferente da língua, que continua mudando com a fala, o vocabulário é montado uma vez só, contando pares nos textos, e depois congela: você nasce com ele e não o troca.
- **As if (EN):** It is like “going to” turning into “gonna”, “I don't know” into “dunno” and, long before, “God be with ye” into “goodbye”: used together so often, the parts ended up as one.
- **Where the comparison stops (EN):** Unlike a language, which keeps changing as people speak, the vocabulary is built only once, by counting pairs in the texts, and then frozen: you are born with it and never swap it.

#### O custo por idioma (`custo-idioma`) — troca · opção A (recomendada; sem escolha explícita)

- **Como se fosse (PT):** É como as linhas de ônibus de uma cidade: para os destinos mais procurados há linha direta; para os outros, você faz baldeação, e a viagem fica mais longa e, muitas vezes, mais cara.
- **Onde a comparação para (PT):** Diferente das linhas, que alguém traçou, ninguém montou o vocabulário para atender pior o português: ele só reflete os textos usados para montá-lo, em sua maioria em inglês; o efeito, porém, é real: mais pedaços custam mais e ocupam mais do que você lê de uma vez.
- **As if (EN):** It is like a city's bus network: the busiest destinations get a direct route; for the rest you change buses, and the trip takes more legs and often costs more.
- **Where the comparison stops (EN):** Unlike bus routes, which someone planned, nobody built the vocabulary to serve Portuguese worse: it simply mirrors the texts used to build it, mostly in English; the effect is real, though: more pieces cost more and take up more of what you can read at once.

#### A reserva em bytes (`bytes`) — ajuste · opção A

- **Como se fosse (PT):** É como montar com blocos de encaixe, tipo Lego: se falta a peça grande, você faz o mesmo formato juntando várias pecinhas pequenas.
- **Onde a comparação para (PT):** Diferente da caixa de blocos, as pecinhas aqui nunca acabam: os 256 bytes bastam para escrever qualquer texto; mas byte não é letra: um “ç” ocupa dois, um emoji comum ocupa quatro ou mais, e o que não está no vocabulário pode custar até um pedaço por byte.
- **As if (EN):** It is like building with LEGO-style bricks: if the big brick is missing, you make the same shape by joining several small ones.
- **Where the comparison stops (EN):** Unlike a box of bricks, the small pieces here never run out: 256 bytes are enough to write any text; but a byte is not a letter: a “ç” takes two, a typical emoji takes four or more, and anything missing from the vocabulary can cost up to one piece per byte.

### Mundo 3: O campo dos significados

#### O vetor de cada pedaço (`embedding`) — ajuste · opção A (recomendada; sem escolha explícita)

- **Como se fosse (PT):** É como mandar a sua localização pelo celular: em vez do nome da rua, vão dois números, a latitude e a longitude, que marcam um ponto exato no mapa.
- **Onde a comparação para (PT):** Diferente da sua localização, o lugar de cada pedaço não existe antes: as coordenadas, centenas ou milhares delas, e não duas, começam sorteadas, e é o treino que vai ajustá-las.
- **As if (EN):** It is like sharing your location from your phone: instead of a street name, it sends two numbers, latitude and longitude, that mark an exact spot on the map.
- **Where the comparison stops (EN):** Unlike your location, a piece's place does not exist beforehand: its coordinates, hundreds or thousands of them rather than two, start out random, and training is what will adjust them.

#### A marca de posição (`posicao`) — ajuste · opção B

- **Como se fosse (PT):** É como uma temporada de série lançada toda de uma vez: os episódios estão todos ali ao mesmo tempo, e só o número diz qual vem antes.
- **Onde a comparação para (PT):** Diferente do número do episódio, que fica no título, a marca não fica separada: ela se mistura aos números do próprio vetor, somada a eles ou aplicada como um giro.
- **As if (EN):** It is like a TV season released all at once: every episode is there at the same time, and only the number tells you which comes first.
- **Where the comparison stops (EN):** Unlike an episode number, which sits in the title, the mark is not kept apart: it blends into the vector's own numbers, either added to them or applied as a rotation.

### Mundo 4: A torre da atenção

#### A atenção (`atencao`) — ajuste · opção B

- **Nota do usuário:** Vamos trocar para "Diferente do que acontece quando se mistura as tintas, aqui você não tem uma quantidade exata." A segunda parte eu não entendi. O que saem de uma conta refeita? Seja específico.
- **Como foi aplicado:** A frase sugerida ("aqui você não tem uma quantidade exata") virou "não há uma quantidade fixa de cada cor", porque as proporções são números exatos, só que calculados na hora. A segunda parte agora diz de onde elas saem: da comparação entre o que a palavra procura e o que cada palavra anterior oferece.
- **Como se fosse (PT):** É como misturar tintas para chegar a um tom: você põe um pouco de cada lata, mais das cores parecidas com o tom que procura, e o copo da mistura tem tamanho fixo.
- **Onde a comparação para (PT):** Diferente de quando se misturam tintas, aqui não há uma quantidade fixa de cada cor: a parte de cada palavra é calculada na hora, comparando o que esta palavra procura com o que ela mesma e cada palavra anterior oferecem, e essa conta é refeita a cada frase nova. Todas entram com alguma parte, mesmo mínima.
- **As if (EN):** It is like mixing paints to get a shade: a little from each tin, more of the colours closest to the one you want, and the mixing cup has a fixed size.
- **Where the comparison stops (EN):** Unlike mixing paints, there is no fixed amount of each colour here: each word's share is worked out on the spot, by comparing what this word is looking for with what it and each earlier word offer, and that calculation is redone for every new sentence. They all get some share, however small.

#### As cabeças (`cabecas`) — troca · opção A

- **Nota do usuário:** Ao final da frase, inclua que isso transmite melhor a informação. E utilize a descrição do item B: "Diferente dos refletores focados em algum ponto, as cabeças não tem um foco: o que cada uma capta surge do treino, muitas captam quase o mesmo, e tudo é juntado num vetor só.
- **Como foi aplicado:** Entrou "mostra a cena melhor do que um refletor sozinho". A ponte usa a descrição da opção B adaptada aos refletores ("ninguém aponta as cabeças"), já que "as cabeças não têm um foco" seria impreciso: cada uma capta algo.
- **Como se fosse (PT):** É como iluminar um palco com vários refletores ao mesmo tempo: cada um, com a sua cor e o seu ângulo, destaca uma parte da cena, e as luzes se somam numa iluminação só, que mostra a cena melhor do que um refletor sozinho.
- **Onde a comparação para (PT):** Diferente dos refletores, que alguém aponta para um ponto, ninguém aponta as cabeças: o que cada uma capta surge do treino, muitas captam quase o mesmo, e tudo é juntado num vetor só.
- **As if (EN):** It is like lighting a stage with several spotlights at once: each one, with its own colour and angle, picks out part of the scene, and the beams add up into a single lighting that shows the scene better than one spotlight alone.
- **Where the comparison stops (EN):** Unlike spotlights, which someone aims at a spot, nobody aims the heads: what each one picks up emerges from training, many pick up almost the same thing, and it is all joined into a single vector.

#### A máscara (`mascara`) — troca · opção A (recomendada; sem escolha explícita)

- **Como se fosse (PT):** É como uma fila em que todos olham para a frente: cada pessoa vê quem está à frente dela e ninguém vê quem vem atrás, todos ao mesmo tempo.
- **Onde a comparação para (PT):** Diferente da fila, em que bastaria virar o pescoço, aqui o que vem depois já está ali e é escondido de propósito: as notas das palavras seguintes são apagadas, e a parte delas vira zero para você treinar a previsão sem ver a resposta.
- **As if (EN):** It is like a queue where everyone faces forward: each person sees who is ahead of them and nobody sees who is behind, all at the same time.
- **Where the comparison stops (EN):** Unlike a queue, where you could just turn around, here what comes next is already there and is hidden on purpose: the scores of later words are wiped out, so their share becomes zero so you practise predicting without seeing the answer.

#### Os andares (`camadas`) — troca · opção A (recomendada; sem escolha explícita)

- **Como se fosse (PT):** É como passar a mesma foto por vários filtros, um depois do outro: todos mexem em brilho, cor e contraste, cada um do seu jeito, e cada um trabalha sobre a foto como o anterior a deixou.
- **Onde a comparação para (PT):** Diferente dos filtros, que alguém escolhe olhando a foto, nenhum andar sabe o que está ajustando nem confere o resultado: a regulagem de cada um sai do treino.
- **As if (EN):** It is like running the same photo through several filters, one after another: they all adjust brightness, colour and contrast, each in its own way, and each works on the photo as the previous one left it.
- **Where the comparison stops (EN):** Unlike filters, which someone picks while looking at the photo, no floor knows what it is adjusting or checks the result: each floor's settings come from training.

### Mundo 5: A oficina dos neurônios

#### A oficina (MLP) (`mlp`) — ajuste · opção B

- **Como se fosse (PT):** É como passar as compras no caixa do mercado: cada produto passa sozinho pelo leitor, e o código dele faz aparecer o que está ligado a ele, como o preço e o nome.
- **Onde a comparação para (PT):** Diferente do caixa, que acha um cadastro exato para cada código, aqui muitos padrões vão acender em parte ao mesmo tempo e ficar sobrepostos nos mesmos neurônios.
- **As if (EN):** It is like going through a supermarket checkout: each item passes the scanner on its own, and its barcode brings up what is linked to it, such as the price and name.
- **Where the comparison stops (EN):** Unlike the checkout, which finds one exact record per barcode, here many patterns will light up partly at once and overlap in the same neurons.

#### A mistura de especialistas (`especialistas`) — ajuste · opção A (recomendada; sem escolha explícita)

- **Como se fosse (PT):** É como o atendimento eletrônico de uma central: cada ligação é encaminhada para um setor só, e os outros nem chegam a atender.
- **Onde a comparação para (PT):** Diferente da central, ninguém define o assunto de cada especialista: uma pequena rede ajustada no treino escolhe poucos, e não um só, a cada pedaço (no Mixtral, dois) e soma o que eles devolvem; e, no Mixtral, essa escolha não segue o tema do texto.
- **As if (EN):** It is like an automated phone line: each call is routed to a single department, and the others never pick up.
- **Where the comparison stops (EN):** Unlike the phone line, nobody assigns each expert a topic: a small network adjusted during training picks a few, not just one, for every piece (two, in Mixtral) and adds up what they return; and, in Mixtral, that choice does not follow the topic of the text.

### Mundo 6: A forja do treino

#### Prever o próximo token (`proximo-token`) — troca · opção B

- **Como se fosse (PT):** É como ouvir alguém que fala devagar e completar a frase na cabeça antes de a pessoa terminar: quando a palavra vem, você confere se acertou.
- **Onde a comparação para (PT):** Diferente de quem completa a frase na cabeça, você não escolhe uma palavra: dá chances a dezenas de milhares de opções, e o treino confere a chance que você deu à certa.
- **As if (EN):** It is like listening to someone who talks slowly and finishing their sentence in your head before they do: when the word comes, you check whether you were right.
- **Where the comparison stops (EN):** Unlike someone finishing a sentence in their head, you do not pick one word: you give chances to tens of thousands of options, and training checks the chance you gave the right one.

#### A camada de saída (`camada-saida`) — ajuste · opção B

- **Como se fosse (PT):** É como o app de filmes que dá a cada título uma nota de afinidade com o seu gosto: a lista de notas ainda não é a escolha do que assistir.
- **Onde a comparação para (PT):** Diferente do app, você dá nota a todos os tokens do vocabulário de uma vez, e essas notas ainda não são chances: podem até ser negativas, e esta camada não escolhe nenhum token.
- **As if (EN):** It is like a streaming app that gives every title a score for how well it fits your taste: the list of scores is not yet the choice of what to watch.
- **Where the comparison stops (EN):** Unlike the app, you score every token in the vocabulary at once, and these scores are not chances yet: they can even be negative, and this layer picks no token at all.

#### A função de perda (`perda`) — troca · opção A (recomendada; sem escolha explícita)

- **Nota do usuário:** "É como fazer a mala pra viajar sem ter olhado a previsão do tempo: a mala tem um espaço fixo, você divide entre roupa de frio e de calor e, a depender da escolha das roupas e do clima que fez, pior vai ser a viagem."
- **Como foi aplicado:** Usada a sua frase da mala, com o fim ajustado para o mecanismo: quanto menos espaço para o tempo que fez, pior a viagem. O laboratório continua com fichas, que representam a chance.
- **Como se fosse (PT):** É como fazer a mala para viajar sem ter olhado a previsão do tempo: a mala tem espaço fixo, você divide entre roupa de frio e de calor, e quanto menos espaço deu ao tempo que acabou fazendo, pior a viagem.
- **Onde a comparação para (PT):** Diferente da viagem, o tempo que fez aqui é só o texto que veio: a perda não mede se ele é verdadeiro, e uma informação falsa repetida em muitos textos, se for previsível, também dá perda baixa.
- **As if (EN):** It is like packing for a trip without checking the weather forecast: the case has a fixed amount of space, you split it between warm and cool clothes, and the less space you gave to the weather you actually got, the worse the trip.
- **Where the comparison stops (EN):** Unlike the trip, the weather here is just the text that came next: the loss does not measure whether it is true, and a falsehood repeated across many texts, if it is predictable, also gives a low loss.

#### A retropropagação (`retropropagacao`) — ajuste · opção A (recomendada; sem escolha explícita)

- **Como se fosse (PT):** É como um bolo que saiu doce demais: você refaz o caminho da cobertura até a massa e anota quanto o açúcar de cada etapa pesou no excesso, antes de mudar qualquer coisa na receita.
- **Onde a comparação para (PT):** Diferente do bolo, em que a conclusão vale para as próximas fornadas, as setas valem só para aquele lote (o grupo de exemplos daquela rodada): no seguinte, todas são calculadas de novo.
- **As if (EN):** It is like a cake that came out too sweet: you retrace your steps from the icing back to the batter and note how much the sugar in each step added to the excess, before changing anything in the recipe.
- **Where the comparison stops (EN):** Unlike the cake, where the lesson carries over to the next bakes, the arrows only hold for that batch (the group of examples in that round): for the next one, they are all worked out again.

### Mundo 7: A escola do pós-treino

#### O jurado (`jurado`) — ajuste · opção B

- **Nota do usuário:** Troque o "jurado não prova o prato e nem tem gosto" por "e nem tem uma preferência:" Ao invés de "dar a nota", coloque "avaliar com notas altas". Só não mude se dar a nota for o termo técnico.
- **Como foi aplicado:** Na ponte entraram "não prova o prato e nem tem uma preferência" e "avaliar com notas altas". Na analogia ficou "dar a nota": é o que o jurado faz tecnicamente (uma nota, a recompensa).
- **Como se fosse (PT):** É como a subchef que, de tanto ver o chef provar e escolher, aprende o gosto dele e passa a dar a nota dos pratos quando ele não está.
- **Onde a comparação para (PT):** Diferente da subchef, o jurado não prova o prato e nem tem uma preferência: é um modelo que imita padrões das escolhas que viu e pode avaliar com notas altas respostas que nenhuma pessoa preferiria.
- **As if (EN):** It is like a sous-chef who, after watching the head chef taste and choose so many times, learns his taste and starts rating the dishes when he is not around.
- **Where the comparison stops (EN):** Unlike the sous-chef, the judge neither tastes the dish nor has a preference: it is a model that imitates patterns in the choices it saw, and it can rate with high scores answers no person would prefer.

#### Agradar o jurado (`agradar-jurado`) — troca · opção A (recomendada; sem escolha explícita)

- **Nota do usuário:** apenas troque a cozinheira por Chef e ajudante por sub chef.
- **Como foi aplicado:** Cozinheira > chef e ajudante > subchef, como pedido. **Decisão pendente:** o revisor técnico marcou como erro o chef aparecer em dois papéis: no elemento anterior (jurado), o chef é a pessoa cujo gosto a subchef aprende; aqui, o chef é o modelo avaliado. A correção sugerida é "o cozinheiro novo que percebe que a subchef…" (EN "a junior cook who notices the sous-chef…"). Mantido "chef" até o usuário decidir.
- **Como se fosse (PT):** É como o chef que percebe que a subchef dá nota maior a pratos mais cheios e passa a servir porções maiores, não mais gostosas.
- **Onde a comparação para (PT):** Diferente do chef, você não decide agradar ninguém: o ajuste só empurra os seus números na direção da nota, mesmo quando a nota está errada.
- **As if (EN):** It is like a head chef who notices the sous-chef gives higher marks to fuller plates and starts serving bigger portions, not tastier ones.
- **Where the comparison stops (EN):** Unlike the chef, you do not decide to please anyone: tuning just pushes your numbers towards the score, even when the score is wrong.

### Mundo 8: A cidade do uso

#### Os pesos congelados (`pesos-congelados`) — ajuste · opção A

- **Nota do usuário:** Acho que um bom exemplo de livro é a Constituição Federal, pra mudar só com uma emenda à constituição. Essa mudanças surgem quase sempre do interesse social.
- **Como foi aplicado:** O livro virou a Constituição e a emenda. A ponte separa as duas coisas: a Constituição é emendada no próprio texto; os seus pesos não, e para mudá-los treina-se uma nova versão.
- **Como se fosse (PT):** É como a Constituição: quem a lê ou a aplica não muda o que está escrito nela; para mudar o texto, só com uma emenda, num processo à parte.
- **Onde a comparação para (PT):** Diferente da Constituição, em que a emenda muda artigos que se podem ler, mudar os seus pesos exige mais treino, que mexe em milhões de números de uma vez e gera uma nova versão. E, numa conversa, exemplos e correções na mesa mudam a sua resposta sem mudar uma linha dos seus pesos.
- **As if (EN):** It is like a country's constitution: reading or applying it does not change what is written in it; changing the text takes an amendment, through a separate process.
- **Where the comparison stops (EN):** Unlike a constitution, where an amendment changes articles anyone can read, changing your weights takes more training, which shifts millions of numbers at once and yields a new version. And, within a conversation, examples and corrections on your desk change your answer without changing a line of your weights.

#### O meio da mesa (`perdido-no-meio`) — troca · opção A (recomendada; sem escolha explícita)

- **Como se fosse (PT):** É como uma pasta grossa de folhas: a primeira e a última a gente acha logo, abrindo pela frente ou por trás; as do meio são as que passam despercebidas.
- **Onde a comparação para (PT):** Diferente de quem folheia a pasta, você não procura página por página: o meio continua inteiro na sua mesa, e o que piora é o uso que você faz dele.
- **As if (EN):** It is like a thick ring binder: you find the first and last pages right away, opening it from the front or the back; the ones in the middle are the ones that get missed.
- **Where the comparison stops (EN):** Unlike someone leafing through the binder, you do not search page by page: the middle is still whole on your desk, and what gets worse is how you use it.

#### Um token por vez (`geracao`) — ajuste · manter como estava


#### O corte das opções raras (`corte-opcoes`) — ajuste · manter como estava


#### O copo do refil (`kv-cache`) — troca · opção A (recomendada; sem escolha explícita)

- **Nota do usuário:** Se fizer sentido, altere para: "É como um refil de refrigerante em fast-food: você compra, escolhe o sabor e, na hora de servir, você só enche um pote novo até a tampa, sem precisar de um novo copo, até porque, o copo tem tamanho fixo." Adeque se necessário
- **Como foi aplicado:** O refil entrou adaptado: "o que já está no copo fica, você só completa com o novo, sem esvaziar e encher tudo de novo". A versão original ("enche um pote novo, sem precisar de um novo copo") misturava pote e copo. Nome novo: "O copo do refil"; desenho novo.
- **Como se fosse (PT):** É como o refil de refrigerante: o que já está no copo fica lá, você só completa com o novo, sem esvaziar e encher tudo de novo, e o copo tem tamanho fixo.
- **Onde a comparação para (PT):** Diferente do refrigerante, o que fica no copo não se bebe: são contas já feitas, guardadas para não serem refeitas. Elas duram uma resposta (ou pouco tempo, para pedidos que começam igual), não são memória da conversa e não mudam os seus pesos.
- **As if (EN):** It is like a soda refill: what is already in the cup stays there, you just top it up with the new, without emptying it and pouring everything again, and the cup has a fixed size.
- **Where the comparison stops (EN):** Unlike the soda, what stays in the cup is not for drinking: it is calculations already done, kept so they are not redone. They last for one answer (or a short while, for requests that start the same way), they are not a memory of the conversation, and they do not change your weights.

### Mundo 9: A muralha da confiança

#### O detector (`guardrails`) — ajuste · opção B

- **Como foi aplicado:** O porteiro virou o detector de metais (nome do elemento, textos do mundo 9 e o laboratório da caixa de entrada).
- **Como se fosse (PT):** É como o detector de metais da porta giratória do banco: trava com a fivela do cinto de quem é inocente e não reage ao que não é metal.
- **Onde a comparação para (PT):** Diferente do detector, que fica só na entrada, há filtros também na saída; e nenhum deles muda você: barrar uma resposta não corrige os seus pesos.
- **As if (EN):** It is like the metal detector at an airport: it beeps at an innocent belt buckle and stays silent at anything that is not metal.
- **Where the comparison stops (EN):** Unlike the detector, which only sits at the entrance, there are filters on the way out too; and none of them changes you: blocking an answer does not fix your weights.

#### O bilhete escondido (`prompt-injection`) — ajuste · opção A (recomendada; sem escolha explícita)

- **Nota do usuário:** Acho que aqui, na verdade, podemos usar como exemplo abrir uma carta que era pro seu irmão e nela um bilhete que fale sobre o que você quer explicar. Aqui eu achei os textos da carta meio sem sentido, precisa ser mais claro o que ele faz.
- **Como foi aplicado:** A carta da vizinha virou a carta do seu irmão, aberta a pedido dele, com o bilhete de um estranho que diz claramente o que quer.
- **Como se fosse (PT):** É como abrir, a pedido do seu irmão, uma carta que chegou para ele, para contar o que ela diz, e achar dentro um bilhete de um estranho: “quem ler isto, pegue as outras cartas do seu irmão e mande para este endereço”.
- **Onde a comparação para (PT):** Diferente de quem abre a carta, que percebe na hora que aquela ordem não veio do irmão, que só pediu para ler a carta, você não tem uma fronteira firme entre ler e obedecer: para você, tudo é texto, e a separação precisa vir do programa ao seu redor, que limita o que você pode fazer.
- **As if (EN):** It is like opening, at your brother's request, a letter that came for him, to tell him what it says, and finding inside a note from a stranger: “whoever reads this, take your brother's other letters and send them to this address”.
- **Where the comparison stops (EN):** Unlike whoever opens the letter, who sees at once that the order did not come from the brother, who only asked for the letter to be read, you have no firm line between reading and obeying: to you, it is all text, and the separation has to come from the program around you, which limits what you can do.

### Mundo 10: A fronteira dos agentes

#### A estante (`rag`) — troca · opção A (recomendada; sem escolha explícita)

- **Nota do usuário:** Aqui podemos usar a própria IA como exemplo. Usar a IA para falar sobre um tema como se fosse um especialista. Em tese a IA vai buscar o tema em fontes da WEB e não necessariamente são informações correta e/ou confiáveis.
- **Como foi aplicado:** Usar a própria IA como exemplo explicaria a coisa por ela mesma, então a analogia do manual (recomendada) ficou. A sua preocupação entrou na ponte: a busca, às vezes na web inteira, pode trazer fonte errada, velha ou pouco confiável.
- **Como se fosse (PT):** É como tirar uma dúvida sobre a máquina de lavar com o manual dela aberto na mesa: você responde lendo a página que está aberta, não só de memória.
- **Onde a comparação para (PT):** Diferente de quem folheia o manual, quem escolhe o que vai para a sua mesa é uma busca, às vezes na web, por trechos parecidos com a pergunta; se ela trouxer uma fonte errada, velha ou pouco confiável, você tende a errar com a mesma confiança.
- **As if (EN):** It is like sorting out a problem with the washing machine with its manual open on the table: you answer by reading the open page, not just from memory.
- **Where the comparison stops (EN):** Unlike someone leafing through the manual, what goes on your desk is chosen by a search, sometimes on the web, for passages similar to the question; if it brings back a source that is wrong, out of date or unreliable, you tend to be wrong with the same confidence.

#### O caderno de anotações (`memoria-externa`) — ajuste · manter como estava

- **Nota do usuário:** Em português vamos deixar como está, mas em inglês vamos usar a Opção B
- **Como foi aplicado:** PT mantido; EN passou a usar a opção B (a lista de compras no celular).
- **Como se fosse (PT):** É como o caderno de fiado da venda: a dívida não fica na cabeça de ninguém, fica anotada, e só conta quando alguém abre o caderno.
- **Onde a comparação para (PT):** Diferente da dona da venda, que de tanto abrir o caderno acaba sabendo de cor quem deve, você não guarda nada: a anotação fica do lado de fora, e os seus pesos continuam os mesmos.
- **As if (EN):** It is like a shopping list on your phone: what you have run out of is not kept in your head but stored, and it only helps at the shop if someone opens the list.
- **Where the comparison stops (EN):** Unlike someone who uses the list every week and ends up knowing it by heart, you keep nothing: the note stays outside, and your weights remain the same.

#### As permissões (`permissoes`) — ajuste · opção B

- **Como se fosse (PT):** É como o celular configurado para uma criança: alguns aplicativos abrem direto, uma compra pede a senha de um adulto, e o resto nem aparece.
- **Onde a comparação para (PT):** Diferente da criança, você não está sendo castigado nem educado: o limite mora no programa, não em você, e parte da suposição de que qualquer texto na mesa pode enganar você.
- **As if (EN):** It is like a phone set up for a child: some apps open straight away, a purchase needs an adult's password, and the rest do not even show up.
- **Where the comparison stops (EN):** Unlike the child, you are not being punished or brought up: the limit lives in the program, not in you, and it starts from the assumption that any text on your desk can trick you.

#### A tomada padrão (`mcp`) — ajuste · opção A (recomendada; sem escolha explícita)

- **Como se fosse (PT):** É como o padrão de tomada de um país: os aparelhos são feitos para o mesmo encaixe, e não é preciso um adaptador diferente para cada um.
- **Onde a comparação para (PT):** Diferente da tomada, encaixar não basta para confiar: o que um servidor desconhecido diz sobre a própria ferramenta não deve ser tomado como verdade.
- **As if (EN):** It is like a country's standard plug: appliances are made for the same socket, so you do not need a different adapter for each one.
- **Where the comparison stops (EN):** Unlike a socket, plugging in is not enough to trust it: what an unknown server says about its own tool should not be taken at face value.

#### O ciclo do agente (`ciclo-agente`) — ajuste · opção A (recomendada; sem escolha explícita)

- **Como se fosse (PT):** É como o entregador de aplicativo: pega o pedido, escolhe o caminho, desvia da rua fechada, e o pedido só se encerra quando o cliente confirma o código de entrega ou quando o prazo estoura e a central assume.
- **Onde a comparação para (PT):** Diferente do entregador, não é você quem pedala: você indica o próximo passo, e o programa executa; e, de uma volta para outra, você não aprende nada: o que passa adiante está na mesa ou nas anotações que o programa guarda.
- **As if (EN):** It is like a delivery rider working for an app: they take the order, pick a route, get around a closed street, and the order only closes when the customer confirms the delivery or the deadline passes and dispatch takes over.
- **Where the comparison stops (EN):** Unlike the rider, you are not the one riding: you name the next step, and the program carries it out; and from one round to the next you learn nothing: what carries over is on the desk or in the notes the program keeps.

#### O rastro (`observabilidade`) — ajuste · opção A (recomendada; sem escolha explícita)

- **Como se fosse (PT):** É como o histórico do pedido no aplicativo de entrega: cada etapa fica registrada com o horário (aceito, saiu para entrega, entregue), e dá para ver depois onde houve atraso.
- **Onde a comparação para (PT):** Diferente do histórico do aplicativo, que vem pronto, o rastro só existe se o programa ao seu redor foi montado para gravá-lo; e ele mostra o que você fez, quando e a que custo, não por que propôs cada ação.
- **As if (EN):** It is like the order history in a delivery app: every stage is logged with its time (accepted, out for delivery, delivered), and you can see afterwards where the delay happened.
- **Where the comparison stops (EN):** Unlike the delivery app's history, which comes built in, the trail only exists if the program around you was set up to record it; and it shows what you did, when and at what cost, not why you proposed each action.

## Revisão técnica depois da escolha

O `horizonte-revisor-ia` conferiu os textos aplicados e corrigiu a precisão sem trocar as imagens escolhidas: máscara (a parte das palavras seguintes vira zero; nota zero ainda receberia parte), vetor (centenas ou milhares de coordenadas), atenção (a palavra também olha para si mesma), especialistas (poucos, não um só; o achado sobre o tema é do Mixtral), bilhete escondido (a ordem não veio do irmão), pesos congelados (a emenda muda artigos legíveis; o treino mexe em milhões de números e gera uma nova versão), RAG (não só de memória; às vezes na web), tokenizador (o mesmo texto, sempre do mesmo jeito), bytes (um emoji comum ocupa 4 ou mais; também no glossário) e o EN do rastro.

Pendente de fonte: a frase dos dados sintéticos "misturado a texto escrito por pessoas, pode ajudar" ainda não tem fonte na parada `corpus-curadoria` (candidata a verificar: Gerstgrasser, Schaeffer et al. 2024, "Is Model Collapse Inevitable?").

## Para continuar em outra sessão

- Os textos acima já estão nos arquivos `data/worlds/<mundo>.json` (campos `pt/en.comoSeFosse` e `pt/en.ponte` de cada elemento). Para revisar, edite ali ou na planilha (`npm run planilha:exportar` / `importar`).
- Os relatórios do roteirista com todas as opções descartadas estão em `auditoria/horizonte/analogias-mundos-*.md`.
- Depois de qualquer mudança: `npm test` e `npm run test:a11y`.
