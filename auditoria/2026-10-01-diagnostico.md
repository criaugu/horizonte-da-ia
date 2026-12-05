# Auditoria completa — O Corpo da IA (2026-10-01)

Consolidação de 6 auditorias independentes (somente leitura): analogias por camada (3), UI/navegação (testada com Playwright), posição anatômica dos pontos (com screenshots), cobertura e progressão didática.
Nenhum arquivo do projeto foi alterado durante a auditoria.

Legenda de severidade: **A** alta (erro factual que o público pode repetir, bug que quebra uso) · **M** média · **B** baixa.

---

## 0. Resumo executivo

- Das 62 analogias, **nenhuma camada está livre de erro factual**. Os problemas se concentram em quatro padrões:
  1. **Estrutura fixa do corpo mapeada para algo que a IA recalcula a cada entrada.** Afeta o bloco de atenção (`sistema-nervoso`, `nervo`, `feixe`), além de `expressao`/`epigenetica`, que estão trocados entre si. O próprio `gap` admite que o núcleo da comparação não bate.
  2. **`validity: solid` inflado.** 15 dos 19 itens de Arquitetura estão `solid`. A maioria é semelhança de forma, não de mecanismo.
  3. **`historical` errado.** Está indevido em `segmentacao-estatistica`, `periodo-critico` e `sampling-temperatura` (e só se justifica parcialmente em `coclea-audio`). Falta em `celula` e `sinapse-forca`.
  4. **Placeholders e fontes erradas.** Há `gap` com nota interna em 5 itens. **Seis fontes apontam para artigos de outro assunto.** Três delas (sampling, posicao-serial, mimetismo) foram escritas de memória na Fase 4 sem verificação.
- **Posições no corpo:** só 7 dos 57 pontos estão corretos.
  - +x é o lado **esquerdo** do paciente, e o fígado está do lado errado.
  - Nenhum dos 9 pontos com `part: "arm"` cai no braço.
  - 3 pontos estão acima da cabeça e 7 no pescoço.
  - 42% dos pontos estão na cabeça, quase todos na face frontal.
- **UI:** não há erro de JS em uso normal. Os problemas são:
  - a legenda descreve uma codificação (cor por força, contorno para "complementar") que **não existe** nos pontos;
  - nada é acessível por teclado;
  - a página trava sem CDN;
  - no celular, o tema e o filtro de sistema ficam inacessíveis;
  - Anterior/Próximo ignoram a fase e o filtro;
  - há 7 bugs menores confirmados.
- **Cobertura:** faltam peças que um iniciante **precisa** para montar um modelo mental de LLM:
  - objetivo de prever o próximo token;
  - geração token a token;
  - mecanismo de atenção (Q/K/V) explicado;
  - o que é um agente (loop);
  - system prompt;
  - multimodalidade;
  - calibração.
- **Progressão:** há **14 dependências quebradas**. Exemplos: token aparece só na camada 5; o RLHF vem antes do SFT; o "fechamento" (`cerebro`) fica no meio da camada.

---

## 1. Erros factuais a corrigir já (sem decisão editorial)

| id | erro | correção |
|---|---|---|
| feedforward | "o padrão mora no músculo" (mito); memória procedural ≠ fatos; atribuição "Anthropic 2021-23"; "vem de uma vez, sem repetição" | Memória procedural fica em cerebelo/estriado; fatos → MLP como memória chave-valor (Geva 2021; Meng 2022 ROME); a atenção também participa da recuperação |
| imunologico | Diz que o modelo de recompensa "ajusta os pesos" e que o RLHF "ajusta o modelo de recompensa" | O RM só dá nota e fica congelado; o PPO otimiza a política contra o RM, com penalidade KL em relação ao SFT |
| calo | `aka`/`desc` falam de "intolerância alimentar" (resto de migração, biologia falsa) | Refazer ou trocar a analogia (ver §3) |
| hipertrofia (simples.gap) | "cresce com células novas" (isso é hiperplasia) | "mais proteína dentro das mesmas fibras" |
| coluna | Medula "atravessa a pilha inteira"; vértebras "idênticas"; "fixo 33" | Medula termina em L1-L2; "semelhantes"; "normalmente 33" |
| sinapse | "nunca contramão" | Há sinalização retrógrada e sinapses elétricas; "na sinapse química, a transmissão principal vai num sentido" |
| coclea-audio | "a cóclea contorna o princípio de Gabor"; fonte WaveNet usa forma de onda | Ela reparte o trade-off (Q≈constante, tipo wavelet); fonte Whisper (log-Mel); `historical` só vale para a escala Mel |
| periodo-critico | "Dado visto no fim do treino fica frágil" contraria o annealing; fonte Kaplan não trata de currículo | Achille et al. 2019 "Critical Learning Periods in Deep Networks"; Wiesel & Hubel 1963 mediram dominância ocular em gatos |
| segmentacao-estatistica | "Paralelo direto na mecânica" | Saffran usa probabilidade de transição, o BPE usa frequência bruta → `good`; "bebê nunca ouve palavra isolada" é falso |
| homeostase | Transformers não usam BatchNorm | LayerNorm/RMSNorm (pre-norm) |
| propriocepcao | Codificação posicional "somada, fixa" | Padrão atual é RoPE (rotação em Q/K, relativa) |
| confabulacao | "Não há sinal interno de incerteza" | Falso: Kadavath 2022, sondas lineares, Farquhar 2024 (entropia semântica) |
| ensaio-motor | Imagética motora "quase em paralelo" | É sequencial (cronometria mental); ver §3 (fala interna) |
| cicatriz | "Transforma falha em força permanente" | A cicatriz é tecido mais fraco (~70-80%); ver §3 (vacina) |
| sensorial | "Tampe um ouvido" afeta o equilíbrio | Teste de Romberg (olhos fechados); Ernst & Banks 2002 |
| dor | Dor "proporcional ao estrago"; o passo depende da loss | Dor é modulada por contexto; o passo vem do gradiente, não do valor da loss |
| sobrecarga | `desc` descreve DOMS; "LR é hiperparâmetro estático"; typo "cicatriz" | Sobrecarga progressiva ≈ warmup/schedule; "cicatriza" |
| alometria | "Explicação física conhecida" | A explicação é disputada (3/4 vs 2/3; WBE contestado); 2^0,75≈1,68 |
| poda-sinaptica | "nunca ao contrário", "manual, rodada única"; lottery ticket mal descrita | SNIP/RigL; poda iterativa; retreino da sub-rede a partir da inicialização original |
| dopamina | "historicamente direta, não construída depois"; "dispara quando pior" | TD (1988) veio do condicionamento, antes de Schultz (1997); quando pior, o neurônio pausa |
| sangue | "mesmo canal nos dois sentidos" (artérias ≠ veias); gap categórico | `good`; mencionar backprop aproximado (Lillicrap 2020) |
| anticorpos-leite | Confunde IgG placentária com IgA do leite; mecanismo invertido (o bebê não aprende) | Gap honesto: "emprestado e temporário" × destilação, em que o aluno aprende |
| talamo | "Não interpreta nada, só repassa" | Filtra e modula a passagem, faz laço com o córtex |
| nervos-cranianos | "Cada sentido fala um idioma" | Linhas rotuladas (Müller): mesmo sinal, linha dedicada; o MCP é um protocolo único |
| cerebro | Inverte quem decide (o modelo decide, o harness executa) | Ver §3 |
| hipocampo | "Foto mental"; hipocampo ≠ estado da tarefa | Teoria do índice hipocampal; mudar o lado IA para memória de longo prazo do agente |
| figado | "Filtra" (quem filtra é o rim); moderação "barra prompt injection" | Biotransformação/primeira passagem; injeção exige classificador próprio |
| tecido | "Tecido = um tipo de célula"; "músculo contrai todo de uma vez" | Ambos falsos (recrutamento de Henneman) |
| celula | Simples: "acende ou não" | ReLU/GELU são graduais ("dimmer"); `historical: true` (McCulloch-Pitts) |
| epigenetica | Herança transgeracional humana superestimada; "ativação contextual do embedding" | Debatida em humanos; termo correto é "representação contextual / hidden state" |
| musculo | A camada de saída "emite o token" | Produz logits; quem escolhe é a amostragem |
| dna | "muda tudo, sem exceção" | Mutações neutras existem; incluir o gargalo genômico (Zador 2019) |

### Placeholders em `gap` (violam a regra 4)
`catabolismo` ("Reaproveita vocabulário…"), `anticorpos-leite` e `sensorial` ("Complementar, opcional."), `cerebro` ("Reflexão…"), `nervo` (velocidade de propagação), auxiliares com "—" (`tokenizacao-bpe`, `gpu-compute`, `evals-benchmarks`, `interpretabilidade`, `dados-sinteticos`).

### Fontes erradas (o DOI aponta para outro artigo)
| id | atual | correta |
|---|---|---|
| sampling-temperatura (bio) | Pessoa 2005 (emoção) | Aston-Jones & Cohen 2005, doi 10.1146/annurev.neuro.28.061604.135709 |
| posicao-serial (bio) | Strickland 1959 (humor) | Murdock 1962, doi 10.1037/h0045106 |
| mimetismo-molecular (bio) | Ramirez-Ortiz 2011 (Aspergillus) | revisão de mimetismo molecular (a confirmar) |
| epigenetica (bio) | editorial "Bioengineered Bugs" | Fraga et al. 2005 PNAS |
| impulso-nervoso (ai) | Wikipedia "Lexical analysis" (compiladores) | Sennrich 2016 / SentencePiece |
| periodo-critico (ai) | Kaplan 2020 (scaling) | Achille et al. 2019 |
| coclea-audio (ai) | WaveNet | Whisper 2022 |
| retina-cnn (ai) | ResNet | Fukushima 1980 / LeCun 1989 |
| feedforward (ai) | Towards Monosemanticity | Geva 2021 / Meng 2022 |
| mimetismo-molecular (ai) | GCG (sufixos sem sentido, o oposto de "disfarce") | Wei et al. 2023 "Jailbroken" |
| imunologico (bio) | Janeway & Medzhitov (imunidade **inata**, que não aprende) | revisão de imunidade adaptativa |
| sobrecarga (bio) | DOMS | sobrecarga progressiva |
| catabolismo (ai) | EWC (é a solução) | McCloskey & Cohen 1989 (o fenômeno) |
| A verificar | dopamina 1811.05377, sono-replay nn0201_130, hipertrofia, NBK* (bloqueadas por captcha) | — |

### `historical`
- Tirar de `segmentacao-estatistica` (o BPE vem de compressão, Gage 1994), `periodo-critico` (o currículo vem de Elman/Bengio) e `sampling-temperatura` (a temperatura vem de Boltzmann).
- Restringir `coclea-audio` à escala Mel.
- Colocar em `celula` (McCulloch-Pitts) e `sinapse-forca` (Hebb → perceptron).

---

## 2. Posições no corpo

Sistema de coordenadas (viewer `bodySpaceToWorld`, linhas 1781-1788):
- y vai de 0 (pés) a 1 (cabeça); a cabeça ocupa 0,875-0,98 e **y ≥ 0,99 fica fora dela**;
- **+x = lado ESQUERDO do paciente**;
- +z = frente.
- Braço: x ±0,885 a ±1,06, y 0,45-0,75; não há mão.
- Não há oclusão: pontos de trás aparecem através do corpo.

Correções propostas, uma por item, com justificativa anatômica (resumo):
- **Cabeça (redistribuir em 3D por região real):**
  - face/olhos e pré-frontal na frente;
  - córtex motor e área motora suplementar no topo;
  - V1 atrás;
  - cóclea e áreas temporais nas laterais;
  - tronco encefálico, locus coeruleus e cerebelo na base posterior;
  - tálamo e hipocampos no centro.
- **Braço:**
  - `nervo` e `feixe` no braço direito;
  - `impulso-nervoso` → `sinapse` (junção neuromuscular) no antebraço esquerdo;
  - `musculo` e `hipertrofia` nos bíceps;
  - `articulacao` no cotovelo;
  - `toque` no punho.
- **Perna:** `cartilagem` no joelho; `sobrecarga` no quadríceps; `catabolismo` na panturrilha; `propriocepcao` com fusos musculares na panturrilha.
- **Tronco:**
  - `figado` em x −0,30 (direita do paciente);
  - `sangue` no coração (+x);
  - `imunologico` no timo;
  - `moe` no rim, atrás;
  - `mimetismo-molecular` na mucosa intestinal;
  - `anticorpos-leite` no intestino do bebê.
- **Neurais deslocados:**
  - `celula` vai para o motoneurônio medular;
  - `sinapse-forca` vai para o hipocampo (LTP);
  - `sistema-nervoso` vai para a medula cervical;
  - `feedforward` vai para o cerebelo.
- **Sistêmicos:** `nutricao` no umbigo; `alometria` no centro de massa; `dna`/`epigenetica` como "estação genômica", **por convenção**, ou como auxiliares.
- Tabela item a item com (x, y, z): relatório do agente de posições (screenshots em scratchpad/pos-audit).

`bodySystem` incoerente: `dor` → nervoso; `calo` → tegumentar; `tecido` → muscular; `homeostase` (imune → ?); `celula`/`sinapse-forca` → nervoso; `nutricao` (→ digestivo?); `figado` (→ digestivo?); `dna` (→ ?).
**Falta na lista de sistemas:** digestivo, endócrino e celular/genético.

---

## 3. Analogias a trocar ou reestruturar (exigem decisão)

| item | problema | proposta | força |
|---|---|---|---|
| sistema-nervoso + nervo + feixe | fiação fixa ↔ atenção dinâmica | Um item "atenção" = efeito coquetel / competição enviesada (Cherry 1953; Desimone & Duncan 1995), com Q/K/V no nível avançado; `feixe` = vias visuais paralelas (o quê/onde) ↔ multi-head; `nervo` funde-se ao item de atenção | good |
| expressao / epigenetica | temporalidade trocada | `expressao` → representação **contextual** (mesmo genoma, estado expresso conforme o contexto) **ou** embedding estático = mapas semânticos corticais (Huth 2016); `epigenetica` → **LoRA/adapters** (marca persistente e reversível sobre a base intacta), em pós-treino | good |
| inibicao (softmax) | o exemplo é mascaramento auditivo; inibição lateral é fraca | **Normalização divisiva** (Carandini & Heeger 2012): a resposta é dividida pela soma do grupo, como o denominador do softmax | good |
| homeostase (LayerNorm) | feedback com set point ≠ operação feedforward | **Escalonamento sináptico homeostático** (Turrigiano), que reescala a magnitude total | good |
| imunologico (RLHF) | defesa ≠ mecanismo; sobrepõe outros 3 itens imunes | **Aprendizado do canto em aves** (molde do tutor = modelo de recompensa; dopamina sinaliza erro de desempenho; Gadagkar 2016) ou manter imune só para "recusas" e criar item próprio para o RM | good |
| cicatriz (adversarial) | biologia errada | **Vacinação / memória imunológica** (variantes escapam = jailbreaks novos) | good |
| cartilagem (dropout) | semelhança só verbal | **Falha estocástica de liberação sináptica** (prob. 0,1-0,5) | good |
| calo (overfitting) | texto quebrado e mecanismo fraco | **Superstição de Skinner** (correlação espúria) ou **pecado antigênico original** | good |
| catabolismo (esquecimento catastrófico) | desuso ≠ interferência | **Interferência retroativa + sistemas complementares** (McClelland 1995); EWC inspirado em consolidação sináptica (histórico) | good/solid |
| anticorpos-leite (destilação) | o bebê não aprende | Manter como `weak` com gap honesto, ou **ensino ativo em suricatos** (Thornton & McAuliffe 2006) | weak/good |
| ensaio-motor (CoT) | paralelo × sequencial | **Fala interna** (Vygotsky; Alderson-Day & Fernyhough 2015); gap = fidelidade do CoT | good |
| toque (RAG) | o exemplo é reflexo de retirada | **Tato ativo / exploração háptica** (Lederman & Klatzky 1987) | good |
| hipocampo | lado IA errado | Lado IA → memória de longo prazo do agente; estado da tarefa → `planejamento` | good |
| cerebro | inverte quem decide, gap inválido | **Cérebro + corpo ↔ modelo + harness = agente** (ciclo percepção-ação, Fuster); vira o fechamento | good |
| moe | título × texto; MoE é arquitetura | **MoE ↔ ativação esparsa cortical** (Lennie 2003), em arquitetura; **multiagente ↔ colônia** (auxiliar, fora do corpo humano) | good |
| pele (I/O) | "única fronteira" é falso | **Pele = barreira seletiva ↔ sandbox/permissões do agente**, ou manter como `weak` | good |
| homeostase-cerebral | sobrepõe guardrails e evals | Tronco encefálico ↔ health checks + recuperação automática; interocepção ↔ telemetria | good |
| mimetismo-molecular | mistura jailbreak e prompt injection | Manter = jailbreak; **novo: vírus sequestrando a maquinaria celular ↔ prompt injection** | good |
| dados-sinteticos | "não há processo no corpo" é contestável (sonhos/replay gerativo; Hoel 2021) | Decidir: manter auxiliar com texto corrigido, ou virar ponto (colide com `sono-replay`) | — |
| articulacao | o próprio gap derruba a analogia | **Fundir com `coluna`** (cada segmento soma sua contribuição ao cabo central) | — |
| esqueleto | indistinguível de `dna` para leigo | Fundir com `dna`, ou deixar `peripheral` | — |
| tokenizacao-bpe | contradiz `segmentacao-estatistica` | Recortar para a parte só de engenharia: vocabulário fixo de IDs, bytes, custo por idioma | — |

---

## 4. Lacunas de cobertura (novos itens)

Prioridade para o iniciante:

| # | conceito | analogia (base) | camada | força |
|---|---|---|---|---|
| 1 | Objetivo: prever o próximo token | Codificação preditiva (Rao & Ballard 1999); cérebro prevê palavras (Schrimpf 2021; N400) | treino | good |
| 2 | Mecanismo de atenção Q/K/V | Efeito coquetel / competição enviesada; Hopfield moderno ≈ atenção (Ramsauer 2020) | arquitetura | good |
| 3 | Geração autoregressiva | Produção incremental da fala (Levelt 1989) | inferência | good |
| 4 | Agente = modelo em loop com ferramentas | Ciclo percepção-ação (Fuster) — pode ser o `cerebro` reescrito | agentes | good |
| 5 | System prompt / aprendizado em contexto | Task set do pré-frontal (Sakai 2008; Miller & Cohen 2001) | inferência | weak/good |
| 6 | Multimodalidade | Integração multissensorial (Stein & Meredith; McGurk) | arquitetura | good |
| 7 | Calibração / "não sei" | Metacognição e confiança (Kepecs 2008; Fleming & Dolan 2012) | avaliação | good |
| 8 | Modelo de recompensa (peça própria) + RL com verificadores | Canto de aves (Gadagkar 2016); lei do efeito (Thorndike) | pós-treino | good |
| 9 | Reward hacking / sicofancia | Estímulos supernormais (Tinbergen) ou autoestimulação (Olds & Milner 1954) | avaliação | good |
| 10 | Quantização | Precisão sináptica de ~4,7 bits (Bartol 2015) | pós-treino | good |
| 11 | Prompt injection | Vírus sequestrando a maquinaria celular | avaliação | good |
| 12 | Otimizador / descida do gradiente | Auxiliar; ou quimiotaxia da E. coli (Berg & Brown 1972), fora do corpo humano | treino | aux |
| 13 | Weight decay | Homeostase sináptica no sono (Tononi & Cirelli 2014) | treino | weak/good |
| 14 | Auto-verificação / crítica | Monitoramento de erro do cingulado anterior (Botvinick 2001) | pós-treino/agentes | good |
| 15 | Compactação de contexto | Memória de essência × literal (traço difuso); chunking | agentes | good |
| aux | Curadoria/dedup, KV cache/latência/custo, red teaming, viés/privacidade, subagentes | sem correlato sólido | — | aux |

---

## 5. Progressão (ordem da jornada)

Dependências quebradas:
- `impulso-nervoso` (token, 5010) aparece depois de 7 itens de arquitetura que dependem dele;
- `nutricao` cita "arquitetura" e "fine-tuning";
- `celula` aparece antes de `sinapse-forca`;
- `epigenetica` (contexto) aparece antes da atenção;
- `articulacao` aparece antes da atenção e do MLP;
- `musculo` (saída) aparece antes do `feedforward`;
- `cartilagem` (dropout) aparece antes de loss e overfitting;
- `sangue` aparece antes de `dor`;
- RLHF aparece antes de SFT e de RL;
- `hipertrofia` (guarda-chuva) aparece depois do caso particular;
- `poda-sinaptica` está em treino, mas é compressão;
- `pele` (entrada) está no meio da inferência;
- "agente" é usado sem ter sido definido;
- `cerebro` ("fim da jornada") está no meio da camada.

Ordem proposta e item-âncora por camada: ver relatório de cobertura, §3. Âncoras: nutricao · coluna · próximo token (novo) · aprendizagem-imitacao · geração autoregressiva (novo) · evals · loop do agente (novo).

Jargão no modo simples sem explicação: 30 ocorrências. Exemplos: fine-tuning, arquitetura, Transformer, soma vetorial, "atenção" (definição circular), MLP, loss, MoE, agente, harness, MCP, Planning, RAG descrito como "internet".

`related`: hoje só 8 itens têm. Há ~60 pares sugeridos (relatório de cobertura, §5). Trocar o rótulo "Faz parte do mesmo mecanismo que" por "Ligado a", que também serve para elos de pipeline.

---

## 6. UI e navegação (testado com Playwright em 4 viewports e offline)

Bugs confirmados:

| # | bug | sev |
|---|---|---|
| B1 | Trocar de nível não atualiza os nomes da régua (falta zerar o cache `rulerPaginatorRendered`) | M |
| B2 | Painel auxiliar aberto não acompanha a troca de nível | M |
| B3 | `related` para item auxiliar some (segmentacao → tokenizacao-bpe) | M |
| B4 | Navegar por related/anterior/próximo não volta o painel ao topo | M |
| B5 | Toque no celular: `pointercancel` deixa `isDragging` preso e o auto-giro para | M |
| B6 | "Fora do corpo" é clicável na intro e abre o painel escondido | B |
| B7 | aria-labels "Fechar/Anterior/Próximo" presos em PT (a chave `panelCloseAria` existe e não é usada) | M |
| B8 | `<html lang>` fixo em pt-BR | B |
| **B9** | **A legenda (3 cores + contorno) não corresponde a nada no mapa: todos os pontos têm a mesma cor** | **A** |
| B10 | Celular a 390 px: botão de tema fora da tela; view-label, phase-track e zoom sobrepostos | M |
| B11 | ≤860 px: legenda **e filtro por sistema** somem | M |
| B12 | Painel aberto cobre a trilha de fases, o esqueleto e o zoom no desktop | M |
| B13 | Selos de validade no tema claro com contraste 1,7-1,9:1 (mínimo 4,5) | M |
| **B14** | **Nada acessível por teclado** (hotspots e régua são div/span); painel fechado recebe foco; sem `role=dialog` nem gestão de foco | **A** |
| **B15** | **Sem CDN a página trava na intro** (`i18next is not defined`) | **A** |
| B16 | A dica de rotação só some com arraste | B |

Navegação e UX:
- Anterior/Próximo e a régua ignoram fase e filtro.
- O contador "9/57" não tem rótulo.
- A régua (1-57) não marca o início de cada fase.
- No modo simples, o painel não mostra a fase.
- No celular, Anterior/Próximo só aparecem ao fim da rolagem (precisam ficar fixos).

Prováveis (por leitura de código):
- tooltip "undefined" antes da intro;
- `getComputedStyle` ×114 por frame;
- rAF nunca para;
- `dim` duplicado;
- textos entram via `innerHTML` sem escape (dados próprios, mas validar `https://` e proibir `<`);
- câmera não acompanha item aberto por related ou anterior/próximo;
- código morto (`partColors`, `SYSTEM_LAYER`, `LAYER_NAMES`, chaves `dissect*`, comentários "6 fases").

Sólido:
- troca de idioma completa;
- related entre itens do corpo;
- anterior/próximo nas pontas;
- ordem de inicialização;
- Escape;
- sem rolagem horizontal;
- tema persiste;
- desempenho aceitável.

---

## 7. Regras novas sugeridas para o validador
- `gap` com no mínimo ~40 caracteres, sem "—" nem "Complementar, opcional".
- Fontes só `https://`; proibir `<` nos textos (exceto `introH2` e `introMethod`).
- `historical: true` exige uma fonte de IA que cite a biologia.
- Ponto dentro da malha (faixas de x/y/z por `part`) e lado coerente.
- `bodySystem` coerente com `part`; regra do `skin` mais estrita.
- Opcional: resolver DOIs no Crossref e comparar com um campo `expectedTitle`.
- Convenção para auxiliares: `validity: null`; `gap` = limite do próprio conceito.
