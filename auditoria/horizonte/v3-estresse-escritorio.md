# Teste de estresse: o escritório da proposta v3

**Data:** 19/10/2026 · **Objeto:** `auditoria/proposta-horizonte-v3.md` · **Base conceitual:** `data/stops/<id>.json` (campos `pt.intuition`, `pt.technical`, `pt.limit`) · **Escopo:** os 24 conceitos essenciais (fica de fora `serving-kv-cache`, citado só quando ajuda)

Esta análise não alterou nenhum outro arquivo do repositório.

---

## Veredito

1. **O escritório aguenta com ajustes, mas os ajustes mexem na estrutura, não só nos detalhes.** Como ambiente, ele dá conta: há um objeto de escritório razoável para 23 dos 24 conceitos.
2. **O catálogo da v3 não aguenta:** 12 dos 24 conceitos ficam abaixo de 9/12, 6 ficam exatamente em 9 e só 6 passam com folga. O quebra-cabeça, que é o exemplo principal da proposta, é a pior analogia do conjunto.
3. **O maior risco é o antropomorfismo, e ele vem da própria estrutura:** você está sentado à mesa e quase metade dos objetos só funciona se alguém lê, grifa, escreve ou obedece. Quem faz isso é você, então "você é a IA", o contrário do que diz a regra 5.
4. **A sala hoje é um depósito.** São 29 objetos na sala (36 com a janela), e os lados não seguem nenhuma ideia que ajude a lembrar: o treino está espalhado em três lados, e a estante representa ao mesmo tempo os pesos e os documentos externos.
5. **Correção mínima:** (i) um objeto da sala passa a ser o modelo, e você o observa; (ii) os lados se organizam por tempo e lugar da informação (agora / antes / em volta / lá fora); (iii) trocar cerca de 12 analogias; (iv) usar a janela só nos 7 conceitos em que a escala muda o sentido.

---

## 1. Critérios e leitura das notas

| Critério | 0 | 3 |
|---|---|---|
| **(a) Reconhecível em 10 s** | precisa de legenda | qualquer pessoa reconhece e sabe para que serve |
| **(b) Compartilha o mecanismo** | só se parece | faz o mesmo movimento (filtrar, somar, sortear, corrigir) |
| **(c) Leva bem ao "como é"** | a frase-ponte reforça o equívoco que a parada combate | a ponte é natural e a quebra fica explícita |
| **(d) Cabe num escritório** | objeto estranho ao lugar | está em qualquer escritório |

Total máximo: 12. **Abaixo de 9: trocar.** Em 9: passa no limite, com ajuste. Para o critério (c), o padrão de comparação foi o campo `pt.limit` de cada parada, que lista exatamente os equívocos a evitar.

---

## 2. Os 24 conceitos

| # | Conceito | Analogia v3 | a | b | c | d | **Σ** | Equívoco que a analogia pode criar |
|---|---|---|---|---|---|---|---|---|
| 1 | Corpus e curadoria | lixeira e triturador | 3 | 1 | 1 | 3 | **8** | Curadoria vira "jogar fora no fim", quando na verdade é escolher, limpar e **documentar** antes. O próprio corpus não aparece. A lixeira parece neutra, mas o `limit` lembra que cada filtro embute escolhas e erra nos dois sentidos. Sugere ainda que descartar tira o dado do modelo, quando tirar do corpus não tira de um modelo já treinado. |
| 2 | Tokenização | quebra-cabeça | 3 | 1 | 1 | 1 | **6** | Cada peça é única e tem **um só lugar**; o vocabulário é um conjunto fixo de pedaços reutilizáveis ("de" aparece mil vezes). O corte segue a imagem, não a frequência. A forma da peça codifica a posição, o que contradiz a parada de posição. Quebra-cabeça na mesa de trabalho também não é natural. |
| 3 | Token | peça do quebra-cabeça | 3 | 0 | 1 | 1 | **5** | A peça **carrega um pedaço da imagem**, ou seja, do significado. O `limit` diz o contrário: o número é só um índice, e o significado vem depois. A analogia também não explica o ponto que mais ensina, que o modelo não vê as letras. |
| 4 | Embeddings | arquivo de aço com pastas por assunto | 3 | 1 | 1 | 3 | **8** | Sugere que **alguém classificou** em categorias com rótulo. Na realidade são coordenadas contínuas, aprendidas e com centenas de dimensões, e proximidade é uso parecido, não "mesmo assunto". A analogia também se confunde com o índice de documentos do RAG. |
| 5 | Posição | folhas soltas sem número de página | 3 | 3 | 2 | 3 | **11** | Pequeno: o número da página parece uma etiqueta separada, mas na realidade ele vai misturado aos números do vetor e, na RoPE, é relativo. |
| 6 | Pesos e camadas | estante de livros já lidos | 3 | 0 | 1 | 3 | **7** | A estante mostra **livros guardados**, e o modelo não guarda textos. "Fica na cabeça" põe você como o modelo. Não diz nada sobre o mecanismo (multiplicar, somar, limiar, empilhar camadas) nem sobre os pesos ficarem fixos durante o uso. |
| 7 | Bloco Transformer e caminho residual | pasta que circula com comentários | 2 | 2 | 2 | 3 | **9** | Os comentários parecem notas separadas e legíveis; na realidade são somas nos mesmos números, que podem até se cancelar. Uma pasta para o texto todo esconde que **cada token tem a própria trilha**. E as pessoas que comentam fazem os blocos parecerem pessoas. |
| 8 | Atenção | marca-texto | 3 | 1 | 1 | 3 | **8** | Reforça os três equívocos que a parada combate: **escolha** (grifa ou não grifa), **foco consciente** e uma marcação única para o texto inteiro. Na realidade cada posição faz a própria mistura ponderada de todas as anteriores. |
| 9 | Multi-cabeça e máscara causal | marca-textos de várias cores (máscara só ao aprofundar) | 3 | 1 | 1 | 3 | **8** | As cores sugerem papéis limpos e com nome ("quem", "quando"), o equívoco exato do `limit`. A máscara, metade do conceito, fica sem objeto. |
| 10 | MLP e normalização | nenhum ("ao aprofundar a pasta") | 0 | 0 | 1 | 2 | **3** | Sem objeto não há associação. É o conceito em que fica, segundo a parada, boa parte das associações aprendidas, e ele some. |
| 11 | Camada de saída (logits) | votação do cardápio | 2 | 1 | 1 | 2 | **6** | Votos são **de pessoas** e já são contagens, quase porcentagens. Logits são notas de compatibilidade entre o vetor final e cada token, podem ser negativas e não são decisão de ninguém. Mistura logit, softmax e escolha num só gesto. |
| 12 | Previsão do próximo token | caderno ("foi assim que treinou") | 3 | 1 | 1 | 3 | **8** | Junta treino e geração. No treino o modelo **não escreve nem escolhe**: distribui chances, e o próprio texto serve de gabarito. O caderno mostra justamente escrever e escolher. |
| 13 | Função de perda | prova corrigida (a nota) | 3 | 1 | 1 | 2 | **7** | A prova é certo ou errado; a perda é **graduada** pela chance dada à resposta certa. O gabarito parece "a verdade", mas a perda mede o quanto o modelo antecipou o texto, e um texto falso e previsível dá perda baixa. |
| 14 | Retropropagação | marcas em vermelho na prova | 3 | 2 | 2 | 2 | **9** | Uma professora corrige uma vez, e a marca é binária e por questão. Na realidade há uma seta graduada para cada peso, válida só para aquele lote. Prova escolar dentro de gaveta de escritório também é estranho. |
| 15 | Otimizador e taxa de aprendizado | termostato do ar-condicionado | 3 | 2 | 2 | 3 | **10** | Um único botão para tudo, quando o Adam dá um passo próprio a cada peso. E o termostato tem uma temperatura-alvo conhecida, enquanto o mínimo da perda não é conhecido. |
| 16 | Ajuste por instruções (SFT) | manual da empresa com exemplos | 3 | 2 | 1 | 3 | **9** | Manual é algo que se **consulta**, o que o confunde com RAG ou system prompt. O `limit` diz que o modelo não arquiva os exemplos. O "atendente que aprende o jeito da casa" é uma pessoa no papel do modelo. |
| 17 | Preferências e alinhamento | formulário de avaliação do atendimento | 3 | 2 | 3 | 3 | **11** | Pequeno: formulários costumam pedir uma nota, e o mecanismo é a comparação entre duas respostas. A ponte para o *reward hacking* é ótima: o atendente que pede "nota 10, por favor". |
| 18 | Geração autoregressiva | caderno escrito à caneta | 3 | 2 | 2 | 3 | **10** | Quem escreve planeja a frase; o modelo não planeja assim. A mão que escreve é sua. Falta mostrar que o texto todo entra de novo antes de cada token. |
| 19 | Prompt e janela de contexto | anotações na mesa e post-it do chefe | 3 | 2 | 2 | 3 | **10** | "O que fica no meio da pilha se perde" contradiz o `limit`: o meio continua inteiro na entrada, o que piora é o uso que o modelo faz dele. A mesa é sua, então de novo você é o modelo. |
| 20 | Softmax, amostragem e temperatura | cardápio do almoço (o de sempre ou arriscar) | 3 | 2 | 2 | 2 | **9** | Quem escolhe são pessoas. Falta o **sorteio proporcional**, que é o mecanismo. "Arriscar" sugere intenção, e a temperatura só achata ou concentra as chances. |
| 21 | Alucinação e avaliação | quebra-cabeça sem tampa e certificados na parede | 2 | 2 | 2 | 2 | **8** | A falta de tampa é uma boa ideia, mas depende de um objeto fraco (item 2) e precisa ser explicada. Os certificados e a "prova vazada" funcionam para avaliação e contaminação. A calibração está na janela, separada do resto. |
| 22 | Guardrails, jailbreak e prompt injection | caixa de e-mail: filtro de spam e e-mail falso | 3 | 2 | 2 | 3 | **10** | O filtro de spam é um guardrail perfeito e o *phishing* é uma *prompt injection* perfeita. Mas o jailbreak fica sem objeto, e quem cai no golpe é você, ou seja, o modelo. O *phishing* é visível; a injeção pode nem aparecer para quem usa. |
| 23 | RAG, ferramentas e memória | livro da estante na mesa, calculadora, agenda | 3 | 2 | 1 | 3 | **9** | **A estante já representava os pesos (item 6).** Usá-la também como documento externo junta numa coisa só os três lugares da informação, que a parada separa: pesos, contexto e fora. A calculadora é extensão da mão; o `limit` diz que uma ferramenta é um pedido que pode ser negado, falhar ou demorar. |
| 24 | Ciclo do agente e observabilidade | entregadores com GPS (janela) e livro de protocolo | 3 | 2 | 2 | 2 | **9** | O entregador aprende a rota; o modelo não aprende nada entre os passos. Pela janela, o ciclo fica longe e pequeno, sem como aproximar o mecanismo. O livro de protocolo funciona bem: registra o quê e quando, não o porquê. |

**Resumo:** 12 abaixo de 9 (itens 1, 2, 3, 4, 6, 8, 9, 10, 11, 12, 13 e 21) · 6 no limite (7, 14, 16, 20, 23 e 24) · 6 com folga (5, 15, 17, 18, 19 e 22).

**Onde o escritório sofre mais.** Não é no treino nem no sistema em volta, que têm bons equivalentes de escritório. É no **interior do Transformer**: itens 8 a 11 somam 25 de 48 pontos. Para eles, a analogia deve ser curta e passar logo ao "como é", com um diagrama interativo da própria conta.

---

## 3. Os 5 piores pontos

1. **Antropomorfismo estrutural.** A cena em primeira pessoa põe você sentado à mesa. Cerca de 14 dos 29 objetos da sala na v3 só funcionam se alguém age: lê as anotações, grifa, escreve no caderno, obedece ao post-it, vota no almoço, cai no e-mail, usa a calculadora, "guarda na cabeça", aprende o manual, é avaliado, faz a prova. Quem faz tudo isso é você, então você vira o modelo. A regra 5 ("os objetos explicam; a pessoa observa") é contrariada pelo próprio catálogo. Uma frase de ressalva no "como é" não basta, porque a cena já fixou a associação.
2. **O quebra-cabeça, exemplo principal, ensina três equívocos de uma vez.** Cada peça é única, tem lugar fixo e carrega um pedaço da imagem. Isso contradiz `token` (o número não carrega sentido), `tokenizacao` (o vocabulário é reutilizável e cortado por frequência) e `posicao` (a ordem precisa vir à parte, mas no quebra-cabeça vem na forma da peça). A "passagem" para alucinação mistura um quarto conceito no mesmo objeto. Ele também está na fase B e no teste da fase C.
3. **A estante faz dois papéis opostos.** "Livros já lidos" são os pesos; "pegar um livro e pôr na mesa" é o RAG. A distinção mais útil para esse público, entre o que está nos pesos (fixo), no contexto (efêmero) e fora (consultável), se perde no mesmo móvel. E livros na estante sugerem que o modelo guarda textos.
4. **O interior do modelo fica sem objeto ou com um objeto que ensina o erro.** O marca-texto ensina escolha consciente, as cores ensinam papéis com nome, a MLP e a normalização não têm objeto, e os logits viram votos de pessoas. São justamente os conceitos que a fase C quer que as pessoas expliquem ("atenção").
5. **A sala não tem lógica para lembrar.** O treino está espalhado: o caderno na frente; a estante, o manual e o formulário à direita; a prova e o termostato atrás. "Previsão" e "geração" estão fundidas no mesmo caderno. Há 29 objetos na sala, vários sem ação que dê para animar (calendário, certificados, extintor, régua de tomadas). Com "até 7 por lado", a regra da própria v3 já é violada na mesa, que tem 13.

---

## 4. A janela

**Hoje ela tende a virar um apêndice, por três motivos:**
- **Faz dois papéis ao mesmo tempo.** É zoom ("a mesma ideia em escala") e é um quinto cômodo, com conceitos próprios (agentes, várias pessoas trabalhando, calibração, regras). A pessoa não sabe se olhar pela janela amplia o que estava vendo ou muda de assunto.
- **"De qualquer objeto" promete 24 cenas de escala** com uma cidade estática em camadas. Na prática, isso vira uma legenda diferente sobre a mesma paisagem. Posição, normalização, softmax e residual não têm história de escala que mude o sentido.
- **Alguns itens não compartilham mecanismo.** "Placas e semáforos = regras de uso" é decoração. "Pessoas na rua fotografando = dados" pode soar como vigilância. Se ficar, mostre pessoas não identificáveis e trate de consentimento e LGPD no "como é".

**Onde a janela funciona de verdade.** Ela vale quando a escala muda a conclusão. Há 7 casos:

| Conceito | O que se vê lá fora | Por que a escala muda o sentido |
|---|---|---|
| Corpus | quem escreve, e quem não aparece | ver quem fica de fora é o argumento |
| Tokenização | placas em várias línguas | o custo por língua só aparece em escala |
| Alinhamento | quem avalia, em que país | a preferência é de um grupo específico |
| Alucinação e calibração | painel "70% de chuva" | a calibração é estatística sobre muitas respostas (o `limit` diz isso) |
| Serving | janelas acesas, fila | lotes e latência só existem com muita gente |
| Infraestrutura | galpões e linhas de energia | energia e água |
| Agentes | entregadores, GPS | o ciclo agindo no mundo |

**Recomendação.** A janela vira uma **camada de consequência** só para esses conceitos, e o botão "olhar pela janela" não aparece nos demais. Melhor ausente do que forçado.

---

## 5. Antropomorfismo

**O risco é alto.** A regra 5 está certa, mas a cena faz o contrário. Três ajustes, em ordem de efeito:

1. **Um objeto da sala é o modelo.** Por exemplo, uma **máquina multifuncional** (impressora, copiadora e scanner) ou um terminal. Os papéis entram nela e saem dela. A mesa é onde você prepara o pedido, e o que a máquina faz por dentro aparece no tampo, aberto. Você é a pessoa que usa e observa a máquina. Bônus: fila de impressão (serving), "modo rascunho" (quantização) e "ajustar à página" (normalização) já são funções dessa máquina.
2. **Animar sem mãos.** O marca-texto, o carimbo e o caderno se mexem sozinhos, como num escritório depois do expediente. Nenhuma mão humana aparece nos objetos que representam o modelo.
3. **Pessoas só onde a pessoa é real.** Quem escreve o system prompt (o post-it), quem avalia respostas (o formulário), quem manda o *phishing*, quem aprova uma ação do agente: todos existem de verdade no sistema real. Pessoas não devem representar componentes (blocos, cabeças, avaliação automática).

---

## 6. Coerência: uma lógica para lembrar

A v3 agrupa os lados por "tipo de ideia", mas os objetos não obedecem a isso. A proposta é agrupar pelo **tempo** e pelo **lugar da informação**, a mesma distinção que a parada `rag-ferramentas-memoria` usa (pesos / contexto / fora):

| Lado | Pergunta que o lado responde | Lugar da informação | Objetos (máx. 7 à vista) |
|---|---|---|---|
| **À frente: a mesa e a máquina** | *agora:* como sai **uma** resposta | **contexto** (a mesa tem tamanho) | carimbeira · folhas numeradas · processo que tramita · copiadora "ajustar à página" · carimbeira que acende · pote de sorteio · impressão linha a linha |
| **À direita: a parede de ajuste** | *antes:* como a máquina foi feita | **pesos** (planilha trancada) | triagem do malote · planilha de pontuação (protegida) · folha que cobre a linha seguinte · quadro dos "100 pontos" · rastrear setas na planilha · termostato · manual e formulário A/B |
| **Atrás: a porta e o balcão** | *em volta:* o que liga a máquina ao mundo | **fora** (acervo, agenda) | caixa de e-mail com filtro · crachá · formulário de requisição · acervo · agenda · chamado com histórico · certificados |
| **À esquerda: a janela** | *lá fora:* o que muda em escala | — | 7 vistas (§4) |

**Truque para lembrar:** frente = agora, direita = antes, atrás = em volta, esquerda = lá fora. Seguir a mesa da esquerda para a direita é seguir o caminho de um token: carimbo, número da página, tramitação, carimbeira acesa, sorteio, impressão.

**Coerência entre os objetos:**
- a **carimbeira** aparece na entrada (tokens) e na saída (logits), o que corresponde a um fato real: em muitos modelos, a tabela de entrada e a de saída são a mesma (*weight tying*);
- a **planilha** aparece nos pesos, na retropropagação e no otimizador, que de fato agem sobre o mesmo objeto;
- a **folha que cobre** a linha seguinte aparece na máscara causal e na previsão do próximo token, que de fato são o mesmo mecanismo no treino.

---

## 7. Alternativas

Para cada conceito abaixo de 9, e para os que ficam em 9 mas criam conflito estrutural. A coluna Σ' é a nota estimada da alternativa, sujeita ao teste da fase C.

### 7.1 No escritório

| # | Conceito | Como se fosse (escritório) | Frase-ponte para o "como é" | Onde a analogia para | Σ' |
|---|---|---|---|---|---|
| 1 | Corpus e curadoria | **Triagem do malote**: a pilha de correspondência que chega é separada; cópias repetidas e propaganda saem, o que tem dado pessoal é tarjado, e cada item guardado recebe um carimbo de origem | "Antes do treino, o texto bruto passa por uma triagem parecida: escolher, tirar repetidos, proteger dados pessoais e registrar de onde veio e sob qual licença." | Quem tria é um programa com critérios de alguém, e erra nos dois sentidos; tirar um texto depois do treino não o tira do modelo | 10 |
| 2 | Tokenização | **Carimbeira**: há carimbos prontos para o que se escreve muito ("RECEBIDO", "URGENTE") e carimbos de letras avulsas para o resto. Uma palavra rara se forma com várias letras | "O tokenizador tem um estojo fixo de pedaços: os trechos frequentes viram um carimbo só, e o resto se monta com pedaços menores. O estojo foi feito com mais texto em inglês, então o português usa mais carimbos." | O corte segue a frequência, não o sentido ("hondo" pode virar "h" + "ondo"); trocar o estojo exige retreinar | 11 |
| 3 | Token | **O número no cabo do carimbo**: o pedido diz "carimbo 4127", e quem recebe não vê as letras | "O modelo recebe só o número de cada pedaço, não as letras dentro dele. Por isso contar quantos 'r' há numa palavra pode dar errado." | O número não carrega significado nenhum; o sentido vem da tabela de embeddings e das camadas | 11 |
| 4 | Embeddings | **Planilha comparativa**: cada linha é um item com centenas de colunas de números; linhas com números parecidos ficam "perto" | "Cada token é uma linha de números aprendidos no treino; tokens usados em contextos parecidos ficam com números parecidos." | As colunas não têm nome nem foram escolhidas por ninguém; perto significa uso parecido, não mesmo sentido; o vetor de entrada não distingue "manga" fruta de "manga" da camisa | 10 |
| 6 | Pesos e camadas | **Planilha de pontuação de um processo seletivo**: cada critério tem um peso, a planilha soma tudo e aplica a nota de corte; o resultado de uma etapa alimenta a próxima. **Durante o uso, a planilha fica protegida contra edição** | "Cada unidade faz essa conta: multiplica, soma e decide quanto sinal passa. Camadas são etapas empilhadas. O treino ajusta os pesos; depois eles ficam travados." | Na planilha cada peso tem um critério com nome; no modelo são bilhões de pesos sem significado isolado | 11 |
| 7 | Bloco e residual (ajuste) | **Um processo por palavra**, que tramita por setores; cada setor **soma** um despacho sem apagar os anteriores. Mostrar carimbos de setor, não pessoas | "Cada token tem a própria trilha de números, e cada bloco soma um ajuste a ela." | Os despachos não ficam separados: se somam nos mesmos números e podem se cancelar | 10 |
| 8 | Atenção | **Ficha de consulta e etiquetas**: cada palavra preenche uma pergunta ("a quem me refiro?"), a compara com a etiqueta das palavras anteriores e recebe um resumo que **mistura** o conteúdo de todas, na proporção da semelhança | "Cada posição faz isso ao mesmo tempo: pergunta, etiqueta e conteúdo (Q, K, V), com proporções que somam 100%." | Ninguém escolhe; toda posição recebe algum peso; é uma conta, não foco | 9 (a = 1) |
| 9 | Multi-cabeça e máscara | Máscara: **folha que cobre as linhas de baixo**, como quem estuda tapando as respostas. Cabeças: **várias fichas de consulta em paralelo**, grampeadas num só resumo | "No treino o texto inteiro está disponível; a máscara apaga o que vem depois de cada posição. As cabeças são várias atenções com pesos próprios." | Ninguém dá nome ao papel de cada cabeça, e muitas são redundantes; a máscara é uma regra imposta, não uma barreira física | 10 |
| 10 | MLP e normalização | Normalização: **copiadora em "ajustar à página"**, que reduz ou amplia sem deformar. MLP: **checklist longo e parecer curto**: abre em muitas perguntas, só passam as que se aplicam, volta a uma linha | "A normalização reescala o vetor sem mudar a direção. A MLP abre o vetor numa versão bem mais larga, deixa passar padrões e volta ao tamanho original." | A MLP não tem uma gaveta por fato: as características se sobrepõem; a normalização age sobre os números que passam, nunca sobre os pesos | 10 |
| 11 | Camada de saída | **A carimbeira acende**: cada carimbo do estojo recebe uma nota de compatibilidade com o que foi calculado | "O vetor final é comparado com o vetor de referência de cada token, e sai uma nota para cada um: os logits. Em muitos modelos, é a mesma tabela da entrada." | São dezenas de milhares de notas de uma vez, e a escolha fica para depois | 11 |
| 12 | Previsão do próximo token | **Cobrir a próxima linha de um texto real e distribuir chances**; tirar a folha e conferir. Gancho de 10 segundos: as **sugestões do teclado do celular** | "No pré-treino, o próprio texto é o gabarito: em cada ponto o modelo distribui chances entre milhares de tokens." | O modelo não escolhe no treino; prever bem não garante verdade | 11 |
| 13 | Função de perda | **Distribuir 100 pontos** entre as opções antes de saber o resultado (técnica comum de priorização). Perde-se mais quanto menos pontos se deu ao que aconteceu | "A perda olha só para a chance dada ao token certo: pouca chance, perda grande; quase zero, perda enorme." | Mede o quanto se antecipou o texto, não a verdade nem a utilidade | 10 |
| 14 | Retropropagação | **Rastrear dependências na planilha de pontuação**: as setas voltam do total errado até cada célula, mostrando para que lado e quanto ela pesou | "O erro é repartido de trás para a frente, e cada peso recebe a sua seta: o gradiente. Calcular as setas ainda não é mudar os pesos." | As setas valem só para aquele lote; guardar os valores da ida é o que deixa o treino caro em memória | 11 |
| 16 | SFT (ajuste) | Manual de exemplos (pedido e boa resposta) **estudado e devolvido**: a cena mostra o manual saindo da sala. O "antes" é um formulário em que o pedido é só o começo de mais texto | "O modelo treina sobre milhares de pares e muda o formato da resposta, mas não guarda o manual para consultar." | Ajuste estreito demais piora outras habilidades | 10 |
| 20 | Softmax e temperatura (ajuste) | **Pote de sorteio**: cada carimbo põe no pote papeizinhos na proporção da sua nota; a temperatura iguala ou concentra os papéis | "O softmax transforma notas em porcentagens; a regra de decodificação sorteia." | Mesmo com temperatura 0, um servidor real pode variar | 11 |
| 21 | Alucinação | **Corretor automático**: completa com fluência a palavra mais comum, não a que você quis dizer | "O modelo gera a continuação provável, não necessariamente a verdadeira." Avaliação: manter os **certificados e a prova vazada**. Calibração: manter a **previsão do tempo** pela janela | "Alucinação" não é erro raro de digitação, é efeito do próprio objetivo de treino | 11 |
| 22 | Jailbreak (ajuste) | Ao lado do *phishing* (injeção), o **pedido de exceção reformulado** ("é só para um teste") feito pela própria pessoa no balcão | "No jailbreak, a ordem vem de quem conversa; na injeção, vem escondida no que o sistema lê." | No modelo não existe fronteira entre dado e ordem; ela tem de ser imposta pelo programa | 11 |
| 23 | RAG, ferramentas e memória (ajuste) | **Acervo atrás da porta** (não a estante dos pesos), **formulário de requisição** com campos fixos no lugar da calculadora, e agenda | "O programa busca trechos e os põe na mesa; o modelo preenche um pedido num formato fixo, e quem executa é o programa." | A busca pode trazer o trecho errado; anotação que não volta para a mesa não existe para o modelo | 11 |
| 24 | Agente e observabilidade (opcional) | **Chamado técnico**: abrir, executar um passo, verificar, fechar; limite de prazo e aprovação do gestor; histórico completo | "O programa põe o modelo em ciclo e grava cada passo num rastro." | O rastro diz o quê e quando, não por quê; o modelo não aprende entre as voltas | 11 |

Ficam como estão, com os ajustes da tabela da §2: 5 (folhas numeradas), 15 (termostato), 17 (formulário, de preferência no formato "A ou B", como um teste A/B), 18 (caderno, que deve ser escrito pela máquina, não pela sua mão) e 19 (mesa e post-it, corrigindo "o meio se perde" para "o meio é menos usado").

### 7.2 Fora do escritório (se as do escritório não passarem no teste)

| # | Conceito | Alternativa | De que ambiente vem | Por que é mais forte |
|---|---|---|---|---|
| 2 | Tokenização | caixa de tipos móveis, ou letreiro de letras avulsas de lanchonete | gráfica, comércio | reconhecível por qualquer pessoa, com peças reutilizáveis |
| 4 | Embeddings | **ruas do mesmo ramo** (rua dos tecidos, das noivas, dos eletrônicos), que se agruparam sem ninguém mandar | cidade (cabe na janela) | mostra uma proximidade que **surge do uso**, sem rótulo |
| 8 | Atenção | **mesa de som**: cada canal entra na mistura conforme a posição do controle | estúdio | mostra "mistura, não escolha" melhor do que qualquer objeto de escritório |
| 9 | Máscara | tapar as respostas com a mão para estudar | sala de aula | universal; quase cabe no escritório |
| 13 | Função de perda | **meteorologista** que disse 5% e choveu: penalidade grande | rua e TV (cabe na janela) | é literalmente uma regra de pontuação de probabilidades, e conversa com a calibração |
| 15 | Otimizador | **torneira do chuveiro**: gira demais e queima, gira pouco e demora | casa (banheiro) | a imagem clássica de passo grande demais e atraso de resposta |

**Atenção ao misturar.** Usar a janela para as alternativas 4 e 13 aproveita bem a cidade, mas dá à janela um terceiro papel (zoom, cômodo e analogia). Se isso for adotado, cada vista precisa dizer claramente se é "em escala" ou "como se fosse".

---

## 8. Decidido × para deliberar

**O que esta análise sustenta (não depende de gosto):**
- o quebra-cabeça não serve para token nem para tokenização, porque contradiz os campos `limit` de três paradas;
- a estante não pode ser pesos e RAG ao mesmo tempo;
- a MLP, a normalização e a máscara precisam de objeto;
- algum objeto precisa ser o modelo, senão a pessoa que observa vira o modelo.

**Para deliberação interna:**
1. **Qual objeto é o modelo:** a multifuncional, um terminal ou outra máquina?
2. **Escritório com gente ou depois do expediente,** com os objetos funcionando sozinhos?
3. **Papel da janela:** só escala (7 conceitos) ou também analogias de cidade (itens 4 e 13)?
4. **Tom institucional:** "distribuir 100 pontos" ou "bolão" (que evoca aposta) para a função de perda?
5. **PT/EN:** "processo que tramita" é muito de repartição brasileira; em inglês, *routing slip* existe, mas é menos comum. Testar com quem lê em inglês.
6. **Teste da fase C:** incluir **atenção** e **embeddings** entre os conceitos testados, e não só os de mesa, porque são os de maior risco.
