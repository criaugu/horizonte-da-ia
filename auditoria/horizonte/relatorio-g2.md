# Relatório G2 — Torre Transformer (cena `transformer-tower`)

Frente G2 · 2026-10-18 · 6 paradas, todas `dimension: "model"`, `essential: true`, `status: "rascunho"`. Nenhum verbete criado ou editado.

Validação (`node scripts/validate.js --all`): **0 erros** e, nos arquivos desta frente, **apenas o aviso esperado de `status "rascunho"`**.

## 1. Paradas

| order | id | mirror | ideia central |
|---|---|---|---|
| 60 | `pesos-camadas` | `sinapse-forca` | A unidade calcula uma soma ponderada e aplica uma ativação. Unidades lado a lado formam camadas, e o modelo é, na prática, o seu conjunto de pesos (de 0,6 a 405 bilhões em modelos abertos; conferência 12·L·d² ≈ 174 bi para o GPT-3). |
| 70 | `bloco-transformer` | `coluna` | O mesmo tipo de bloco se repete. Cada subcamada lê uma cópia normalizada do caminho residual e **soma** nele uma contribuição (pre-norm). O vetor do topo é o embedding mais todas as contribuições. |
| 80 | `atencao` | `atencao-seletiva` | Cada posição consulta as anteriores (Q·K), transforma as notas em proporções com o softmax e recebe a mistura dos valores. É o único componente que move informação entre posições. Exemplo: “A médica pegou o estetoscópio porque ela/ele”. |
| 90 | `multicabeca-mascara` | `vias-visuais` | Várias cabeças em paralelo, em subespaços d/h, combinadas por W_O. A máscara causal (−∞ antes do softmax) impede ver o futuro e permite treinar todas as posições numa passagem. |
| 100 | `mlp-normalizacao` | `memoria-semantica` | A MLP transforma cada posição sozinha e funciona como memória chave-valor (Geva; ROME). A normalização (LayerNorm/RMSNorm) reescala as ativações sem mudar a direção e não age sobre os pesos. A mistura de especialistas (MoE) aparece como aprofundamento (Mixtral: 2 de 8 especialistas, 47 bi/13 bi). |
| 110 | `camada-saida` | `musculo` | O unembedding produz um logit por item do vocabulário (de 50 mil a 128 mil). São notas, não probabilidades nem escolha; o softmax e a decodificação ficam para a cena de inferência. |

Para atender à observação crítica da proposta (§7.3), **cada parada diz o que o seu componente faz e o que ele não faz**. Exemplos: os equívocos de `atencao` (“atenção, embedding e MLP são a mesma coisa”) e de `mlp-normalizacao` (“a MLP mistura palavras”), o equívoco 3 de `bloco-transformer` e o limite de `camada-saida`.

## 2. Fontes verificadas (32, todas abertas e abertas com WebFetch em 2026-10-18)

| id | URL | título confirmado | acesso |
|---|---|---|---|
| vaswani-2017 | https://arxiv.org/abs/1706.03762 | Attention Is All You Need (PDF lido: N=6, h=8, d=512, d_ff=2048, máscara −∞, anáfora na fig. 4, matriz compartilhada antes do softmax) | open |
| slp3-cap7 | https://web.stanford.edu/~jurafsky/slp3/7.pdf | Speech and Language Processing, rascunho de 19/08/2026, cap. 7 “Transformers and Pretraining” (PDF lido: residual stream, LM head, máscara, tabela 7.24) | open |
| slp3-cap6 | https://web.stanford.edu/~jurafsky/slp3/6.pdf | idem, cap. 6 “Neural Networks” | open |
| d2l-pt-mlp | https://pt.d2l.ai/chapter_multilayer-perceptrons/mlp.html | Dive into Deep Learning (PT), 4.1 Perceptrons Multicamada | open (pt) |
| d2l-pt-transformer | https://pt.d2l.ai/chapter_attention-mechanisms/transformer.html | Dive into Deep Learning (PT), 10.7 Transformador | open (pt) |
| d2l-pt-multihead | https://pt.d2l.ai/chapter_attention-mechanisms/multihead-attention.html | Dive into Deep Learning (PT), 10.5 Atenção Multi-Head | open (pt) |
| alammar-2018 | https://jalammar.github.io/illustrated-transformer/ | The Illustrated Transformer (J. Alammar, 27/06/2018) | open |
| elhage-2021 | https://transformer-circuits.pub/2021/framework/index.html | A Mathematical Framework for Transformer Circuits | open |
| he-2015 | https://arxiv.org/abs/1512.03385 | Deep Residual Learning for Image Recognition | open |
| xiong-2020 | https://arxiv.org/abs/2002.04745 | On Layer Normalization in the Transformer Architecture | open |
| ba-2016 | https://arxiv.org/abs/1607.06450 | Layer Normalization | open |
| zhang-sennrich-2019 | https://arxiv.org/abs/1910.07467 | Root Mean Square Layer Normalization | open |
| geva-2021 | https://aclanthology.org/2021.emnlp-main.446/ | Transformer Feed-Forward Layers Are Key-Value Memories | open |
| meng-2022 | https://arxiv.org/abs/2202.05262 | Locating and Editing Factual Associations in GPT | open |
| shazeer-2017 | https://arxiv.org/abs/1701.06538 | Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer | open |
| jiang-2024 | https://arxiv.org/abs/2401.04088 | Mixtral of Experts | open |
| brown-2020 | https://arxiv.org/abs/2005.14165 | Language Models are Few-Shot Learners | open |
| grattafiori-2024 | https://arxiv.org/abs/2407.21783 | The Llama 3 Herd of Models | open |
| clark-2019 | https://aclanthology.org/W19-4828/ | What Does BERT Look at? An Analysis of BERT's Attention | open |
| jain-wallace-2019 | https://aclanthology.org/N19-1357/ | Attention is not Explanation | open |
| voita-2019 | https://aclanthology.org/P19-1580/ | Analyzing Multi-Head Self-Attention: Specialized Heads Do the Heavy Lifting, the Rest Can Be Pruned | open |
| michel-2019 | https://arxiv.org/abs/1905.10650 | Are Sixteen Heads Really Better than One? | open |
| ainslie-2023 | https://arxiv.org/abs/2305.13245 | GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints | open |
| press-wolf-2017 | https://aclanthology.org/E17-2025/ | Using the Output Embedding to Improve Language Models | open |
| takeuchi-2014 | https://pmc.ncbi.nlm.nih.gov/articles/PMC3843897/ | The synaptic plasticity and memory hypothesis: encoding, storage and persistence | open (bio) |
| openstax-snc | https://openstax.org/books/anatomy-and-physiology-2e/pages/13-2-the-central-nervous-system | Anatomy and Physiology 2e, 13.2 The Central Nervous System | open (bio) |
| bronkhorst-2015 | https://pmc.ncbi.nlm.nih.gov/articles/PMC4469089/ | The cocktail-party problem revisited: early processing and selection of multi-talker speech | open (bio) |
| whitwell-2014 | https://pmc.ncbi.nlm.nih.gov/articles/PMC4259122/ | The Two Visual Systems Hypothesis: New Challenges and Insights from Visual form Agnosic Patient DF | open (bio) |
| kutas-federmeier-2011 | https://pmc.ncbi.nlm.nih.gov/articles/PMC4052444/ | Thirty years and counting: Finding meaning in the N400 component of the ERP | open (bio) |
| binder-desai-2011 | https://pmc.ncbi.nlm.nih.gov/articles/PMC3350748/ | The Neurobiology of Semantic Memory | open (bio) |
| turrigiano-2008 | https://pmc.ncbi.nlm.nih.gov/articles/PMC2834419/ | The Self-Tuning Neuron: Synaptic Scaling of Excitatory Synapses | open (bio) |
| openstax-musculo | https://openstax.org/books/anatomy-and-physiology-2e/pages/10-4-nervous-system-control-of-muscle-tension | Anatomy and Physiology 2e, 10.4 Nervous System Control of Muscle Tension | open (bio) |

**Fontes descartadas:** o NCBI Bookshelf (Purves, *Neuroscience*; StatPearls, “Spinal Cord”) devolveu reCAPTCHA e não foi possível verificar. Por isso usei OpenStax e artigos do PMC. Nos PDFs (SLP3 e Vaswani), o WebFetch só retornou o binário; extraí o texto localmente com `pdftotext` para confirmar os trechos.

## 3. Decisões que pedem deliberação

1. **Um espelho para duas ideias.** `multicabeca-mascara` e `mlp-normalizacao` juntam dois mecanismos cada, e o formato aceita só um `mirror`. Escolhi `vias-visuais` (multicabeça) e `memoria-semantica` (MLP). O texto do espelho cita `compreensao-incremental` (máscara) e `escalonamento-sinaptico` (normalização), que também estão em `itemIds`. Há três caminhos: (a) manter assim; (b) aceitar `mirror` como lista; (c) separar em quatro paradas, com a máscara e a normalização como paradas não essenciais.
2. **Fronteira entre `camada-saida` e `softmax-amostragem`.** A parada termina nos logits; o softmax aparece só como antecipação, com os números do exemplo, e a decodificação é citada como uma etapa fora da camada. A frente da linha de inferência precisa retomar o mesmo exemplo (“O céu está” → 62/37/0,7/0,1%) ou indicar outro. Observação: o verbete `musculo` inclui o softmax na própria definição da camada de saída. Isso não é um erro (o SLP3 chama U + softmax de “LM head”), mas convém alinhar o vocabulário entre as paradas.
3. **Embedding fora da torre.** A §7.3 pede que o embedding fique distinto dos outros componentes. Ele pertence à cena `semantic-field`, e nesta cena aparece só como a base do caminho residual. Sugiro que a cena exiba uma legenda fixa com os papéis (ver §5) que inclua o embedding.
4. **Discordância com o verbete `memoria-semantica`** (não editado). O verbete apresenta como consolidado um “hub no lobo temporal anterior (Patterson et al., 2007)”. Binder e Desai (2011), fonte desta parada, contestam o modelo de hub no polo temporal e propõem zonas de convergência temporais e parietais. Sugiro registrar no verbete que o tema está em debate.
5. **Verbete `coluna`** (não editado). A frase “o desenho usado em quase todas as IAs de texto de hoje” não tem fonte e vai envelhecer. Pelo guia §4.5, sugiro “em 2026, a maioria dos grandes modelos de linguagem…”, com fonte.
6. **Ano de He et al.** Usei 2015 (data da versão no arXiv, que é a URL citada). O verbete `coluna` cita “He et al., 2016” (CVPR). É preciso decidir a convenção do projeto para artigos com preprint e anais em anos diferentes.
7. **Itens fracos como contexto.** `esqueleto` (validity `weak`) e `dna` entram em `itemIds` de `pesos-camadas` e `bloco-transformer` como contexto (arquitetura fixa e especificação), nunca como espelho. Confirmar se devem aparecer nesta cena.

## 4. Sugestões de interação

| parada | o que a pessoa manipula | o que deve perceber |
|---|---|---|
| pesos-camadas | Girar um “mostrador” (peso) de uma unidade com 3 entradas; controles deslizantes de largura d e número de blocos L, com contagem 12·L·d² ao vivo e marcadores de GPT-2 XL, GPT-3 e Llama 3.1 | Um peso muda o comportamento; a escala cresce com o quadrado da largura |
| bloco-transformer | “Desligar” um bloco (contribuição zero); mostrar o vetor final decomposto em fatias coloridas por bloco; alternar a visão pre-norm e post-norm | O caminho residual soma e não substitui; o vetor do topo é embedding + Σ contribuições |
| atencao | Trocar o pronome (ela/ele; she/it) ou a palavra final; passar o cursor sobre um feixe para ver a nota Q·K e o peso | A mesma conta com outra entrada dá outros pesos, e nenhum peso do modelo muda |
| multicabeca-mascara | Ligar e desligar cabeças (poda) e ver a saída mudar pouco; retirar a máscara num “modo treino” e ver cada posição copiar a resposta | As cabeças são em parte redundantes; sem máscara, a previsão vira cópia |
| mlp-normalizacao | Multiplicar o vetor de entrada por 1×, 10× e 100× e ver a saída da normalização ficar igual; num aprofundamento, ver o roteador do MoE acender 2 de 8 oficinas | A normalização remove a escala; a MLP não olha as trilhas vizinhas |
| camada-saida | Somar uma constante a todos os logits e ver o ranking e o softmax inalterados; botão “levar à linha de inferência” | Logit é uma nota relativa; a escolha acontece em outra etapa |

Todas as interações com números precisam do selo “valores ilustrativos”.

## 5. Visualização: deixar distintos os papéis dos componentes

Regra geométrica única para a torre inteira, para que a forma revele a função (§2.1):

- **Horizontal = entre posições; vertical = dentro da posição.** Só a atenção cruza de uma trilha para outra (feixes horizontais). Caminho residual, MLP e normalização ficam sempre dentro da própria trilha.
- **Caminho residual:** coluna vertical contínua, de cor neutra, que **só soma**. Mostrar cada acréscimo como um “+” que se encaixa, sem animação de processamento dentro do corredor (Elhage: o canal não processa).
- **Leitura e escrita:** a seta que sai do corredor passa por um anel de normalização (“lê uma cópia normalizada”); a seta que volta leva um “+” (“escreve por soma”). O anel fica na entrada da subcamada, nunca no corredor (pre-norm).
- **Atenção:** feixes com espessura proporcional ao peso, só para trás (máscara). Cada cabeça tem uma cor, e as cores se fundem em W_O antes de voltar ao corredor.
- **MLP:** oficina que se alarga (d → 4d) e se estreita (4d → d) na vertical, com lâmpadas acesas e apagadas (ativação). Oficinas vizinhas idênticas e isoladas por paredes.
- **Normalização:** anel ou funil de diâmetro fixo, que iguala o calibre de entradas grossas e finas.
- **Saída:** painel no topo, com uma lâmpada por token. O brilho é o logit e não há destaque de “escolhido”.
- **Embedding:** base da torre, ligada visualmente à cena 3 (mesma cor das constelações).
- **Legenda fixa com verbos distintos:** embedding *converte* · caminho residual *carrega e acumula* · atenção *move entre posições* · MLP *transforma no lugar* · normalização *reescala* · saída *pontua*. Os mesmos verbos aparecem nos textos das paradas.
- **Evitar:** a mesma cor para atenção e MLP; feixes desenhados como olhos (antropomorfiza); andares idênticos na textura (os pesos diferem, então convém variar levemente o padrão de cada andar).

## 6. Lacunas e riscos de qualidade

- **Rascunho do SLP3 instável.** A numeração mudou na versão de agosto de 2026 (o antigo cap. 8 foi fundido ao 7), e as URLs `7.pdf`/`6.pdf` podem apontar para outro conteúdo em releases futuros. Sugiro uma checagem periódica ou fixar `ed3book_aug26.pdf`.
- **Tradução PT do D2L** (v0.17.1): parcial, mistura inglês e português e descreve o Transformer original (post-norm). Uso apenas como material de estudo em PT, não como fonte de prevalência atual.
- **Jain e Wallace (2019)** estudaram sobretudo atenção em classificadores; a generalização para LLMs Transformer é cautelosa (o texto diz “não devem ser lidos sozinhos como explicação”). Existe uma réplica conhecida (Wiegreffe e Pinter, 2019) que não verifiquei e não citei.
- **12·L·d²** vem de um exercício do SLP3 e ignora embeddings, GQA e SwiGLU. A conferência com o GPT-3 (≈174 bi contra 175 bi) é aproximada, e o texto diz isso.
- **Exemplo de correferência.** Em PT e EN, o gênero ou a animacidade do pronome resolvem o caso sozinhos, o que torna o exemplo fácil. Um caso ambíguo (“A médica chamou a enfermeira porque ela…”) mostraria melhor que a atenção usa o contexto, mas as proporções reais não são verificáveis. Fica como sugestão para a interação, sempre com o selo de valores ilustrativos.
- **Prevalência de arquiteturas.** As afirmações “muitas redes modernas usam RMSNorm” e “a maioria dos LLMs usa SwiGLU” vêm do SLP3 (2026) e não de um levantamento sistemático; modelos proprietários não divulgam a arquitetura.
- **Tamanho dos textos.** Os campos `technical` são longos (90 a 130 palavras); se o cartão do modo Profundo tiver limite de espaço, será preciso cortar.
