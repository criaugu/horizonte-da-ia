# Analogias dos mundos 1 a 4: revisão ("como se fosse")

**Escopo:** `data/worlds/dados.json` (1), `tokens.json` (2), `significados.json` (3), `atencao.json` (4). Só revisão: nenhum JSON foi editado. Tudo abaixo é **sugestão**; o usuário decide item por item.
**Padrão de referência:** `corpus` do mundo 1 ("tudo o que uma criança ouve e lê nos primeiros anos").
**Paradas conferidas:** `corpus-curadoria`, `tokenizacao`, `token`, `embeddings`, `posicao`, `atencao`, `multicabeca-mascara`, `bloco-transformer` (campos `limit` e `misconceptions`). As imagens dos mundos 5 a 10 e as revisões `analogias-mundos-5-7.md` e `analogias-mundos-8-10.md` foram conferidas para evitar repetição.

**Como ler as notas** (mesma convenção do grupo 5–7). C0 = verdadeira no próprio mundo dela (3 = verdadeira; 2 = verdadeira, mas vaga, inventada ou com detalhe colado da IA; 1 ou menos = falsa). C1 = reconhecível em 10 s, em PT e em EN. C2 = compartilha o mecanismo. C3 = leva ao "como é", e a ponte diz a inferência errada. **Total = C1 + C2 + C3 (de 9).** Regra: C0 abaixo de 3 ou total abaixo de 7 → não está ok. As regras herdadas (cotidiano sem trabalho, pessoas só onde a pessoa é real, imagem repetida, gramática do mundo) também tiram um item do "ok". O veredito é **ajustar redação** quando a mesma imagem, reescrita, passa; **trocar** quando é preciso outra imagem.

## 1. Tabela

| Mundo | Elemento | C0 | C1 | C2 | C3 | Total | Veredito |
|---|---|---|---|---|---|---|---|
| 1 | corpus (o que uma criança ouve e lê) | 3 | 3 | 3 | 3 | 9 | ok |
| 1 | curadoria (peneira que separa repetido e estragado) | 1 | 3 | 2 | 2 | 7 | ajustar redação |
| 1 | repetidos (bordão que gruda) | 3 | 3 | 3 | 2 | 8 | ajustar redação (só a ponte) |
| 1 | privacidade (triturador antes de arquivar) | 1 | 2 | 1 | 2 | 5 | trocar |
| 1 | contaminacao (estudar com o gabarito) | 3 | 3 | 3 | 3 | 9 | ok |
| 1 | sinteticos (exercícios de outro professor) | 2 | 3 | 1 | 2 | 6 | trocar |
| 1 | multimodal (livros, fotos e músicas) | 3 | 3 | 1 | 1 | 5 | trocar |
| 2 | tokenizador (portal que corta frases) | 0 | 0 | 1 | 1 | 2 | trocar |
| 2 | token (peça com número no verso) | 2 | 1 | 2 | 2 | 5 | trocar |
| 2 | vocabulario (dicionário montado juntando duplas de letras) | 1 | 2 | 2 | 2 | 6 | trocar |
| 2 | custo-idioma (dicionário feito pensando no inglês) | 1 | 1 | 1 | 2 | 4 | trocar |
| 2 | bytes (peça que falta montada com pedacinhos) | 2 | 2 | 2 | 1 | 5 | ajustar redação |
| 3 | embedding (endereço = lista de coordenadas) | 2 | 2 | 3 | 3 | 8 | ajustar redação |
| 3 | vizinhanca (rambutã / jabuticaba) | 3 | 3 | 3 | 3 | 9 | ok |
| 3 | banco (a palavra solta) | 3 | 3 | 2 | 3 | 8 | ok |
| 3 | dimensoes (endereço de apartamento) | 3 | 2 | 3 | 3 | 8 | ok |
| 3 | posicao (fichas numeradas de uma receita) | 2 | 2 | 3 | 3 | 8 | ajustar redação |
| 4 | atencao (prato no restaurante a quilo) | 3 | 2 | 3 | 2 | 7 | ajustar redação |
| 4 | consulta-chave-valor (rótulo do pote e o que vai para a panela) | 3 | 3 | 3 | 3 | 9 | ok |
| 4 | cabecas (banca que corrige redação) | 1 | 3 | 2 | 1 | 6 | trocar |
| 4 | mascara (folha cobrindo a página) | 3 | 3 | 2 | 2 | 7 | trocar (repete o mundo 6) |
| 4 | camadas (fila de revisores com formulário) | 2 | 2 | 3 | 3 | 8 | trocar (trabalho; repete a cena do corredor) |
| 4 | corredor-central (documento com comentários) | 3 | 2 | 3 | 3 | 8 | ok |

**Contagem:** 7 ok · 6 ajustar redação · 10 trocar (23 analogias).

### Linhas de mapeamento (critério 2), versão atual
- corpus: o que a criança ouve e lê : jeito de falar, sotaque incluído :: textos do corpus : o que o modelo vai produzir, vieses incluídos.
- curadoria: malha : decide o que passa :: critério do filtro : decide o que entra. (Peneira não separa "repetido" nem "estragado": é a falha de C0.)
- repetidos: bordão ouvido mil vezes : gruda :: texto repetido : pesa mais e sai igualzinho.
- privacidade: triturar : destrói o papel inteiro :: mascarar : tira só o dado e mantém o texto. (Relação quebrada.)
- contaminacao: gabarito antes da prova : nota mede memória :: prova no corpus : nota inflada.
- sinteticos: outro professor : inventa exercícios :: outro modelo : gera textos. (Só "parece"; a imagem não traz erro herdado nem perda dos casos raros.)
- multimodal: livros, fotos, músicas : aprender :: imagem, áudio, vídeo : treinar. (Só "parece"; nada da conversão em vetores.)
- tokenizador: (nenhuma: o portal é o objeto do jogo, não do cotidiano; a frase só repete o mecanismo.)
- token: verso numerado : o que você vê :: ID : o que entra no modelo.
- vocabulario: juntar duplas frequentes : montar o dicionário :: BPE. (O verbo da IA foi colado na imagem.)
- custo-idioma: (nenhuma: é o próprio fato, dito como "como se".)
- bytes: peça que falta : montada com menores :: token que falta : escrito em bytes.
- embedding: coordenadas : onde fica no mapa :: vetor : onde o pedaço fica no espaço.
- vizinhanca: palavra nova aparece onde aparecem frutas : é fruta :: pedaço usado em contextos parecidos : fica perto.
- banco: palavra solta : ambígua :: vetor de entrada : o mesmo para os dois sentidos.
- dimensoes: rua e número : colidem; bloco e andar : separam :: poucas dimensões : colidem; muitas : separam.
- posicao: número na ficha : ordem depois de embaralhar :: marca de posição : ordem com os pedaços chegando juntos.
- atencao: um pouco de várias travessas, mais do que combina, prato fixo :: um pouco de cada palavra, mais da relevante, proporções somam 100%.
- consulta-chave-valor: o que preciso : rótulo : conteúdo :: consulta : chave : valor.
- cabecas: avaliadores em paralelo : notas juntadas :: cabeças em paralelo : resultados juntados.
- mascara: folha que desce : esconde a linha seguinte :: máscara : esconde as palavras seguintes.
- camadas: mesmo formulário, critérios próprios : cada rodada parte da anterior :: mesma estrutura, pesos próprios : cada andar parte do anterior.
- corredor-central: comentários sem apagar : texto intacto :: acréscimos somados : entrada preservada.

---

## 2. Itens que não estão ok

### 1 · curadoria (A peneira) — ajustar redação
**Problema:** uma peneira de verdade separa por tamanho; ela não separa o que está "repetido" nem o que está "estragado" (a lista da IA foi colada na imagem). Mantém-se a peneira (sprite, nome e laboratório `sieve`), mas com uma frase verdadeira.

**Opção A (recomendada)**: peneirar farinha; a malha vira a escolha.
- comoSeFosse PT: "É como peneirar farinha para um bolo: o que passa pela malha vai para a massa, e os grumos e as sujeirinhas ficam na peneira; quanto mais fina a malha, mais coisa fica de fora."
- comoSeFosse EN: "It is like sifting flour for a cake: what goes through the mesh goes into the batter, and the lumps and specks stay in the sieve; the finer the mesh, the more gets left out."
- ponte PT: "Diferente da peneira, que separa só pelo tamanho, cada filtro do corpus usa um critério que alguém escolheu, como o que conta como repetido, ruim ou pessoal, e erra para os dois lados: joga fora texto bom e deixa passar o que devia sair."
- ponte EN: "Unlike a sieve, which sorts only by size, each corpus filter uses a criterion someone chose, such as what counts as repeated, poor or personal, and it errs both ways: it throws out good text and lets through what should have gone."
- Mapeamento: malha escolhida : decide o que passa; malha fina = mais limpo, menos farinha :: critério do filtro : decide o que entra; filtro rígido = corpus mais limpo, menor.
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9. A ponte responde ao `limit` da parada ("peneira única e neutra"; "erram nos dois sentidos").

**Opção B**: ajuste mínimo; só tira a lista falsa e mantém a ponte atual.
- comoSeFosse PT: "É como passar algo por uma peneira: a malha deixa passar uma parte e segura o resto, e é a malha que decide o quê."
- comoSeFosse EN: "It is like putting something through a sieve: the mesh lets part of it through and holds back the rest, and the mesh decides which is which."
- ponte PT/EN: mantém as atuais.
- Nota: C0 3 · C1 3 · C2 2 · C3 2 = 7 (sem objeto concreto; a ponte não diz que os filtros erram).

### 1 · repetidos (Os repetidos) — ajustar redação (só a ponte)
**Problema:** "só conta quantas vezes ele apareceu" / "it only counts how often" sugere que o modelo tem um contador; o que acontece é que cada repetição vira mais um ajuste no treino. A imagem passa.

**Opção A (recomendada)**
- comoSeFosse PT/EN: mantém os atuais.
- ponte PT: "Diferente de uma pessoa, que enjoa do bordão, você não enjoa nem escolhe: no treino, cada repetição vai ser mais um ajuste na mesma direção, e o que se repete demais pode sair igualzinho numa resposta sua."
- ponte EN: "Unlike a person, who gets sick of a catchphrase, you neither tire of it nor choose: in training, each repeat will be one more nudge in the same direction, and whatever repeats too much may come out word for word in one of your answers."
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9.

**Opção B**: troca só o verbo.
- ponte PT: "Diferente de uma pessoa, o modelo não se cansa do bordão: o que pesa é só quantas vezes ele apareceu."
- ponte EN: "Unlike a person, the model never tires of the catchphrase: all that matters is how often it appeared."
- Nota: C0 3 · C1 3 · C2 3 · C3 2 = 8 (não liga a repetição à reprodução literal, que é o risco da parada).

### 1 · privacidade (O triturador) — trocar
**Problema:** ninguém tritura um papel "antes de arquivar" (o triturado não se arquiva), e o triturador destrói o documento inteiro, enquanto a curadoria troca só o dado pessoal por um marcador e mantém o texto. A imagem convida a inferência errada ("o texto com dado pessoal é jogado fora, e pronto"). Trocar exige mudar `name`, `sprite` (`shredder`) e `interaction`: decisão de conteúdo e de código.

**Opção A (recomendada)**: a etiqueta da caixa de entrega.
- comoSeFosse PT: "É como arrancar a etiqueta com seu nome e endereço da caixa de uma entrega antes de pôr a caixa no lixo reciclável: a caixa segue, os seus dados não."
- comoSeFosse EN: "It is like tearing the label with your name and address off a delivery box before putting it out for recycling: the box goes on, your details do not."
- ponte PT: "Diferente da etiqueta, que fica num lugar só, os dados pessoais aparecem espalhados pelo texto, e o programa que os procura em bilhões de páginas deixa escapar alguns; o que escapa pode ser memorizado e reaparecer numa resposta."
- ponte EN: "Unlike the label, which sits in one place, personal data is scattered through the text, and the program that hunts for it across billions of pages misses some; whatever slips through may be memorised and resurface in an answer."
- Mapeamento: tirar a etiqueta : a caixa segue sem identificar ninguém :: mascarar nome e telefone : o texto segue no corpus sem identificar a pessoa.
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9.
- Se adotada: `name` PT "A etiqueta arrancada" / EN "The torn-off label"; `interaction` PT "A caixa de entrega cuja etiqueta com nome e endereço é arrancada antes de seguir."; sprite novo [preferir decisão do usuário].

**Opção B**: borrar rosto e placa na foto.
- comoSeFosse PT: "É como borrar o rosto das pessoas e a placa do carro antes de postar uma foto: a foto continua servindo, mas fica difícil saber quem está nela."
- comoSeFosse EN: "It is like blurring people's faces and the number plate before posting a photo: the picture is still useful, but it is hard to tell who is in it."
- ponte PT: "Diferente da foto, em que você vê cada rosto que borrou, aqui um programa procura nomes, telefones e documentos em bilhões de páginas e deixa escapar alguns; o que escapa pode ser memorizado e reaparecer numa resposta."
- ponte EN: "Unlike the photo, where you can see every face you blurred, here a program hunts for names, phone numbers and IDs across billions of pages and misses some; whatever slips through may be memorised and resurface in an answer."
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9. Igualmente forte; ficou em segundo só porque a foto já aparece no mundo 5 (álbum) e na opção recomendada de `camadas` (filtros).

**Opção C**: mantém o triturador (sem mudar sprite), com frase verdadeira.
- comoSeFosse PT: "É como passar no triturador as cartas e contas com seu nome antes de jogá-las fora, para ninguém achar seus dados no lixo."
- comoSeFosse EN: "It is like shredding letters and bills with your name on them before throwing them away, so nobody finds your details in the rubbish."
- ponte PT: "Diferente do triturador, que destrói a folha inteira, aqui só nome, telefone e documento são trocados por marcadores e o resto do texto segue; e o programa que os procura deixa escapar alguns."
- ponte EN: "Unlike a shredder, which destroys the whole sheet, here only names, phone numbers and IDs are swapped for placeholders and the rest of the text goes on; and the program looking for them misses some."
- Nota: C0 3 · C1 2 · C2 1 · C3 2 = 5 (triturador doméstico é pouco comum no Brasil, e a relação central continua quebrada). Só se a troca de sprite for inviável.

### 1 · sinteticos (Os dados sintéticos) — trocar
**Problema:** exercícios inventados por outro professor são o normal da escola e não carregam risco nenhum; a imagem não traz o mecanismo (erro herdado do gerador e, em rodadas, perda dos casos raros: colapso do modelo, Shumailov et al., 2024). Além disso, põe uma pessoa ("professor") no lugar de outro modelo.

**Opção A (recomendada)**: xerox de xerox.
- comoSeFosse PT: "É como tirar xerox de uma xerox: cada cópia herda os borrões da anterior, e os detalhes mais finos, como a letra miúda, são os primeiros a sumir."
- comoSeFosse EN: "It is like photocopying a photocopy: each copy inherits the smudges of the last one, and the finest details, like the small print, are the first to fade."
- ponte PT: "Diferente da xerox, que só piora, texto gerado por outro modelo pode ajudar, se for conferido e misturado a texto escrito por pessoas; o risco está em treinar, rodada após rodada, só com ele."
- ponte EN: "Unlike a photocopy, which only gets worse, text generated by another model can help if it is checked and mixed with text written by people; the risk lies in training on it alone, round after round."
- Mapeamento: cópia de cópia : herda borrões e perde primeiro o detalhe fino :: texto sintético : herda erros do gerador e, em rodadas, perde primeiro os casos raros.
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9.

**Opção B**: telefone sem fio.
- comoSeFosse PT: "É como a brincadeira do telefone sem fio: cada um repete o que ouviu do anterior, e um erro no começo chega aumentado ao fim da roda."
- comoSeFosse EN: "It is like the game of telephone: each person repeats what they heard from the one before, and a slip early on reaches the end of the line even bigger."
- ponte PT: "Diferente da brincadeira, ninguém ali ouve mal nem se distrai: um modelo escreve com os padrões que tem, outro aprende com esse texto, e, se ninguém conferir, os erros passam adiante e o que era raro some."
- ponte EN: "Unlike the game, nobody mishears or gets distracted: one model writes with the patterns it has, another learns from that text, and if nobody checks, mistakes are passed on and what was rare disappears."
- Nota: C0 3 · C1 3 · C2 3 · C3 2 = 8 (pessoas no lugar de modelos; a ponte precisa negar a intenção).

### 1 · multimodal (Os vários tipos de dado) — trocar
**Problema:** "aprender com livros, fotos e músicas" só "parece" com o mecanismo; nada da imagem leva à conversão de cada tipo de dado num formato comum. E a ponte é falsa como contraste: nossos sentidos também têm, cada um, o seu órgão.

**Opção A (recomendada)**: a ficha da festa junina.
- comoSeFosse PT: "É como a barraca de fichas de uma festa junina: você paga em dinheiro, cartão ou Pix, e tudo vira ficha, a única coisa que as barracas aceitam."
- comoSeFosse EN: "It is like the ticket booth at a school fair: you pay in cash, by card or by phone, and it all becomes tickets, the only thing the stalls accept."
- ponte PT: "Diferente da ficha, que vale exatamente o que você pagou, a conversão perde detalhes: cada tipo de dado passa por um codificador próprio, também treinado, e o que ele não aprendeu a representar não chega até você."
- ponte EN: "Unlike a ticket, which is worth exactly what you paid, the conversion loses detail: each kind of data goes through its own encoder, which is also trained, and whatever it has not learned to represent never reaches you."
- Mapeamento: dinheiro, cartão, Pix : viram ficha aceita em todas as barracas :: imagem, áudio, vídeo : viram vetores no mesmo formato do texto.
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9. No EN, "tickets" e não "tokens", para não colidir com o mundo 2.

**Opção B**: casa de câmbio.
- comoSeFosse PT: "É como trocar dólares, euros e pesos numa casa de câmbio: cada moeda tem a sua cotação, mas tudo sai em reais, que cabem na mesma carteira."
- comoSeFosse EN: "It is like changing dollars, euros and yen at a bureau de change: each has its own rate, but it all comes out in one currency that fits in the same wallet."
- ponte PT/EN: as da opção A, trocando "ficha" por "câmbio" ("Diferente do câmbio, em que o valor se conserva, a conversão perde detalhes: …" / "Unlike a currency exchange, where the value is kept, the conversion loses detail: …").
- Nota: C0 3 · C1 2 · C2 3 · C3 3 = 8 (câmbio é menos cotidiano para muita gente).

### 2 · tokenizador (O tokenizador) — trocar
**Problema:** o portal é o objeto do cenário do jogo, não algo do cotidiano; nenhum portal corta frases (C0), e a ponte ("diferente de um portal de verdade, … não entende a frase") contrasta com algo que também não entende nada. O portal continua no cenário e na missão; só a analogia muda. Nenhuma mudança de intro/outro.

**Opção A (recomendada)**: as abreviações de quem digita rápido (é também o `everydayExample` da parada).
- comoSeFosse PT: "É como as abreviações de quem digita rápido no celular: “também” vira sempre “tb”, “você” vira “vc”, “que” vira “q”, do mesmo jeito toda vez."
- comoSeFosse EN: "It is like the shorthand of someone texting fast: “because” always becomes “bc”, “you” becomes “u”, “tomorrow” becomes “tmrw”, the same way every time."
- ponte PT: "Diferente de quem abrevia, o tokenizador não olha o sentido: corta pelo que foi frequente nos textos, e pode partir uma palavra onde ela não se divide, como “hondo”, do espanhol, em “h” + “ondo”."
- ponte EN: "Unlike someone abbreviating, the tokenizer ignores meaning: it cuts by what was frequent in its texts, and it can split a word where it has no natural break, like the Spanish “hondo” into “h” + “ondo”."
- Mapeamento: atalho fixo para o que se escreve muito : sempre o mesmo corte :: pedaço do vocabulário para o que foi frequente : as mesmas regras de corte sempre.
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9. A ponte responde ao `limit` da parada (o corte não respeita o sentido). EN evita "pays no attention" para não colidir com o mundo 4.

**Opção B**: o troco.
- comoSeFosse PT: "É como receber troco: R$ 87 volta sempre como 50 + 20 + 10 + 5 + 2, porque só existem certas notas e a maior que cabe vem primeiro."
- comoSeFosse EN: "It is like getting change: 87 dollars always comes back as 50 + 20 + 10 + 5 + 1 + 1, because only certain notes exist and the largest one that fits goes first."
- ponte PT: "Diferente das notas, os pedaços não têm valores redondos: são trechos de texto que foram frequentes, e o corte pode partir uma palavra onde ela não se divide, como “hondo” em “h” + “ondo”."
- ponte EN: "Unlike banknotes, the pieces have no round values: they are stretches of text that were frequent, and the cut can split a word where it has no natural break, like “hondo” into “h” + “ondo”."
- Nota: C0 3 · C1 3 · C2 2 · C3 2 = 7 ("a maior que cabe primeiro" descreve melhor o WordPiece do que o BPE, que aplica as fusões na ordem aprendida).

### 2 · token (O token) — trocar
**Problema:** "uma peça com um número escrito no verso" não é um objeto que a pessoa reconheça; a ponte troca de imagem no meio (quebra-cabeça) e adianta o que é do mundo 3 ("o sentido vem do que está em volta"). A parada pede outra coisa: o número não mostra as letras (por isso contar os "r" de "arrastar" falha).

**Opção A (recomendada)**: o guarda-volumes.
- comoSeFosse PT: "É como o guarda-volumes: a mochila fica lá dentro, e você sai só com um número, que não mostra o que tem nela."
- comoSeFosse EN: "It is like a cloakroom: the bag stays behind the counter, and you walk off with just a number, which does not show what is inside."
- ponte PT: "Diferente do guarda-volumes, não há mochila para buscar depois: você só recebe o número, e o que vier a saber sobre as letras de cada pedaço terá de sair do treino; por isso contar os “r” de “arrastar” pode dar errado."
- ponte EN: "Unlike a cloakroom, there is no bag to collect later: you only ever get the number, and whatever you come to know about each piece's letters will have to come from training; that is why counting the r's in “strawberry” can go wrong."
- Mapeamento: número do guarda-volumes : identifica a mochila sem mostrar o conteúdo :: ID do token : identifica o pedaço sem mostrar as letras.
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9. Responde a dois equívocos da parada (o modelo vê letras; o token carrega o seu sentido).

**Opção B**: o prato numerado (é o `everydayExample` da parada).
- comoSeFosse PT: "É como pedir “o 27” num restaurante de cardápio numerado: o número traz o prato certo, mas não diz quantas letras “a” tem o nome dele."
- comoSeFosse EN: "It is like ordering “number 27” at a place with a numbered menu: the number gets you the right dish, but it does not tell you how many a's are in its name."
- ponte PT: "Diferente do cardápio, não há nome impresso ao lado para conferir: você só recebe o número, e o que vier a saber sobre as letras terá de sair do treino."
- ponte EN: "Unlike the menu, there is no printed name next to it to check: you only get the number, and whatever you come to know about the letters will have to come from training."
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9, mas soma mais uma imagem de restaurante a um jogo que já tem muitas (mundos 4, 7, 8 e 10).

### 2 · vocabulario (O vocabulário) — trocar
**Problema:** nenhum dicionário é montado "juntando aos poucos as duplas de letras que mais apareciam" (o verbo do BPE foi colado na imagem), e "dicionário de pedaços" não é um objeto do cotidiano.

**Opção A (recomendada)**: palavras que se fundiram de tanto andarem juntas.
- comoSeFosse PT: "É como “em boa hora” ter virado “embora”, e “vossa mercê”, “você”: de tanto aparecerem juntas, as partes acabaram virando uma só."
- comoSeFosse EN: "It is like “God be with ye” turning into “goodbye”, or “going to” into “gonna”: used together so often, the parts ended up as one."
- ponte PT: "Diferente da língua, que continua mudando com a fala, o vocabulário é montado uma vez só, contando pares nos textos, e depois congela: você nasce com ele e não o troca."
- ponte EN: "Unlike a language, which keeps changing as people speak, the vocabulary is built only once, by counting pairs in the texts, and then frozen: you are born with it and never swap it."
- Mapeamento: partes vizinhas frequentes : fundem-se numa unidade :: pares de símbolos frequentes : viram um pedaço do vocabulário.
- Nota: C0 3 · C1 2 · C2 3 · C3 3 = 8 (a etimologia pede um segundo de leitura). A ponte responde ao equívoco "o tokenizador aprende junto com o modelo".

**Opção B**: o dicionário impresso (mantém o livro do sprite, mas perde a origem dos pedaços).
- comoSeFosse PT: "É como um dicionário já impresso: as entradas foram decididas antes, e o seu exemplar não ganha palavra nova, por mais que a língua mude."
- comoSeFosse EN: "It is like a printed dictionary: its entries were settled beforehand, and your copy never gains a new word, however much the language changes."
- ponte PT: "Diferente de um dicionário, as entradas não foram escolhidas pelo sentido nem trazem definição: são os pedaços que mais apareceram juntos nos textos, cada um com o seu número."
- ponte EN: "Unlike a dictionary, the entries were not chosen for their meaning and carry no definition: they are the pieces that turned up together most often in the texts, each with its number."
- Nota: C0 3 · C1 3 · C2 2 · C3 3 = 8 (mostra o "fixo", não o "como se monta", que é a `logic` do elemento).

### 2 · custo-idioma (O custo por idioma) — trocar
**Problema:** não há analogia: a frase é o próprio fato ("o dicionário de pedaços foi feito pensando no inglês") posto depois de "é como se". Nada para reconhecer em 10 segundos.

**Opção A (recomendada)**: as linhas de ônibus.
- comoSeFosse PT: "É como as linhas de ônibus de uma cidade: para os destinos mais procurados há linha direta; para os outros, você faz baldeação, e a viagem fica mais longa e, muitas vezes, mais cara."
- comoSeFosse EN: "It is like a city's bus network: the busiest destinations get a direct route; for the rest you change buses, and the trip takes more legs and often costs more."
- ponte PT: "Diferente das linhas, que alguém traçou, ninguém montou o vocabulário para atender pior o português: ele só reflete os textos usados para montá-lo, em sua maioria em inglês; o efeito, porém, é real: mais pedaços custam mais e ocupam mais do que você lê de uma vez."
- ponte EN: "Unlike bus routes, which someone planned, nobody built the vocabulary to serve Portuguese worse: it simply mirrors the texts used to build it, mostly in English; the effect is real, though: more pieces cost more and take up more of what you can read at once."
- Mapeamento: linhas traçadas pela demanda : destino raro pede mais trechos :: vocabulário montado pela frequência : língua pouco representada pede mais tokens.
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9.

**Opção B**: as abreviações em outra língua (só faz sentido se o tokenizador adotar a opção A; reaproveita a imagem de propósito, como segunda analogia ligada à primeira).
- comoSeFosse PT: "É como anotar uma aula em espanhol com as abreviações que você criou para o português: quase nenhuma serve, e a anotação fica bem mais longa."
- comoSeFosse EN: "It is like taking notes in a Spanish class with the shorthand you made up for English: hardly any of it fits, and the notes get much longer."
- ponte PT/EN: a da opção A, trocando "Diferente das linhas, que alguém traçou," por "Diferente das suas abreviações, que você criou," / "Unlike your shorthand, which you made up,".
- Nota: C0 3 · C1 3 · C2 3 · C3 2 = 8 (depende do tokenizador; aproxima-se da regra de não repetir imagem).

### 2 · bytes (A reserva em bytes) — ajustar redação
**Problema:** "quando falta uma peça na caixa, você a montasse com pedacinhos menores" é vago (num quebra-cabeça, isso é falso), e a ponte ("aqui nunca falta nada") nega a coisa errada: o ponto não é a falta, é que a reserva nunca acaba e custa mais pedaços. A ponte também não avisa que byte não é letra.

**Opção A (recomendada)**: blocos de montar.
- comoSeFosse PT: "É como montar com blocos de encaixe, tipo Lego: se falta a peça grande, você faz o mesmo formato juntando várias pecinhas pequenas."
- comoSeFosse EN: "It is like building with LEGO-style bricks: if the big brick is missing, you make the same shape by joining several small ones."
- ponte PT: "Diferente da caixa de blocos, as pecinhas aqui nunca acabam: os 256 bytes bastam para escrever qualquer texto; mas byte não é letra: um “ç” ocupa dois, um emoji ocupa quatro, e o que não está no vocabulário pode custar até um pedaço por byte."
- ponte EN: "Unlike a box of bricks, the small pieces here never run out: 256 bytes are enough to write any text; but a byte is not a letter: a “ç” takes two, an emoji takes four, and anything missing from the vocabulary can cost up to one piece per byte."
- Mapeamento: peça grande ausente : mesmo formato com várias pequenas, mais peças :: pedaço ausente do vocabulário : mesmo texto em bytes, mais tokens.
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9. Os números (256 bytes; 1 a 4 bytes por caractere no UTF-8) estão nas `evidence`/`glossary` de `tokenizacao`.

**Opção B**: escrever por extenso (só se o tokenizador adotar a opção A).
- comoSeFosse PT: "É como, ao anotar rápido, escrever letra por letra a palavra que não tem abreviação."
- comoSeFosse EN: "It is like, when jotting things down fast, spelling out letter by letter a word that has no shorthand."
- ponte PT/EN: a segunda metade da opção A ("byte não é letra: …" / "a byte is not a letter: …"), começando por "Diferente das letras, …" / "Unlike letters, …".
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9, mas é a terceira vez da mesma imagem no mundo 2.

### 3 · embedding (O vetor de cada pedaço) — ajustar redação
**Problema:** endereço não é "uma lista de coordenadas" (endereço é rua e número; coordenadas são latitude e longitude), e "endereço" reaparece em `dimensoes` com outro papel.

**Opção A (recomendada)**: a localização do celular (casa com o sprite `pin`).
- comoSeFosse PT: "É como mandar a sua localização pelo celular: em vez do nome da rua, vão dois números, a latitude e a longitude, que marcam um ponto exato no mapa."
- comoSeFosse EN: "It is like sharing your location from your phone: instead of a street name, it sends two numbers, latitude and longitude, that mark an exact spot on the map."
- ponte PT: "Diferente da sua localização, o lugar de cada pedaço não existe antes: as coordenadas, centenas delas e não duas, começam sorteadas, e é o treino que vai ajustá-las."
- ponte EN: "Unlike your location, a piece's place does not exist beforehand: its coordinates, hundreds of them rather than two, start out random, and training is what will adjust them."
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9. Deixa `dimensoes` (endereço de apartamento) como imagem própria.

**Opção B**: ajuste mínimo.
- comoSeFosse PT: "É como se cada pedaço ganhasse um ponto num mapa, marcado não por um nome, mas por coordenadas, números que dizem onde ele fica."
- comoSeFosse EN: "It is as if each piece got a point on a map, marked not by a name but by coordinates, numbers that say where it sits."
- ponte PT/EN: mantém as atuais.
- Nota: C0 3 · C1 2 · C2 3 · C3 3 = 8.

### 3 · posicao (A marca de posição) — ajustar redação
**Problema:** receita em várias fichas numeradas não é comum (uma ficha costuma ser uma receita inteira). O mecanismo e a ponte estão bons.

**Opção A (recomendada)**: ajuste mínimo, folhas soltas.
- comoSeFosse PT: "É como numerar as folhas soltas de uma receita comprida: se elas caírem e se misturarem, o que cada folha diz não muda, mas o número mostra o que vem antes."
- comoSeFosse EN: "It is like numbering the loose pages of a long recipe: if they fall and get mixed up, what each page says does not change, but the number shows what comes first."
- ponte PT: "Diferente do número escrito no canto da folha, a marca não fica separada: ela se mistura aos números do próprio vetor, somada a eles ou aplicada como um giro."
- ponte EN: "Unlike the number written in the corner of the page, the mark is not kept apart: it blends into the vector's own numbers, either added to them or applied as a rotation."
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9.

**Opção B**: a temporada lançada de uma vez (capta melhor "os pedaços chegam todos juntos"; não usar junto com a opção B da máscara).
- comoSeFosse PT: "É como uma temporada de série lançada toda de uma vez: os episódios estão todos ali ao mesmo tempo, e só o número diz qual vem antes."
- comoSeFosse EN: "It is like a TV season released all at once: every episode is there at the same time, and only the number tells you which comes first."
- ponte PT: "Diferente do número do episódio, que fica no título, a marca não fica separada: ela se mistura aos números do próprio vetor, somada a eles ou aplicada como um giro."
- ponte EN: "Unlike an episode number, which sits in the title, the mark is not kept apart: it blends into the vector's own numbers, either added to them or applied as a rotation."
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9 (o mundo 6 já usa um app de filmes; domínio vizinho, imagem diferente).

### 4 · atencao (A atenção) — ajustar redação
**Problema:** a imagem passa, mas convida o equívoco nº 1 da parada (escolher umas travessas e pular as outras), e a ponte tenta dizer três coisas numa frase. "Mais do que combina" é ambíguo em PT. Além disso, "restaurante a quilo" + "pesos de atenção" esbarra em "pesos", termo reservado à memória paramétrica ("o que ficou nos pesos").

**Opção A (recomendada)**: mantém a imagem; ponte com uma ideia só.
- comoSeFosse PT: "É como montar um prato no restaurante a quilo: você põe um pouco de várias travessas, mais daquilo que combina com o que veio buscar, e o prato tem tamanho fixo."
- comoSeFosse EN: (mantém) "It is as if you were filling a plate at a pay-by-weight buffet: a little from several trays, more of whatever matches what you came for, and the plate has a fixed size."
- ponte PT: "Diferente de quem monta o prato, ninguém escolhe nem pula travessa: toda palavra anterior entra com alguma parte, mesmo mínima, e as proporções são refeitas do zero a cada frase."
- ponte EN: "Unlike someone filling a plate, nobody picks or skips a tray: every earlier word gets some share, however small, and the proportions are worked out afresh for every sentence."
- Sugestão fora da analogia: levar ao `comoE` a frase "Essas proporções se chamam pesos de atenção e não são os pesos do modelo." / "These proportions are called attention weights, and they are not the model's weights."
- Nota: C0 3 · C1 2 · C2 3 · C3 3 = 8 (C1 2 pelo EN: buffet a quilo é menos comum fora do Brasil).

**Opção B**: misturar tintas (a saída é uma mistura de verdade, não um prato com porções separadas).
- comoSeFosse PT: "É como misturar tintas para chegar a um tom: você põe um pouco de cada lata, mais das cores parecidas com o tom que procura, e o copo da mistura tem tamanho fixo."
- comoSeFosse EN: "It is like mixing paints to get a shade: a little from each tin, more of the colours closest to the one you want, and the mixing cup has a fixed size."
- ponte PT: "Diferente de quem mistura tinta, ninguém escolhe as proporções: elas saem de uma conta refeita a cada frase, e toda palavra anterior entra com alguma parte, mesmo mínima."
- ponte EN: "Unlike someone mixing paint, nobody chooses the proportions: they come from a calculation redone for every sentence, and every earlier word gets some share, however small."
- Nota: C0 3 · C1 2 · C2 3 · C3 3 = 8. Quebra a dupla com `consulta-chave-valor` (despensa), que hoje é coerente com o prato.

### 4 · cabecas (As cabeças) — trocar
**Problema:** a imagem afirma exatamente o equívoco que a parada combate ("cada cabeça foi programada para uma tarefa, como gramática"), dando nome aos papéis; a ponte corrige depois, mas a imagem já ensinou o errado (C3). Bancas reais costumam ter avaliadores que leem o texto inteiro, não um aspecto cada (C0). Usa pessoas no lugar de componentes e repete a "redação corrigida" do mundo 7. O sprite é `lanterns` e a cena tem feixes de cores: a opção A aproveita isso.

**Opção A (recomendada)**: refletores coloridos.
- comoSeFosse PT: "É como iluminar um palco com vários refletores ao mesmo tempo: cada um, com a sua cor e o seu ângulo, destaca uma parte da cena, e as luzes se somam numa iluminação só."
- comoSeFosse EN: "It is like lighting a stage with several spotlights at once: each one, with its own colour and angle, picks out part of the scene, and the beams add up into a single lighting."
- ponte PT: "Diferente dos refletores, que alguém aponta, ninguém diz a cada cabeça o que destacar: isso surge do treino, e muitas acabam iluminando quase o mesmo lugar."
- ponte EN: "Unlike spotlights, which someone aims, nobody tells each head what to pick out: that emerges from training, and many end up lighting almost the same spot."
- Mapeamento: refletores em paralelo, cada um com cor e ângulo : luzes somadas :: cabeças em paralelo, cada uma com seus pesos : resultados juntados num vetor.
- Nota: C0 3 · C1 3 · C2 2 · C3 3 = 8 ("destacar" fica um pouco aquém de "trazer informação"). Atenção ao mundo 5, que abre com a mesa de som de uma banda: mesmo ambiente (show), imagem diferente.

**Opção B**: as câmeras de uma transmissão de futebol.
- comoSeFosse PT: "É como as câmeras de uma transmissão de futebol: todas filmam o mesmo lance ao mesmo tempo, cada uma de um ângulo, e cada uma pega algo que as outras não pegam."
- comoSeFosse EN: "It is like the cameras at a televised football match: they all film the same move at the same time, each from its own angle, and each catches something the others miss."
- ponte PT: "Diferente das câmeras, que alguém posiciona e das quais a transmissão escolhe uma, ninguém posiciona as cabeças e nada é descartado: o que cada uma capta surge do treino, muitas captam quase o mesmo, e tudo é juntado num vetor só."
- ponte EN: "Unlike cameras, which someone positions and the broadcast picks one of, nobody positions the heads and nothing is dropped: what each captures emerges from training, many capture almost the same thing, and it is all joined into one vector."
- Nota: C0 3 · C1 3 · C2 2 · C3 2 = 7 (a ponte precisa negar duas coisas).

**Opção C**: mantém a banca, sem nomear papéis (mínimo).
- comoSeFosse PT: "É como uma banca em que várias pessoas leem a mesma redação ao mesmo tempo, cada uma reparando em coisas diferentes, e no fim as avaliações se juntam."
- comoSeFosse EN: "It is like a panel where several people read the same essay at once, each noticing different things, and in the end the marks are combined."
- ponte PT/EN: mantém as atuais.
- Nota: C0 3 · C1 3 · C2 2 · C3 2 = 7 (continua com pessoas no lugar de componentes e repete a redação do mundo 7).

### 4 · mascara (A máscara) — trocar
**Problema:** é a mesma imagem do próximo token do mundo 6 ("tapar a próxima palavra"), o caso citado no briefing. O grupo 5–7 recomenda manter a do mundo 6 e trocar esta. Além disso, a folha que desce linha por linha convida a ideia de leitura sequencial, quando o que a máscara tem de próprio é valer para todas as posições ao mesmo tempo, cada uma enxergando só até onde está.

**Opção A (recomendada)**: a fila (a palavra "fila" já descreve os pedaços no mundo 3).
- comoSeFosse PT: "É como uma fila em que todos olham para a frente: cada pessoa vê quem está à frente dela e ninguém vê quem vem atrás, todos ao mesmo tempo."
- comoSeFosse EN: "It is like a queue where everyone faces forward: each person sees who is ahead of them and nobody sees who is behind, all at the same time."
- ponte PT: "Diferente da fila, em que bastaria virar o pescoço, aqui o que vem depois já está ali e é escondido de propósito: as notas das palavras seguintes são zeradas para você treinar a previsão sem ver a resposta."
- ponte EN: "Unlike a queue, where you could just turn around, here what comes next is already there and is hidden on purpose: the scores of later words are set to zero so you practise predicting without seeing the answer."
- Mapeamento: cada pessoa vê só quem está à frente, todas ao mesmo tempo :: cada palavra usa só as anteriores, em todas as posições de uma vez.
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9. A ponte responde ao `limit` (a barreira não é física; o texto inteiro está disponível) e ao equívoco "o futuro ainda não foi escrito". Se `camadas` mantiver "fila de revisores", haverá duas filas no mundo 4: mais um motivo para trocar `camadas`.

**Opção B**: amigos vendo a mesma série (não usar junto com a opção B de `posicao`).
- comoSeFosse PT: "É como uma roda de amigos que estão vendo a mesma série, cada um num episódio: na conversa, cada um só sabe o que aconteceu até onde assistiu."
- comoSeFosse EN: "It is like a group of friends watching the same series, each on a different episode: in the conversation, each one only knows what happened up to where they are."
- ponte PT: "Diferente dos amigos, que ainda não viram o resto, aqui o texto inteiro já está ali: a máscara esconde de propósito o que vem depois, zerando as notas das palavras seguintes, para você treinar a previsão sem ver a resposta."
- ponte EN: "Unlike the friends, who have not watched the rest yet, here the whole text is already there: the mask hides what comes next on purpose, setting the scores of later words to zero, so you practise predicting without seeing the answer."
- Nota: C0 3 · C1 3 · C2 3 · C3 2 = 8 (a imagem convida justamente o equívoco "o futuro ainda não existe"; a ponte desfaz).

### 4 · camadas (Os andares) — trocar
**Problema:** "fila de revisores com o mesmo formulário" é cena de trabalho (escritório, editora), põe pessoas no lugar dos andares e repete a cena do `corredor-central` (gente mexendo num texto). O mecanismo é bom; a troca preserva "mesma forma, regulagem própria, cada um sobre o que o anterior deixou". Observação fora do escopo: a parada `bloco-transformer` usa "fila de revisores" no `fact` do 2º equívoco; se a troca for aceita, vale alinhar a parada.

**Opção A (recomendada)**: filtros de foto em sequência.
- comoSeFosse PT: "É como passar a mesma foto por vários filtros, um depois do outro: todos mexem em brilho, cor e contraste, cada um do seu jeito, e cada um trabalha sobre a foto como o anterior a deixou."
- comoSeFosse EN: "It is like running the same photo through several filters, one after another: they all adjust brightness, colour and contrast, each in its own way, and each works on the photo as the previous one left it."
- ponte PT: "Diferente dos filtros, que alguém escolhe olhando a foto, nenhum andar sabe o que está ajustando nem confere o resultado: a regulagem de cada um sai do treino."
- ponte EN: "Unlike filters, which someone picks while looking at the photo, no floor knows what it is adjusting or checks the result: each floor's settings come from training."
- Mapeamento: filtros com os mesmos tipos de ajuste, regulagem própria, em sequência :: andares com a mesma estrutura, pesos próprios, em sequência sobre o vetor.
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9. A imagem convida "cada filtro refaz a foto inteira", e o elemento seguinte (`corredor-central`) corrige isso: é a "segunda analogia que corrige a primeira". Conversa com o mundo 5 (normalização = fotos do álbum no mesmo tamanho), que acontece dentro de cada andar.

**Opção B**: o prédio de plantas iguais (coerente com a torre, mas sem a sequência).
- comoSeFosse PT: "É como um prédio em que todos os andares têm a mesma planta, mas cada apartamento é mobiliado de um jeito."
- comoSeFosse EN: "It is like a building where every floor has the same layout, but each flat is furnished differently."
- ponte PT: "Diferente do prédio, em que cada andar fica parado no seu lugar, aqui o vetor de cada palavra passa por todos, um depois do outro; e a “mobília” de cada andar, os pesos, sai do treino, não de alguém."
- ponte EN: "Unlike the building, where each floor just stays put, here each word's vector passes through all of them, one after another; and each floor's “furniture”, its weights, comes from training, not from anyone."
- Nota: C0 3 · C1 3 · C2 2 · C3 2 = 7.

---

## 3. Itens ok: observações curtas
- **corpus**: padrão. A `intro[1]` do mundo 1 já usa a criança ("Uma criança aprende a falar com tudo o que ouve e lê ao redor"), antes de a pessoa abrir o elemento. Não é erro; se quiser que a imagem apareça pela primeira vez no elemento, a fala pode ficar: PT "Você vai aprender com textos do mundo inteiro, que chegam a este vale: notícias, conversas, livros, receitas. É deles que você vai ser feito." / EN "You will learn from texts from all over the world, which arrive in this valley: news, conversations, books, recipes. They are what you will be made of." (Sugestão; não aplicada.)
- **contaminacao**: passa com folga. Convive com outras imagens de escola (mundos 6, 7 e 9); com as trocas de `sinteticos` e `cabecas` acima, os mundos 1 a 4 saem dessa saturação.
- **dimensoes**: EN "people in different blocks and floors" soa brasileiro; opcional: "people in different buildings and on different floors".
- **corredor-central**: passa; o "documento compartilhado" fica no limite do "trabalho". Se o usuário quiser zerar isso, alternativa doméstica com a mesma ponte: PT "É como uma lista de compras compartilhada no celular: cada um só acrescenta itens, sem apagar nada; se alguém não precisa de nada, a lista segue como estava." / EN "It is like a shared shopping list on your phone: everyone only adds items and never deletes anything; if someone needs nothing, the list stays as it was." (ponte atual, trocando "comentários" por "itens"/"items").

## 4. Riscos transversais
- **Restaurante e cozinha** já aparecem nos mundos 4 (a quilo, despensa), 7 (lanchonete, júri de culinária), 8 (cozinha do restaurante) e 10 (comanda). As propostas acima não acrescentam nenhuma (exceto a farinha da peneira, no mundo 1).
- **Narrativa:** nenhuma troca recomendada exige mudar `intro`/`outro`. A única mudança fora de `pt`/`en` do elemento é `privacidade` (nome, sprite e `interaction`), que é decisão de conteúdo e de código.
- **Dependências entre opções:** custo-idioma B e bytes B só valem com tokenizador A; posicao B e mascara B não devem ser adotadas juntas; a troca de `camadas` remove a segunda "fila" do mundo 4 se a máscara virar fila.
