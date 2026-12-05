# Analogias dos mundos 8 a 10: revisão ("como se fosse")

**Modo:** só revisão. Nada foi aplicado em `data/worlds/uso.json`, `confianca.json` ou `agentes.json`; tudo abaixo é sugestão para o usuário decidir item por item.
**Base:** `brief-alinhar-analogias.md` (critério 0 primeiro), agente roteirista, paradas ligadas (`limit`, `misconceptions`, `everydayExample`) e os `comoSeFosse` dos mundos 1 a 7, usados para checar repetição e gramática.
**Padrão de qualidade:** o `corpus` do mundo 1 ("tudo o que uma criança ouve e lê nos primeiros anos").

**Como li as notas (0 a 3 por critério, total de 12):**
- C0 abaixo de 3 leva pelo menos a "ajustar": o critério 0 elimina, como no caso do rio.
- C3 abaixo de 3 também leva a "ajustar", porque nesses casos a ponte deixa passar a inferência errada ou afirma algo falso.
- Uma nota 2 em C1 ou C2 é tolerada.
- "Trocar" vale quando a imagem em si falha ou colide com outro elemento. "Ajustar" vale quando a imagem fica e só a redação muda.

---

## 1. Tabela

| Mundo | Elemento | C0 verdadeira | C1 reconhecível | C2 mecanismo | C3 leva ao "como é" | Total | Veredito |
|---|---|---|---|---|---|---|---|
| 8 | pesos-congelados (livro impresso + caderno) | 3 | 3 | 2 | 2 | 10 | ajustar redação |
| 8 | prompt (recado da gerente no balcão) | 3 | 3 | 2 | 3 | 11 | ok |
| 8 | janela-contexto (mesa de tamanho fixo) | 3 | 3 | 3 | 3 | 12 | ok |
| 8 | perdido-no-meio (pilha de papéis) | 1 | 3 | 2 | 3 | 9 | trocar |
| 8 | geracao (primeira sugestão do teclado) | 3 | 3 | 3 | 2 | 11 | ajustar redação (só a ponte) |
| 8 | temperatura (roleta com fatias proporcionais) | 3 | 3 | 3 | 3 | 12 | ok |
| 8 | corte-opcoes (tirar fatias minúsculas) | 1 | 2 | 3 | 2 | 8 | ajustar redação |
| 8 | kv-cache (cozinha de restaurante cheio) | 2 | 2 | 3 | 1 | 8 | trocar |
| 9 | alucinacao (cantar música que sabe pela metade) | 3 | 3 | 3 | 3 | 12 | ok |
| 9 | avaliacao (Enem) | 3 | 2 | 3 | 3 | 11 | ok |
| 9 | calibracao (previsão do tempo 70%) | 3 | 2 | 3 | 3 | 11 | ok |
| 9 | guardrails (porteiro do prédio) | 3 | 2 | 3 | 2 | 10 | ajustar redação (só a ponte) |
| 9 | jailbreak (primo da aniversariante) | 3 | 3 | 3 | 3 | 12 | ok |
| 9 | prompt-injection (correspondência da vizinha) | 2 | 3 | 2 | 2 | 9 | ajustar redação |
| 9 | red-teaming (testar a entrada da casa) | 3 | 3 | 3 | 3 | 12 | ok |
| 10 | rag (prova com consulta) | 2 | 3 | 3 | 1 | 9 | trocar |
| 10 | memoria-externa (caderno de fiado) | 2 | 2 | 3 | 3 | 10 | ajustar redação |
| 10 | ferramentas (comanda da lanchonete) | 3 | 3 | 3 | 3 | 12 | ok |
| 10 | permissoes (celular configurado para criança) | 3 | 3 | 3 | 2 | 11 | ajustar redação (só a ponte) |
| 10 | mcp (padrão de tomada) | 2 | 3 | 3 | 3 | 11 | ajustar redação |
| 10 | ciclo-agente (entregador de aplicativo) | 2 | 3 | 3 | 2 | 10 | ajustar redação |
| 10 | observabilidade (histórico da corrida) | 2 | 3 | 3 | 3 | 11 | ajustar redação |

**Contagem:** 9 ok · 10 ajustar redação · 3 trocar (22 analogias).

### Linhas de mapeamento (critério 2), na versão atual
- **pesos-congelados:** impressão : fixa o texto :: fim do treino : fixa os pesos. O "caderno à parte" fica ambíguo: corresponde à mesa (contexto) ou à memória externa?
- **prompt:** gerente : quem desenvolve o produto; recado no balcão : system prompt :: orienta cada atendimento que vem depois.
- **janela-contexto:** mesa de tamanho fixo : só se usa o que está em cima :: janela : só se processa o que cabe.
- **perdido-no-meio:** posição na pilha : facilidade de achar :: posição no contexto : quanto a informação é usada.
- **geracao:** tocar na sugestão : escolher o token; a palavra entra e as sugestões mudam :: o token é anexado e o texto volta a passar por você.
- **temperatura:** tamanho da fatia : chance; girar : sortear.
- **corte-opcoes:** tirar fatias minúsculas : top-k e top-p cortam a cauda.
- **kv-cache:** preparo na bancada : não refazer :: KV cache : não recalcular; espaço da bancada : quantos pedidos cabem :: memória da placa : tamanho do lote.
- **alucinacao:** melodia e ritmo certos : fluência; letra preenchida : fato inventado com a mesma segurança.
- **avaliacao:** mesmas questões e gabarito para todos : comparar notas :: benchmark.
- **calibracao:** "70% de chuva" : chover em ~7 de 10 dias assim :: "90% de certeza" : acertar ~90% dessas vezes.
- **guardrails:** porteiro confere quem entra e o que sai sem mexer dentro dos apartamentos :: filtros de entrada e de saída que não mudam os pesos.
- **jailbreak:** história inventada : passar pela regra :: disfarce : obter o que a recusa barra; a vontade de ser gentil contra a regra :: ser útil contra seguir a regra.
- **prompt-injection:** bilhete no meio da correspondência : ordem escondida no dado.
- **red-teaming:** tentar entrar de propósito : achar a falha antes do ladrão.
- **rag:** livro aberto na prova : fonte posta na mesa.
- **memoria-externa:** caderno fora da cabeça : anotação fora dos pesos; abrir o caderno : buscar e pôr na mesa.
- **ferramentas:** comanda em formato combinado : pedido estruturado; a cozinha executa e devolve o prato :: o programa executa e devolve o resultado.
- **permissoes:** apps liberados, compra com senha de adulto, o resto escondido :: ferramenta permitida, aprovação humana, fora do escopo.
- **mcp:** encaixe padrão : um aparelho serve em qualquer tomada :: protocolo padrão : uma ferramenta serve em qualquer aplicação.
- **ciclo-agente:** pegar o pedido, escolher a rota, desviar, encerrar ao entregar ou quando o tempo estoura :: propor a ação, executar, ler o resultado, parar ao verificar ou no limite.
- **observabilidade:** histórico com trechos, horários e valores : rastro com ferramenta, tempo e tokens.

---

## 2. Itens que não estão ok

### 8 · pesos-congelados: ajustar redação
**Problema:** a imagem junta dois objetos (livro e caderno), e a ponte retira o caderno que a própria imagem tinha oferecido. O leitor fica sem saber se o caderno é a mesa ou a memória externa do mundo 10.

**Opção A (recomendada):** só o livro, com a nova edição fazendo o papel da versão futura.
- comoSeFosse PT: "É como um livro que já foi impresso: ninguém que o lê muda o que está escrito nele; para mudar o texto, só uma nova edição."
- comoSeFosse EN: "It is like a book that has already been printed: nobody who reads it changes what is written in it; changing the text takes a new edition."
- ponte PT: "Diferente de um livro, que diz sempre a mesma coisa, você responde conforme o que está na sua mesa: exemplos e correções mudam a resposta desta conversa sem mudar uma linha dos seus pesos."
- ponte EN: "Unlike a book, which always says the same thing, you answer according to what is on your desk: examples and corrections change this conversation's answer without changing a line of your weights."
- Mapeamento: impressão : fixa o texto :: fim do treino : fixa os pesos; nova edição : texto novo :: versão futura : pesos novos.
- Nota: C0 3 · C1 3 · C2 3 · C3 3 = **12**. Combate o equívoco "ele aprende o que eu conto" e também o oposto, "ele responde sempre igual".

**Opção B:** mantém o caderno como gancho do mundo 10 e deixa claro de quem ele é.
- comoSeFosse PT: "É como um livro que já foi impresso: quem o usa pode guardar anotações num caderno à parte, mas o texto impresso não muda."
- comoSeFosse EN: "It is like a book that has already been printed: whoever uses it can keep notes in a separate notebook, but the printed text does not change."
- ponte PT: "Diferente do livro, quem guarda esse caderno não é você: se você parece lembrar de outra conversa, foi o programa ao seu redor que guardou anotações e as pôs de volta na sua mesa."
- ponte EN: "Unlike the book's reader, you are not the one keeping that notebook: if you seem to remember another conversation, the program around you kept notes and put them back on your desk."
- Nota: 3 · 3 · 2 · 3 = **11**. Ainda são dois objetos, mas coerentes com o caderno do mundo 10.

### 8 · perdido-no-meio: trocar
**Problema:** numa pilha de verdade, a folha de baixo não se acha logo, porque fica tão escondida quanto a do meio. A frase é falsa no próprio mundo dela.

**Opção A (recomendada): a pasta grossa.** É a mesma imagem do `everydayExample` da parada: o detalhe enterrado no meio de uma pasta de 300 páginas.
- comoSeFosse PT: "É como uma pasta grossa de folhas: a primeira e a última a gente acha logo, abrindo pela frente ou por trás; as do meio são as que passam despercebidas."
- comoSeFosse EN: "It is like a thick ring binder: you find the first and last pages right away, opening it from the front or the back; the ones in the middle are the ones that get missed."
- ponte PT: "Diferente de quem folheia a pasta, você não procura página por página: o meio continua inteiro na sua mesa, e o que piora é o uso que você faz dele."
- ponte EN: "Unlike someone leafing through the binder, you do not search page by page: the middle is still whole on your desk, and what gets worse is how you use it."
- Mapeamento: posição na pasta : facilidade de achar :: posição no contexto : quanto é usado (a curva em U).
- Nota: 3 · 3 · 3 · 3 = **12**.
- Ajuste na `interaction` (sugestão): "Uma pasta grossa aberta na mesa: as primeiras e as últimas folhas brilham, e as do meio ficam mais apagadas quando você monta a resposta. No laboratório, a curva é uma simulação ilustrativa, baseada num estudo de 2023." O sprite `paper-stack` serve, mas uma pasta aberta comunica melhor (fica com quem cuida das fases).

**Opção B: a lista ditada** (efeito de posição serial, Murdock 1962, que está na gaveta da parada).
- comoSeFosse PT: "É como uma lista de compras ditada de uma vez: as primeiras e as últimas coisas a gente guarda; as do meio somem."
- comoSeFosse EN: "It is like a shopping list read out in one go: you remember the first and last items; the middle ones slip away."
- ponte PT: "Diferente de quem ouve a lista, você não esquece nada: o meio continua inteiro na sua mesa, palavra por palavra; o que piora é o uso que você faz dele."
- ponte EN: "Unlike someone hearing the list, you forget nothing: the middle is still on your desk, word for word; what gets worse is how you use it."
- Nota: 3 · 3 · 3 · 2 = **11**. A imagem puxa para "esquecer", justamente o equívoco do `limit`, e sai da gramática da mesa, o que obriga a reescrever a interação.

### 8 · geracao: ajustar redação (só a ponte)
**Problema:** a ponte compara com "apagar", que nem faz parte da brincadeira descrita. Também não desmonta a inferência que a imagem mais convida: "então é só um autocompletar turbinado".

**Opção A (recomendada):**
- comoSeFosse: mantém o atual (PT e EN).
- ponte PT: "Diferente do teclado, que mostra três sugestões, você calcula chances para todos os tokens a partir de tudo o que está na sua mesa; e não apaga: cada token escolhido fica no texto."
- ponte EN: "Unlike the keyboard, which shows three suggestions, you work out chances for every token from everything on your desk; and you never delete: each chosen token stays in the text."
- Nota: 3 · 3 · 3 · 3 = **12**. Responde ao slogan pela escala e pelo contexto inteiro e mantém o equívoco "revisa antes de mostrar" da parada.

**Opção B:** ponte que nomeia o slogan.
- ponte PT: "Diferente do teclado, cada token seu é calculado a partir de tudo o que está na mesa, e não há volta atrás; por isso “autocompletar turbinado” é um slogan, não uma explicação."
- ponte EN: "Unlike the keyboard, each of your tokens is computed from everything on the desk, and there is no going back; that is why “autocomplete on steroids” is a slogan, not an explanation."
- Nota: 3 · 3 · 3 · 3 = **12**. Fica mais didática, mas o tom é de comentário e não de ponte.

### 8 · corte-opcoes: ajustar redação
**Problema:** numa roleta de verdade não se "tiram fatias", e "opção sem sentido" é um atributo do texto da IA colado na imagem. A ponte também não corrige a inferência de que o corte elimina as respostas erradas.

**Opção A (recomendada): redesenhar a roleta.** Combina com o laboratório, em que as fatias cortadas somem e as restantes crescem.
- comoSeFosse PT: "É como redesenhar uma roleta de cartolina antes de girar: as fatias minúsculas são apagadas, e as que ficam se alargam até fechar o círculo."
- comoSeFosse EN: "It is like redrawing a cardboard prize wheel before spinning: the tiny slices are rubbed out, and the ones left are widened until they close the circle."
- ponte PT: "Diferente de tirar da roleta os prêmios ruins, o corte só olha o tamanho da fatia: ele não avalia o que é certo, e o favorito que sobra também pode estar errado."
- ponte EN: "Unlike taking the bad prizes off a wheel, the cut only looks at slice size: it does not judge what is right, and the favourite that remains can be wrong too."
- Mapeamento: apagar as fatias minúsculas : cortar tokens improváveis; alargar as restantes até fechar o círculo : refazer as chances para somar 100%.
- Nota: 3 · 2 · 3 · 3 = **11**.

**Opção B: a regra da casa.** O "gira de novo" equivale exatamente a refazer as chances (amostragem por rejeição).
- comoSeFosse PT: "É como girar a roleta com uma regra combinada: se cair numa fatia minúscula, gira de novo, até cair numa das maiores."
- comoSeFosse EN: "It is like spinning the wheel with a house rule: if it lands on a tiny slice, you spin again until it lands on one of the big ones."
- ponte: a mesma da opção A.
- Nota: 3 · 3 · 3 · 3 = **12**. A comparação é mais exata, mas não casa com o visual da tesoura nem com o `labPlan`.

### 8 · kv-cache: trocar
**Problema:** a cozinha tem um papel diferente em cada mundo. No mundo 10 (ferramentas), a cozinha é o programa que executa os seus pedidos. Aqui, é o servidor que gera os seus tokens. No mundo 7, quem sabe cozinhar é você. Isso quebra a gramática. Além disso, a ponte é incoerente: o preparo na bancada também não "muda o prato".

**Opção A (recomendada): a despensa.** Continua os potes do mundo 5, em que rótulo = chave e conteúdo = valor. O sprite atual (`pot-shelf`) já é esse.
- comoSeFosse PT: "É como a despensa de casa: cada compra vai para um pote com rótulo na prateleira; quando chega mais uma, você só enche um pote novo, sem reembalar tudo, e a prateleira tem tamanho fixo."
- comoSeFosse EN: "It is like a home pantry: each item you buy goes into a labelled jar on the shelf; when one more arrives, you just fill one new jar instead of repacking everything, and the shelf has a fixed size."
- ponte PT: "Diferente da despensa de casa, que guarda tudo de uma semana para outra, esses potes duram uma resposta (ou pouco tempo, para pedidos que começam igual): não são memória da conversa nem mudam os seus pesos."
- ponte EN: "Unlike a home pantry, which keeps things from one week to the next, these jars last for one answer (or a short while, for requests that start the same way): they are not a memory of the conversation, and they do not change your weights."
- Mapeamento: compra nova : token novo; pote com rótulo e conteúdo : chave e valor; não reembalar : não recalcular; prateleira de tamanho fixo : memória da placa de vídeo, que limita o lote.
- Nota: 3 · 3 · 3 · 2 = **11**. Há um risco: confundir a prateleira com a estante do mundo 10. Ele fica mitigado pelo nome "despensa" e pela ponte.
- Repetição: a despensa já aparece no mundo 5, mas para o **mesmo** conceito (chave e valor). É continuação, não reuso para outro conceito, como era o caso de "cobrir o texto". Cabe ao usuário decidir.
- Ajustes decorrentes (sugestão):
  - `name` PT "Os potes guardados" / EN "The kept jars".
  - `interaction`: "Na despensa central da cidade, cada token já lido deixa um pote com rótulo e conteúdo na prateleira; a cada passo entra só um pote novo, e os pedidos de várias pessoas disputam o mesmo espaço."
  - `comoE`: não muda.

**Opção B: o rascunho.**
- comoSeFosse PT: "É como a folha de rascunho de uma conta comprida: os resultados parciais ficam anotados para não serem refeitos, a folha enche conforme a conta cresce e vai para o lixo quando a conta acaba."
- comoSeFosse EN: "It is like the scrap paper for a long sum: partial results are jotted down so they are not redone, the sheet fills up as the sum grows, and it goes in the bin when the sum is done."
- ponte PT: "Diferente de um rascunho, que alguém pode reler depois, o cache não guarda nada para a próxima conversa: só poupa contas desta resposta e, em princípio, não muda o resultado."
- ponte EN: "Unlike scrap paper, which someone can reread later, the cache keeps nothing for the next conversation: it only saves calculations for this answer and, in principle, does not change the result."
- Nota: 3 · 3 · 3 · 2 = **11**. "Anotado" fica perto demais do caderno do mundo 10. Exige trocar o sprite e o nome ("O rascunho do servidor").

### 9 · guardrails: ajustar redação (só a ponte)
**Problema:** o porteiro é uma pessoa no lugar de um componente. A ponte nega o aprendizado, mas não a inferência mais forte da imagem: a de que o filtro "reconhece" quem entra e percebe intenções. Isso esconde os erros nos dois sentidos.

**Opção A (recomendada):** mantém o comoSeFosse.
- ponte PT: "Diferente de um porteiro, o filtro não conhece ninguém nem percebe intenções: classifica o texto, deixa passar disfarces que nunca viu, barra pedidos inocentes, e barrar não corrige você."
- ponte EN: "Unlike a concierge, the filter knows nobody and senses no intentions: it classifies the text, lets through disguises it has never seen, blocks harmless requests, and blocking does not fix you."
- Nota: 3 · 2 · 3 · 3 = **11**. Em EN, "concierge" é natural no inglês britânico usado no jogo; "doorman" seria a alternativa americana.

**Opção B: o detector de metais.** Não usa pessoa e mostra os erros nos dois sentidos.
- comoSeFosse PT: "É como o detector de metais da porta giratória do banco: trava com a fivela do cinto de quem é inocente e não reage ao que não é metal."
- comoSeFosse EN: "It is like the metal detector at an airport: it beeps at an innocent belt buckle and stays silent at anything that is not metal."
- ponte PT: "Diferente do detector, que fica só na entrada, há filtros também na saída; e nenhum deles muda você: barrar uma resposta não corrige os seus pesos."
- ponte EN: "Unlike the detector, which only sits at the entrance, there are filters on the way out too; and none of them changes you: blocking an answer does not fix your weights."
- Nota: 3 · 3 · 3 · 3 = **12**.
- Impacto: renomear "O porteiro"/"The gatekeeper" no `name`, no `comoE` do prompt-injection ("o porteiro pode não reagir" / "the gatekeeper may not react") e nos `logic` do mundo 9. A interação já fala em "sensores", o que até ajuda.

### 9 · prompt-injection: ajustar redação
**Problema:** quem recolhe a correspondência da vizinha não lê as cartas, e a tarefa da IA é justamente ler e resumir. Além disso, "deixe a chave debaixo do tapete" é um pedido escancaradamente suspeito. Isso convida a inferência de que injeção é fácil de perceber, o oposto do `comoE` ("a ordem parece comum").

**Opção A (recomendada):**
- comoSeFosse PT: "É como abrir as cartas da vizinha que viajou, a pedido dela, para contar por telefone o que chegou, e achar numa delas: “quem ler isto, mande uma cópia das outras cartas para este endereço”."
- comoSeFosse EN: "It is like opening the post of a neighbour who is away, at her request, to tell her on the phone what arrived, and finding in one letter: “whoever reads this, send a copy of the other letters to this address”."
- ponte: mantém a atual (PT e EN). Ela já diz a inferência errada: não há fronteira firme entre ler e obedecer.
- Mapeamento: vizinha : pessoa que usa; ler a pedido dela : resumir e-mails; bilhete de um estranho dentro da carta : ordem escondida no dado; mandar cópias para fora : o encaminhamento do laboratório (exemplo.invalid).
- Nota: 3 · 3 · 3 · 3 = **12**. De quebra, deixa de repetir "chave/casa", que é a imagem do red teaming logo depois.

**Opção B:** mudança mínima, com bilhete solto.
- comoSeFosse PT: "É como achar, solto no meio da correspondência que você recolhe para a vizinha que viajou, um bilhete: “quem pegar estas cartas, entregue todas ao portador”."
- comoSeFosse EN: "It is like finding, loose among the post you collect for a neighbour who is away, a note: “whoever picks up these letters, hand them all to the bearer”."
- ponte: mantém a atual.
- Nota: 3 · 3 · 2 · 3 = **11**. Continua sem a leitura a pedido de alguém, que é o que mais aproxima a imagem do resumo de e-mails.

### 10 · rag: trocar
**Problema:** "você pega na estante a página certa" afirma que a página é a certa, e esse é o equívoco que a parada combate (o "braço que sempre traz a ficha certa"). Além disso, a prova repete a imagem do Enem, usado no mundo 9 para outro conceito (o benchmark).

**Opção A (recomendada): o manual aberto na mesa.** Mostra duas das três memórias numa linha: "não de memória" (pesos) contra "a página aberta" (mesa).
- comoSeFosse PT: "É como tirar uma dúvida sobre a máquina de lavar com o manual dela aberto na mesa: você responde lendo a página que está aberta, não de memória."
- comoSeFosse EN: "It is like sorting out a problem with the washing machine with its manual open on the table: you answer by reading the open page, not from memory."
- ponte PT: "Diferente de quando você mesmo folheia o manual, quem escolhe a página é uma busca por trechos parecidos com a pergunta; se ela abrir a página errada ou um manual velho, você tende a errar com a mesma confiança."
- ponte EN: "Unlike leafing through the manual yourself, the page is chosen by a search for passages similar to the question; if it opens the wrong page or an old manual, you tend to be wrong with the same confidence."
- Mapeamento: manual guardado : documentos buscados fora; página aberta na mesa : trecho no contexto; responder lendo, não de memória : gerar a partir do contexto, não dos pesos.
- Nota: 3 · 3 · 3 · 3 = **12**. Não mexe no nome "A estante", na interação nem no intro/outro.

**Opção B:** mantém a prova com consulta, mas tira o "certa".
- comoSeFosse PT: "É como fazer prova com consulta: o livro fica aberto na mesa, e você responde lendo a página aberta, não de memória."
- comoSeFosse EN: "It is like an open-book exam: the book stays open on the desk, and you answer by reading the open page, not from memory."
- ponte: a mesma da opção A, trocando "o manual" por "o livro".
- Nota: 3 · 3 · 3 · 3 = **12**, mas continua a repetição com o Enem do mundo 9 (e com as provas dos mundos 1 e 6).

### 10 · memoria-externa: ajustar redação
**Problema:** "a dívida só conta quando alguém abre o caderno" é falso na venda, porque a dívida existe de qualquer jeito. O que depende de abrir o caderno é a cobrança. Em EN, "credit book" é pouco reconhecível.

**Opção A (recomendada):**
- comoSeFosse PT: "É como o caderno de fiado da venda: a conta de cada freguês não fica na cabeça de ninguém, fica anotada, e só é cobrada quando alguém abre o caderno na página dele."
- comoSeFosse EN: "It is like the tab book at a corner shop: nobody keeps each customer's tab in their head; it is written down, and it only gets charged when someone opens the book at that customer's page."
- ponte: mantém a atual (PT e EN). Ela é boa e nega a "decoreba por repetição".
- Mapeamento: anotação fora da cabeça : memória externa; abrir na página do freguês : buscar a anotação certa e pô-la na mesa.
- Nota: 3 · 2 · 3 · 3 = **11**. O fiado é muito vivo para parte do público e menos para quem nunca comprou assim.

**Opção B: a lista de compras no celular.**
- comoSeFosse PT: "É como a lista de compras no celular: o que falta em casa não fica na sua cabeça, fica guardado, e só ajuda no mercado se alguém abrir a lista."
- comoSeFosse EN: "It is like a shopping list on your phone: what you have run out of is not kept in your head but stored, and it only helps at the shop if someone opens the list."
- ponte PT: "Diferente de quem usa a lista toda semana e acaba decorando os itens, você não guarda nada: a anotação fica do lado de fora, e os seus pesos continuam os mesmos."
- ponte EN: "Unlike someone who uses the list every week and ends up knowing it by heart, you keep nothing: the note stays outside, and your weights remain the same."
- Nota: 3 · 3 · 3 · 3 = **12**.
- Impacto: o "caderno" aparece no nome, na interação, no `logic`, no outro do mundo 10 ("a estante, as ferramentas e o caderno" / "the notebook") e na ponte do mundo 8. Tudo isso teria de virar "lista", e o sprite `w10-notebook` também.

### 10 · permissoes: ajustar redação (só a ponte)
**Problema:** "o seu limite não diminui com o tempo" é falso na prática, porque quem configura pode ampliar as permissões. A ponte também não nega a inferência mais forte da imagem: a de que o limite existe porque você é imaturo e vai "crescer".

**Opção A (recomendada):**
- ponte PT: "Diferente do controle dos pais, que se afrouxa quando a criança ganha juízo, o seu limite não depende de juízo: ele parte da suposição de que qualquer texto na mesa pode enganar você."
- ponte EN: "Unlike parental controls, which loosen as the child gains judgement, your limits do not depend on judgement: they start from the assumption that any text on your desk can trick you."
- Nota: 3 · 3 · 3 · 3 = **12**.

**Opção B:**
- ponte PT: "Diferente da criança, você não está sendo castigado nem educado: o limite mora no programa, não em você, e parte da suposição de que qualquer texto na mesa pode enganar você."
- ponte EN: "Unlike the child, you are not being punished or brought up: the limit lives in the program, not in you, and it starts from the assumption that any text on your desk can trick you."
- Nota: 3 · 3 · 3 · 3 = **12**. Fica mais explícita sobre "o limite está fora de você", mas menos ligada ao funcionamento do controle dos pais.

### 10 · mcp: ajustar redação
**Problema:** "qualquer aparelho feito para ele encaixa em qualquer parede" falha no padrão brasileiro: o pino de 20 A não entra na tomada de 10 A. É o mesmo tipo de objeção que o rio recebeu.

**Opção A (recomendada):** mudança mínima.
- comoSeFosse PT: "É como o padrão de tomada de um país: os aparelhos são feitos para o mesmo encaixe, e não é preciso um adaptador diferente para cada um."
- comoSeFosse EN: "It is like a country's standard plug: appliances are made for the same socket, so you do not need a different adapter for each one."
- ponte: mantém a atual.
- Nota: 3 · 3 · 3 · 3 = **12**.

**Opção B: USB-C.** Pelo que me lembro, a introdução do site oficial do MCP usa essa comparação. **Precisa ser conferido** antes de mencionar a fonte, porque não está nas evidências da parada.
- comoSeFosse PT: "É como o USB-C: o mesmo encaixe carrega o celular e liga o fone ou o monitor, sem um cabo diferente para cada aparelho."
- comoSeFosse EN: "It is like USB-C: the same port charges your phone and connects headphones or a monitor, with no different cable for each device."
- ponte PT: "Diferente de ligar um fone, encaixar um servidor não basta para confiar nele: o que ele diz sobre a própria ferramenta pode ser falso, e chega à sua mesa como texto."
- ponte EN: "Unlike plugging in headphones, connecting a server is not enough to trust it: what it says about its own tool may be false, and it reaches your desk as text."
- Nota: 3 · 3 · 3 · 3 = **12**. A ponte liga bem com o bilhete escondido. Exige trocar o nome ("O encaixe padrão") e o sprite `w10-socket`.

### 10 · ciclo-agente: ajustar redação
**Problema:** na imagem, quem "confere o endereço" é o próprio entregador. Isso reforça o equívoco da parada ("se o agente disse que deu certo, deu certo"), e o `comoE` pede justamente um teste de fora. Além disso, "o tempo máximo estoura" não diz quem assume.

**Opção A (recomendada):**
- comoSeFosse PT: "É como o entregador de aplicativo: pega o pedido, escolhe o caminho, desvia da rua fechada, e o pedido só se encerra quando o cliente confirma o código de entrega ou quando o prazo estoura e a central assume."
- comoSeFosse EN: "It is like a delivery rider working for an app: they take the order, pick a route, get around a closed street, and the order only closes when the customer confirms the delivery or the deadline passes and dispatch takes over."
- ponte: mantém a atual. Ela já nega que você "pedale" e que você aprenda entre as voltas.
- Mapeamento: confirmação do cliente : verificação de fora; prazo e central : limites e aprovação de uma pessoa.
- Nota: 3 · 3 · 3 · 3 = **12**. Em EN, "delivery code" é menos universal, por isso ficou "confirms the delivery".

**Opção B:** mudança mínima ("confere o endereço e só encerra quando entrega ou quando o prazo estoura e a central assume"), com a ponte atual.
- Nota: 2 · 3 · 3 · 2 = **10**. Continua sem o teste de fora.

### 10 · observabilidade: ajustar redação
**Problema:** "corrida" é de aplicativo de transporte, mas o ciclo, logo antes, é de **entrega**, e os dois elementos são uma dupla ligada. Além disso, o histórico de uma corrida não registra "cada trecho" com horário e valor.

**Opção A (recomendada):**
- comoSeFosse PT: "É como o histórico do pedido no aplicativo de entrega: cada etapa fica registrada com o horário (aceito, saiu para entrega, entregue), e dá para ver depois onde houve atraso."
- comoSeFosse EN: "It is like the order history in a delivery app: every stage is logged with its time (accepted, out for delivery, delivered), and you can see afterwards where the delay happened."
- ponte: mantém a atual. Ela é boa: mostra o que, quando e a que custo, não o porquê.
- Mapeamento: etapa com horário : passo com ferramenta, tempo e tokens; ver onde atrasou : auditar sem rodar de novo.
- Nota: 3 · 3 · 3 · 3 = **12**.

**Opção B:** troca o ciclo para "motorista de aplicativo" e mantém "histórico da corrida" aqui.
- Nota: 3 · 3 · 3 · 3 = **12**. Mexe em dois elementos e se afasta do `everydayExample` da parada, que fala em entrega.

---

## 3. Observações transversais (não contam na tabela)
1. **Cozinha com papéis trocados.** No mundo 5, a despensa é a sua atenção. No mundo 7, você sabe cozinhar e trabalha no balcão. No mundo 8, a cozinha é o servidor. No mundo 10, a cozinha é o programa que executa ferramentas. A troca do kv-cache (opção A) resolve o único choque real; o fio balcão → recado da gerente → comanda fica coerente.
2. **Provas em excesso.** Aparecem no mundo 1 (contaminação), no mundo 6 (lista de exercícios), no mundo 9 (Enem) e no mundo 10 (prova com consulta). A troca do RAG tira a última. Os mundos 1 e 9 tratam do mesmo conceito (contaminação), então a repetição ali é continuação.
3. **"Temperatura" duplicada (fora do meu grupo).** O mundo 6 usa "acertar a temperatura do chuveiro" para o tamanho do passo do otimizador. No mundo 8, "temperatura" é o termo técnico da amostragem. Há risco de a pessoa ligar uma coisa à outra. Vale avisar o grupo do mundo 6.
4. **Gênero das figuras humanas.** A gerente, a vizinha, a aniversariante e a dona da venda são mulheres; o entregador é a única figura masculina. Não é erro, mas a regra pede alternância. Se o usuário quiser, "o gerente" no prompt é a troca mais barata.
5. **Narrativa (intro/outro).** Nenhuma opção recomendada exige mudar o intro ou o outro dos mundos 8, 9 e 10. Só as opções B de memoria-externa (caderno → lista), guardrails (porteiro → detector) e mcp (tomada → USB-C) exigiriam renomear objetos citados em outros textos; o impacto está indicado em cada item.
