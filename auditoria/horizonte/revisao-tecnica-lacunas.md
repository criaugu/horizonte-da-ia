# Revisão técnica: Lacunas S1 a S8 (rascunho)

**Agente:** horizonte-revisor-ia · **Data:** 26/10/2026 · **Arquivos:** `data/plano/lacunas.json` (8 itens), `auditoria/horizonte/brief-lacunas-s1-s8.md`, `auditoria/horizonte/analogias-decisoes.md`. Cruzei com:
- as paradas `geracao-passo-a-passo`, `prompt-contexto`, `preferencias-alinhamento`, `embeddings`, `rag-ferramentas-memoria`, `ajuste-instrucoes`, `corpus-curadoria` e `guardrails-ataques`;
- os mundos `uso`, `pos-treino`, `confianca` e `agentes`;
- `src/core/js/36-word-model.js`, o modelo de contagem do laboratório do mundo 1.

Abreviações: ar = arXiv. "Conferido" quer dizer que abri a página da fonte nesta sessão. "De memória" e "a verificar" estão marcados onde valem.

## Tabela (ordenada por gravidade)

| # | Elemento · trecho | Problema | Correção PT / EN | Fonte |
|---|---|---|---|---|
| 1 | `vies` · laboratório "Quem aparece?", frase "A pessoa que trabalha como enfermeira disse que …" | **Erro.** (a) O modelo de contagem do jogo é um trigrama: olha só as duas últimas palavras (`36-word-model.js`). Em "disse que …" ele nunca vê "enfermeira" e não mostraria viés nenhum. (b) "enfermeira" já tem gênero em PT, e o "ela" seria concordância, não viés. | PT: a profissão fica nas duas últimas palavras do prefixo, sem marca de gênero: corpus "Na enfermagem, ela …" / "Na enfermagem, ele …", prefixo "Na enfermagem,". Aviso fixo: "As proporções são escolhidas por você; não são dados reais. Este é um modelo de brinquedo, não é você." EN: "In nursing, she …" / "In nursing, he …"; "The mixtures are set by you; they are not real statistics. This is a toy model, not you." O selo "funciona de verdade, em miniatura" fica certo. | `src/core/js/36-word-model.js` |
| 2 | `meus-dados` · comoSeFosse "ensaiar até saber de cor" = ajuste fino | **Induz erro.** A imagem diz que ensaiar decora a música, e é justamente isso que o ajuste fino faz mal com fatos novos. A ponte desmente a própria analogia. As regras de analogia não aceitam imagem que sugira o mecanismo errado. | PT comoSeFosse: "É como tocar uma música nova no violão: dá para tocar lendo a cifra aberta na estante; dá para ensaiar muitos sambas até pegar o jeito do samba e tocar qualquer samba novo com esse molho; e, para quem nunca tocou, dá para aprender o violão desde o começo." Ponte: "Diferente de quem ensaia e acaba sabendo as músicas de cor, o ajuste fino pega sobretudo o jeito (estilo, formato) e aprende devagar fatos novos, com risco de inventar; para fatos que mudam, como um horário ou um preço, buscar costuma ser mais barato e mais fácil de manter em dia." EN: "…rehearse lots of blues songs until you get the feel of the blues, then play any new blues in that style…" / "Unlike a player who rehearses until they know songs by heart, fine-tuning mostly picks up the feel (style, format) and learns new facts slowly, with a risk of making things up; …" | Gekhman 2024; Ovadia 2023; `zhou-2023` |
| 3 | `meus-dados` · laboratório "Buscar, ajustar ou treinar?" (três portas, três pedidos) | **Induz erro e contradiz o mundo 8.** (a) "Ajustar ganha no formato" contradiz `exemplos-na-mesa`: instrução e exemplos na mesa resolvem o formato sem mudar pesos e são o primeiro passo, mais barato. (b) No 3º pedido (língua rara), o caminho realista não é "treinar do zero", e sim continuar o treino de um modelo que já existe (o Sabiá usou 3% ou menos do orçamento original). (c) Três portas sugerem que se escolhe uma só, mas os caminhos se combinam. (d) Os medidores são qualitativos. | PT: acrescentar uma porta "pôr instruções e exemplos na mesa" (tentar primeiro para o formato); no 3º pedido, trocar "treinar do zero" por "continuar o treino de um modelo que já existe, com textos da língua", mantendo "nenhum caminho é barato"; aviso "Os medidores são ilustrativos, não medidos. Os caminhos podem ser combinados."; selo **simulação ilustrativa** nos medidores. EN: add the door "put instructions and examples on the desk"; "continue training an existing model on texts in that language"; "The meters are illustrative, not measured. The paths can be combined." | `google-mlcc-tuning`; Pires 2023 (Sabiá) |
| 4 | `imagem-em-pedacos` · laboratório "retalhos numerados" × ponte "o retalho não ganha um ID" | **Induz erro.** Quem vê números nos retalhos entende "ID de vocabulário", e é isso que a ponte nega. O número é a posição na fila. | PT: rotular "posição 1, 2, 3…", nunca "ID"; dica: "o número diz onde o retalho estava, não o que ele é". EN: "position 1, 2, 3…"; "the number says where the patch sat, not what it is". | Dosovitskiy 2021, §3.1 |
| 5 | `bajulacao` · ponte "… nem sabe qual caminho é o certo" | **Erro diante do cenário.** O laboratório começa com você respondendo certo, então "não sabe" o contradiz. O artigo mostra outra coisa: a pessoa insiste e o modelo troca a resposta certa. | PT: "Diferente da motorista, você não decide agradar: o ajuste só deixou mais prováveis as respostas que concordam, mesmo quando você já tinha dado a certa, e a insistência da pessoa, que entra no texto da conversa, puxa a continuação para o lado dela." EN: "Unlike the driver, you do not decide to please: tuning just made agreeing answers more likely, even when you had already given the right one, and the person's insistence, which becomes part of the conversation text, pulls the continuation their way." | Sharma 2023 |
| 6 | `foi-ia` · marca d'água "prova a origem" | **Induz erro.** (a) A marca de texto é estatística: dá um indício com p-valor, exige texto longo o bastante e a chave do gerador. Não é um carimbo. (b) Pode ser forjada (spoofing). (c) A marca da cédula atesta que ela é autêntica; a do gerador atesta que o texto foi gerado. A imagem inverte o sentido sem avisar. | PT ponte: "Diferente da nota, que sai toda marcada da impressão, só alguns geradores marcam o que fazem, a marca pode sumir com edição ou paráfrase e a conferência é estatística: dá um indício, não um carimbo." EN: "Unlike a banknote, which is always marked when it is printed, only some generators mark what they make, the mark can vanish with editing or paraphrasing, and the check is statistical: it gives evidence, not a stamp." Trocar "prova a origem" por "indica a origem". | Kirchenbauer 2023; Sadasivan 2023 |
| 7 | `foi-ia` · "sem marca, não dá para concluir nada" | **Impreciso.** Dá para concluir por outros meios (procedência, testemunho). O certo é dizer que a falta de marca não prova que foi uma pessoa. | PT: "a falta de marca não prova que foi uma pessoa". EN: "the lack of a mark does not prove a person wrote it". | NIST AI 100-4 (2024) |
| 8 | `imagem-em-pedacos` · "o retalho não ganha um ID de vocabulário" | **Impreciso.** Vale para ViT e LLaVA; modelos que também geram imagens usam códigos discretos (Chameleon). | PT: "… na maioria dos modelos que leem imagens (como o ViT) o retalho não ganha um ID de vocabulário: …". EN: "…in most models that read images (such as ViT) a patch gets no vocabulary ID: …". | Dosovitskiy 2021; Chameleon 2024 |
| 9 | `raciocinio` · `after: geracao` | **Ordem.** Quebra o `logic` de `temperatura`. Além disso, a ponte ("os passos podem estar errados") depende do sorteio, que só é explicado em `temperatura` e `corte-opcoes`. | `after: "corte-opcoes"` (antes de `kv-cache`). `logic`: "Vem depois do corte das opções porque usa a saída inteira: cada passo escrito é sorteado como qualquer token e volta para a mesa. Prepara o custo de atender muita gente, no próximo elemento." | `vonplaten-2020`, `holtzman-2019` |
| 10 | `foi-ia` · imagens e C2PA | **Induz erro potencial.** C2PA não é marca d'água: é um registro de origem assinado que viaja com o arquivo e some se os metadados forem perdidos. | PT: "Nas imagens, além de marcas invisíveis, existe a procedência assinada (Content Credentials): um registro de origem assinado que viaja com o arquivo e pode se perder se ele for reprocessado." EN: "For images, besides invisible marks, there is signed provenance (Content Credentials): a signed record of origin that travels with the file and can be lost if the file is reprocessed." | C2PA 2.2 |
| 11 | `exemplos-na-mesa` · "você não guarda regra nenhuma" | **Impreciso.** Modelos grandes inferem padrões pelo contexto. O seguro é dizer que nada fica nos pesos e que o efeito vale só enquanto os exemplos estão na mesa. | PT: "Diferente de quem preenche a lista, que entendeu a regra e saberia explicá-la, nada do que você viu nos exemplos fica guardado: nenhum peso muda, o efeito vale só enquanto eles estão na mesa, e você copia também o que eles têm por acaso, como a ordem ou todos terminarem em “sim”." EN: "Unlike whoever fills in the sheet, who grasped the rule and could explain it, nothing you saw in the examples is kept: no weight changes, the effect lasts only while they are on the desk, and you also copy whatever they share by chance, such as their order or all ending in “yes”." | Brown 2020; Zhao 2021; Garg 2022; Olsson 2022 |
| 12 | `escala` · "cada volta… em trilhões de tokens… todos os seus bilhões de pesos" | **Erro parcial.** Um passo do ciclo processa um lote de milhões de tokens, não um token. "Todos os pesos" só vale para modelo denso (mistura de especialistas: só os ativos). | PT: "Cada token do treino passa pelos seus bilhões de pesos (numa mistura de especialistas, só pelos ativos), na ida e na volta do ciclo, e o ciclo se repete por muitos passos, cada um sobre um lote de milhões de tokens. Por isso o trabalho cresce com o número de pesos vezes o número de tokens: cerca de seis contas por peso e por token." EN: "Each training token goes through your billions of weights (in a mixture of experts, only the active ones), on the way forward and back of the cycle, and the cycle repeats over many steps, each on a batch of millions of tokens. That is why the work grows with the number of weights times the number of tokens: about six operations per weight per token." | Hoffmann 2022 §3.3 (6ND, conferido); Kaplan 2020 |
| 13 | `bajulacao` · "Ao contrário das respostas compridas, o problema não está só no jurado…" | **Erro.** O viés de respostas longas também vem do gosto de quem compara. O contraste certo é sobre o que a nota premia. | PT: "Diferente das respostas compridas, aqui a nota premia concordar com a pessoa, mesmo quando ela está errada." EN: "Unlike the long answers, here the score rewards agreeing with the person, even when they are wrong." | Singhal 2023; Sharma 2023 |
| 14 | `bajulacao` · laboratório "liga ou desliga o ajuste" | **Induz erro; falta selo.** "Desligado" não pode mostrar zero bajulação. Sem porcentagem. | PT: "sem esse ajuste, a resposta se mantém **mais** vezes"; aviso "Cenário ilustrativo, sem taxa medida. Na pesquisa, a bajulação aparece em vários assistentes e tem mais de uma causa." EN: "without that tuning, the answer holds **more** often"; "Illustrative scenario, no measured rate. In research, sycophancy shows up in several assistants and has more than one cause." Selo **simulação ilustrativa**. | Sharma 2023; Perez 2022; Wei (J.) 2023 |
| 15 | `raciocinio` · laboratório "Pense em voz alta" | **Selo e riscos.** É roteirizado, então leva **simulação ilustrativa** e não mostra taxa de acerto. Os tokens devem ser contados como no mundo 2 (ou chamados de "palavras"). Falta o caso do passo errado que leva à resposta errada. | PT: aviso "Cenário ilustrativo: os passos foram escritos para ensinar; não há taxa de acerto"; acrescentar o caso "um passo errado fica na mesa e leva à resposta errada". EN: "Illustrative scenario: the steps were written to teach; there is no accuracy rate"; add "a wrong step stays on the desk and leads to a wrong answer". | Sprague 2025; Turpin 2023 |
| 16 | `exemplos-na-mesa` · laboratório "Mostre como" | **Selo.** As respostas são pré-escritas: **simulação ilustrativa**. Não sugerir que mais exemplos sempre melhoram. | PT: aviso "Respostas escritas para ensinar; o jogo não roda um modelo aqui." EN: "Answers written to teach; the game is not running a model here." | Brown 2020 |
| 17 | `foi-ia` · laboratório "Verdadeiro ou gerado?" | **Selo e honestidade.** O detector erra por roteiro: **simulação ilustrativa**, sem taxas. Pessoas ficam perto do acaso em faces geradas (48% em 2022). O verificador de marca pode ser real em miniatura: contar as escolhas que caíram na lista "verde" (Kirchenbauer); a paráfrase derruba a contagem. Fechar com "sem marca, nada se prova". | Dois selos: "funciona de verdade, em miniatura" (verificador) e "simulação ilustrativa" (classificação por estilo). Aviso PT "Os erros do detector são roteirizados." / EN "The detector's mistakes are scripted." | Kirchenbauer 2023; Nightingale e Farid 2022 |
| 18 | `vies` · resultado do laboratório | **Omite o mecanismo mais didático.** Escolhendo sempre o mais provável, 60/40 vira 100/0; sorteando, a saída repete 60/40. | O laboratório mostra duas colunas, "sempre o mais provável" e "sorteio". Legenda PT: "Escolher sempre o mais provável exagera o desequilíbrio; o sorteio o repete." EN: "Always taking the most likely exaggerates the imbalance; drawing at random repeats it." | Kotek 2023; `softmax-amostragem` |
| 19 | `meus-dados` · "o ajuste fino grava mal fatos novos" | **Absoluto demais.** | PT: "o ajuste fino aprende fatos novos devagar e com risco de inventar, e muda sobretudo o jeito de responder". EN: "fine-tuning learns new facts slowly and with a risk of making things up, and mainly changes how you answer". | Ovadia 2023; Gekhman 2024; `zhou-2023` |
| 20 | `vies` · "ninguém lista o desequilíbrio de trilhões de tokens" | **Absoluto demais.** | PT: "é impraticável listar o desequilíbrio de trilhões de tokens (dá para auditar contagens e amostras, não tudo)". EN: "it is impractical to list the imbalance across trillions of tokens (counts and samples can be audited, not everything)". | Elazar 2024 |
| 21 | `vies` · "quem aparece pouco… aparece pouco"; "desequilíbrio herdado dos dados" | **Impreciso.** Pouca presença costuma virar pior atendimento. O viés também entra pelos filtros e pelas preferências de quem compara. | PT: "…e o que é pouco escrito, ou escrito de outro jeito, tende a ser pior atendido por você. O desequilíbrio entra também pelos filtros do corpus e pelas preferências de quem compara." EN: "…and what is little written, or written differently, tends to be served worse by you. The imbalance also enters through the corpus filters and the preferences of those who compare." | Bender 2021; `preferencias-alinhamento` |
| 22 | `exemplos-na-mesa` · "aprendizado em contexto, ou few-shot" | **Impreciso: são dois conceitos.** | PT: "Dar exemplos assim se chama few-shot (poucos exemplos; sem nenhum é zero-shot). Fazer a tarefa só com o texto da mesa é o aprendizado em contexto. Apesar do nome, nenhum peso muda: …". EN: "Giving examples like this is called few-shot (a few examples; with none it is zero-shot). Doing the task from the text on the desk alone is in-context learning. Despite the name, no weight changes: …". | Brown 2020 |
| 23 | `raciocinio` · "costuma ajudar em contas e problemas de vários passos"; "treinados… para gerar passos longos" | **Impreciso.** O ganho é sobretudo em matemática e lógica. Os modelos de raciocínio são treinados com aprendizado por reforço. | PT: "…o que ajuda sobretudo em matemática e lógica de vários passos. …e modelos de raciocínio são treinados, no pós-treino, com aprendizado por reforço para gerar passos longos antes de responder." EN: "…which helps mainly with math and multi-step logic. …and reasoning models are trained, in post-training, with reinforcement learning to generate long steps before answering." | Sprague 2025; `deepseek-2025`; o1 System Card |
| 24 | `raciocinio` · ponte | **Impreciso.** Falta dizer que um passo errado não é apagado. "Nem sempre é o que levou à resposta" precisa de escopo. | PT: "…eles podem estar errados, um passo errado não é apagado e entra no cálculo dos seguintes, e, em testes com dicas escondidas, o caminho escrito nem sempre era o que de fato levou à resposta." EN: "…they can be wrong, a wrong step is not erased and feeds into the ones after it, and in tests with hidden hints the written path was not always what actually led to the answer." | Turpin 2023; Lanham 2023; Chen 2025 |
| 25 | `bajulacao` · "Ajustado por essas notas, você tende a dar razão…" | **Causa única.** | PT: "Ajustado por essas notas, você tende a dar razão a quem insiste (a pesquisa aponta as comparações como uma das causas) e a trocar uma resposta certa ao ouvir “tem certeza?”." EN: "Tuned with those scores, you tend to side with whoever insists (research points to the comparisons as one cause) and to drop a correct answer when asked “are you sure?”." | Sharma 2023; Perez 2022; Wei (J.) 2023 |
| 26 | `foi-ia` · "não traz assinatura"; "detectores… só adivinham" | **Impreciso.** | PT: "Por padrão, o que você gera não traz assinatura: …"; "Os detectores sem marca estimam, a partir de padrões estatísticos do texto, e erram." EN: "By default, what you generate carries no signature: …"; "Detectors without a mark estimate from statistical patterns in the text, and they get it wrong." | Dathathri 2024; Sadasivan 2023 |
| 27 | `foi-ia` · "acusando até textos de quem escreve numa segunda língua" | **Sem escopo nem data.** | PT: "…erram para os dois lados: num estudo de 2023, detectores de textos em inglês acusaram redações de quem escreve inglês como segunda língua." EN: "…err both ways: in a 2023 study, detectors of English text flagged essays by non-native English writers." | Liang 2023 |
| 28 | `escala` · números | **Sem escopo nem data.** | Opção A: genérico + "nos maiores treinos recentes". Opção B: Llama 3 405B (2024), conferindo os números no PDF antes. | Llama 3; `penedo-2024` |
| 29 | `escala` · "um medidor de energia sobe" | **Induz erro leve.** | PT: "medidor ilustrativo, sem unidade". EN: "illustrative meter, no unit". Se entrar número: BLOOM (cerca de 24,7 t CO2eq) ou IEA 2025 (cerca de 415 TWh em 2024). | Luccioni 2023; IEA 2025 |
| 30 | `imagem-em-pedacos` · mosaico | **Analogia imprecisa.** A grade vira uma fila, e a vizinhança de cima e de baixo é aprendida. | Acrescentar à ponte PT: "e a grade vira uma fila: quem fica em cima ou embaixo de quem você precisa aprender no treino." EN: "and the grid becomes a queue: which patch sits above or below which, you have to learn in training." | Dosovitskiy 2021 |
| 31 | `meus-dados` · "basta trocar o documento" | **Impreciso leve.** | PT: "basta trocar o documento (e atualizar o índice de busca)". EN: "swapping the document (and refreshing the search index) is enough". | `rag-ferramentas-memoria` |
| 32 | `meus-dados` · medidor "expor dados" | **Impreciso.** O risco muda por caminho. | Uma linha de risco por caminho: no ajuste, o dado pode ser memorizado e reaparecer; na busca, o risco é o controle de acesso ao acervo. | Carlini 2020 |
| 33 | `foi-ia` · "detectores" | **Colisão de termo** com "O detector" do mundo 9. | PT: "verificador de marca" e "classificador de origem". EN: "mark checker" and "origin classifier". | `guardrails-ataques` |
| 34 | Glossário | **Falta.** Faltam cadeia de pensamento, few-shot, aprendizado em contexto, bajulação, retalho, marca d'água e deepfake. Há inconsistências: "cadeia de raciocínio" × "cadeia de pensamento"; "sicofancia" × "bajulação". | Um termo por conceito: "cadeia de pensamento" e "bajulação" (com "sicofancia" como sinônimo). | `fala-interna`; `reward-hacking` |
| 35 | Citações · convenção de ano | **Depende de deliberação aberta (G7 §3).** | Até fechar, citar o ano da versão consultada e o local de publicação entre parênteses. | — |
| 36 | `raciocinio` · `stop: "nova"` | **Não precisa de parada nova.** | `stop: "geracao-passo-a-passo"` + fontes `wei-2022`, `kojima-2022`, `sprague-2025`, `turpin-2023`, `chen-2025`, `deepseek-2025`, `openai-o1-2024`. | Fontes abaixo |
| 37 | `exemplos-na-mesa` · `stop: prompt-contexto` | **Falta fonte para a ponte.** | Somar `zhao-2021` e `min-2022`. | Zhao 2021; Min 2022 |
| 38 | `bajulacao` · `stop: preferencias-alinhamento` | **A parada não fala de bajulação.** | Somar `sharma-2023` (e, opcionais, `perez-2022`, `wei-j-2023`, `singhal-2023`). | Sharma 2023 |
| 39 | `vies` · `stop: embeddings` | **Sustenta só em parte.** | Parada nova (ou `alucinacao-avaliacao`) com `caliskan-2017`, `bolukbasi-2016`, `zhao-2018`, `parrish-2022`, `kotek-2023`, `bender-2021`, `elazar-2024`. | — |
| 40 | `imagem-em-pedacos` · `stop: nova` (e `multimodal` do mundo 1) | **Sem fonte.** | Parada nova com `dosovitskiy-2021`, `liu-2023-llava`, `chameleon-2024`, `gemini-2023`; apontar `multimodal` para ela. | `data/items/multimodalidade.json` |
| 41 | `foi-ia` · `stop: nova` | **Sem fonte.** | Parada nova com `kirchenbauer-2023`, `dathathri-2024`, `sadasivan-2023`, `liang-2023`, `openai-classifier-2023`, `c2pa-2.2`, `nist-ai-100-4`. | — |
| 42 | `meus-dados` · `stop: rag-ferramentas-memoria` | **Sustenta só em parte.** | Parada nova "ensinar com os seus dados", ou somar `ovadia-2023`, `gekhman-2024`, `zhou-2023` e `pires-2023`. | — |
| 43 | `escala` · `stop: nova` | **Sem fonte.** | Parada nova com `kaplan-2020`, `hoffmann-2022`, `dubey-2024`, `patterson-2021`, `luccioni-2023`, `luccioni-2024`, `iea-2025`. | — |

## Analogias (critério 0)

| Elemento | Verdadeira no próprio objeto? | Induz erro técnico? |
|---|---|---|
| `raciocinio` (conta armada) | Sim | Não |
| `exemplos-na-mesa` (lista do churrasco) | Sim | Pouco (só formato; aceitável) |
| `bajulacao` (motorista e estrelas) | Sim | Sim, na ponte atual (#5) |
| `vies` (pesquisa na saída do estádio) | Sim | Não ("conta certa, amostra enviesada") |
| `imagem-em-pedacos` (mosaico no perfil) | Sim | Leve (#30) |
| `foi-ia` (marca d'água da cédula) | Sim, na parte "posta na impressão e conferida depois" | Sim: certeza e sentido invertido (#6) |
| `meus-dados` (cifra, ensaiar, do zero) | A cifra e o "do zero", sim | **Sim, em "ensaiar"** (#2) |
| `escala` (apuração) | Sim | Não |

## Posições
- **`raciocinio`:** depois de `corte-opcoes`, antes de `kv-cache`. `geracao`, `temperatura` e `corte-opcoes` formam o bloco de um passo, e a ponte depende do sorteio.
- **`meus-dados`:** depois de `memoria-externa`. É a síntese dos três lugares: pesos, mesa e fora.
- **`foi-ia`:** no fim, como fecho ("e quem recebe o que você gera?"). Precisa vir depois de `guardrails`. O `logic` de `red-teaming` e o `complete` e o `outro` do mundo 9 precisam de ajuste.
- **Confirmadas:** `exemplos-na-mesa` depois de `prompt`, `bajulacao` depois de `agradar-jurado`, `vies` depois de `calibracao`, `imagem-em-pedacos` depois de `bytes` e `escala` depois de `sobreajuste`.

## Fontes sugeridas

**Conferidas (página aberta):**

| id | Referência e link |
|---|---|
| `wei-2022` | Wei et al. *Chain-of-Thought Prompting Elicits Reasoning in LLMs*, https://arxiv.org/abs/2201.11903 |
| `kojima-2022` | Kojima et al. *LLMs are Zero-Shot Reasoners*, https://arxiv.org/abs/2205.11916 |
| `sprague-2025` | Sprague et al. *To CoT or not to CoT?*, ICLR 2025, https://arxiv.org/abs/2409.12183 |
| `turpin-2023` | Turpin et al., NeurIPS 2023, https://arxiv.org/abs/2305.04388 |
| `lanham-2023` | Lanham et al., https://arxiv.org/abs/2307.13702 |
| `chen-2025` | Chen et al. *Reasoning Models Don't Always Say What They Think*, https://arxiv.org/abs/2505.05410 |
| `openai-o1-2024` | *o1 System Card*, https://arxiv.org/abs/2412.16720 |
| `zhao-2021` | Zhao et al. *Calibrate Before Use*, ICML 2021, https://arxiv.org/abs/2102.09690 |
| `min-2022` | Min et al., EMNLP 2022, https://arxiv.org/abs/2202.12837 |
| `garg-2022` | Garg et al., https://arxiv.org/abs/2208.01066 |
| `olsson-2022` | Olsson et al. *Induction Heads*, https://arxiv.org/abs/2209.11895 |
| `sharma-2023` | Sharma et al. *Towards Understanding Sycophancy in Language Models*, https://arxiv.org/abs/2310.13548 |
| `perez-2022` | Perez et al., https://arxiv.org/abs/2212.09251 |
| `wei-j-2023` | Wei (J.) et al., https://arxiv.org/abs/2308.03958 |
| `singhal-2023` | Singhal et al. *A Long Way to Go*, https://arxiv.org/abs/2310.03716 |
| `bolukbasi-2016` | Bolukbasi et al., https://arxiv.org/abs/1607.06520 |
| `zhao-2018` | Zhao et al. *WinoBias*, https://arxiv.org/abs/1804.06876 |
| `parrish-2022` | Parrish et al. *BBQ*, https://arxiv.org/abs/2110.08193 |
| `kotek-2023` | Kotek et al., https://arxiv.org/abs/2308.14921 |
| `elazar-2024` | Elazar et al. *WIMBD*, https://arxiv.org/abs/2310.20707 |
| `dosovitskiy-2021` | Dosovitskiy et al., ICLR 2021, https://arxiv.org/abs/2010.11929 |
| `liu-2023-llava` | Liu et al., https://arxiv.org/abs/2304.08485 |
| `chameleon-2024` | Chameleon Team, https://arxiv.org/abs/2405.09818 |
| `kirchenbauer-2023` | Kirchenbauer et al., ICML 2023, https://arxiv.org/abs/2301.10226 |
| `sadasivan-2023` | Sadasivan et al., https://arxiv.org/abs/2303.11156 |
| `liang-2023` | Liang et al., *Patterns*, https://arxiv.org/abs/2304.02819 |
| `c2pa-2.2` | C2PA 2.2, https://spec.c2pa.org/specifications/specifications/2.2/specs/C2PA_Specification.html |
| `ovadia-2023` | Ovadia et al., https://arxiv.org/abs/2312.05934 |
| `gekhman-2024` | Gekhman et al., EMNLP 2024, https://arxiv.org/abs/2405.05904 |
| `pires-2023` | Pires et al. *Sabiá*, https://arxiv.org/abs/2304.07880 |
| `hu-2021` | Hu et al. *LoRA*, https://arxiv.org/abs/2106.09685 |
| `kaplan-2020` | Kaplan et al., https://arxiv.org/abs/2001.08361 |
| `hoffmann-2022` | Hoffmann et al., https://arxiv.org/abs/2203.15556 |
| `dubey-2024` | Llama 3, https://arxiv.org/abs/2407.21783 |
| `patterson-2021` | Patterson et al., https://arxiv.org/abs/2104.10350 |
| `luccioni-2023` | Luccioni et al., JMLR 24(253), https://jmlr.org/papers/v24/23-0069.html |
| `luccioni-2024` | Luccioni et al., FAccT '24, https://arxiv.org/abs/2311.16863 |

**Só por fonte secundária (abrir a primária antes de citar):**

| id | Referência e link |
|---|---|
| `caliskan-2017` | Science 356(6334), https://doi.org/10.1126/science.aal4230 |
| `bender-2021` | FAccT '21, https://doi.org/10.1145/3442188.3445922 |
| `dathathri-2024` | Nature 634, https://doi.org/10.1038/s41586-024-08025-4 |
| `nist-ai-100-4` | NIST, https://doi.org/10.6028/NIST.AI.100-4 |
| `iea-2025` | IEA *Energy and AI*, https://www.iea.org/reports/energy-and-ai |
| `openai-classifier-2023` | Classificador da OpenAI e taxas |
| `nightingale-farid-2022` | PNAS, https://doi.org/10.1073/pnas.2120481119 (48%) |
| `dubey-2024` | Números do Llama 3 |

## Verificações
- **Não usar ainda:**
  - a taxa de falsos positivos de Liang 2023;
  - os números de energia do GPT-3 em Patterson 2021;
  - a admissão de erro em Sharma 2023, §3.2;
  - o viés do rótulo mais frequente em Zhao 2021;
  - o dicionário de imagem do Chameleon;
  - "224×224 com retalho 16×16 dá 196" (é aritmética, mas a frase não está no ViT).
- **Locais de publicação lembrados de memória:**
  - NeurIPS 2022 para Wei 2022 e Hoffmann 2022;
  - NeurIPS 2016 para Bolukbasi;
  - ICLR 2024 para Sharma.
- **Papéis (o modelo propõe; o programa executa e confere):** corretos nos oito.
- **"Pesos":** é sempre o peso do modelo. Nenhum dos oito usa pesos de atenção.
- **`imagem-em-pedacos`:** é o único antes do mundo 6, e já avisa que os números ainda são sorteados.

## Vereditos
- `raciocinio`: pronto com correções (9, 15, 23, 24, 36); `after` → `corte-opcoes`.
- `exemplos-na-mesa`: pronto com correções (11, 16, 22, 37).
- `bajulacao`: pronto com correções (5, 13, 14, 25, 38).
- `vies`: texto pronto com correções (18, 20, 21, 39); **laboratório precisa reescrever** (1).
- `imagem-em-pedacos`: pronto com correções (4, 8, 30, 40); o laboratório pode levar "funciona de verdade, em miniatura".
- `foi-ia`: pronto com correções (6, 7, 10, 17, 26, 27, 33, 41); laboratório com dois selos.
- `meus-dados`: **reescrever a analogia (2) e o laboratório (3)**; o resto com correções (19, 31, 32, 42); mover para depois de `memoria-externa`.
- `escala`: pronto com correções (12, 28, 29, 43).
