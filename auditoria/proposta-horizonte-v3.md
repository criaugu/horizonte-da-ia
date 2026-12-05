# O Horizonte da IA — proposta v3

> **Substituída pela v4** (`auditoria/proposta-horizonte-v4-jogo.md`). Mantida só como histórico.

**Data:** 19/10/2026 · **Status:** para deliberação · **Substitui:** a v1 (`proposta-horizonte-da-ia.md`) e a v2 (`proposta-horizonte-v2.md`), que ficam como histórico

---

## 1. A ideia

> **Você está num escritório. Tudo o que está à sua volta ajuda a explicar a IA.**

A pessoa está sentada à mesa de um escritório comum, em primeira pessoa. Ao olhar em volta, encontra objetos conhecidos:
- na mesa, um quebra-cabeça, anotações, um notebook, um marca-texto;
- na parede, uma estante de livros, um calendário, um extintor;
- atrás, a impressora e a lixeira;
- ao lado, **a janela**.

Cada objeto explica uma parte da IA em dois tempos:

- **Como se fosse:** o objeto conhecido cria a associação.
- **Como é:** o que acontece de verdade na IA, dito em linguagem comum.

Quando a comparação deixa de servir, ela não é esticada: o texto passa para o "como é".

**A janela é o horizonte.** Dentro da sala, cada objeto mostra um mecanismo de perto. Pela janela, a mesma ideia aparece **em escala**: a cidade, as ruas, as pessoas, os prédios com as luzes acesas. De onde vêm os dados, quanta gente usa ao mesmo tempo, os agentes agindo lá fora, a energia que tudo isso consome. Olhar pela janela é **ampliar** qualquer explicação.

---

## 2. Como se interage

| Verbo | O que acontece |
|---|---|
| **Olhar** | girar a cabeça pela sala em 360°: arrastar, giroscópio no celular ou setas do teclado |
| **Aproximar** | escolher um objeto: a câmera chega perto, o objeto se mexe mostrando o mecanismo e aparece o *como se fosse* |
| **Aprofundar** | o painel cresce, uma camada por vez |
| **Recolher** | volta uma camada; mais uma vez, volta à sala (Esc, botão ou clique fora) |
| **Olhar pela janela** | de qualquer objeto, ver a mesma ideia em escala, lá fora |

### As distâncias de cada explicação

| Distância | Camada | Exemplo com o quebra-cabeça |
|---|---|---|
| **Na mão** | 1. **Como se fosse** | "Token é como se fosse uma peça de quebra-cabeça." |
| **Na mesa** | 2. **Como é** | o texto é cortado em pedaços (tokens) de um dicionário fixo, e cada um vira um número |
| | 3. **Como funciona** | uma frase de verdade cortada em peças, passo a passo |
| | 4. **Por dentro** | termo técnico, definição precisa, equívocos comuns |
| | 5. **Para saber mais** | verificação, glossário e fontes |
| **Pela janela** | 6. **Em escala** | milhões de pessoas escrevendo em muitas línguas; algumas línguas rendem muito mais peças, o que custa mais e cabe menos |

O seletor antigo Essencial/Profundo deixa de existir: a profundidade é **até onde a pessoa aproxima**.

---

## 3. O escritório

A pessoa chega sentada, de frente para a mesa. A sala tem quatro lados, e cada lado agrupa um tipo de ideia, sem precisar de legenda:

| Lado | O que tem | Tipo de ideia |
|---|---|---|
| **À frente: a mesa** | o que está em uso agora | como a IA lê e responde |
| **À direita: estante e arquivo** | o que ficou guardado | o que a IA aprendeu |
| **Atrás: impressora, lixeira, porta** | o que entra, sai e é descartado | dados, atendimento e acesso |
| **À esquerda: a janela** | a cidade lá fora | a IA no mundo |

### 3.1 À frente: a mesa

| Objeto | Como se fosse | Como é |
|---|---|---|
| **Quebra-cabeça** | peças com formato definido pela fábrica; uma palavra pode ocupar várias peças | **tokens** e **tokenizador**: o texto é cortado em pedaços de um dicionário fixo, cada um com um número |
| **Folhas soltas sem número de página** | sem numeração, a ordem se perde | **posição**: a ordem das palavras precisa ser marcada à parte |
| **Marca-texto** | grifar as palavras que ajudam a entender uma frase | **atenção**: cada palavra pondera as outras pela relevância |
| **Marca-textos de várias cores** | cada cor marca um tipo de relação (quem, quando, o quê) | **atenção multi-cabeça** |
| **Pasta que circula com comentários** | cada pessoa acrescenta uma nota sem apagar as anteriores | **blocos do Transformer** e caminho residual |
| **Caderno, escrito à caneta** | escrever uma palavra depois da outra, sem poder apagar | **geração**: um token por vez, com base no que já foi escrito; foi assim que treinou, completando bilhões de frases |
| **Anotações espalhadas sobre a mesa** | só o que está na mesa está à mão; a mesa tem tamanho; o que fica no meio da pilha se perde | **janela de contexto** e "perdido no meio" |
| **Post-it do chefe colado na tela** | "Hoje: tom formal, só sobre o projeto X" | **system prompt** |
| **Cardápio do almoço** | pedir o de sempre ou arriscar; quantas pessoas da sala votaram em cada prato | **temperatura**, amostragem e **softmax** |
| **Notebook com a caixa de e-mail** | o filtro de spam; o e-mail falso que pede para ignorar o chefe e enviar a senha | **guardrails**, **jailbreak** e **prompt injection** |
| **Calculadora** | para fazer a conta, você usa a calculadora em vez de fazer de cabeça | **chamada de ferramenta**: o modelo pede, o programa executa |
| **Agenda e lista de tarefas** | anotar para lembrar depois; dividir o trabalho em passos | **memória externa** e **planejamento** |
| **Livro de protocolo** | cada pedido registrado: quem, quando, o que foi feito | **observabilidade** de agentes |

### 3.2 À direita: estante e arquivo

| Objeto | Como se fosse | Como é |
|---|---|---|
| **Estante de livros já lidos** | o que se leu fica na cabeça, mas os livros não estão abertos na mesa | **pré-treino** e **pesos**: o que foi aprendido fica nos números do modelo, não como páginas guardadas |
| **Pegar um livro da estante e pôr na mesa** | consultar antes de responder | **RAG**: buscar a fonte e colocá-la no contexto |
| **Arquivo de aço com pastas por assunto** | documentos parecidos ficam na mesma gaveta | **embeddings**: sentidos parecidos ficam perto |
| **Calendário na parede, parado num mês antigo** | a última data que alguém atualizou | **data de corte do treino**: o que veio depois não está nos pesos |
| **Manual da empresa, com exemplos de como atender** | aprender o jeito da casa | **ajuste por instruções** (SFT) |
| **Post-its colados no manual** | ajustes por cima, sem reescrever o livro | **LoRA** e adaptadores |
| **Formulário de avaliação do atendimento** | "qual resposta foi melhor?" | **preferências** e alinhamento (RLHF, DPO) |
| **Certificados na parede** | passou na prova padronizada; se a prova vazou, o certificado não diz muito | **avaliações**, benchmarks e contaminação |

### 3.3 Atrás: impressora, lixeira e porta

| Objeto | Como se fosse | Como é |
|---|---|---|
| **Lixeira** | o rascunho repetido, rasgado ou sem origem vai para o lixo antes de arquivar | **curadoria de dados** |
| **Triturador de papel** | o que tem dado pessoal não vai inteiro para o arquivo | **privacidade** nos dados de treino |
| **Fila da impressora** | vários pedidos de várias pessoas, atendidos em ordem; o modo rascunho é mais rápido e menos nítido | **serving** (fila, lotes, latência) e **quantização** |
| **Prova antiga corrigida, guardada na gaveta** | a nota diz quanto errou; as marcas em vermelho mostram onde cada passo errou | **função de perda** e **retropropagação** |
| **Termostato do ar-condicionado** | girar demais esquenta e esfria de novo; girar pouco demora | **otimizador** e taxa de aprendizado |
| **Porta com crachá** | o crachá só abre algumas portas | **permissões** e sandbox |
| **Extintor e placa de rota de fuga** | o simulado de incêndio existe para achar falhas antes do incêndio | **red teaming** |
| **Régua de tomadas** | qualquer aparelho encaixa no mesmo padrão | **MCP**, o padrão de conexão com ferramentas |

### 3.4 À esquerda: a janela

Pela janela, a cidade. É a vista ampla, para onde qualquer explicação pode ser ampliada:

| O que se vê lá fora | Como é |
|---|---|
| **Pessoas na rua escrevendo e fotografando** | de onde vêm os dados, e quem fica de fora (línguas e lugares pouco representados) |
| **Muitas janelas acesas nos outros prédios** | milhões de pessoas usando ao mesmo tempo |
| **Entregadores com GPS: saem, observam o trânsito, recalculam e entregam** | **agentes**: o ciclo perceber → decidir → agir → verificar → encerrar |
| **Uma obra com equipe e mestre de obras** | vários agentes dividindo trabalho |
| **Galpões, torres e linhas de energia ao fundo** | a infraestrutura: data centers, chips, energia e água |
| **A previsão do tempo no painel da rua: "70% de chuva"** | **calibração**: a confiança declarada deve bater com o acerto |
| **Placas e semáforos** | regras de uso, segurança e responsabilidade |

### 3.5 Exemplo completo: o quebra-cabeça

**Na mão (como se fosse).** Token é como se fosse uma peça de quebra-cabeça. Sozinha, a peça não diz muito. Algumas peças até encaixam num ponto errado, mas, para a imagem fazer sentido, a peça certa precisa estar no lugar certo.

**Na mesa (como é).** Antes de entrar no modelo, o texto é cortado em pedaços chamados tokens. O corte é sempre o mesmo, definido antes, a partir de um dicionário fixo, e cada pedaço vira um número. Ao responder, o modelo escolhe a próxima peça pela chance de ela combinar com as que já estão na mesa.

**A passagem.** Diferente do quebra-cabeça, **não existe imagem na tampa da caixa**. Várias peças podem servir, e o modelo escolhe a mais provável, não necessariamente a verdadeira. É por isso que ele consegue montar uma imagem coerente e falsa: o que se chama de alucinação. (Daqui, "isso se conecta com…" leva à estante, onde se pega o livro para conferir.)

**Pela janela (em escala).** Lá fora, pessoas escrevem em muitas línguas. O dicionário de peças foi montado com mais texto em inglês, então a mesma frase em português rende mais peças, e em algumas línguas muito mais. Isso custa mais e cabe menos na mesa.

---

## 4. Regras para escolher um objeto

1. **Existe num escritório comum** e se reconhece em 10 segundos, sem legenda.
2. **Faz o mesmo movimento** que a IA faz (filtrar, ordenar, consultar, corrigir), e não só se parece com ela.
3. **Mostrável:** tem uma ação que a cena consegue animar.
4. **Leva ao "como é".** É usado só até onde serve; uma frase faz a passagem.
5. **Os objetos explicam; a pessoa observa.** Você não é a IA, nem as pessoas do escritório são o modelo. Quando a analogia envolver alguém ("o que se leu fica na cabeça"), o "como é" diz logo que o modelo não lê, não entende e não lembra como uma pessoa.
6. **PT e EN.** Nada de trocadilho; o objeto tem de existir nos dois contextos.
7. **Sem marca comercial e sem dado pessoal real.**

Composição: **até 7 objetos à vista por lado**; o restante aparece ao aprofundar um objeto vizinho.

---

## 5. A gaveta

O conteúdo do corpo humano (atlas, anatomia, posições no corpo, fontes de biologia) vai para `gaveta/corpo-da-ia/`: **consultável no backend, invisível no front**. Fica legível pelos scripts e pela equipe, mas não é carregado na página.

O resto se aproveita:
- o lado IA dos 76 verbetes;
- as 25 paradas (intuição, exemplos, termo técnico, equívocos, verificação, glossário);
- as cerca de 150 fontes de IA verificadas.

Tudo isso vira as camadas 2 a 5 de cada objeto. O mapeamento das 25 paradas está no Apêndice A.

---

## 6. Som, visual e acessibilidade

- **Visual:** um único cômodo em 3D simples e caloroso, com luz natural pela janela. A cidade lá fora é feita em camadas de profundidade, com movimento leve (pessoas, carros, luzes que acendem), sem precisar de um mundo aberto. É bem mais leve do que um bairro inteiro, o que ajuda no celular.
- **Som (opcional, desligado por padrão):** a sala tem os ruídos que todo mundo conhece (teclado, ar-condicionado, impressora, papel), e a rua entra pela janela. Ao aproximar um objeto, o som dele se destaca. O motor de som e os controles atuais servem.
- **Acessibilidade:** continua tudo o que já existe (WCAG 2.2 AA, teclado, leitor de tela, movimento reduzido, modo texto, versão sem WebGL). A lista "**À sua volta**" descreve a sala por lado (à frente, à direita, atrás, à esquerda) e permite aproximar e aprofundar sem enxergar a cena.

---

## 7. Fases

| Fase | Entrega | Critério para seguir |
|---|---|---|
| **A. Catálogo** | a lista final de objetos, com *como se fosse*, *como é* e *pela janela*, em PT e EN, aprovada pela equipe + gaveta montada | cada objeto passa nas regras da §4 |
| **B. A mesa** | a sala navegável com a mesa completa (quebra-cabeça, marca-texto, caderno, anotações, cardápio, notebook) e a janela | funciona por teclado e leitor de tela; roda bem no celular |
| **C. Teste com 5 pessoas** | pessoas sem formação em IA usam a mesa | conseguem explicar token, atenção, geração e contexto com as próprias palavras |
| **D. A sala inteira** | estante, arquivo, impressora, lixeira, porta e a janela completa | — |

---

## 8. Para deliberar

1. **O escritório:** um escritório doméstico (home office), um escritório de empresa ou uma sala de repartição? O doméstico é o mais universal; os outros explicam melhor o crachá, a fila da impressora e o protocolo.
2. **A cidade pela janela:** uma cidade brasileira reconhecível ou uma cidade genérica?
3. **Objetos:** há algum objeto do seu escritório real que você quer na sala, ou algum da lista que soa estranho?

---

## Apêndice A. As 25 paradas, nos objetos

| Parada atual | Objeto |
|---|---|
| corpus-curadoria | lixeira e triturador; pela janela, pessoas escrevendo |
| tokenizacao, token | quebra-cabeça |
| embeddings | arquivo de aço |
| posicao | folhas sem número de página |
| pesos-camadas | estante de livros já lidos |
| bloco-transformer | pasta que circula com comentários |
| atencao | marca-texto |
| multicabeca-mascara | marca-textos de várias cores (a máscara entra ao aprofundar) |
| mlp-normalizacao | ao aprofundar a pasta que circula |
| camada-saida | ao aprofundar o cardápio (a votação antes da escolha) |
| previsao-proximo-token | caderno (como treinou) |
| funcao-perda, retropropagacao | prova corrigida na gaveta |
| otimizador | termostato |
| ajuste-instrucoes | manual da empresa |
| preferencias-alinhamento | formulário de avaliação |
| geracao-passo-a-passo | caderno à caneta |
| prompt-contexto | anotações na mesa e post-it na tela |
| softmax-amostragem | cardápio do almoço |
| serving-kv-cache | fila da impressora |
| alucinacao-avaliacao | quebra-cabeça (a passagem) e certificados na parede |
| guardrails-ataques | notebook com a caixa de e-mail |
| rag-ferramentas-memoria | livro da estante na mesa, calculadora e agenda |
| ciclo-agente-observabilidade | entregadores pela janela e livro de protocolo |
