# Análise: AI Engineering from Scratch e roadmap.sh (AI Engineer) × O Horizonte da IA

**Data:** 26/10/2026 · **Pedido do usuário:** analisar os dois materiais para complementar a estrutura do jogo, antes de decidir a mudança de estética.

## Os materiais

| | AI Engineering from Scratch (aiengineeringfromscratch.com) | roadmap.sh/ai-engineer |
|---|---|---|
| O que é | Curso aberto (MIT), 20 fases e cerca de 540 lições, para engenheiros e estudantes | Mapa de tópicos para quem **aplica** modelos prontos em produtos |
| Ponto de vista | De dentro: "cada algoritmo construído primeiro com a matemática", depois com bibliotecas | De fora: usar APIs, prompts, RAG, agentes, avaliação, sem criar modelos |
| Fases ou blocos | 0 Ferramentas · 1 Matemática · 2 Fundamentos de ML · 3 Aprendizado profundo · 4 Visão · 5 Linguagem natural · 6 Fala e áudio · 7 Transformers · 8 IA generativa · 9 Aprendizado por reforço · 10 LLMs do zero · 11 Engenharia de LLMs · 12 Multimodal · 13 Ferramentas e protocolos · 14 Agentes · 15 Sistemas autônomos · 16 Multiagentes · 17 Infraestrutura · 18 Ética, segurança e alinhamento · 19 Projetos | Introdução (IA × AGI, engenheiro de IA × de ML) · modelos pré-treinados (abertos × fechados, escolher o modelo) · como LLMs funcionam (tokens, janela, temperatura, top-k/top-p) · engenharia de prompt e de contexto (zero-shot, few-shot, cadeia de pensamento, ReAct, saída estruturada) · embeddings e bancos vetoriais · RAG (chunking, busca semântica, RAG × ajuste fino) · agentes, ferramentas, MCP, memória, multiagentes · multimodal (imagem, fala, texto-para-fala) · avaliação (métricas, avaliação por modelo, por pessoas, testes de regressão) · observabilidade · segurança, viés e privacidade |
| Método | Problema → matemática → código → teste; simulações interativas ("Inside an AI Agent": o que quebra quando se tira a busca, as ferramentas ou o verificador) | Lista de tópicos com links; sem interação |

## O que já cobrimos (os dois confirmam a espinha do jogo)

Tokens, embeddings, atenção e camadas, MLP, perda/retropropagação/otimizador, ajuste por instruções e preferências (inclusive reward hacking e bajulação), janela de contexto, temperatura e top-k/top-p, KV cache e prompt caching, alucinação, avaliação e contaminação, guardrails, jailbreak, prompt injection indireta, red teaming, RAG, ferramentas, memória externa, MCP, ciclo do agente, observabilidade, permissões. A feira (em construção) cobre regras × aprendizado, supervisionado/não supervisionado/reforço, CNN, difusão e AGI.

O método do curso confirma o nosso: "construir com a matemática primeiro" é o nosso "funciona de verdade, em miniatura", e a simulação "o que quebra quando se tira uma peça" é o mesmo espírito dos laboratórios.

## Lacunas, por prioridade

### Prioridade 1: conceitos centrais hoje, que qualquer pessoa encontra ao usar IA
| Conceito (nos dois materiais) | Onde entraria | Laboratório possível |
|---|---|---|
| **Modelos de raciocínio / "pensar antes de responder"** (cadeia de pensamento; o curso e o roadmap tratam como técnica central) | Mundo 8 (uso), depois da geração | "Pense em voz alta": a mesma pergunta respondida direto e com passos intermediários; mostra os tokens gastos e onde o passo a passo ajuda ou não (simulação ilustrativa) |
| **Exemplos na mesa (few-shot, aprendizado em contexto)**: hoje só aparece numa ponte | Mundo 8, depois do prompt | "Mostre como": colocar 0, 1 ou 3 exemplos na mesa e ver a resposta mudar de formato, sem mudar os pesos |
| **Busca por significado (busca vetorial, pedaços/chunking, banco vetorial)**: o elo que falta entre o mundo 3 (mapa) e o mundo 10 (estante) | Mundo 10, antes do RAG | Reaproveita o mapa de vizinhos: a pergunta vira um ponto, e os pedaços de texto mais próximos vão para a mesa |
| **Viés e justiça** (danos de representação; o curso dedica lições, o roadmap tem tópico próprio) | Mundo 9 (confiança) | "Quem aparece?": completar frases sobre profissões com um modelo de contagem treinado num corpus desequilibrado e ver o viés surgir dos dados (funciona de verdade, em miniatura; liga ao mundo 1) |

### Prioridade 2: aprofundamentos (níveis P e D)
| Conceito | Onde entraria |
|---|---|
| Ajuste fino com LoRA, destilação, quantização (estavam no plano original do mundo 7 e saíram) e a escolha "RAG ou ajuste fino?" | Mundo 7 (D) e mundo 10 (P) |
| Saída estruturada (responder num formato que um programa lê) | Mundo 10, junto das ferramentas |
| Fala e áudio (fala-para-texto, texto-para-fala; liga à nossa própria leitura em voz alta) | Feira, mais uma barraca |
| Vários agentes (multiagente), que saiu do mundo 10 | Mundo 10 (D) |
| Escolher o modelo: aberto × fechado, grande × pequeno, na nuvem × no computador | Mundo 8 (P) ou feira |
| Marca d'água e procedência de conteúdo gerado | Mundo 9 (D) |

### Fora do escopo (e por quê)
- **Matemática formal, frameworks e ferramentas de mercado** (PyTorch, LangChain, Pinecone, APIs de cada empresa): o público não programa, e os nomes envelhecem rápido.
- **Pesquisa de segurança de fronteira** (alinhamento enganoso, "sleeper agents", conspiração em contexto): ainda em debate e fácil de virar alarmismo. No máximo uma frase cautelosa no mundo 9, com fonte.
- **Infraestrutura de produção** (filas, limites de taxa, monitoramento de deriva): já basta o KV cache e a observabilidade.

## Duas lições de estrutura
1. **O roadmap.sh mostra o lado de quem usa**, e o jogo mostra o lado de quem é o modelo. A ponte natural é a cena final: depois de saber como você é feito, três ou quatro "boas práticas de quem usa" (dar contexto, mostrar exemplos, pedir fontes, conferir), cada uma apontando para o mundo que a explica. Sem criar uma segunda jornada.
2. **O padrão "tire uma peça e veja o que quebra"** do curso pode virar um laboratório-síntese no horizonte: desligar a posição, a atenção, a busca ou o verificador e ver a resposta piorar, juntando os mundos (opcional, depois da prioridade 1).

## Próximo passo sugerido
Passar a prioridade 1 pelo roteirista e pelo revisor técnico (como nos mundos 5 a 10), com os laboratórios novos, e registrar tudo na planilha como "rascunho" antes de construir.

---

# Segunda análise (26/10/2026): o que não abarcamos, no nível simples e no avançado

**Método:** as 540 lições do curso (20 fases) e os cerca de 200 tópicos do roadmap.sh foram cruzados, conceito por conceito, com tudo o que o jogo tem: os 64 elementos dos mundos, as 28 paradas, os 105 termos do glossário, os laboratórios e o rascunho da feira (script em `scratchpad`, conferido à mão porque a busca por palavras dá falsos positivos). Três estados: **coberto** (é elemento, com analogia e às vezes laboratório), **de passagem** (só numa ponte, numa parada ou no glossário: quem não abre "Aprofundar" não vê) e **ausente**.

## Nível simples (trilha Primeiros passos): perguntas que qualquer pessoa que usa IA faz e que o jogo não responde na tela

| # | Conceito | Estado hoje | Onde entraria | Ideia de laboratório |
|---|---|---|---|---|
| S1 | **Pensar antes de responder** (modelos de raciocínio, cadeia de pensamento) | de passagem (paradas) | Mundo 8, depois da geração | "Pense em voz alta": a mesma pergunta respondida direto e com passos; tokens gastos × acertos |
| S2 | **Mostrar exemplos na mesa** (few-shot, aprendizado em contexto) | de passagem (parada `prompt-contexto` e uma ponte) | Mundo 8, depois do prompt | "Mostre como": 0, 1 ou 3 exemplos mudam o formato da resposta, sem mudar os pesos |
| S3 | **Bajulação** (concordar com você para agradar) | ausente; o mundo 7 tem reward hacking (respostas longas), que é outra coisa | Mundo 7, junto de "agradar o jurado", ou mundo 9 | "Você tem certeza?": a mesma resposta mudando de opinião quando a pessoa insiste (simulação) |
| S4 | **Viés** (o modelo repete desequilíbrios dos dados) | de passagem (ponte da vizinhança) | Mundo 9, ligado ao mundo 1 | "Quem aparece?": um modelo de contagem treinado num corpus desequilibrado completa frases sobre profissões (de verdade, em miniatura) |
| S5 | **Uma imagem também vira pedaços** (como o modelo "vê" uma foto: retalhos viram tokens) | ausente na tela (o mundo 1 só diz que imagens entram nos dados) | Mundo 2, depois dos bytes | "Recorte a foto": uma imagem pixelada vira uma grade de retalhos numerados, como o portal faz com a frase |
| S6 | **"Foi IA que fez?"** (conteúdo gerado, deepfake, marca d'água, por que detectores falham) | ausente | Mundo 9 | — (ou um "verdadeiro ou gerado?" mostrando que o detector erra para os dois lados) |
| S7 | **"Ensinar com os meus dados": buscar, ajustar ou treinar?** (RAG × ajuste fino × treino do zero) | de passagem (paradas) | Mundo 10, depois da estante | Escolher o caminho para três pedidos do cotidiano e ver custo, atualização e risco de cada um |
| S8 | **Por que treinar exige tanto** (escala, computação, energia) | ausente (o elemento "Escala e computação" saiu do mundo 6) | Mundo 6, no fim | — |
| S9 | **Modelos abertos × fechados; rodar no próprio computador** | de passagem | Mundo 8 (P) | — |

## Nível avançado (trilha Por dentro, elementos P e D)

| # | Conceito | Estado hoje | Onde entraria |
|---|---|---|---|
| A1 | Busca vetorial, pedaços de documento (chunking) e reordenação (reranking) | de passagem / ausente | Mundo 10, antes da estante (P), com laboratório que reaproveita o mapa de vizinhos |
| A2 | Interpretabilidade: ninguém consegue ler, número a número, o que os pesos fazem | de passagem (parada) | Mundo 5 ou 6 (P) |
| A3 | LoRA, destilação e quantização | de passagem / ausente | Mundo 7 (D) |
| A4 | Leis de escala | ausente | Mundo 6 (D), junto de S8 |
| A5 | Saída estruturada (responder num formato que um programa lê) | de passagem | Mundo 10 (P), junto das ferramentas |
| A6 | Decodificação especulativa, autoconsistência (gerar várias e votar), penalidade de repetição | ausente | Mundo 8 (D) |
| A7 | Codificador × decodificador (BERT × GPT) | de passagem | Mundo 4 (D), junto da máscara |
| A8 | Vários agentes; agente que usa o computador; autocrítica (o agente revisa a própria resposta) | ausente | Mundo 10 (D) |
| A9 | Uso duplo (por que existem recusas) e jailbreak com muitos exemplos | ausente | Mundo 9 (P e D) |
| A10 | Regulação (EU AI Act, LGPD) e cartões de modelo | de passagem (LGPD no mundo 1; datasheets no glossário) | Mundo 9 (D) |
| A11 | Fala e áudio (fala → texto, texto → fala), redes recorrentes (antes do Transformer), robôs | ausente | Feira (barracas P/D) |

## Fora do escopo (decisão sugerida)
- Infraestrutura de produção, frameworks e marcas de ferramenta (Kubernetes, LangChain, bancos vetoriais comerciais): envelhecem rápido e o público não programa.
- Detalhes de protocolo (MCP interno, JSON-RPC), engenharia reversa de binários e gestão de produto (fases 13 e 14 do curso).
- Pesquisa de fronteira em segurança (alinhamento enganoso, "sleeper agents"): em aberto; no máximo uma frase cautelosa no mundo 9, com fonte.

## Já coberto (confirmado pelos dois materiais)
Tokenização e vocabulário, embeddings e posição, atenção (cabeças, máscara, residual), MLP e mistura de especialistas, previsão do próximo token, perda, retropropagação, otimizador, sobreajuste, SFT, preferências (RLHF/DPO), princípios (Constitutional AI), reward hacking, janela de contexto e "perdido no meio", temperatura e top-k/top-p, KV cache e cache de prompt, alucinação, calibração, avaliação e contaminação, guardrails, jailbreak, prompt injection indireta, red teaming, RAG, ferramentas, memória externa, permissões, MCP, ciclo do agente, observabilidade, curadoria, dados sintéticos, privacidade; na feira, regras × aprendizado, tipos de aprendizado, CNN, difusão e AGI.
