# Relatório G4 — Preparação e inferência

**Frente:** G4 (Cenas 6 e 7: `alignment-chamber` e `inference-line`)
**Data:** 18/10/2026
**Status dos arquivos:** todos em `rascunho`, aguardando revisão.

## 1. Resumo

| Entrega | Arquivo |
|---|---|
| 6 paradas | `data/stops/ajuste-instrucoes.json`, `preferencias-alinhamento.json`, `geracao-passo-a-passo.json`, `prompt-contexto.json`, `softmax-amostragem.json`, `serving-kv-cache.json` |
| 1 verbete novo | `data/items/serving-inferencia.json` (order 5015, layer `inferencia`, auxiliar, role `core`) |
| Relatório | este arquivo |

`node scripts/validate.js --all`: **0 erros**. Nos arquivos da G4, os únicos avisos são `status "rascunho"` (esperado). Há também um aviso global de `experience`: `serving-inferencia` ainda não está nos `itemIds` de nenhuma cena (ver §6, D1).

Fontes: **38 fontes distintas** citadas e verificadas com WebFetch em 18/10/2026. Todas aparecem em pelo menos uma evidência. Outras três foram verificadas e não usadas (Schultz et al., 1997; documentação de *prefix caching* do vLLM; d2l.ai em inglês).

## 2. Paradas

| id | order | dim. | essencial | `mirror` | Ideia central |
|---|---|---|---|---|---|
| `ajuste-instrucoes` | 160 | lifecycle | sim | `aprendizagem-imitacao` | Demonstrações de pedido e resposta ensinam o modelo base a deixar de “continuar texto” e passar a “seguir pedidos”. O SFT muda sobretudo formato e estilo; o conhecimento vem do pré-treino. |
| `preferencias-alinhamento` | 170 | lifecycle | sim | `estriado-ventral` | Comparações entre respostas viram sinal de treino por três caminhos (RLHF com modelo de recompensa, DPO e RLAIF/Constitutional AI). **Não há pipeline universal** (InstructGPT, Tülu 3 e DeepSeek-R1 como contraste). |
| `geracao-passo-a-passo` | 180 | lifecycle | sim | `geracao-autoregressiva` | Um token por vez: o token é escolhido, anexado e o texto inteiro volta à entrada. Exemplo “O céu de Brasília é…” / “The sky over Nairobi is…”. |
| `prompt-contexto` | 190 | system | sim | `memoria` | Contexto ≠ pesos. A janela tem limite, custo que cresce com o quadrado do comprimento na atenção, *context rot* e efeito “perdido no meio” (Liu et al., 2023). |
| `softmax-amostragem` | 200 | lifecycle | sim | `sampling-temperatura` | O softmax gera probabilidades; a regra de decodificação escolhe. **Retoma os logits de “O céu está” da parada `camada-saida` (G2)**, em T = 0,2, 1 e 2, com top-k e top-p. Temperatura 0 não garante determinismo. |
| `serving-kv-cache` | 205 | lifecycle | **não** | `null` | Servir é um problema de memória e fila: KV cache, batching contínuo, PagedAttention, cache de prefixo, TTFT/ITL, vazão e custo. A conta de memória do Llama 2 7B (≈0,5 MB por token) vem da fonte. |

**Por que `mirror: null` em `serving-kv-cache`:** nenhum verbete do corpo compartilha o mecanismo. O que está em jogo é alocação de memória em páginas, escalonamento de lotes entre pedidos independentes, *hashing* de prefixos e preço por token. Usar `geracao-autoregressiva` (fala) repetiria o espelho da parada 180 e explicaria o laço serial, não o serving. Por isso o item novo `serving-inferencia` e o verbete `geracao-autoregressiva` entram só em `itemIds`.

### Verbete novo `serving-inferencia`

Item auxiliar (`domain: "outro"`, `anchor: auxiliary`, `validity/scale/bodySystem: null`) com 7 fontes de IA. Ele se diferencia de `geracao-autoregressiva` assim:
- `geracao-autoregressiva` trata do **laço serial** e de por que o KV cache é *possível*;
- `serving-inferencia` trata de **como esse laço é operado para muitos pedidos simultâneos**: memória, lotes, prefixos, métricas e custo.

O texto diz isso explicitamente em `ai.advanced.why`. `related: []`, conforme o brief.

**Ligações sugeridas** (recíprocas, a cargo da coordenação): `geracao-autoregressiva`, `system-prompt` (cache do system prompt), `memoria` (KV cache ≠ memória entre sessões), `quantizacao` (KV cache quantizado), `gpu-compute` (memória do acelerador), `sampling-temperatura` (não determinismo em T = 0).

## 3. Fontes verificadas

Todas foram abertas com WebFetch em 18/10/2026; conferi título, autoria e ano. Quando o PubMed bloqueou o acesso, usei os metadados da Crossref (`api.crossref.org/works/<DOI>`). As URLs mantidas são as do DOI.

| id | URL | Título confirmado | Acesso | Paradas |
|---|---|---|---|---|
| ouyang-2022 | https://arxiv.org/abs/2203.02155 | Training language models to follow instructions with human feedback (2022) | aberto | 160, 170 |
| wei-2021 | https://arxiv.org/abs/2109.01652 | Finetuned Language Models Are Zero-Shot Learners (2021) | aberto | 160 |
| zhou-2023 | https://arxiv.org/abs/2305.11206 | LIMA: Less Is More for Alignment (2023) | aberto | 160 |
| hf-trl-sft | https://huggingface.co/docs/trl/sft_trainer | SFT Trainer (TRL docs, v1.16) | aberto | 160 |
| google-mlcc-llm | https://developers.google.com/machine-learning/crash-course/llm/transformers?hl=pt-br | LLMs: o que é um modelo de linguagem grande? (atualizado em 02/01/2026) | aberto, **PT** | 160, 180 |
| rizzolatti-2004 | https://doi.org/10.1146/annurev.neuro.27.070203.144230 | The Mirror-Neuron System (Annu. Rev. Neurosci., 2004) | pago | 160 |
| christiano-2017 | https://arxiv.org/abs/1706.03741 | Deep reinforcement learning from human preferences (2017) | aberto | 170 |
| rafailov-2023 | https://arxiv.org/abs/2305.18290 | Direct Preference Optimization: Your Language Model is Secretly a Reward Model (2023) | aberto | 170 |
| bai-2022 | https://arxiv.org/abs/2212.08073 | Constitutional AI: Harmlessness from AI Feedback (2022) | aberto | 170 |
| lambert-2024 | https://arxiv.org/abs/2411.15124 | Tulu 3: Pushing Frontiers in Open Language Model Post-Training (2024) | aberto | 170 |
| deepseek-2025 | https://arxiv.org/abs/2501.12948 | DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning (2025; também na Nature) | aberto | 170 |
| lambert-2022 | https://huggingface.co/blog/rlhf | Illustrating Reinforcement Learning from Human Feedback (RLHF) (09/12/2022) | aberto | 170 |
| odoherty-2004 | https://doi.org/10.1126/science.1094285 | Dissociable Roles of Ventral and Dorsal Striatum in Instrumental Conditioning (Science, 2004) | pago | 170 |
| vaswani-2017 | https://arxiv.org/abs/1706.03762 | Attention Is All You Need (2017); conferi no PDF a Tabela 1 (O(n²·d)) e o trecho “auto-regressive” | aberto | 180, 190 |
| alammar-2019 | https://jalammar.github.io/illustrated-gpt2/ | The Illustrated GPT-2 (12/08/2019) | aberto | 180 |
| verma-2023 | https://developer.nvidia.com/blog/mastering-llm-techniques-inference-optimization/ | Mastering LLM Techniques: Inference Optimization (17/11/2023) | aberto | 180, 205 |
| vonplaten-2020 | https://huggingface.co/blog/how-to-generate | How to generate text: using different decoding methods… (2020, revisado em 2023) | aberto | 180, 200 |
| levelt-1999 | https://doi.org/10.1017/s0140525x99001776 | A theory of lexical access in speech production (BBS, 1999) | pago | 180 |
| liu-2023 | https://arxiv.org/abs/2307.03172 | Lost in the Middle: How Language Models Use Long Contexts (2023; TACL); conferidos no PDF: 20 documentos ≈ 4 mil tokens e 56,1% sem documentos | aberto | 190 |
| brown-2020 | https://arxiv.org/abs/2005.14165 | Language Models are Few-Shot Learners (2020) | aberto | 190 |
| anthropic-context-windows | https://platform.claude.com/docs/en/build-with-claude/context-windows | Context windows (Anthropic) | aberto | 190 |
| google-mlcc-tuning | https://developers.google.com/machine-learning/crash-course/llm/tuning?hl=pt-br | LLMs: ajuste fino, destilação e engenharia de comando (atualizado em 31/01/2025) | aberto, **PT** | 190 |
| baddeley-2003 | https://doi.org/10.1038/nrn1201 | Working memory: looking back and looking forward (Nat. Rev. Neurosci., 2003) | pago | 190 |
| murdock-1962 | https://doi.org/10.1037/h0045106 | The serial position effect of free recall (J. Exp. Psychol., 1962) | pago | 190 |
| holtzman-2019 | https://arxiv.org/abs/1904.09751 | The Curious Case of Neural Text Degeneration (2019; ICLR 2020) | aberto | 200 |
| fan-2018 | https://arxiv.org/abs/1805.04833 | Hierarchical Neural Story Generation (2018) | aberto | 200 |
| d2l-pt-2021 | https://pt.d2l.ai/chapter_linear-networks/softmax-regression.html | Regressão Softmax, Dive into Deep Learning v0.17.1, tradução PT (BibTeX 2021) | aberto, **PT** | 200 |
| he-2025 | https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/ | Defeating Nondeterminism in LLM Inference (10/09/2025) | aberto | 200 |
| aston-jones-2005 | https://doi.org/10.1146/annurev.neuro.28.061604.135709 | An integrative theory of locus coeruleus-norepinephrine function… (2005) | pago | 200 |
| carandini-2012 | https://doi.org/10.1038/nrn3136 | Normalization as a canonical neural computation (on-line em 2011; impresso em jan. 2012) | pago | 200 |
| kwon-2023 | https://arxiv.org/abs/2309.06180 | Efficient Memory Management for Large Language Model Serving with PagedAttention (2023; SOSP) | aberto | 205 |
| pope-2022 | https://arxiv.org/abs/2211.05102 | Efficiently Scaling Transformer Inference (2022) | aberto | 205 |
| yu-2022 | https://www.usenix.org/conference/osdi22/presentation/yu | Orca: A Distributed Serving System for Transformer-Based Generative Models (OSDI ’22) | aberto | 205 |
| zheng-2023 | https://arxiv.org/abs/2312.07104 | SGLang: Efficient Execution of Structured Language Model Programs (2023) | aberto | 205 |
| nguyen-2025 | https://developer.nvidia.com/blog/llm-benchmarking-fundamental-concepts | LLM Inference Benchmarking: Fundamental Concepts (02/04/2025) | aberto | 205 |
| hf-kv-cache | https://huggingface.co/docs/transformers/kv_cache | Cache strategies (Transformers docs, v5.20) | aberto | 205 |
| anthropic-prompt-caching | https://platform.claude.com/docs/en/build-with-claude/prompt-caching | Prompt caching (Anthropic) | aberto | 205 |
| openai-prompt-caching | https://developers.openai.com/api/docs/guides/prompt-caching | Prompt caching (OpenAI) | aberto | 205 |

Fontes em português: as duas páginas do curso do Google (tradução por IA declarada pela própria página) e o d2l em PT. Não encontrei material aberto em PT de qualidade sobre RLHF/DPO nem sobre serving.

## 4. Interações da Cena 7 (especificação para a frente técnica)

Princípios comuns às duas interações:
- **Valores ilustrativos rotulados na tela:** “valores ilustrativos” / “illustrative values”.
- **Acessibilidade:** controle operável por teclado (`input type=range` nativo, setas e PageUp/PageDown); resumo textual em região `aria-live="polite"` a cada mudança; cor nunca é o único código (a barra escolhida ganha contorno e rótulo); com `prefers-reduced-motion`, as barras mudam sem animação.
- **Sem WebGL:** a mesma interação funciona como tabela HTML, porque os dados abaixo já bastam.
- O texto da parada (`phenomenon`) continua sendo a descrição completa; a interação é um reforço.

### 4.1 Interação A (Prioridade 1): “temperatura altera uma distribuição visível” (parada `softmax-amostragem`)

**O que a pessoa manipula**
1. Controle de **temperatura** de 0 a 2, passo 0,1, começando em 1,0. Marcas visíveis em 0,2 / 0,7 / 1,0 / 1,5.
2. Alternância **sem corte / top-k / top-p**, com k fixo em 3 e p fixo em 0,9. Valores ajustáveis só no modo Profundo.
3. Seletor de **frase** (três distribuições prontas, abaixo), para mostrar que o top-p se adapta à forma da distribuição e o top-k não.
4. Botão **“Sortear 20 vezes”**: mostra a contagem de cada token sorteado, para tornar visível o significado de “probabilidade”.

**O que muda na tela**
- Seis barras com altura igual a `p_i`, rótulo do token e porcentagem com 1 casa decimal.
- As barras cortadas por top-k/top-p ficam esmaecidas e hachuradas, com o rótulo “fora do sorteio”. As restantes são renormalizadas, e a interface mostra as duas porcentagens: antes e depois do corte.
- No modo Profundo, um indicador de “espalhamento” (entropia em bits).
- Com T = 0: só a barra do argmax fica acesa, com o rótulo “escolha gulosa: sempre o mais provável”.

**Cálculo** (estável): `p_i = exp((z_i − max z)/T) / Σ exp((z_j − max z)/T)`. Com T = 0, usar argmax. Top-p: ordenar de forma decrescente e manter o menor prefixo com soma ≥ p.

**Distribuições prontas** (logits ilustrativos; porcentagens calculadas com a fórmula acima)

*D0, céu: padrão da interação, alinhada com a G2.* PT “O céu está ___” / EN “The sky is ___”. Os logits são os da parada `camada-saida` (G2): o vetor h = [2; 1; −1] multiplicado pelos vetores de saída do vocabulário de brinquedo. Assim, a jornada tem continuidade: a camada de saída produz as notas, e a linha de inferência as transforma em chances e escolhe.

| token PT / EN | logit | T = 0,2 | T = 0,5 | T = 0,7 | T = 1,0 | T = 1,5 | T = 2,0 | T = 3,0 |
|---|---|---|---|---|---|---|---|---|
| azul / blue | 3,5 | 92,4 | 73,1 | 67,1 | 61,8 | 56,2 | 52,0 | 45,8 |
| nublado / cloudy | 3,0 | 7,6 | 26,9 | 32,8 | 37,5 | 40,3 | 40,5 | 38,8 |
| verde / green | −1,0 | 0,0 | 0,0 | 0,1 | 0,7 | 2,8 | 5,5 | 10,2 |
| mesa / table | −3,0 | 0,0 | 0,0 | 0,0 | 0,1 | 0,7 | 2,0 | 5,2 |
| *top-p 0,9 mantém* | | 1 | 2 | 2 | 2 | 2 | 2 | 3 |
| *“mesa” sai 1 vez em…* | | ≈nunca | ≈600 mil | ≈16 mil | ≈1.000 | ≈140 | ≈50 | ≈19 |
| *entropia (bits)* | | 0,39 | 0,84 | 0,93 | 1,02 | 1,19 | 1,36 | 1,61 |

Top-k = 2 em T = 1: 62,2 / 37,8. A linha “mesa sai 1 vez em…” é a melhor forma de tornar visível o risco da temperatura alta: o absurdo “O céu está mesa” passa de praticamente impossível a frequente. O controle pode ir até T = 3 no modo Profundo.

Limitação de D0: com só 4 candidatos, o top-p quase não varia. Por isso as distribuições D1 a D3 continuam como opções do seletor de frase. D1 é moderada, com 6 barras; D2 e D3 servem para contrastar top-k e top-p.

*D1, café: distribuição moderada.* PT “O café está muito ___” / EN “The coffee is very ___”

| token PT / EN | logit | T = 0,2 | T = 0,5 | T = 0,7 | T = 1,0 | T = 1,5 | T = 2,0 |
|---|---|---|---|---|---|---|---|
| quente / hot | 4,0 | 98,1 | 78,5 | 66,5 | 53,8 | 41,7 | 35,2 |
| forte / strong | 3,2 | 1,8 | 15,8 | 21,2 | 24,2 | 24,5 | 23,6 |
| bom / good | 2,6 | 0,1 | 4,8 | 9,0 | 13,3 | 16,4 | 17,5 |
| doce / sweet | 1,6 | 0,0 | 0,6 | 2,2 | 4,9 | 8,4 | 10,6 |
| caro / expensive | 1,0 | 0,0 | 0,2 | 0,9 | 2,7 | 5,6 | 7,9 |
| gelado / cold | 0,2 | 0,0 | 0,0 | 0,3 | 1,2 | 3,3 | 5,3 |
| *top-p 0,9 mantém* | | 1 | 2 | 3 | 3 | 4 | 5 |
| *entropia (bits)* | | 0,14 | 0,97 | 1,38 | 1,79 | 2,15 | 2,32 |

Top-k = 3 em T = 1: 59,0 / 26,5 / 14,5.

*D2, capital: distribuição concentrada.* PT “A capital do Brasil é ___” / EN “The capital of Brazil is ___”. Logits: Brasília 7,0; Rio 3,5; São Paulo 3,0; uma / a 2,5; Salvador 1,5; linda / beautiful 1,0.
- T = 1,0: Brasília 93,8; Rio 2,8; São Paulo 1,7; uma 1,0; Salvador 0,4; linda 0,2. **Top-p 0,9 mantém 1 token; top-k 3 mantém 3.**
- T = 2,0: Brasília 65,4; Rio 11,4; São Paulo 8,9; uma 6,9; Salvador 4,2; linda 3,3. Top-p mantém 4.

*D3, noite: distribuição plana.* PT “Hoje à noite eu vou ___” / EN “Tonight I am going to ___”. Logits: sair / go out 2,2; dormir / sleep 2,1; estudar / study 1,9; cozinhar / cook 1,8; ler / read 1,7; dançar / dance 1,5.
- T = 1,0: 22,6 / 20,5 / 16,8 / 15,2 / 13,7 / 11,2. **Top-p 0,9 mantém os 6; top-k 3 corta metade das opções plausíveis.**
- T = 0,2: 48,1 / 29,2 / 10,7 / 6,5 / 4,0 / 1,5. Mesmo com temperatura baixa, não há um favorito absoluto.

Mensagem pedagógica do contraste D2 × D3: **o top-k corta sempre no mesmo número; o top-p corta conforme a confiança da distribuição.**

**Frases prontas** (legenda dinâmica e `aria-live`)

| Situação | PT | EN |
|---|---|---|
| T ≤ 0,3 | “Temperatura baixa: “{token}” tem {p}% de chance. Quase sempre sai a mesma palavra.” | “Low temperature: “{token}” has a {p}% chance. The same word comes out almost every time.” |
| 0,3 a 1,2 | “Temperatura média: o favorito tem {p}%, mas outras opções ainda aparecem.” | “Medium temperature: the favorite has {p}%, but other options still show up.” |
| T ≥ 1,2 | “Temperatura alta: as chances ficam parecidas. Mais variedade, e também mais risco de sair algo sem sentido.” | “High temperature: the chances even out. More variety, and more risk of something nonsensical.” |
| T = 0 | “Temperatura 0: escolha gulosa, sempre o mais provável. Em servidores reais, nem isso garante respostas idênticas.” | “Temperature 0: greedy choice, always the most likely token. On real servers, even this does not guarantee identical answers.” |
| top-k ligado | “Top-k = 3: só os 3 mais prováveis entram no sorteio, e as chances são redistribuídas entre eles.” | “Top-k = 3: only the 3 most likely tokens enter the draw, and their chances are redistributed.” |
| top-p ligado | “Top-p = 0,9: entram os mais prováveis até somar 90%. Agora são {n} opções.” | “Top-p = 0.9: the most likely tokens enter until they add up to 90%. That is {n} options now.” |
| após sortear 20 | “Em 20 sorteios: {lista}. Probabilidade é frequência esperada, não garantia.” | “In 20 draws: {list}. Probability is expected frequency, not a guarantee.” |
| aviso fixo | “O modelo continua o mesmo: a temperatura muda só como se escolhe, não o que o modelo aprendeu.” | “The model stays the same: temperature only changes how the choice is made, not what the model learned.” |

**Proposta de dados** (para `data/ui` ou para um bloco `interaction` da cena; o formato fica a critério da frente técnica):

```json
{
  "id": "temperature-demo",
  "illustrative": true,
  "defaults": { "temperature": 1.0, "topK": 2, "topP": 0.9, "distribution": "ceu" },
  "distributions": [
    { "id": "ceu", "pt": "O céu está ___", "en": "The sky is ___", "from": "camada-saida",
      "candidates": [
        { "pt": "azul", "en": "blue", "logit": 3.5 }, { "pt": "nublado", "en": "cloudy", "logit": 3.0 },
        { "pt": "verde", "en": "green", "logit": -1.0 }, { "pt": "mesa", "en": "table", "logit": -3.0 } ] },
    { "id": "cafe", "pt": "O café está muito ___", "en": "The coffee is very ___",
      "candidates": [
        { "pt": "quente", "en": "hot", "logit": 4.0 }, { "pt": "forte", "en": "strong", "logit": 3.2 },
        { "pt": "bom", "en": "good", "logit": 2.6 }, { "pt": "doce", "en": "sweet", "logit": 1.6 },
        { "pt": "caro", "en": "expensive", "logit": 1.0 }, { "pt": "gelado", "en": "cold", "logit": 0.2 } ] }
  ]
}
```

**Teste mínimo sugerido:** em T = 1, D0 deve somar 100% (tolerância de 0,1) e reproduzir 61,8 / 37,5 / 0,7 / 0,1, os mesmos valores citados pela parada `camada-saida`; D1 deve reproduzir 53,8 / 24,2 / 13,3 / 4,9 / 2,7 / 1,2. Um teste que leia os dois arquivos de parada protege a continuidade se alguém mudar os logits da G2.

**Frase de transição G2 → G4** (para o HUD ou a narração ao entrar na parada 200): PT “Lembra das notas que a camada de saída deu para continuar “O céu está”? Agora elas viram chances, e uma regra escolhe uma delas.” / EN “Remember the scores the output layer gave for continuing “The sky is”? Now they become chances, and a rule picks one of them.”

### 4.2 Interação B (Prioridade 2): “contexto longo revela custo e perdido no meio” (parada `prompt-contexto`)

**O que a pessoa manipula**
1. **Quantidade de documentos** no contexto: 5 / 10 / 20 / 30 / 40.
2. **Posição da informação-chave** (“agulha”): início / meio / fim, ou arrasto livre de 1 a N.
3. Alternância **“mesma conversa” × “conversa nova”**, para mostrar que a informação some quando o contexto é trocado (contexto ≠ pesos).

**O que muda na tela**
- A faixa de contexto cresce na bancada: o system prompt fica fixo no início e a pergunta no fim.
- **Painel de custo** com três medidores, todos relativos a 20 documentos = 1,0×:
  - tokens de entrada (crescimento linear);
  - comparações na atenção (crescimento quadrático);
  - memória de KV cache (crescimento linear).
- **Curva de uso por posição**: forma em U, com o ponto da agulha destacado.
- Ao escolher “conversa nova”, a faixa se esvazia, os pesos permanecem iguais, e a resposta passa a ser “não há informação no contexto”.

**Tabela de custo** (ilustrativa: 200 tokens por documento + 300 de system prompt e pergunta; KV com ≈0,5 MB por token, valor do Llama 2 7B em 16 bits segundo verma-2023)

| documentos | tokens | comparações na atenção (rel.) | KV cache |
|---|---|---|---|
| 5 | 1.300 | 0,09× | ≈650 MB |
| 10 | 2.300 | 0,29× | ≈1,15 GB |
| 20 | 4.300 | 1,00× | ≈2,15 GB |
| 30 | 6.300 | 2,15× | ≈3,15 GB |
| 40 | 8.300 | 3,73× | ≈4,15 GB |

Frase-chave: “Duas vezes mais texto, cerca de quatro vezes mais comparações na atenção.” / “Twice the text, about four times the attention comparisons.”

**Curva em U, só a forma (ilustrativa).** Acerto por posição com 20 documentos: 1º → 75%, 5º → 63%, 10º → 54%, 15º → 56%, 20º → 64%. Linha de referência “sem documentos”: **56,1%**.

> Atenção: **apenas 56,1% é número real** (GPT-3.5-Turbo, 20 documentos, Liu et al., 2023). Os demais pontos são ilustrativos, escolhidos para reproduzir a forma em U descrita no artigo e o fato verificado de que o meio fica abaixo do “sem documentos”. Não atribuir esses pontos a Liu et al. A interface deve rotular: “forma inspirada em Liu et al. (2023); valores ilustrativos”.

**Frases prontas**

| Situação | PT | EN |
|---|---|---|
| agulha no início | “A informação está no começo: os modelos tendem a usá-la melhor.” | “The information is at the start: models tend to use it better.” |
| agulha no meio | “A informação está no meio de {n} documentos. Ela continua no texto, mas tende a ser menos usada: é o efeito “perdido no meio”.” | “The information is in the middle of {n} documents. It is still in the text, but tends to be used less: the “lost in the middle” effect.” |
| agulha no fim | “A informação está perto do fim, junto da pergunta: o uso volta a melhorar.” | “The information is near the end, close to the question: use improves again.” |
| ao aumentar documentos | “Mais contexto: {x}× mais comparações na atenção e {y} de memória para guardar. Mais lento e mais caro, e nem sempre melhor.” | “More context: {x}× more attention comparisons and {y} of memory to hold it. Slower and more expensive, and not always better.” |
| conversa nova | “Conversa nova: o documento saiu do contexto. Os pesos não mudaram, então o modelo não tem mais essa informação.” | “New conversation: the document left the context. The weights did not change, so the model no longer has this information.” |
| aviso fixo | “Modelos mais recentes reduziram esse efeito em buscas simples, mas tarefas que combinam vários trechos ainda pioram com o comprimento.” | “More recent models have reduced this effect in simple lookups, but tasks that combine several passages still degrade with length.” |

O aviso fixo repete o `gap` do verbete `posicao-serial`; sugiro que a revisão confirme a fonte dele.

### 4.3 Interações secundárias (opcionais)

- **Laço autoregressivo** (`geracao-passo-a-passo`): botão “próximo token” que executa um passo de cada vez em “O céu de Brasília é…”. Ao clicar num token alternativo, a continuação muda e mostra que cada escolha altera o caminho.
- **Serving** (`serving-kv-cache`, só no modo Profundo): controle de “pessoas simultâneas” de 1 a 64. A vazão sobe e satura, enquanto a latência fica estável e depois sobe (forma descrita em nguyen-2025, valores ilustrativos). Um interruptor “system prompt idêntico × com data no início” liga e desliga o cache de prefixo.
- **Câmara de preparação**: comparação lado a lado entre modelo base e modelo ajustado para o mesmo pedido (texto da parada 160). Um seletor de caminho RLHF / DPO / RLAIF acende trajetos diferentes a partir do mesmo par A/B (parada 170).

## 5. Discordâncias e observações sobre verbetes existentes (não editados)

1. **`geracao-autoregressiva`**: o nome avançado “Decodificação autoregressiva com KV cache” se sobrepõe ao novo `serving-inferencia`. Sugiro “Decodificação autoregressiva” e uma remissão ao novo item.
2. **`aprendizagem-imitacao`** (`ai.simple.def`): “Hoje, muitos desses exemplos são escritos por outras IAs e revisados por pessoas”. A afirmação é plausível, mas nenhuma fonte listada no verbete a sustenta. Não a repeti nas paradas.
3. **`dopamina`** (`ai.simple.def`): “É assim que as IAs de texto… são ajustadas para agradar as pessoas”. Generaliza um único caminho (RL), o que conflita com a regra “nada de pipeline universal”. Sugiro “muitas IAs de texto”.
4. **`normalizacao-divisiva`**: cita Carandini e Heeger (2012). A Crossref registra publicação on-line em 2011 e impressa em 2012. Mantive 2012 por coerência com o verbete.

## 6. Decisões que pedem deliberação

- **D1. `serving-inferencia` fora das cenas.** O validador avisa que o item está “só no atlas”. A coordenação precisa incluí-lo em `experience.json → inference-line.itemIds`. Não editei o arquivo, conforme o brief.
- **D2. `dimension` de `serving-kv-cache`.** Mantive `lifecycle`, como pedido: serving é operação da inferência. Há argumento para `system`, já que é infraestrutura ao redor do modelo, como roteamento. Decidir junto com o mapa da §9.4 da proposta.
- **D3. `prompt-contexto` como `system`.** A parada mistura um limite do modelo (a janela e o custo da atenção) com uma camada do sistema (system prompt, curadoria do contexto). `system` funciona, mas o mapa deve deixar claro que a janela é propriedade do modelo.
- **D4. Compressão sem parada.** A Cena 6 promete partes “comprimidas ou especializadas”, e `poda-sinaptica`, `quantizacao`, `anticorpos-leite` (destilação), `epigenetica` (LoRA) e `sono-replay` estão na cena sem nenhuma parada que os explique. Há duas opções: (a) criar uma parada de aprofundamento, `compressao-especializacao` (`essential: false`); (b) mover `quantizacao` para a Cena 7, onde ela afeta diretamente o serving (KV cache quantizado, vazão).
- **D5. Ano de documentação viva.** Para páginas sem data de publicação (docs da Anthropic, OpenAI, Hugging Face), usei `year` = ano da versão consultada (2026). Para o curso do Google, usei o ano da última atualização exibida. A convenção precisa ser uniformizada entre as frentes.
- **D6. Menção a provedores.** A parada 205 cita preços e regras da Anthropic e da OpenAI, com “em 2026”. É informação perecível e pode soar como preferência comercial. Opções: manter as duas como exemplos documentados, ou generalizar (“provedores cobram uma fração do preço normal pela leitura em cache”) e deixar os números só em `evidence`.
- **D8. Continuidade com a G2 (já aplicada, a pedido da coordenação).** O exemplo trabalhado de `softmax-amostragem` retoma a frase, os 4 candidatos e os logits de `camada-saida` (azul 3,5; nublado 3,0; verde −1,0; mesa −3,0). Os valores em T = 1 (61,8 / 37,5 / 0,7 / 0,1%) batem com os “cerca de 62%, 37%, 0,7% e 0,1%” da G2. Não editei o arquivo da G2. Duas observações:
  - (a) A G2 escreve “cerca de 37%”, e o valor calculado é 37,46%, que arredonda para 37,5%. É compatível, mas a G2 poderia usar 37,5% por precisão.
  - (b) A parada `geracao-passo-a-passo` (180) usa “O céu de Brasília é…”, com candidatos diferentes. Mantive porque ela ilustra o laço em várias etapas, não uma única distribuição. A coordenação pode preferir a mesma frase para dar continuidade total; posso ajustar se for o caso.
- **D7. Espelho da parada 200.** Escolhi `sampling-temperatura` (o locus coeruleus como ganho global), porque a mensagem central é a escolha. `normalizacao-divisiva` espelha melhor o softmax em si e ficou em `itemIds`. Se a parada for reformulada com foco no softmax, trocar o espelho.

## 7. Lacunas e riscos de qualidade

- **Fontes biológicas pagas:** as 8 fontes de biologia (Rizzolatti, O'Doherty, Levelt, Baddeley, Murdock, Aston-Jones, Carandini) estão atrás de *paywall*. Vale procurar versões abertas (PMC, repositórios institucionais) numa revisão posterior.
- **Envelhecimento:** os modelos de Liu et al. são de 2023, e o efeito “perdido no meio” diminuiu em recuperação simples nos modelos mais novos. A parada usa “tende a” e se apoia também no *context rot* documentado em 2026. Preços, tamanhos de janela e mínimos de cache (§ evidências da 205) mudam rápido e precisam de revisão periódica.
- **Fontes não revisadas por pares:** he-2025 (Thinking Machines) e os dois posts da NVIDIA são blogs técnicos. Os números de he-2025 (80 respostas distintas em 1.000) valem para um único modelo e prompt, e o texto da parada diz “um teste”.
- **DeepSeek-R1:** limitei a afirmação ao que está no resumo (“RL sem trajetórias de raciocínio anotadas por pessoas”). Detalhes como R1-Zero e *cold start* não foram verificados no corpo do artigo e ficaram de fora.
- **Orca:** a página da USENIX mostra o ganho como “36:9×”, provavelmente 36,9×. Não usei o número.
- **Exemplos ilustrativos:** as saídas do modelo base e do ajustado (160), as chances do céu de Brasília (180) e os logits do café (200) são didáticos e estão marcados com `illustrative: true`. O exemplo de memória da 205 está como `illustrative: false`, porque a conta usa a fórmula e os valores da fonte; o cenário de 16 conversas é hipotético, e o texto avisa isso.
- **Precisão do “um token por passo”:** a decodificação especulativa (citada em `geracao-autoregressiva`) gera vários candidatos por passo. A parada 180 descreve o laço básico; o modo Profundo poderia remeter ao verbete.
- **Neutralidade de gênero e linguagem:** revisei as regras do guia (“você”, “quem usa”, sem antropomorfização sem marca). O lint do validador não acusou nada. A revisão humana deve conferir trechos como “a cozinheira”, nos exemplos do júri e da consultora, para alternar gêneros entre as paradas.
