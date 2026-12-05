# O Horizonte da IA — proposta v4: o jogo

**Data:** 19/10/2026 · **Status:** direção aprovada em conversa, com decisões em aberto (§12) · **Substitui:** v1 (`proposta-horizonte-da-ia.md`), v2 (`proposta-horizonte-v2.md`) e v3 (`proposta-horizonte-v3.md`), que ficam como histórico

**Documentos que continuam valendo e são parte desta proposta:**
- `auditoria/proposta-perfil-inicial.md`: tela inicial, perfis, trilhas e contagem anônima;
- `auditoria/proposta-laboratorios.md`: catálogo de laboratórios, quatro deles já construídos;
- `auditoria/horizonte/acessibilidade-wcag.md`: matriz WCAG 2.2 AA e desenho de som;
- `docs/guia-de-linguagem.md` e `docs/matriz-de-cenarios.md`: regras de texto e formato do conteúdo.

---

## 1. A ideia em uma frase

> **Um jogo de aventura em pixel art em que você é um modelo de IA recém-criado, percorre mundos, interage com cada elemento que compõe uma IA e vai se montando peça por peça, até ser publicado e conhecer o mundo lá fora.**

## 2. O que já está decidido

| Decisão | Data | Origem |
|---|---|---|
| **Jogo de aventura gamificado**, com mundos (mapas) para percorrer e elementos com que interagir | 19/10/2026 | usuário |
| **Sem vidas, pontos, punição ou pressão de tempo.** Nada se perde; experimentar é sempre o caminho | 19/10/2026 | usuário |
| **Estética em pixel art 2D**, sem 3D | 19/10/2026 | usuário |
| **Você é o modelo**, e a evolução acontece ao longo da jornada | 19/10/2026 | usuário |
| **Granularidade:** a IA é explicada nos pequenos elementos que a compõem, não só nas grandes etapas | 19/10/2026 | usuário |
| **Formato de toda explicação: "como se fosse" → "como é".** Quando a analogia para de servir, não se estica: passa-se ao real | 19/10/2026 | usuário |
| **Os laboratórios ("mexer e ver o mecanismo responder") são o coração da experiência** e entram em qualquer versão | 19/10/2026 | usuário |
| **Corpo humano e atlas vão para a gaveta**: consultáveis no backend, invisíveis no front | 19/10/2026 | usuário |
| **Tela inicial** com nome, faixa de idade, nível de conhecimento e personagem, para sugerir a trilha | 19/10/2026 | usuário |
| **Três trilhas** (Primeiros passos, Completa, Por dentro), sempre como sugestão, nunca trava | 19/10/2026 | usuário |
| **Personagens e cenários desenhados por código**, sem arquivos de imagem | 19/10/2026 | usuário |
| **Perfil não armazenado**; conhecer o público por contagem anônima e agregada | 19/10/2026 | usuário |
| **PT e EN** em tudo; **WCAG 2.2 AA**; funciona **sem internet** | contínuo | projeto |
| **Andar livremente** (setas, WASD, controle na tela), com o modo lista como alternativa. Desde 20/10, o andar é **linear** em todo o jogo (linha abaixo): anda-se para a frente e para trás na estrada, sem pular barreiras | 19/10/2026 | usuário |
| **Montar-se peça por peça** é a evolução do jogo | 19/10/2026 | usuário |
| **Botão "Continuar" em cada etapa:** em toda janela e fixo embaixo da área do jogo, ele leva ao próximo passo da missão (respeitando a trilha) e, no fim do mundo, de volta à vila. Andar livremente continua valendo | 19/10/2026 | usuário |
| **Jornada sem pular etapas:** os elementos seguem uma ordem; um passo à frente não abre e diz o que vem antes. Animações e sons marcam cada passo liberado | 19/10/2026 | usuário |
| **O "eu" começa como a menor partícula** e evolui criando o próprio corpus: partícula → nuvem de dados → silhueta → personagem completo, uma peça por mundo | 19/10/2026 | usuário |
| **Formato linear em todo o jogo**, como Super Mario Bros.: a vila e cada mundo são fases de rolagem lateral, da esquerda para a direita. Na vila, a estrada traz a placa e depois os 10 portais em ordem; a barreira depois de cada portal só sobe quando aquele mundo é concluído (decisão de 20/10, opção A). Nos mundos, os passos da trilha são estações com uma barreira que só sobe quando o passo é feito; os elementos fora da trilha são portas opcionais ao lado do caminho. Sem pulos, inimigos, vidas nem tempo | 20/10/2026 | usuário |
| **Abertura introdutória** (5 cenas animadas, com Continuar e Pular) que explica a proposta antes de qualquer pergunta; o **perfil vira uma pergunta por tela** | 20/10/2026 | usuário |
| **Narrativa a cada etapa:** cada capítulo (a vila e cada mundo) abre com uma história curta na primeira visita e fecha com outra na recompensa | 20/10/2026 | usuário |
| **Publicação futura na página pessoal do usuário**; por enquanto, **tudo local** (sem servidor, sem contagem enviada) | 19/10/2026 | usuário |

## 3. O ciclo de jogo

1. **Andar** pelo mundo atual.
2. **Encontrar** um elemento (um personagem ou objeto que representa uma parte da IA).
3. **Interagir:** o elemento se apresenta, em duas falas curtas:
   - **como se fosse:** uma comparação com algo conhecido;
   - **como é:** o que acontece de verdade na IA, em linguagem comum.
4. **Experimentar:** um desafio curto em que a pessoa mexe numa entrada ou num controle e vê o mecanismo responder. São os laboratórios. **Não há como errar**: o desafio termina quando a pessoa experimentou.
5. **Registrar:** o elemento ganha a sua ficha na **Enciclopédia**, com aprofundamento e fontes.
6. **Evoluir:** ao concluir os elementos principais de um mundo, você **ganha uma peça da sua arquitetura** e o portal para o próximo mundo se abre.

### Gamificação sem punição

| Recurso de jogo | Como aparece | O que **não** existe |
|---|---|---|
| Mundos que se abrem | o portal do próximo mundo se acende ao concluir o principal do mundo atual | travas permanentes: o mapa geral sempre permite voltar |
| Evolução do personagem | o painel **"Sua arquitetura"** vai se completando, e o personagem ganha detalhes visuais a cada peça | níveis ou números de força |
| Colecionável | a **Enciclopédia**, com fichas dos elementos encontrados e um indicador "x de y elementos" | ranking, pontuação, comparação entre pessoas |
| Missões | cada mundo tem uma missão principal ("Ajude a frase a atravessar o portal") e missões opcionais | prazos, tentativas limitadas, "fim de jogo" |

## 4. A narrativa: a vida de um modelo

| Etapa | Onde | O que acontece com você |
|---|---|---|
| Nascer | Vila central | você é criado "em branco", com números aleatórios: não sabe nada |
| Montar-se | mundos 1 a 5 | ganha, peça por peça, o que um modelo precisa: dados, tokenizador, embeddings, atenção, camadas e MLP |
| Aprender | mundo 6 | treina: prevê, erra, se ajusta, bilhões de vezes |
| Preparar-se | mundo 7 | aprende a ser assistente: demonstrações, preferências, regras |
| Ser publicado | mundo 8 | **seus pesos congelam**: daqui em diante, as conversas não mudam você |
| Ser conferido | mundo 9 | avaliação, segurança e ataques |
| Agir no mundo | mundo 10 | ferramentas, busca de fontes, memória, permissões |
| Conhecer outros | feira (opcional) | modelos de outras arquiteturas |
| O horizonte | final | **a evolução real é uma nova versão**: você não muda trabalhando; nasce a versão 2, treinada de novo |

**Por que "ser o modelo" ajuda, e não atrapalha.** Vista de dentro, a IA é muito diferente de uma pessoa:
- o texto chega como números;
- você não lembra da conversa de ontem;
- você só enxerga o que está na mesa;
- você não sabe se o que disse é verdade.

Cada "como é" é escrito **em segunda pessoa** e mostra essa diferença: *"Você não entendeu a frase: você calculou as chances de cada pedaço."*

## 5. Os mundos e os elementos

Legenda:
- **E:** elemento essencial, presente nas três trilhas.
- **P:** aprofundamento, nas trilhas Completa e Por dentro.
- **D:** detalhe fino, só na trilha Por dentro.
- **Laboratório:** ✅ já construído · 🆕 previsto no catálogo · — sem laboratório.

As colunas "como se fosse" são **pontos de partida a validar** com o teste da esquina (§7). O "como é" de cada elemento já existe nas 25 paradas e nos 76 verbetes (lado IA), com fontes verificadas.

**Desde 21/10/2026 os 10 mundos são jogáveis.** A lista atual de elementos, níveis, analogias e laboratórios de cada mundo está na planilha-base (`planilha/horizonte-base.xlsx`, abas Trilha, Elementos e Laboratórios), gerada dos dados. As tabelas dos mundos 5 a 10 abaixo são o **plano original**: as revisões trocaram analogias, juntaram ou cortaram elementos (por exemplo, "escala e computação" e "dropout" no mundo 6; "roteador e multiagente" no mundo 10) e mudaram nomes de laboratórios.

### Vila central
O ponto de partida e o mapa geral: os portais para os mundos, o painel "Sua arquitetura" e a Enciclopédia.

### Mundo 1. O vale dos dados · peça: **seu conjunto de treino**
| Elemento | Nível | Interação | Laboratório |
|---|---|---|---|
| Corpus (os textos que chegam) | E | rios de textos, imagens e sons descendo o vale | — |
| Curadoria | E | a peneira: ligar e desligar filtros | 🆕 A peneira |
| Repetidos (deduplicação) | P | o mesmo texto aparecendo muitas vezes | 🆕 (na peneira) |
| Dados pessoais e privacidade | P | o triturador | 🆕 (na peneira) |
| Contaminação (a prova vazada) | P | a prova de amanhã escondida no meio dos textos | 🆕 (na peneira) |
| Dados sintéticos | D | exercícios criados por outro modelo | — |
| Multimodalidade | D | texto, imagem e som chegando juntos | — |

### Mundo 2. O mundo dos tokens · peça: **tokenizador**
| Elemento | Nível | Interação | Laboratório |
|---|---|---|---|
| Tokenizador | E | o portal que corta a frase | ✅ O portal |
| Token e número (ID) | E | cada pedaço sai com o seu número | ✅ O portal |
| Vocabulário e fusões (BPE) | P | o dicionário de pedaços e como ele foi montado | — |
| Reserva em bytes | D | a palavra desconhecida virando pedacinhos | ✅ O portal |
| Custo por idioma | P | a mesma frase em português, inglês e outra língua | 🆕 Comparar idiomas |

### Mundo 3. O campo dos significados · peça: **embeddings e posição** · ✅ jogável desde 20/10/2026
| Elemento | Nível | Interação | Laboratório |
|---|---|---|---|
| Embedding (o vetor de cada pedaço) | E | o alfinete no mapa | — |
| Vizinhança (semelhança) | E | quem mora perto de quem (a constelação) | ✅ Mapa de vizinhos |
| Palavra ambígua ("banco") | P | o banco de praça com uma moeda | ✅ Mapa de vizinhos |
| Dimensões | D | o cubo de arame e a sua sombra | — |
| Posição | **E** (era P) | "o cachorro mordeu o homem" × "o homem mordeu o cachorro" | ✅ Embaralhe a frase |

A posição subiu para E porque faz parte da missão ("marcar a ordem da frase") e tem o laboratório que mostra o problema: sem a marca, a mistura é a mesma nas duas ordens.

### Mundo 4. A torre da atenção · peça: **atenção e camadas** · ✅ jogável desde 20/10/2026
| Elemento | Nível | Interação | Laboratório |
|---|---|---|---|
| Atenção | E | a lanterna: de quem esta palavra depende? | ✅ Atenção ("banco", mala e troféu) |
| Consulta, chave e valor | P | o pote com rótulo | 🆕 Consulta × chave |
| Cabeças | P | três lanternas de cores diferentes | — |
| Máscara causal | P | a folha que cobre o resto da página | ✅ A máscara |
| Camadas (os andares) | E | a torre de três andares | — |
| Caminho residual (o corredor central) | D | a coluna de luz com acréscimos | 🆕 O corredor central |

### Mundo 5. A oficina dos neurônios · peça: **MLP**
| Elemento | Nível | Interação | Laboratório |
|---|---|---|---|
| Neurônio (unidade) | P | entradas × pesos, soma e ativação | 🆕 O neurônio |
| Peso e viés | E | os botões que o treino vai ajustar | 🆕 O neurônio |
| Ativação | D | a curva que corta ou deixa passar | 🆕 Ativação |
| MLP (expandir, ativar, comprimir) | P | a oficina que transforma cada pedaço | — |
| Normalização | D | trazer os números à mesma escala | 🆕 Normalização |
| Mistura de especialistas (MoE) | D | só alguns especialistas trabalham em cada pedaço | — |

### Mundo 6. A forja do treino · peça: **seus pesos treinados**
| Elemento | Nível | Interação | Laboratório |
|---|---|---|---|
| Prever o próximo token | E | completar a frase e treinar com frases novas | ✅ Complete a frase |
| Camada de saída e logits | P | o placar de todas as palavras possíveis | — |
| Função de perda | E | o tamanho do erro | 🆕 Aposte as fichas |
| Gradiente e retropropagação | P | a correção que volta pelos andares | 🆕 Um peso aprende |
| Otimizador e taxa de aprendizado | P | o tamanho do passo | 🆕 Desça a montanha |
| Sobreajuste e dropout | D | decorar × aprender | — |
| Escala e computação | D | por que treinar exige tanto | — |

### Mundo 7. A escola do pós-treino · peça: **o jeito de assistente**
| Elemento | Nível | Interação | Laboratório |
|---|---|---|---|
| Ajuste por instruções (SFT) | E | a mentora mostra como responder | — |
| Preferências e modelo de recompensa | E | o jurado (outro modelo) compara duas respostas | 🆕 Qual resposta é melhor? |
| Bajulação e reward hacking | P | agradar o jurado em vez de acertar | 🆕 (no mesmo laboratório) |
| Regras de segurança e recusas | P | as regras da casa | — |
| LoRA e adaptadores | D | ajustes por cima, sem reescrever | — |
| Destilação | D | um professor maior ensina você | — |
| Quantização | D | ocupar menos bits | 🆕 Bits |

### Mundo 8. A cidade do uso · peça: **você é publicado**
| Elemento | Nível | Interação | Laboratório |
|---|---|---|---|
| Pesos congelados | E | ao entrar na cidade, você para de aprender | — |
| Prompt e system prompt | E | o bilhete da chefia | — |
| Janela de contexto | E | a mesa de tamanho fixo | 🆕 A mesa cheia |
| "Perdido no meio" | P | o que fica no meio da mesa | 🆕 A mesa cheia |
| Geração autoregressiva | E | responder um pedaço por vez | ✅ Temperatura (passo a passo) |
| Softmax e temperatura | E | as chances de cada pedaço | ✅ Temperatura |
| Top-k e top-p | P | cortar as opções raras | 🆕 (extensão) |
| KV cache, fila e latência | D | atender muita gente ao mesmo tempo | — |

### Mundo 9. A muralha da confiança · peça: **seu certificado**
| Elemento | Nível | Interação | Laboratório |
|---|---|---|---|
| Alucinação | E | a resposta fluente e falsa | — |
| Calibração | P | "disse 90%, acertou quanto?" | 🆕 Quanto dá para confiar? |
| Avaliação e benchmarks | P | a prova padronizada e a prova vazada | — |
| Guardrails (o porteiro, outro modelo) | E | conferir o que entra e o que sai | 🆕 A caixa de entrada |
| Prompt injection | E | o bilhete falso escondido num e-mail | 🆕 A caixa de entrada |
| Jailbreak | P | o disfarce para passar pela regra | — |
| Red teaming | D | o ataque de propósito para achar falhas | — |

### Mundo 10. A fronteira dos agentes · peça: **ferramentas e memória**
| Elemento | Nível | Interação | Laboratório |
|---|---|---|---|
| Ciclo do agente | E | decidir, agir, observar, conferir, parar | 🆕 O agente em ação |
| Ferramentas | E | pedir à calculadora, à agenda, ao buscador | 🆕 O agente em ação |
| RAG (a estante) | E | buscar a fonte e colocá-la na mesa | ✅ Com e sem a estante |
| Memória externa | P | anotar para lembrar depois | — |
| Permissões e sandbox (o crachá) | P | o que você pode e o que não pode fazer | 🆕 A caixa de entrada |
| MCP (a tomada padrão) | D | um encaixe comum para ferramentas | — |
| Observabilidade (o rastreio) | D | cada passo registrado | 🆕 O agente em ação |
| Roteador e multiagente | D | quem encaminha e quem divide o trabalho | — |

### Feira dos modelos (opcional, trilha Por dentro)
Modelos de outras arquiteturas, cada um com a sua ficha: o que enxerga imagens (CNN), o que pinta tirando ruído (difusão), o que ouve (áudio), o multimodal, o pequeno e o destilado.

**Regra para personagens que são modelos:** todo personagem que representa um modelo usa o mesmo sinal visual (um crachá de IA). Os demais personagens são pessoas.

### O horizonte (final)
De volta à vila, já com a arquitetura completa: um painel mostra tudo o que você é. Nasce a **versão 2**, treinada de novo. É assim que um modelo "evolui". Ações finais: rever a Enciclopédia, voltar a qualquer mundo, recomeçar em outra trilha.

## 6. As trilhas no jogo

| Trilha | Para quem | O que muda no jogo |
|---|---|---|
| **Primeiros passos** | "estou começando" ou até 12 anos | só os elementos **E**; os portais se abrem com menos elementos; os desafios mais simples |
| **Completa** | "uso no dia a dia" | elementos **E** e **P** |
| **Por dentro** | "quero os detalhes técnicos" | todos os elementos, inclusive **D**, e a feira dos modelos |

Os mundos são os mesmos nas três trilhas. Elementos de outro nível ficam visíveis, mas discretos, e qualquer pessoa pode interagir com eles.

## 7. Regras de conteúdo

1. **Teste da esquina** para cada "como se fosse": reconhecível em 10 segundos, compartilha o **mecanismo** (não só a aparência) e leva bem ao "como é".
2. **Não esticar a analogia:** uma frase faz a passagem para o real.
3. **Honestidade dos laboratórios:** selo "funciona de verdade, em miniatura" ou "simulação ilustrativa".
4. **Fontes:** toda afirmação factual da ficha vem das paradas e verbetes, com fontes verificadas; nada inventado.
5. **Guia de linguagem** (`docs/guia-de-linguagem.md`): clareza, linguagem inclusiva, sem antropomorfizar sem marcar.
6. **Foco:** não ampliar escopo sem pedido. Primeiro a versão mínima que funciona.

## 8. Acessibilidade

Tudo da matriz WCAG 2.2 AA continua valendo. No jogo:
- **Movimento por teclado** (setas ou WASD; Enter ou E para interagir) e **controle na tela** no celular.
- **Modo lista:** em cada mundo, uma lista dos elementos com "ir até" e "interagir". Quem não enxerga a tela ou não quer andar joga por ela, com o mesmo conteúdo.
- Falas e fichas sempre **em texto no DOM**, anunciadas ao leitor de tela; nenhum texto essencial desenhado só no canvas.
- Movimento reduzido, som opcional e desligado por padrão, nenhuma informação só por cor ou só por som.
- Os mundos são **acessíveis a qualquer personagem**: nenhuma passagem depende de reflexo, precisão ou tempo.

## 9. Arquitetura técnica

**O que fica do protótipo atual:**
- o build offline, o validador e o i18n PT/EN;
- o roteamento;
- o motor de som e a camada de acessibilidade;
- a lógica dos laboratórios: `30-toy-tokenizer.js`, `35-sampling.js`, `36-word-model.js`, `37-meaning.js`, `55-labs.js` e `56-labs-more.js`, que é independente do visual;
- todo o conteúdo: 25 paradas, 76 verbetes e cerca de 150 fontes.

**O que sai:**
- o Three.js (cerca de 650 KB) e as cenas 3D;
- o atlas do corpo, que vai para `gaveta/corpo-da-ia/` e continua consultável no backend.

**O que entra:**

| Peça | Descrição |
|---|---|
| Motor 2D em canvas | grade de blocos (tiles), câmera que segue o personagem, colisão simples, escala inteira para manter os pixels nítidos |
| Arte por código | personagens, blocos e objetos desenhados a partir de pequenas matrizes e paletas; nenhum arquivo de imagem |
| `data/worlds/<id>.json` | o mapa de cada mundo (grade), os elementos posicionados (com ligação à parada ou ao verbete), a missão principal, o laboratório de cada elemento e a peça ganha |
| `data/elements/` ou ampliação das paradas | o "como se fosse" e o "como é" curtos de cada elemento, em PT e EN |
| Estado da visita | mundos abertos, elementos encontrados e peças ganhas; vale só durante a visita (o perfil não é armazenado) |
| Validador | confere mundos, elementos, laboratórios, ligações com paradas e verbetes, e paridade PT/EN |

## 10. Privacidade

- O perfil (nome, faixa de idade, nível, personagem) existe só durante a visita.
- **Contagem anônima e agregada** de escolhas (nível, faixa, trilha, mundos concluídos, laboratórios usados, idioma), sem nome, IP, cookies ou identificador. Dado anonimizado não é dado pessoal (LGPD, art. 12). Exige um ponto de recebimento, que depende de onde o projeto será publicado. Aviso curto na tela. Detalhes em `proposta-perfil-inicial.md` §4.1.

## 11. Roteiro

| Fase | Entrega | Critério para seguir |
|---|---|---|
| **0. Preparação** | gaveta (atlas fora do front); arquivos `data/worlds/` e validador | `npm test` sem falhas |
| **1. Fatia vertical** | motor 2D + vila central + **mundo 2 (tokens)** completo: andar, interagir, "como se fosse / como é", o portal como desafio, a ficha na Enciclopédia, a peça "tokenizador", o perfil inicial, o modo lista, o som | joga-se por teclado, toque e leitor de tela; roda leve no celular |
| **2. Teste com 5 pessoas** | pessoas sem formação em IA jogam a fatia | entendem token e tokenizador com as próprias palavras e querem seguir |
| **3. Interior do modelo** | mundos 1, 3, 4, 5 e 6, com os laboratórios novos dos níveis finos | ✅ 20–21/10/2026 |
| **4. Uso e mundo** | mundos 7 a 10, feira e final | mundos 7 a 10 e final ✅ 21/10/2026; feira pendente |
| **5. Público** | contagem anônima, quando houver lugar de publicação | validação de privacidade |

## 12. Em aberto

1. **Ordem dos mundos:** sempre linear, ou livre depois da vila? A recomendação é linear na primeira vez e livre depois.
2. **Validação dos "como se fosse"** de cada elemento (§5).
3. **Contagem anônima:** fica para quando o projeto for publicado na página pessoal; até lá, nada é enviado.

Decididos em 19/10/2026: andar livremente, montar-se peça por peça e trabalhar localmente por enquanto (§2).

## 13. Histórico: o que já foi tentado e por quê não ficou

| Versão | Ideia | Por que não ficou |
|---|---|---|
| v1 | jornada 3D cósmica + corpo humano como "espelho" + atlas | duas metáforas competindo; o atlas gerava confusão |
| v2 | bairro com vários lugares + pergunta que viaja + fios condutores | camadas demais, confuso |
| v3 | uma pessoa num escritório, objetos como analogias, janela para a cidade | testado por três agentes: metade das analogias fracas; antropomorfismo estrutural; a "máquina como modelo" era abstrata demais |
| v4 | **o jogo: você é o modelo, percorre mundos e se monta peça por peça** | — |

Dos testes da v3 ficaram lições que valem aqui:
- uma analogia que precisa ser esticada não serve;
- os laboratórios ensinam mais do que objetos para olhar;
- o "como é" precisa corrigir a comparação na hora certa.

Os relatórios estão em `auditoria/horizonte/v3-*.md`.

## 14. Estado da construção (21/10/2026, mundos 1 a 10)

**Fase 0 concluída:**
- **Gaveta:** o atlas do corpo, a jornada 3D v1, o Three.js e o i18next foram para `gaveta/` (ver `gaveta/README.md`). Nenhum texto de anatomia nem o campo de espelho biológico vai para a página; a planilha completa sai por `npm run export`, dentro da gaveta.
- **Dados:** `data/worlds/` com validação própria em `scripts/lib.js`.
- **Sem pedidos a terceiros:** a página não faz nenhuma requisição externa.

**Fase 1 concluída (a fatia jogável):**
- **Abertura** (`59-intro.js`): 5 cenas desenhadas por código (o computador liga, a partícula, a evolução, os 10 portais, "sem vidas, sem pressa"). O texto se digita na tela; o leitor de tela recebe a frase inteira de uma vez. Continuar, Pular e "reduzir movimento".
- **Perfil em 5 telas:** nome, faixa de idade, nível, personagem e trilha recomendada. Tem Voltar, Continuar e "Começar sem responder"; Enter no nome avança, não começa o jogo.
- **Narrativa:** a vila ("O começo") e cada mundo ("Capítulo n") abrem com uma história na primeira visita; a recompensa fecha o capítulo e anuncia o próximo.
- **Vila central** (fase lateral, como os mundos): a placa e os 10 portais numerados ao longo da estrada. Abrem em ordem: 1 vale dos dados, 2 mundo dos tokens; os outros estão "em construção" e a barreira antes deles fica fechada. Ao voltar de um mundo, você reaparece no portal dele.
- **A partícula** ganhou brilho dourado pulsante e flutua acima do chão enquanto você tem menos de 3 peças.
- **Correção:** segurar uma seta contra uma barreira fechada multiplicava o laço de animação e travava a página; corrigido nos dois motores, com verificação no teste do navegador.
- O motor de mapa visto de cima (`61-engine.js`) continua no código, sem nenhuma fase usando.
- **Glossário do "Por dentro"** (`data/glossary.json`, 31 termos, PT e EN): cada termo técnico vira um botão que abre, logo abaixo, uma definição em linguagem simples e a fonte para ler mais (27 com fonte; 4 só como dica). As fontes reaproveitam as já verificadas nas paradas; as 6 novas foram conferidas em 20/10/2026. O teste exige ao menos 3 termos explicados em cada texto "Por dentro" em uso.
- **Fontes da gaveta fora da página:** 30 fontes de biologia e neurociência, que sustentavam a analogia do corpo, estavam aparecendo em "Fontes". Agora levam `drawer: true` nos dados e não vão para o `dist` (o teste confere).
- **A peneira em três passos:** 1. os textos que chegaram (com os problemas marcados); 2. os filtros, cada um com uma frase sobre o que faz; 3. o que o modelo completa, com "mudou" e o valor sem peneira ao lado.
- **Recompensa sem interromper:** a peça ganha dentro de uma janela é anunciada na própria janela; a tela de recompensa abre no Continuar. Com a janela aberta, só o Continuar dela aparece.
- **Mundo 1, o vale dos dados** (fase lateral, 7 elementos): corpus e curadoria na missão, com o laboratório **peneira** (um modelo de palavras de verdade, treinado só com o que passa pelos filtros). Peça: **Conjunto de treino**.
- **Mundo 2, o mundo dos tokens** (fase lateral, 5 elementos): tokenizador e token na missão, com os laboratórios do portal de tokens e "a mesma frase em três línguas". Peça: **Tokenizador**.
- **Motor lateral** (`63-side.js`) e seletor (`64-stage.js`): a ordem dos elementos no JSON vira a geografia da fase. Estação numerada, barreira com cadeado que sobe com animação, portas com "+", trilha de luz até o passo atual, céu em camadas com as cores de cada mundo. A seta para cima interage.
- **Personagem em estágios:** partícula (0 peças) → nuvem de dados → silhueta → cores por parte → completo.
- **Em todo lugar:** botão Continuar, modo lista ("À sua volta", sem "Ir até" para passos ainda bloqueados), Enciclopédia, "Sua arquitetura", som (desligado por padrão) e preferências de acessibilidade.

**Verificado:**
- `npm test`: 1984 verificações, sem falhas. Inclui:
  - nada da gaveta nem de terceiros no dist;
  - na vila e em cada fase lateral, a barreira impede passar da primeira estação antes de concluí-la e, com tudo feito, o caminho leva à saída;
  - abertura, perfil e narrativas completos nos dois idiomas;
  - nenhum texto de mundo dentro do código.
- `npm run test:a11y` (desktop e 390 px): 65 verificações numa partida completa com teclado real (abertura → perfil → narrativa → vila → vale dos dados → recompensa → tokens → Enciclopédia). O axe-core não encontrou violações nas 9 telas analisadas, e não houve erros. As capturas estão em `auditoria/horizonte/a11y-run*`.

**Não testado:** leitores de tela reais, aparelhos móveis reais, Firefox e Safari.

**Mundos 3 e 4 (20/10/2026):**
- **Agentes do projeto** em `.claude/agents/` (`horizonte-roteirista`, `horizonte-revisor-ia`, `horizonte-laboratorios`, `horizonte-fases`); os agentes de empresa continuam em `D:\CriAugu\agentes\`. Os rascunhos dos mundos 3 e 4 passaram pelo roteirista e pelo revisor de IA antes de virarem fase, e as correções foram aplicadas:
  - antes do mundo 6, nada fala como se você já soubesse algo: missões, narrativas e notas dos laboratórios dizem "depois do treino" e que os seus números ainda são sorteados;
  - **erro corrigido no laboratório de atenção (já existente):** "banco" tirava o sentido de palavras que vinham depois dele, o que contradiz a máscara causal ensinada no mesmo mundo. As frases agora trazem a pista antes ("Na praça eu sentei no banco"), e o teste exige que a palavra em foco seja a última;
  - analogias trocadas ou ajustadas: fichas da receita (posição), "rambutã" (vizinhança), revisores (andares), folha (máscara); mais explicações de termos técnicos.
- **Mundo 3, o campo dos significados** (5 elementos) e **mundo 4, a torre da atenção** (6 elementos), com 11 desenhos novos por código.
- **Laboratórios novos** (`38-order.js` + `57-labs-order.js`):
  - **Embaralhe a frase:** atenção simplificada e sem máscara, com conta de verdade sobre números inventados. Sem a marca de posição, a palavra em foco recebe a mesma mistura nas duas ordens; com a marca senoidal, recebe misturas diferentes. Mostra os pesos de cada palavra e permite **sortear outros números** (o efeito vale para quaisquer números);
  - **A máscara:** a palavra em foco só mistura ela mesma e as anteriores, e as seguintes aparecem "cobertas", com peso 0. Dá para desligar a máscara e comparar.
- **Laboratórios previstos** num mundo jogável ficam no campo `labPlan` (fora da página, dentro da planilha): Consulta × chave e O corredor central.
- **Glossário:** 18 termos novos (49 no total) para os textos "Por dentro" das paradas agora em uso.
- **Planilha:** mundos 3 e 4 como "construído"; a aba Leia-me lista os mundos jogáveis e os rascunhos a partir dos dados.
- **Verificado:** `npm test` com 2260 verificações, sem falhas; inclui as contas dos dois laboratórios. `npm run test:a11y` (desktop e 390 px) com 84 verificações: a partida vai até o mundo 4 e o axe não acusa violações nas 11 telas.

**Mundos 5 a 10 (20–21/10/2026):**
- **Como foi feito:** os seis rascunhos passaram, em paralelo, pelo `horizonte-revisor-ia` e pelo `horizonte-roteirista` (relatórios em `auditoria/horizonte/revisao-tecnica-mundos-*.md` e `revisao-texto-mundos-*.md`). Seis agentes `horizonte-laboratorios` construíram os laboratórios novos (`brief-labs-5a10.md`), e três agentes `horizonte-fases` montaram as fases (`brief-fases-5a10.md`). Para trabalharem lado a lado sem conflito, o projeto passou a aceitar textos por laboratório (`data/ui/labs/`), verificações por laboratório (`scripts/lab-checks/`), desenhos em arquivos próprios (`HZ.pixel.add`, `src/game/js/60a-60c`) e glossário por partes (`data/glossary-extra/`, depois juntado).
- **Mundos:** 5 a oficina dos neurônios, 6 a forja do treino, 7 a escola do pós-treino, 8 a cidade do uso, 9 a muralha da confiança e 10 a fronteira dos agentes. São 41 elementos e 41 desenhos novos.
- **Laboratórios novos (9):**
  - O neurônio e Normalização (mundo 5);
  - Aposte as fichas e Desça a montanha (mundo 6);
  - Qual resposta é melhor?, com o modo "agradar o jurado" (mundo 7);
  - A mesa cheia, com a pilha "perdido no meio" (mundo 8);
  - A caixa de entrada (mundos 9 e 10);
  - Quanto dá para confiar? (mundo 9);
  - O agente em ação (mundo 10).
  - Um laboratório usado por dois elementos abre na parte de cada um (`labMode` no elemento).
- **Previstos:** Consulta × chave, O corredor central, e top-k e top-p.
- **Correções vindas das revisões nos laboratórios que já existiam:**
  - "Complete a frase" diz que só conta e não ajusta pesos;
  - a temperatura diz que as notas de cada passo são preparadas;
  - o RAG diz "tende a";
  - o glossário de retropropagação fala de sensibilidade.
- **Exemplos trocados** por situações do cotidiano: "capital da Austrália" e perguntas de conhecimentos gerais.
- **Glossário:** 105 termos.
- **Verificado:**
  - `npm test`: 4580 verificações, sem falhas.
  - `npm run test:a11y` (desktop e 390 px): 162 verificações cada. A partida vai da abertura ao mundo 10, mexendo em cada laboratório (também nos opcionais), e termina com 10 de 10 peças. O axe não acusou violações nas 25 telas.

**Pendências (lista de trabalho em `auditoria/horizonte/integracao-5a10.md`):** decisões de analogia a confirmar, fontes novas a acrescentar às paradas, e a cena final (o horizonte), que o fim do mundo 10 promete e ainda não existe.

**A cena final, o horizonte (21/10/2026):** no fim da estrada da vila, depois do décimo portal, um elemento novo (`type: "horizon"`, só na vila) abre a cena final. O personagem completo aparece ao lado de uma partícula nova (a versão 2, se treinada do zero), e a história diz que nenhuma conversa mudou os seus pesos e que um modelo evolui quando pessoas juntam dados novos e treinam de novo, do zero ou a partir de uma cópia dos pesos. Ações: ver a arquitetura, abrir a Enciclopédia, recomeçar em outra trilha, ficar na vila. O texto passou pelo `horizonte-revisor-ia`, e as correções entraram. O teste do navegador vai até a cena final (167 verificações em desktop e em 390 px, axe sem violações).

**Leitura em voz alta (22/10/2026, pedido do usuário, para acessibilidade):** com a opção ligada, a síntese de voz do próprio navegador lê o texto que está sob o mouse ou sob o foco do teclado (títulos, parágrafos, botões, opções). A pessoa escolhe a velocidade (0,5× a 2,5×) e a voz, entre as instaladas no computador; as duas escolhas ficam guardadas. A voz é natural (a voz engraçada foi retirada a pedido do usuário). Só vozes locais: as de rede mandariam o texto, e o nome, para terceiros. Começa desligada e nunca volta ligada sozinha; o aviso pede que quem usa leitor de tela a deixe desligada. Código em `src/core/js/46-voice.js`; testada no Chrome (vozes locais pt-BR encontradas; a leitura ao passar o mouse e a velocidade funcionam).

**Feira dos modelos (26/10/2026, pedido do usuário):** a 11ª parada da estrada, entre o mundo 10 e o horizonte, para todas as trilhas e sem peça (`extra: true`). Traz os conceitos que faltavam de um infográfico de "7 conceitos para entender a IA" (de terceiros, não copiado): IA simbólica e sistemas de regras, aprendizado de máquina, os três jeitos de aprender, redes convolucionais, difusão e AGI (como pergunta em aberto, sem previsão nem "próximo nível"). Laboratório novo "Regras ou exemplos?": regras escritas à mão × um Naive Bayes de palavras treinado com exemplos, nas mesmas 12 mensagens. Três paradas novas com fontes conferidas (`regras-e-aprendizado`, `outras-arquiteturas`, `agi`), revisadas pelo `horizonte-revisor-ia` (19 correções aplicadas; pendências "a verificar" em `auditoria/horizonte/revisao-tecnica-feira.md`). O teste do navegador joga a feira (194 verificações no desktop, 192 a 390 px, axe sem violações). Corrigido também um defeito antigo no escape de expressões regulares do validador do glossário.

**Próximo passo:** teste com 5 pessoas (a jornada inteira, mundos 1 a 10 e final); a feira dos modelos (opcional, trilha Por dentro). Depois, o mundo 5 (oficina dos neurônios), que precisa do laboratório novo "O neurônio" antes de virar fase, e o mundo 6 (forja do treino), que já tem "Complete a frase".
