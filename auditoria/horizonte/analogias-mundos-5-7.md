# Analogias dos mundos 5 a 7: revisão ("como se fosse")

**Escopo:** `data/worlds/neuronios.json` (5), `treino.json` (6), `pos-treino.json` (7). Só revisão: nenhum JSON foi editado. Tudo abaixo é **sugestão**; o usuário decide item por item.
**Padrão de referência:** `corpus` do mundo 1 ("tudo o que uma criança ouve e lê nos primeiros anos").
**Paradas conferidas:** `pesos-camadas`, `mlp-normalizacao`, `previsao-proximo-token`, `camada-saida`, `funcao-perda`, `retropropagacao`, `otimizador`, `ajuste-instrucoes`, `preferencias-alinhamento`. Imagens dos outros mundos foram conferidas para evitar repetição.

**Como ler as notas.** C0 = verdadeira no próprio mundo dela (3 = verdadeira; 2 = verdadeira, mas com detalhe colado da IA ou cenário inventado; 1 ou menos = falsa). C1 = reconhecível em 10 s, PT e EN. C2 = compartilha o mecanismo. C3 = leva ao "como é", e a ponte diz a inferência errada. **Total = C1 + C2 + C3 (de 9).** Regra: C0 abaixo de 3 ou total abaixo de 7 → não está ok. As regras herdadas (gramática única, imagem repetida, pessoas só onde a pessoa é real) também podem tirar um item do "ok".

## 1. Tabela

| Mundo | Elemento | C0 | C1 | C2 | C3 | Total | Veredito |
|---|---|---|---|---|---|---|---|
| 5 | pesos (mesa de som) | 3 | 2 | 3 | 3 | 8 | ok |
| 5 | neuronio (média ponderada da escola) | 3 | 2 | 3 | 3 | 8 | ok |
| 5 | ativacao (porta que abre para um lado) | 3 | 3 | 2 | 3 | 8 | ok |
| 5 | mlp (caixa do mercado) | 3 | 3 | 3 | 2 | 8 | ajustar redação |
| 5 | normalizacao (fotos do álbum no mesmo tamanho) | 3 | 3 | 3 | 3 | 9 | ok |
| 5 | especialistas (atendimento eletrônico) | 2 | 3 | 2 | 3 | 8 | ajustar redação |
| 6 | proximo-token (dedo tapando a palavra) | 3 | 3 | 3 | 3 | 9 | trocar (imagem repetida: um dos dois lados) |
| 6 | camada-saida (nota de compatibilidade no app de filmes) | 3 | 2 | 3 | 2 | 7 | ajustar redação |
| 6 | perda (bolão de fichas) | 2 | 2 | 3 | 3 | 8 | trocar |
| 6 | retropropagacao (bolo doce demais) | 3 | 3 | 2 | 2 | 7 | ajustar redação |
| 6 | otimizador (temperatura do chuveiro) | 3 | 3 | 3 | 3 | 9 | ok |
| 6 | sobreajuste (decorar a lista de exercícios) | 3 | 3 | 3 | 3 | 9 | ok |
| 7 | ajuste-instrucoes (cozinheiro no balcão da lanchonete) | 3 | 3 | 3 | 3 | 9 | ok |
| 7 | formato-conversa (texto de peça de teatro) | 3 | 3 | 3 | 3 | 9 | ok |
| 7 | preferencias (júri do concurso de culinária) | 3 | 3 | 3 | 3 | 9 | ok |
| 7 | jurado (ajudante de cozinha que aprende o gosto do júri) | 2 | 2 | 3 | 3 | 8 | ajustar redação |
| 7 | principios (regulamento na parede do concurso) | 3 | 3 | 2 | 3 | 8 | ok |
| 7 | agradar-jurado (redação comprida para a professora) | 3 | 3 | 3 | 3 | 9 | trocar (quebra a gramática do mundo) |
| 7 | sem-jurado (exame de vista, lente 1 ou 2) | 3 | 3 | 3 | 3 | 9 | ok |

**Contagem:** 11 ok · 5 ajustar redação · 3 trocar (19 analogias).

### Linhas de mapeamento (critério 2)
- pesos: botão : quanto cada canal pesa no som :: peso : quanto cada entrada pesa no resultado; som final : soma dos canais :: saída : soma ponderada.
- neuronio: peso da prova : nota da prova :: peso : entrada; soma : soma; nota mínima : ativação.
- ativacao: empurrar a favor : soma positiva :: passa : sai; empurrar contra : negativa :: fica parado : zero. (A porta não passa a *intensidade*; a ponte corrige.)
- mlp: produto passa sozinho : cada pedaço passa sozinho (por posição); código : padrão do vetor :: cadastro : associação guardada nos pesos.
- normalizacao: foto : vetor :: tamanho : escala :: o que a foto mostra : direção (proporções).
- especialistas: ligação : pedaço :: setor : especialista :: encaminhamento : roteador; setores que não atendem : pesos parados.
- proximo-token: dedo : futuro escondido :: aposta : chances :: levantar o dedo : o próprio texto é o gabarito.
- camada-saida: título : token :: nota de compatibilidade : logit (comparação entre dois perfis) :: lista de notas ≠ escolha : logits ≠ decodificação.
- perda: fichas : chances (somam 100) :: resultado que saiu : token que veio :: penalidade : perda.
- retropropagacao: etapas : andares :: voltar da cobertura à massa : de trás para a frente :: quanto cada açúcar pesou : gradiente.
- otimizador: quanto girar : taxa de aprendizado :: passar do ponto : oscilar/disparar :: girar pouquinho : treino lento.
- sobreajuste: lista : textos do treino :: prova nova : textos separados :: decorar : sobreajuste.
- ajuste-instrucoes: saber cozinhar : conhecimento do pré-treino :: ver pedidos e pratos : pares pedido-resposta :: jeito de atender : formato e estilo.
- formato-conversa: nome do personagem : token de papel :: ler as falas de todos : contexto :: ensaiar só as suas : erro medido só nas falas do assistente.
- preferencias: provar dois e apontar : comparar duas respostas :: não escrever a receita : mais fácil que escrever a resposta perfeita.
- jurado: ajudante : modelo de recompensa :: ver o júri provar : treinar com comparações :: dar notas nos treinos : pontuar respostas no RL.
- principios: regulamento : lista de princípios :: quem julga segue a lista : comparador guiado pelos princípios (RLAIF).
- agradar-jurado: nota maior a redação longa : viés do jurado :: escrever mais, não melhor : reward hacking.
- sem-jurado: "lente 1 ou 2?" : par de preferência :: grau ajustado direto : modelo ajustado direto :: sem nota de 0 a 10 : sem modelo de recompensa separado.

---

## 2. Itens que não estão ok

### 5 · mlp (A oficina) — ajustar redação
**Problema:** o caixa é uma consulta exata a um cadastro feito por alguém, ou seja, convida a ideia de banco de dados, o primeiro equívoco de `pesos-camadas` ("guarda os textos como um banco de dados que consulta"). Também sugere que já há algo cadastrado, e no mundo 5 os pesos ainda estão ao acaso. A ponte atual cobre a sobreposição, mas não nega o cadastro.

**Opção A (recomendada)**: mantém a imagem, troca só a ponte.
- comoSeFosse PT: (mantém) "É como passar as compras no caixa do mercado: cada produto passa sozinho pelo leitor, e o código dele faz aparecer o preço e o nome que estavam cadastrados."
- comoSeFosse EN: (mantém) "It is like going through a supermarket checkout: each item passes the scanner on its own, and its barcode brings up the price and name stored for it."
- ponte PT: "Diferente do caixa, não há um cadastro com um registro exato para cada código: o treino é que vai gravar as associações nos pesos, e muitos padrões vão acender em parte ao mesmo tempo, sobrepostos nos mesmos neurônios."
- ponte EN: "Unlike the checkout, there is no list with one exact record per barcode: training is what will write the associations into the weights, and many patterns will light up partly at once, overlapping in the same neurons."
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9.

**Opção B**: suaviza a frase da imagem e mantém a ponte atual.
- comoSeFosse PT: "É como passar as compras no caixa do mercado: cada produto passa sozinho pelo leitor, e o código dele faz aparecer o que está ligado a ele, como o preço e o nome."
- comoSeFosse EN: "It is like going through a supermarket checkout: each item passes the scanner on its own, and its barcode brings up what is linked to it, such as the price and name."
- ponte PT/EN: mantém as atuais.
- Nota: C0 3 · C1 3 · C2 3 · C3 2 = 8 (o "banco de dados" continua sem negação explícita).

### 5 · especialistas (A mistura de especialistas) — ajustar redação
**Problema:** "encaminhada só para um ou dois setores" é detalhe do Mixtral (2 de 8) colado na imagem: numa central de verdade, a ligação vai para um setor por vez. (Fora da analogia, dois avisos: a afirmação de que, no Mixtral, a escolha "não segue o tema do texto" não está nas `evidence` de `mlp-normalizacao`, embora venha do artigo de Jiang et al., 2024, já listado nas fontes. Convém incluí-la como evidência. E a `interaction` põe "uma pessoa na porta" como roteador, o que fere a regra de pessoas só onde a pessoa é real; sugestão: "um painel na porta que acende duas bancadas".)

**Opção A (recomendada)**: imagem verdadeira; a ponte diz que aqui são dois de uma vez e que os resultados se somam.
- comoSeFosse PT: "É como o atendimento eletrônico de uma central: cada ligação é encaminhada para um setor só, e os outros nem chegam a atender."
- comoSeFosse EN: "It is like an automated phone line: each call is routed to a single department, and the others never pick up."
- ponte PT: "Diferente da central, ninguém define o assunto de cada especialista: uma pequena rede ajustada no treino escolhe poucos a cada pedaço (no Mixtral, dois) e soma o que eles devolvem, e essa escolha não segue o tema do texto."
- ponte EN: "Unlike the phone line, nobody assigns each expert a topic: a small network adjusted during training picks a few for every piece (two, in Mixtral) and adds up what they return, and that choice does not follow the topic of the text."
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9.

**Opção B**: só corrige a imagem e mantém a ponte atual.
- comoSeFosse PT/EN: como na opção A.
- ponte PT/EN: mantém as atuais.
- Nota: C0 3 · C1 3 · C2 2 · C3 3 = 8 (fica sem dizer que mais de um especialista trabalha ao mesmo tempo).

### 6 · proximo-token (Prever o próximo token) — trocar (de um dos lados)
**Problema:** é a mesma imagem da máscara do mundo 4 ("estudar cobrindo a página com uma folha… adivinhar a próxima linha"), o exemplo citado no briefing. Aqui a imagem passa com folga: é o `everydayExample` da própria parada e casa com a `interaction` (livro na bigorna com a palavra tapada). Já no mundo 4 ela descreve a tarefa de prever, e não o que a máscara tem de próprio (todas as posições ao mesmo tempo, cada uma enxergando só até onde está).

**Opção A (recomendada)**: manter aqui e trocar a imagem da máscara no mundo 4. Isso depende do grupo dos mundos 3 e 4; é deliberação, não está decidido.
- comoSeFosse, ponte PT/EN: mantém os atuais.
- Nota: 3 · 3 · 3 · 3 = 9.

**Opção B**: se o mundo 4 ficar como está, trocar aqui.
- comoSeFosse PT: "É como ouvir alguém que fala devagar e completar a frase na cabeça antes de a pessoa terminar: quando a palavra vem, você confere se acertou."
- comoSeFosse EN: "It is like listening to someone who talks slowly and finishing their sentence in your head before they do: when the word comes, you check whether you were right."
- ponte PT: "Diferente de quem completa a frase na cabeça, você não escolhe uma palavra: dá chances a dezenas de milhares de opções, e o treino confere a chance que você deu à certa."
- ponte EN: "Unlike someone finishing a sentence in their head, you do not pick one word: you give chances to tens of thousands of options, and training checks the chance you gave the right one."
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9. Combina com o espelho da parada (o cérebro também antecipa a próxima palavra). Custo: a `interaction` ("livro aberto na bigorna com a próxima palavra tapada") deixa de casar com a imagem; sugestão: "uma frase sendo dita na forja, com a última palavra ainda por vir".

### 6 · camada-saida (A camada de saída) — ajustar redação
**Problema:** quem usa streaming pensa no "98% relevante", que tem cara de porcentagem. Isso reforça o equívoco 2 da parada ("logits já são probabilidades"), e a ponte atual não o nega. O C1 também cai um pouco para quem não usa esse tipo de app.

**Opção A (recomendada)**: mantém a imagem, troca só a ponte.
- comoSeFosse PT/EN: mantém os atuais.
- ponte PT: "Diferente do app, você dá nota a todos os tokens do vocabulário de uma vez, e essas notas ainda não são chances: podem até ser negativas, e esta camada não escolhe nenhum token."
- ponte EN: "Unlike the app, you score every token in the vocabulary at once, and these scores are not chances yet: they can even be negative, and this layer picks no token at all."
- Nota: C0 3 · C1 2 · C2 3 · C3 3 = 8.

**Opção B**: tira a sugestão de porcentagem também da imagem.
- comoSeFosse PT: "É como o app de filmes que dá a cada título uma nota de afinidade com o seu gosto: a lista de notas ainda não é a escolha do que assistir."
- comoSeFosse EN: "It is like a streaming app that gives every title a score for how well it fits your taste: the list of scores is not yet the choice of what to watch."
- ponte PT/EN: como na opção A.
- Nota: C0 3 · C1 2 · C2 3 · C3 3 = 8. A opção A basta; a B só vale se o usuário quiser afastar de vez a leitura em porcentagem.

### 6 · perda (A função de perda) — trocar
**Problema:** "um bolão diferente" admite que o objeto não existe: a pessoa precisa aprender a regra do jogo dentro da frase (C0 e C1 caem). O mecanismo é ótimo; a imagem é inventada.

**Opção A (recomendada)**: a mala de tamanho fixo.
- comoSeFosse PT: "É como fazer a mala sem saber o tempo que vai fazer: o espaço é fixo, você divide entre roupa de frio e de calor, e quanto menos espaço deu ao tempo que fez, pior a viagem."
- comoSeFosse EN: "It is like packing for a trip without knowing the weather: the space is fixed, you split it between warm and cool clothes, and the less space you gave to the weather you actually get, the worse the trip."
- ponte PT: "Diferente da viagem, o tempo que fez aqui é só o texto que veio: a perda não mede se ele é verdadeiro, e uma informação falsa repetida em muitos textos, se for previsível, também dá perda baixa."
- ponte EN: "Unlike the trip, the weather here is just the text that came next: the loss does not measure whether it is true, and a falsehood repeated across many texts, if it is predictable, also gives a low loss."
- Nota: C0 3 · C1 3 · C2 3 (espaço fixo : chances que somam 100%; só conta o espaço dado ao tempo que fez : só conta a chance do token certo; nada para o frio e fez frio : perda enorme) · C3 3 = 9.
- Custo: o laboratório `lossBet` e a `interaction` usam fichas. Elas podem continuar como representação da chance; se o usuário quiser casar as duas coisas, troca-se "fichas" por "espaço na mala" na `interaction`.

**Opção B**: manter o bolão, com a regra assumida.
- comoSeFosse PT: "É como um bolão com uma regra a mais: em vez de cravar um placar, cada um espalha 100 fichas entre os placares possíveis e perde mais pontos quanto menos fichas pôs no resultado que saiu."
- comoSeFosse EN: "It is like a betting pool with one extra rule: instead of picking one score, everyone spreads 100 chips across the possible scores and loses more points the fewer chips they put on the actual result."
- ponte PT/EN: mantém as atuais.
- Nota: C0 2 · C1 2 · C2 3 · C3 3 = 8. Vantagem: continua a ideia de "apostar" do próximo token e casa com o laboratório. Desvantagem: o objeto continua sem existir no cotidiano.

### 6 · retropropagacao (A retropropagação) — ajustar redação
**Problema:** no bolo, cada açúcar adoça direto e a ordem de volta não importa (C2 = 2). Além disso, a imagem não marca o ponto que a parada mais combate: calcular as setas ainda não muda nada (o equívoco "retropropagação é o algoritmo inteiro").

**Opção A (recomendada)**: mesma imagem, com "antes de mudar a receita".
- comoSeFosse PT: "É como um bolo que saiu doce demais: você refaz o caminho da cobertura até a massa e anota quanto o açúcar de cada etapa pesou no excesso, antes de mudar qualquer coisa na receita."
- comoSeFosse EN: "It is like a cake that came out too sweet: you retrace your steps from the icing back to the batter and note how much the sugar in each step added to the excess, before changing anything in the recipe."
- ponte PT/EN: mantém as atuais (as setas valem só para aquele lote).
- Nota: C0 3 · C1 3 · C2 2 · C3 3 = 8.

**Opção B**: mostra a cadeia (o efeito de uma etapa passa pelas seguintes).
- comoSeFosse PT: "É como um bolo que saiu doce demais, com um recheio feito com calda: você volta do bolo para o recheio e do recheio para a calda, e em cada passo usa quanto de uma etapa entrou na seguinte para estimar quanto o açúcar de cada uma pesou."
- comoSeFosse EN: "It is like a cake that came out too sweet, with a filling made from syrup: you go back from the cake to the filling and from the filling to the syrup, and at each step you use how much of one stage went into the next to estimate how much each one's sugar counted."
- ponte PT/EN: mantém as atuais.
- Nota: C0 3 · C1 2 · C2 3 · C3 2 = 7 (mais fiel à regra da cadeia, mas mais longa e sem o "ainda não muda nada").

### 7 · jurado (O jurado) — ajustar redação
**Problema:** o ajudante que dá notas nos treinos de um concurso é um cenário plausível, mas não cotidiano (C0 e C1 = 2). Ele é a peça que liga o júri (pessoas) ao "Agradar o jurado". Fora da analogia, um aviso: "o júri" (pessoas, em `preferencias`) e "o jurado" (modelo, aqui) são nomes quase iguais para coisas opostas, o que pode confundir; é deliberação de nome, fora deste escopo.

**Opção A (recomendada)**: mantém o ajudante e dá a ele a função real da cena: poupar o júri de provar tudo, o que espelha "pessoas comparam só uma amostra".
- comoSeFosse PT: "É como o ajudante de cozinha que, de tanto ver o júri provar, aprende o gosto dele e passa a dar notas aos pratos de treino, para o júri não ter de provar todos."
- comoSeFosse EN: "It is like a kitchen assistant who, after watching the judges taste so many times, learns their taste and starts scoring the practice dishes, so the judges do not have to taste them all."
- ponte PT/EN: mantém as atuais (nega que o jurado prove ou tenha gosto).
- Nota: C0 2 · C1 2 · C2 3 · C3 3 = 8. O C0 sobe pouco, mas a cadeia júri → ajudante → "agradar" fica inteira.

**Opção B**: uma figura que existe de fato, a subchef.
- comoSeFosse PT: "É como a subchef que, de tanto ver o chef provar e escolher, aprende o gosto dele e passa a dar a nota dos pratos quando ele não está."
- comoSeFosse EN: "It is like a sous-chef who, after watching the head chef taste and choose so many times, learns his taste and starts rating the dishes when he is not around."
- ponte PT: "Diferente da subchef, o jurado não prova nem tem gosto: é um modelo que imita padrões das escolhas que viu e pode dar nota alta a respostas que nenhuma pessoa preferiria."
- ponte EN: "Unlike the sous-chef, the judge neither tastes nor has a taste: it is a model that imitates patterns in the choices it saw, and it can give high scores to answers no person would prefer."
- Nota: C0 3 · C1 2 · C2 3 · C3 3 = 8. Custo: sai do concurso (o júri vira "o chef"); se escolhida, a opção A de "agradar-jurado" deve trocar "o ajudante" por "a subchef".

### 7 · agradar-jurado (Agradar o jurado) — trocar
**Problema:** a imagem passa no teste com folga, mas troca de cenário no meio da cadeia. O jurado, que o elemento anterior acabou de apresentar como o ajudante de cozinha, vira uma professora; e o mundo inteiro fala de cozinha e concurso. É a terceira imagem escolar do grupo (média, lista de exercícios, redação) e repete a redação da banca do mundo 4. A professora (uma pessoa) também está no lugar de um componente, sem ponte que negue isso. A própria parada já sugere a versão de cozinha ("cozinhar para agradar ao júri, e não a quem vai comer").

**Opção A (recomendada)**: fica na cozinha; a porção maior faz o papel da resposta mais longa (casa com o modo `hack` do laboratório).
- comoSeFosse PT: "É como a cozinheira que percebe que o ajudante dá nota maior a pratos mais cheios e passa a servir porções maiores, não mais gostosas."
- comoSeFosse EN: "It is like a cook who notices the assistant gives higher marks to fuller plates and starts serving bigger portions, not tastier ones."
- ponte PT: "Diferente da cozinheira, você não decide agradar ninguém: o ajuste só empurra os seus números na direção da nota, mesmo quando a nota está errada."
- ponte EN: "Unlike the cook, you do not decide to please anyone: tuning just pushes your numbers towards the score, even when the score is wrong."
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = 9.

**Opção B**: manter a professora (atual).
- comoSeFosse, ponte PT/EN: mantém os atuais.
- Nota: 3 · 3 · 3 · 3 = 9, com o custo de quebrar a gramática e repetir a imagem escolar.

**Narrativa:** nenhuma troca deste grupo exige mudar `intro`/`outro`.

---

## 3. Observações transversais (para deliberação; nada aplicado)
1. **Lanchonete e balcão nos mundos 7, 8 e 10.** O balcão da lanchonete (ajuste por instruções, mundo 7), o recado da gerente no balcão (prompt, mundo 8) e a comanda da lanchonete (ferramentas, mundo 10) podem virar uma gramática única, o que é bom. Mas os papéis se invertem: no 7 você *é* quem cozinha; no 10, a cozinha é de fora e você só manda a comanda. Decidir se é cenário comum, e, se for, quem você é nele.
2. **Imagens escolares em excesso.** Neste grupo: média da escola (neurônio), lista de exercícios (sobreajuste) e redação (agradar). Nos outros: gabarito vazado (mundo 1), banca de redação (4), Enem (9), prova com consulta (10). Sobreajuste ("decorar a lista") e contaminação ("estudar com o gabarito") ficam muito próximos, para conceitos que a pessoa pode confundir. Não troquei, porque ambos passam; fica o alerta.
3. **Pesos e unidade com a mesma relação.** A mesa de som e a média ponderada mostram as duas a soma ponderada. Como estão em elementos diferentes e cada uma tem uma imagem só, as duas passam. Se o usuário quiser diferenciar, a mesa de som pode enfatizar "a mesma mesa com os botões em outra posição dá outra música" (o `everydayExample` da parada), deixando a conta para a média.
