# Relatório G1: Dados e linguagem

Frente G1 do projeto "O Horizonte da IA". Data: 2026-10-18. Todos os arquivos estão com `status: "rascunho"`.

## Arquivos criados

- `data/stops/corpus-curadoria.json` (order 10, cena `data-nebula`, `lifecycle`, essencial)
- `data/stops/tokenizacao.json` (order 20, cena `token-gate`, `model`, essencial)
- `data/stops/token.json` (order 30, cena `token-gate`, `model`, essencial)
- `data/stops/embeddings.json` (order 40, cena `semantic-field`, `model`, essencial)
- `data/stops/posicao.json` (order 50, cena `semantic-field`, `model`, essencial)
- `data/items/curadoria-dados.json` (order 1015, camada `dados`, auxiliar, `role: core`, `related: []`)

Validação (`node scripts/validate.js --all`): zero erros e zero avisos nos arquivos da G1, exceto `status "rascunho"`. Há ainda um aviso em `experience`, porque `curadoria-dados` não está em nenhuma cena (ver Deliberação, item 1). O único erro do repositório no momento (`ciclo-agente-observabilidade`) é de outra frente.

## Paradas

| id | mirror | ideia central |
|---|---|---|
| corpus-curadoria | `nutricao` | O modelo só aprende o que está nos dados; filtrar, deduplicar, proteger dados pessoais, descontaminar e documentar a origem já faz parte do treino. |
| tokenizacao | `segmentacao-estatistica` | Um tokenizador fixo, criado antes do treino, corta o texto em pedaços de um dicionário e os troca por números; o custo varia muito entre línguas (português cerca de 1,5 vez o inglês; shan até 15 vezes). |
| token | `impulso-nervoso` | O token é uma unidade discreta identificada por um número, diferente de palavra e de letra; por isso tarefas sobre letras falham, mesmo com boa escrita. |
| embeddings | `mapa-semantico` | Cada ID seleciona uma linha de uma tabela aprendida (vetor); tokens com uso parecido ficam próximos (hipótese distribucional); o vetor de entrada é estático. |
| posicao | `celulas-de-grade` | A atenção sem máscara não percebe a ordem; a posição é injetada (aprendida, senoidal ou RoPE), e em modelos causais a máscara também fornece sinal implícito. |

## Fontes verificadas (28 únicas)

Todas foram abertas em 2026-10-18. Título, autoria e ano conferidos na própria página ou no PDF.

| id | URL | título confirmado | acesso | observação |
|---|---|---|---|---|
| penedo-2024 | https://arxiv.org/abs/2406.17557 | The FineWeb Datasets: Decanting the Web for the Finest Text Data at Scale | open | Números conferidos no PDF (15T tokens, 96 snapshots, dedup global até 90%, máscara de e-mail e IP por regex, 460 mil anotações Llama-3-70B) |
| lee-2022 | https://aclanthology.org/2022.acl-long.577/ | Deduplicating Training Data Makes Language Models Better | open | ACL 2022 |
| carlini-2020 | https://arxiv.org/abs/2012.07805 | Extracting Training Data from Large Language Models | open | arXiv 2020; publicado depois na USENIX Security 2021. Mantive o ano do arXiv, que foi o conferido |
| longpre-2023 | https://arxiv.org/abs/2310.16787 | The Data Provenance Initiative: A Large Scale Audit of Dataset Licensing & Attribution in AI | open | 17 autores |
| sainz-2023 | https://arxiv.org/abs/2310.18018 | NLP Evaluation in trouble: On the Need to Measure LLM Data Contamination for each Benchmark | open | É um position paper; a página não deixou claro o evento (Findings EMNLP). Usei só o ano do arXiv |
| shumailov-2024 | https://pmc.ncbi.nlm.nih.gov/articles/PMC11269175/ | AI models collapse when trained on recursively generated data | open | Nature 631, CC BY; há correção de 2025 |
| lgpd-2018 | https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm | Lei nº 13.709, de 14 de agosto de 2018 | open | O WebFetch falhou (ECONNRESET). Conferi baixando a página oficial com `curl`: art. 5º, I, II, III e XI; arts. 7º, 11 e 12 |
| gdpr-2016 | https://eur-lex.europa.eu/eli/reg/2016/679/oj | Regulation (EU) 2016/679 (General Data Protection Regulation) | open | Citei só o considerando 26 |
| anpd-2024 | https://www.gov.br/anpd/pt-br/centrais-de-conteudo/documentos-tecnicos-orientativos/radar_tecnologico_ia_generativa_anpd.pdf | Radar Tecnológico nº 3: Inteligência Artificial Generativa | open, pt | PDF baixado e lido (ANPD/CGTP, nov. 2024). Autoria conferida na ficha técnica |
| cs324-2022 | https://stanford-cs324.github.io/winter2022/lectures/data/ | CS324 Large Language Models: Data | open | Instrutores conferidos na página do curso, não na página da aula |
| victora-2008 | https://pmc.ncbi.nlm.nih.gov/articles/PMC2258311/ | Maternal and child undernutrition: consequences for adult health and human capital | open | Lancet 371 |
| sennrich-2016 | https://aclanthology.org/P16-1162/ | Neural Machine Translation of Rare Words with Subword Units | open | |
| kudo-2018 | https://arxiv.org/abs/1808.06226 | SentencePiece: A simple and language independent subword tokenizer and detokenizer for Neural Text Processing | open | |
| jurafsky-martin-cap2 | https://web.stanford.edu/~jurafsky/slp3/2.pdf | Speech and Language Processing, 3rd ed. draft, cap. 2 "Words and Tokens" | open | Rascunho de 19/08/2026; texto extraído e conferido (BPE, bytes, 50k a 200k, exemplo em espanhol com 33 contra 19 tokens) |
| jurafsky-martin-cap5 | https://web.stanford.edu/~jurafsky/slp3/5.pdf | idem, cap. 5 "Embeddings" | open | Hipótese distribucional, cosseno, inicialização aleatória, viés |
| jurafsky-martin-cap7 | https://web.stanford.edu/~jurafsky/slp3/7.pdf | idem, cap. 7 "Transformers and Pretraining" | open | Matriz E de tamanho \|V\| × d, posição absoluta aprendida, senoidal e RoPE |
| petrov-2023 | https://arxiv.org/abs/2305.15425 | Language Model Tokenizers Introduce Unfairness Between Languages | open | PDF conferido: português cerca de 50% a mais, shan até 15 vezes, "você" em shan com 9 tokens |
| ahia-2023 | https://arxiv.org/abs/2305.13707 | Do All Languages Cost the Same? Tokenization in the Era of Commercial Language Models | open | 22 línguas |
| saffran-1996 | https://doi.org/10.1126/science.274.5294.1926 | Statistical learning by 8-month-old infants | paywall | Science bloqueia o acesso; metadados e resumo conferidos pela API da Europe PMC |
| edman-2024 | https://arxiv.org/abs/2409.15452 | CUTE: Measuring LLMs' Understanding of Their Tokens | open | EMNLP 2024 |
| fu-2024 | https://arxiv.org/abs/2412.18626 | Why Do Large Language Models (LLMs) Struggle to Count Letters? | open | Preprint |
| hodgkin-huxley-1952 | https://pmc.ncbi.nlm.nih.gov/articles/PMC1392413/ | A quantitative description of membrane current and its application to conduction and excitation in nerve | open | |
| mikolov-2013 | https://arxiv.org/abs/1301.3781 | Efficient Estimation of Word Representations in Vector Space | open | |
| vaswani-2017 | https://arxiv.org/abs/1706.03762 | Attention Is All You Need | open | §3.5 (injetar posição), §3.4 (matriz compartilhada) e d_model 512 conferidos no HTML v7 |
| huth-2016 | https://pmc.ncbi.nlm.nih.gov/articles/PMC4852309/ | Natural speech reveals the semantic maps that tile human cerebral cortex | open | Manuscrito do autor no PMC |
| su-2021 | https://arxiv.org/abs/2104.09864 | RoFormer: Enhanced Transformer with Rotary Position Embedding | open | |
| haviv-2022 | https://arxiv.org/abs/2203.16634 | Transformer Language Models without Positional Encodings Still Learn Positional Information | open | Findings EMNLP 2022; a explicação pela máscara causal é conjectura dos próprios autores, e o texto a apresenta assim |
| hafting-2005 | https://doi.org/10.1038/nature03721 | Microstructure of a spatial map in the entorhinal cortex | paywall | Metadados conferidos pela API da Europe PMC |

Fontes que considerei e deixei de fora:

- O capítulo de BPE do curso da Hugging Face foi deixado de fora porque a página não informa autoria nem ano.
- A fórmula exata da codificação senoidal em `posicao.technical` segue Vaswani et al. (2017). Conferi o §3.5, mas não citei a fórmula literalmente na evidência.

## Decisões para deliberação

1. **`curadoria-dados` não está em nenhuma cena.** Para a parada usar o verbete sem aviso, a coordenação precisa incluí-lo em `itemIds` da cena `data-nebula`, em `experience.json`. Hoje o validador acusa "only in the atlas". Ligações `related` sugeridas, todas recíprocas: `nutricao`, `dados-sinteticos` e `evals-benchmarks` (contaminação).
2. **`periodo-critico` ficou fora de `corpus-curadoria`.** O verbete trata da dinâmica de treino (déficits no início), não da composição do corpus. Ele se encaixa melhor na cena da forja (treino) ou como aprofundamento. A decisão é da coordenação.
3. **Dimensão de `tokenizacao`.** O pedido fixou `model`. Porém o tokenizador fica fora da rede e é treinado antes, numa etapa separada; o próprio texto da parada diz isso. A dimensão `lifecycle` (preparação) seria defensável. Mantive `model`, como pedido.
4. **Discordâncias com verbetes existentes** (não editei nenhum):
   - `celulas-de-grade`, `ai.simple.gap`: diz que a codificação de posição é "uma fórmula fixa escolhida pelos engenheiros, não algo aprendido". Isso é falso para posições absolutas aprendidas (Jurafsky e Martin, cap. 7). Sugestão: "em muitos modelos, uma fórmula fixa". O `ai.advanced.def` diz "O padrão atual é a RoPE"; pelo guia, §4.5, o certo é "em 2026, é comum…".
   - Os tamanhos de vocabulário divergem entre `impulso-nervoso` ("de 100 a 250 mil"), `tokenizacao-bpe` ("de 32 mil a mais de 200 mil") e Jurafsky e Martin ("50, 100 ou 200 mil"). Convém harmonizar com uma fonte.
5. **Peso das fontes jurídicas.** O Radar Tecnológico da ANPD declara não firmar posicionamento institucional. As frases da parada atribuem a leitura à ANPD ("segundo a ANPD") e apoiam a exigência de base legal diretamente nos arts. 7º e 11 da LGPD. Recomendo revisão jurídica antes de mudar o status para `revisado`. As frases não constituem orientação legal.
6. **Exemplos de tokenização são ilustrativos.** Não rodei um tokenizador real: `tiktoken` não está instalado, e não alterei o ambiente Python. As divisões e IDs de "O gato subiu no telhado", "arrastar" e "strawberry" estão marcados como `illustrative: true`. Os números de Petrov et al. (cerca de 50% e 15 vezes) e de Jurafsky e Martin (33 contra 19) são reais. Se a coordenação quiser divisões reais, basta rodar `o200k_base` e trocar os passos, mantendo a data da medição.

## Sugestões de interação

**Cena `data-nebula` (corpus-curadoria)**
- Painel com interruptores para cada filtro: qualidade, deduplicação, dados pessoais e descontaminação. A cena mostra quantos documentos sobram e uma nota de teste que sobe artificialmente quando a descontaminação está desligada.
- Controle de "rigor da deduplicação". No extremo, o lote encolhe sem ganho, reproduzindo o achado do FineWeb sobre a deduplicação global.
- Etiquetas de proveniência clicáveis nos lotes: origem, data e licença, incluindo um lote com "licença ausente".

**Cena `token-gate` (tokenizacao, token)**
- Campo de texto em que a pessoa digita uma palavra e vê o corte. Isso exige empacotar um tokenizador real no `vendor/`; o custo de tamanho fica para avaliação da equipe técnica.
- Seletor de idioma, português, inglês ou shan, com barras de quantidade de tokens baseadas em Petrov et al. (2023).
- Desafio de contar letras: alternar entre a visão por token e a visão por letra.
- Botão de espaço inicial ou maiúscula, mostrando que o ID muda.

**Cena `semantic-field` (embeddings, posicao)**
- Tocar um ponto para ver os vizinhos mais próximos, com o aviso "projeção em 3D de um espaço com centenas de dimensões".
- Botão "manga" ou "bank" mostrando que o vetor de entrada é idêntico nos dois sentidos.
- Alternância entre "significado" e "posição". Embaralhar a frase: os pontos ficam onde estão e a trilha muda.
- Mostrador de RoPE: girar o ângulo por posição e ver que pares à mesma distância mantêm o mesmo ângulo relativo.

## Lacunas e riscos de qualidade

- **Validade das fontes.** Fu et al. (2024) é preprint, e Sainz et al. (2023) é texto de posição. Ambos estão citados com cautela ("estudos mostram", "conjectura").
- **Resultados autodeclarados.** Os ganhos do FineWeb-Edu foram relatados pelos próprios autores, sem replicação independente verificada aqui.
- **Datas que envelhecem.** O custo por idioma (Petrov et al.) mediu o tokenizador do ChatGPT e do GPT-4 em 2023. Tokenizadores posteriores podem ter custo menor para o português. O texto data a medição ("em 2023").
- **Distorção visual.** A cena 3D de embeddings distorce distâncias. O `limit` registra isso, mas a interface deveria mostrar o aviso junto da visualização, não só no cartão.
- **Dados pessoais e de saúde.** Nenhum exemplo usa dado real. O exemplo de privacidade usa "e-mail e telefone de uma pessoa" de forma genérica, em respeito à LGPD.
- **Língua sub-representada.** O exemplo é o shan, escolhido por ser o único com número verificado na fonte. Faltam exemplos de línguas indígenas brasileiras; não encontrei medição verificada e não inventei números.
