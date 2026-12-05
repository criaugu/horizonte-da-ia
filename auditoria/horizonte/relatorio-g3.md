# Relatório G3: Forja do aprendizado (Cena 5, `training-forge`)

Data: 2026-10-18. Status de todos os arquivos: `rascunho`.
Validação: `node scripts/validate.js --all` resultou em 0 erros nos arquivos da G3. Os únicos avisos são `status "rascunho"` e o aviso global "otimizador-gradiente fora de toda cena", que depende de edição em `experience.json` (ver §3).

## 1. Paradas

| id | order | mirror | itemIds | ideia central |
|---|---|---|---|---|
| `previsao-proximo-token` | 120 | `proximo-token` | proximo-token, alometria | No pré-treino, o modelo pratica uma só tarefa: dar chance a cada possível próximo token. O próprio texto é o gabarito (auto-supervisão). |
| `funcao-perda` | 130 | `dor` | dor, proximo-token, pecado-antigenico-original | A perda (entropia cruzada, −ln p) é um número que cresce quanto menos chance o modelo deu ao token correto. Ela mede o erro, mas não o corrige. |
| `retropropagacao` | 140 | `sangue` | sangue, dor, gpu-compute | O forward pass guarda as ativações. A volta aplica a regra da cadeia e entrega a cada peso o seu gradiente, sem mudar nenhum peso. |
| `otimizador` | 150 | `sobrecarga` | sobrecarga, otimizador-gradiente, sangue | O otimizador transforma o gradiente em passo (θ ← θ − η·u). A taxa de aprendizado alta demais desestabiliza o treino, e baixa demais o torna lento. No nível Profundo: SGD, momento, Adam/AdamW, warmup e cronograma. |

Os exemplos trabalhados formam uma sequência numérica única e verificável:
- Parada 120: a frase "O gato subiu no ___", com a distribuição ilustrativa 40/25/10/8/17%.
- Parada 130: −ln(0,40) ≈ 0,92; −ln(0,08) ≈ 2,53; −ln(0,90) ≈ 0,11; −ln(0,01) ≈ 4,61.
- Parada 140: a rede de dois pesos com x = 1, w1 = 2, w2 = 0,5 e alvo 3. A perda é 2 e os gradientes são −4 e −1.
- Parada 150: o mesmo gradiente com as taxas 0,01, 0,1, 0,5 e 1,0. As perdas resultantes são 1,84, 0,72, 2 (oscila) e 18 (diverge). A taxa ótima seria 0,25.

Todas as contas foram conferidas. Os valores são didáticos e estão marcados com `illustrative: true`.

## 2. Verbete novo

`data/items/otimizador-gradiente.json`: order 3045, layer `treino`, role `core`, status `rascunho`.

- **Decisão:** é um item **auxiliar**, com domain `outro`, anchor auxiliary e validity, scale e bodySystem `null`.
- **Por que não há correlato sólido:** a metaplasticidade (Abraham e Bear, 1996), em que a atividade anterior altera a capacidade de a sinapse mudar, lembra a adaptação por parâmetro do Adam. Mas não há gradiente de uma perda global, nem uma regra de atualização comum a todas as sinapses. Por isso ela entra só como menção na `desc` e no `why`, com fonte `bio`.
- **Diferença em relação a `sobrecarga`:** `sobrecarga` cobre o tamanho do passo ao longo do tempo (taxa de aprendizado, warmup e cronograma). O item novo cobre a **regra de atualização**: a diferença entre gradiente e passo, o SGD, o momento, o Adam (correção de viés, normalização por parâmetro) e o AdamW (decaimento desacoplado). Os dois textos citam `sobrecarga` explicitamente.
- **`related: []`**, conforme o brief. Ligações recíprocas sugeridas: `sobrecarga`, `sangue` e `dor`.

## 3. Fontes verificadas (2026-10-18)

São 20 fontes distintas, todas abertas e conferidas na data acima.

| id | URL | título confirmado | acesso | como foi verificada |
|---|---|---|---|---|
| radford-2018 | https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf | Improving Language Understanding by Generative Pre-Training (Radford, Narasimhan, Salimans, Sutskever) | open | WebFetch e texto extraído do PDF. O ano não aparece no PDF; os metadados indicam criação em 2018-06-08. Foram confirmados o objetivo L1 = Σ log P(u_i \| contexto), o Adam com taxa máxima de 2,5e-4, o warmup linear de 2.000 atualizações e o decaimento cosseno até 0. |
| brown-2020 | https://arxiv.org/abs/2005.14165 | Language Models are Few-Shot Learners | open | WebFetch: 175 bilhões de parâmetros e uso "without any gradient updates or fine-tuning". |
| d2l-pt-modelos-linguagem | https://pt.d2l.ai/chapter_recurrent-neural-networks/language-models-and-dataset.html | 8.3 Modelos de Linguagem e o *Dataset* | open, pt | WebFetch |
| d2l-pt-softmax | https://pt.d2l.ai/chapter_linear-networks/softmax-regression.html | 3.4 Regressão Softmax (fórmula da entropia cruzada) | open, pt | WebFetch |
| d2l-pt-retropropagacao | https://pt.d2l.ai/chapter_multilayer-perceptrons/backprop.html | 4.7 Propagação Direta, Propagação Reversa e Gráficos Computacionais | open, pt | WebFetch |
| d2l-pt-gradiente-descendente | https://pt.d2l.ai/chapter_optimization/gd.html | 11.3 Gradiente descendente (taxa pequena = lento; η = 1,1 diverge) | open, pt | WebFetch |
| d2l-2023-modelos-linguagem | https://d2l.ai/chapter_recurrent-neural-networks/language-model.html | 9.3 Language Models (perplexidade) | open | WebFetch |
| d2l-2023-cronograma | https://d2l.ai/chapter_optimization/lr-scheduler.html | 12.11 Learning Rate Scheduling | open | WebFetch |
| d2l-2023-adam | https://d2l.ai/chapter_optimization/adam.html | 12.10 Adam | open | WebFetch |
| goodfellow-2016-cap6 | https://www.deeplearningbook.org/contents/mlp.html | Deep Learning, cap. 6, Deep Feedforward Networks | open | O WebFetch truncou a página, então o HTML foi baixado e o trecho localizado. Confirmados: §6.2.1.1 (NLL equivalente à entropia cruzada) e §6.5 ("back-propagation refers only to the method for computing the gradient"). |
| goodfellow-2016-cap8 | https://www.deeplearningbook.org/contents/optimization.html | Deep Learning, cap. 8, Optimization for Training Deep Models | open | Mesmo procedimento. Confirmados: "violent oscillations" com taxa alta demais, "proceeds slowly" com taxa baixa e §8.5.3 Adam. |
| rumelhart-1986 | https://doi.org/10.1038/323533a0 | Learning representations by back-propagating errors (Nature 323:533–536) | paywall | Crossref, via WebFetch na API |
| kingma-ba-2014 | https://arxiv.org/abs/1412.6980 | Adam: A Method for Stochastic Optimization | open | WebFetch |
| loshchilov-hutter-2017 | https://arxiv.org/abs/1711.05101 | Decoupled Weight Decay Regularization (ICLR 2019) | open | WebFetch |
| sutskever-2013 | https://proceedings.mlr.press/v28/sutskever13.html | On the importance of initialization and momentum in deep learning (PMLR 28:1139–1147) | open | WebFetch |
| goldstein-2022 | https://pmc.ncbi.nlm.nih.gov/articles/PMC8904253/ | Shared computational principles for language processing in humans and deep language models | open | WebFetch |
| kutas-federmeier-2011 | https://pmc.ncbi.nlm.nih.gov/articles/PMC4052444/ | Thirty years and counting: Finding meaning in the N400 component… | open | WebFetch |
| raja-2020 | https://pmc.ncbi.nlm.nih.gov/articles/PMC7680716/ | The Revised IASP definition of pain: concepts, challenges, and compromises | open | WebFetch |
| openstax-2022-vasos | https://openstax.org/books/anatomy-and-physiology-2e/pages/20-1-structure-and-function-of-blood-vessels | Anatomy and Physiology 2e, 20.1 Structure and Function of Blood Vessels | open | WebFetch |
| lillicrap-2020 | https://doi.org/10.1038/s41583-020-0277-3 | Backpropagation and the brain (Nat Rev Neurosci 21:335–346) | paywall | Crossref e resumo no Europe PMC. Há cópia gratuita em repositório de Oxford, ainda não conferida. |
| acsm-2009 | https://doi.org/10.1249/MSS.0b013e3181915670 | ACSM position stand. Progression models in resistance training for healthy adults (MSSE 41(3):687–708) | paywall | Crossref e resumo no Europe PMC: aumento de 2% a 10% na carga quando a pessoa faz 1 ou 2 repetições além da meta. |

Fontes usadas só no verbete, que tem apenas os campos url e side:
- arXiv:1609.04747, Ruder (2016), "An overview of gradient descent optimization algorithms". Verificada com WebFetch.
- DOI 10.1016/S0166-2236(96)80018-X, Abraham e Bear (1996), "Metaplasticity: the plasticity of synaptic plasticity", TINS 19(4):126–130. Verificada no Crossref; o resumo não estava disponível.

Fontes avaliadas e deixadas de fora:
- **Notas do CS231n** (cs231n.github.io). São excelentes para a interação (figura com curvas de perda conforme a taxa de aprendizado, e as fórmulas do SGD, do momento e do Adam). Ficaram de fora porque a página não mostra autoria nem ano, e o validador exige os dois. Se a coordenação aceitar "Stanford CS231n, curso 2026" como autoria, a fonte pode entrar.
- **Radford et al. (2019), GPT-2.** O PDF não pôde ser lido; não foi necessária.

## 4. Decisões para deliberação

1. **Incluir `otimizador-gradiente` nos `itemIds` da cena `training-forge`**, em `experience.json`. Sem isso, o validador avisa que o item está "fora de toda cena". A G3 não pode editar esse arquivo.
2. **Espelho de `funcao-perda`.** Usei `dor`, porque é o verbete que já mapeia a perda. Há uma alternativa mais precisa no mecanismo: a resposta N400 cresce quando a palavra era pouco esperada, e a perda (−log p) é exatamente a surpresa. Esse paralelo está no verbete `proximo-token`, mas usá-lo deixaria duas paradas seguidas com o mesmo espelho. Mantive `dor` e registrei a N400 como evidência na parada 120.
3. **Espelho de `otimizador`.** Usei `sobrecarga`, porque a parada inclui a taxa de aprendizado. Essa é a única ligação corporal honesta, e ela espelha o tamanho do passo, não o SGD nem o Adam em si. O texto do espelho deixa isso explícito. A alternativa seria `mirror: null`.
4. **Fontes da tradução em português do d2l.** O site pt.d2l.ai (versão 0.17.1) não mostra data. Usei 2021, ano da citação BibTeX recomendada no repositório d2l-pt, e não uma data impressa na página. Os tradutores (Casanova, Hendges e Kurpel) aparecem na página inicial do pt.d2l.ai.
5. **Itens da cena sem parada.** `liberacao-sinaptica` (dropout) não foi usado. Sugiro que ele apareça como aprofundamento do nível Profundo em `funcao-perda`, junto ao tema do sobreajuste.
6. **Cuidado de redação.** A parada 150 afirma "em LLMs, η costuma seguir um cronograma com warmup e decaimento". Essa generalização tem apoio no GPT original e no d2l, mas não em levantamento sistemático. Se a revisão quiser mais rigor, troque por "em muitos LLMs".

## 5. Interação proposta (§7.3, Cena 5): o botão da taxa de aprendizado

**Objetivo:** mostrar que o gradiente dá a direção e que o otimizador, por meio da taxa, decide o tamanho do passo. A pessoa deve ver, sem ler texto, as três regiões de comportamento: lenta, boa e instável.

**Controle:**
- Botão giratório no regulador da forja, com cinco posições discretas: muito baixa, baixa, boa, alta e muito alta.
- Em teclado, as setas mudam de posição. Em leitor de tela, o controle é um `role="slider"` com `aria-valuetext` ("taxa alta: o treino oscila").
- Botão "reiniciar treino", que volta os pesos ao ponto inicial.

**O que deve ser visto, em três vistas sincronizadas:**
1. **Paisagem da perda.** Um vale em 1D ou 2D, como uma tigela alongada (mal condicionada), com uma esfera marcando o peso atual. Cada passo é um salto da esfera, cujo tamanho é proporcional a η × gradiente.
2. **Curva da perda.** Gráfico de perda por passo, desenhado em tempo real e com eixo fixo, para que as posições possam ser comparadas.
3. **Conexões da torre.** As conexões tremem ou brilham conforme o tamanho da atualização.

**Comportamento esperado em cada posição.** O modelo de referência pode ser o mesmo do exemplo trabalhado (L = ½(2w − 3)², ótimo η = 0,25, divergência para η acima de 0,5), estendido a 2D para mostrar o vale:

| posição | η (no exemplo 1D) | o que a pessoa vê |
|---|---|---|
| muito baixa | 0,002 | A esfera quase não sai do lugar. A curva desce em rampa lenta: depois de 30 passos, a perda ainda está em cerca de 1,2, partindo de 2. |
| baixa | 0,02 | A descida é contínua e suave, mas a perda leva por volta de 30 passos para chegar perto de zero. |
| boa | 0,1 a 0,25 | A esfera desce o vale em poucos passos, e a curva cai rápido e se estabiliza perto de zero (com 0,25, em um passo). |
| alta | 0,45 a 0,5 | A esfera salta de um lado ao outro do vale. A curva vira um serrote: com 0,45, a perda oscila e cai devagar; com exatamente 0,5, fica presa em 2. |
| muito alta | acima de 0,5 (por exemplo, 0,6) | Cada salto vai mais longe que o anterior, e a esfera sai do vale: a perda passa de 2 para cerca de 3,9 no primeiro passo e para cerca de 58 no quinto. A curva dispara para fora do gráfico e aparece o aviso "divergiu". Em vez de NaN, as conexões ficam vermelhas e o treino para. |

**Extensões para o nível Profundo:**
- Alternar entre **SGD, momento e Adam** com a mesma taxa. Com momento, a esfera ganha inércia: atravessa o vale alongado mais rápido, mas pode passar do ponto. Com Adam, os passos ficam com tamanho parecido em todas as direções, mesmo quando os gradientes são muito diferentes.
- Ligar o **warmup e o decaimento cosseno.** Um mini-gráfico mostra η ao longo dos passos, e a pessoa vê que uma taxa "alta", com warmup, deixa de divergir no início. Essa afirmação é compatível com o d2l, mas a cena deve tratá-la como ilustração e não como garantia.

**Texto de apoio** (até 1 frase por estado, sem números falsos). Exemplo: "Taxa alta: os passos passam do ponto e a perda oscila." Use `illustrative: true` na interface, porque a curva é simulada.

**Acessibilidade:**
- Toda mudança de estado é anunciada por `aria-live` com uma frase.
- Com `prefers-reduced-motion`, a curva aparece completa e sem animação.
- A tabela acima pode servir de alternativa textual.

**Interações menores sugeridas:**
- **Parada 120:** arrastar uma janela pela frase. Cada posição mostra o par contexto → alvo, o que evidencia que uma frase vira várias perguntas.
- **Parada 130:** um controle deslizante da chance dada à palavra correta, de 1% a 99%, com a perda −ln p desenhada ao lado. A curva sobe muito perto de zero.
- **Parada 140:** um botão "ida" e um botão "volta" separados, e um contador de "pesos alterados" que continua em 0 após a volta.

## 6. Lacunas e riscos de qualidade

- **Números ilustrativos.** As distribuições (40%, 25%…) são inventadas e estão marcadas como tal. Não foi feito nenhum teste com um tokenizador real; a divisão em tokens também está marcada como ilustrativa.
- **Rede de dois pesos.** O exemplo usa erro quadrático para caber em poucos passos, e o texto avisa isso. Há risco de alguém concluir que LLMs usam erro quadrático; o campo `technical` deixa claro que a perda é a entropia cruzada.
- **Fontes fechadas.** Rumelhart (1986), Lillicrap (2020) e ACSM (2009) só tiveram título, autoria e resumo verificados. As afirmações correspondentes foram limitadas ao que o resumo ou o título sustentam.
- **Deep Learning Book.** Verificado por download do HTML e busca textual, porque o WebFetch truncou a página. O conteúdo foi confirmado literalmente.
- **Data do GPT original.** Vem dos metadados do PDF e de buscas, já que a página do blog da OpenAI devolveu 403.
- **Verbetes existentes.** Não encontrei discordância de mérito. Há uma observação sobre `sobrecarga.ai.advanced.def`: ele cita "warmup-estável-decaimento" sem fonte própria nesse item. Não o editei; vale conferir na revisão.
