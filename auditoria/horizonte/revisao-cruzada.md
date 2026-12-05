# Revisão cruzada (G7): paradas e verbetes novos do Horizonte da IA

Revisor independente (G7). Data: 18/10/2026. Esta revisão não alterou nenhum arquivo além deste.

**Escopo:**
- 25 paradas em `data/stops/*.json`.
- 4 verbetes novos: `curadoria-dados`, `otimizador-gradiente`, `serving-inferencia` e `observabilidade-agentes`.
- Relatórios G1 a G5.

**Referências usadas:** proposta (§2, §3.1, §4, §7, §8), `docs/matriz-de-cenarios.md`, `docs/guia-de-linguagem.md` e `data/experience.json`.

**Validação:** `node scripts/validate.js --all` terminou com 0 erros e 67 avisos. Os avisos relevantes estão na §3.

## Resumo executivo

1. **Fontes estão sólidas.** Conferi 66 fontes de todas as paradas e dos 4 verbetes. Todas abrem, diretamente ou pelo DOI, Crossref ou Europe PMC. Título, autoria e ano conferem em todas. Nenhuma fonte é inexistente ou está trocada.
2. **Afirmações com número ou atribuição:** conferi 66 evidências contra a fonte citada. 61 estão sustentadas integralmente e 5 só em parte (Huth, ACSM, Pope, Anthropic prompt caching e MCP). Fora de `evidence`, achei 1 afirmação errada.
3. **O erro factual** fica fora de `evidence`. O `technical` de `pesos-camadas` diz que modelos abertos de 2019 a 2025 vão "até 405 bilhões" de parâmetros. O DeepSeek-V3 (dez. 2024), de pesos abertos, tem 671 bilhões.
4. **Correções obrigatórias:** são 6, todas de baixo custo, detalhadas na §1. São elas: o erro acima; um exemplo marcado `illustrative: false` com números inventados (`serving-kv-cache`); a "sonda" que é modelo numa parada e agente na seguinte (`rag-ferramentas-memoria`); e três jargões sem explicação em campos do nível Essencial.
5. **Jornada coerente.** As 24 paradas essenciais, lidas pela ordem do campo `order`, permitem formar a explicação da §3.1. As definições de token, contexto, janela, pesos e agente são compatíveis entre paradas, e os números do fio "O céu está" (110 → 200) batem.
6. **Pontos fracos da jornada:**
   - O objetivo do treino (prever o próximo token) só aparece de forma explícita na parada 120.
   - A parada 190 interrompe o par 180 → 200.
   - Não há texto de síntese na cena 10.
   - Duas divisões em tokens de "O gato subiu no telhado" se contradizem (20 e 120).
7. **Linguagem e espelhos.** Não encontrei problema de capacitismo, gênero, estereótipo nem dados pessoais. Os exemplos alternam gêneros, como "a médica" e "o enfermeiro". O inglês é natural e adaptado, sem tradução literal. As 8 paradas sorteadas têm paridade de sentido entre PT e EN. Os espelhos e limites estão bons, com três espelhos fracos mas honestos (`musculo`, `sangue` e `coluna`).
8. **Deliberações.** Consolidei 24 decisões pendentes na §3. As mais urgentes:
   - incluir os 4 verbetes novos nas cenas de `experience.json`;
   - definir a convenção de ano para preprints e documentação viva;
   - definir a convenção jailbreak × prompt injection;
   - decidir sobre um selo `illustrative` por passo.

---

## 1. Correções obrigatórias

### O1. Erro factual sobre o tamanho de modelos abertos

**Onde:** `data/stops/pesos-camadas.json`, `pt.technical.def` e `en.technical.def`.

**Trecho:** "Em modelos abertos de 2019 a 2025, a contagem vai de menos de 1 bilhão a 405 bilhões" / "In open models from 2019 to 2025, counts range from under 1 billion to 405 billion".

**Problema:** a afirmação é falsa. O DeepSeek-V3 (arXiv:2412.19437, dez. 2024, pesos abertos) tem 671 bilhões de parâmetros no total, com 37 bilhões ativos por token. Conferi no resumo. A evidência E3 está correta, porque restringe a afirmação à tabela de Jurafsky e Martin. O erro está na generalização feita no `technical`. O relatório G2 repete a frase ("de 0,6 a 405 bilhões em modelos abertos").

**Correção sugerida:** "Em modelos densos abertos, a contagem vai de menos de 1 bilhão a 405 bilhões (Llama 3.1). Modelos abertos com mistura de especialistas passam disso no total; o DeepSeek-V3 tem 671 bilhões, dos quais 37 bilhões ficam ativos por token." Acrescentar a fonte `deepseek-v3-2024` (https://arxiv.org/abs/2412.19437, "DeepSeek-V3 Technical Report", DeepSeek-AI, 2024) e uma evidência. A alternativa é restringir a frase a "na tabela de Jurafsky e Martin (2026)".

### O2. Exemplo com números inventados marcado como não ilustrativo

**Onde:** `data/stops/serving-kv-cache.json`, `pt.workedExample` e `en.workedExample`, com `illustrative: false`.

**Problema:**
- Só os passos 1 e 2 vêm da fonte: a fórmula, os 0,5 MB por token e os 2 GB para 4.096 tokens (verma-2023, conferido).
- Os passos 3 e 4 usam um cenário inventado: 16 conversas, 32 GB e um system prompt de 1.000 tokens que poupa 0,5 GB. Não há marca de "hipotético" nesses passos.
- O guia (§2.7) exige `illustrative: true` sempre que houver número que não vem de fonte.

**Correção sugerida:**
- Mudar para `illustrative: true` e manter no passo 1 a frase "a fórmula e o valor de 2 GB vêm da fonte".
- Como alternativa mínima, começar os passos 3 e 4 com "Num cenário hipotético, …".
- No passo 5, a tarifa de 0,1 vez é a tarifa padrão, mas a página da Anthropic lista modelos com 0,05× e 0,025×. Ver R3.

### O3. A "sonda" é modelo numa parada e agente na seguinte

**Onde:** `data/stops/rag-ferramentas-memoria.json`, `pt.phenomenon` e `en.phenomenon`.

**Trecho:** "A sonda recebe uma pergunta e, em vez de responder logo, estende um braço até um arquivo de documentos e traz três fichas para a mesa… Depois preenche um formulário de pedido; um operador do lado de fora confere o formulário, roda uma calculadora…"

**Problema:** aqui a sonda faz o papel do **modelo**, que só propõe, enquanto o "operador do lado de fora" é o programa. Mas a sonda também faz a busca, que a `intuition` da mesma parada atribui ao programa ("o programa transforma a pergunta numa consulta, busca no acervo"). Na parada seguinte (`ciclo-agente-observabilidade`) e na cena `agent-bridge`, a mesma sonda é o **agente**. Isso viola a proposta §5 ("Personagens/sondas: agentes … nunca o modelo sozinho") e o guia §4.2 (modelo ≠ agente). Também enfraquece o critério de aceite "'modelo' e 'agente' não são tratados como sinônimos".

**Correção sugerida:** manter a sonda como agente e mostrar o modelo como uma peça dela. Exemplo: "Dentro da sonda, um núcleo (o modelo) escreve num formulário o que precisa: buscar documentos, fazer uma conta. O casco da sonda (o programa ao redor) confere cada pedido, busca três fichas no arquivo, roda a calculadora e coloca os resultados na mesa diante do núcleo." Ajustar o EN da mesma forma.

### O4. Jargão sem explicação em campos do nível Essencial (guia §2.3)

| Arquivo e campo | Trecho | Correção sugerida |
|---|---|---|
| `funcao-perda`, `pt.everydayExample` (e o EN equivalente) | "…e a entropia cruzada funciona assim." | "…e a perda usada no treino, chamada entropia cruzada, funciona assim." |
| `camada-saida`, `pt.intuition` | "isso acontece depois, na etapa de softmax e amostragem." | "isso acontece depois, quando as notas viram porcentagens e uma regra escolhe o token (etapa de softmax e amostragem)." |
| `softmax-amostragem`, `pt.takeaway` e `en.takeaway`, que aparecem nos dois níveis | "ajustada por temperatura, top-k ou top-p" | "ajustada por controles como a temperatura" (deixar top-k e top-p para `intuition`, `technical` e glossário) ou explicar entre parênteses ("top-k ou top-p, cortes que tiram do sorteio as opções raras") |

---

## 2. Correções recomendadas

### 2.1 Fontes e evidências

**R1. `pesos-camadas`, ids duplicados para a mesma obra.** A mesma URL aparece com ids e grafias de autoria diferentes entre paradas. O mesmo vale para outras obras:

| Obra | ids em uso |
|---|---|
| SLP3 cap. 7 | `slp3-cap7` (G2) e `jurafsky-martin-cap7` (G1) |
| d2l-pt, regressão softmax (mesma URL) | `d2l-pt-softmax` (G3) e `d2l-pt-2021` (G4) |
| Brown et al. | "Brown, T. B. et al." e "Brown, T. B.; Mann, B.; Ryder, N.; et al." |
| Vaswani et al. | autoria completa e "et al." |

Sugestão: criar um registro único de fontes (`data/sources.json`) ou padronizar os ids com um script. É uma tarefa da frente técnica.

**R2. `serving-kv-cache`, evidência E9, condição omitida.** Pope et al. obtêm os 29 ms por token "using int8 weight quantization". Acrescentar "com pesos quantizados em 8 bits".

**R3. `serving-kv-cache`, evidência E6 e passo 5.** "0,1 vez o preço normal de entrada" é a tarifa padrão de leitura em cache. A própria página lista modelos com 0,05× e 0,025×. Sugestão: "na tarifa padrão da Anthropic em 2026, a leitura em cache custa 0,1 vez o preço de entrada; alguns modelos têm desconto maior". Ver também D17 sobre citar provedores.

**R4. `rag-ferramentas-memoria`, `technical` e evidência E4.** A página de Tools do MCP mostra JSON-RPC 2.0 só nos exemplos; a declaração explícita está na página do protocolo-base. Duas opções: citar também https://modelcontextprotocol.io/specification/2026-07-28/basic, ou tirar "usa mensagens JSON-RPC 2.0" da evidência. O restante da E4 está correto ("manda tratar as anotações como não confiáveis" corresponde a um MUST na especificação).

**R5. `embeddings`, evidência E6.** A fonte diz "relatively consistent across individuals". Trocar "padrões consistentes entre indivíduos" por "padrões relativamente consistentes entre indivíduos".

**R6. `ciclo-agente-observabilidade`, fonte `anthropic-agents-2024`.** O campo de autoria traz "Erik S.; Zhang, B.", porque a página mostra só "Erik S.". O autor é Erik Schluntz. Sugestão: "Schluntz, E.; Zhang, B. (Anthropic)".

**R7. `preferencias-alinhamento`, fonte `deepseek-2025`.** O arXiv tem uma v2 de 04/01/2026, e o artigo saiu na *Nature* 645 (2025). O resumo atual diz "pure reinforcement learning". A evidência E5 continua correta. Sugestão: citar também a versão da *Nature*, que tem revisão por pares.

**R8. `corpus-curadoria`, fonte `anpd-2024`.** A URL abre uma página intermediária; o PDF vem de `…/@@download/file`. O conteúdo citado está na p. 20 e foi conferido. Sugestão: usar o link direto do PDF ou registrar a página.

**R9. `prompt-contexto`, E5 e passo 2 do `workedExample`.** Em Liu et al., o resultado "pior que sem documentos (56,1%)" vale para 20 **e** 30 documentos. O texto está correto como está. Não consegui reconfirmar "cerca de 4 mil tokens"; a G4 diz que o conferiu no PDF.

### 2.2 Coerência da jornada

**R10. Divisões em tokens de "O gato subiu no telhado" que se contradizem.**
- `tokenizacao` (20) corta "subiu" e "telhado" em dois pedaços cada (7 tokens).
- `previsao-proximo-token` (120) trata "telhado" como um único token (6 tokens).
- `funcao-perda` (130) mede a perda de "telhado" como um único alvo.

As três divisões estão marcadas como ilustrativas, mas quem lê na ordem vê o mesmo texto dividido de dois jeitos. Sugestão: na parada 120, dizer "para simplificar, tratamos cada palavra como um token (na parada 20 vimos que um tokenizador real pode cortar 'telhado' em dois)".

**R11. Arredondamento divergente.**
- `camada-saida`, passo 4 do `workedExample` (PT e EN): "cerca de 62%, 37%, 0,7% e 0,1%".
- `softmax-amostragem`: 61,8% e **37,5%**.

37,46% arredonda para 37,5% (ou 38%). Sugestão: "cerca de 62%, 37,5%, 0,7% e 0,1%".

**R12. Tamanho da janela.**
- `prompt-contexto`, `limit`: "guarda até centenas de milhares de tokens".
- `prompt-contexto`, evidência E2: há modelos com janela de até 1 milhão em 2026.

Sugestão: "de dezenas de milhares a, em 2026, cerca de um milhão de tokens".

**R13. "Continuação mais provável" contra amostragem.** `alucinacao-avaliacao`, `pt.intuition`, diz "O modelo gera a continuação mais provável do texto, não a mais verdadeira". A parada 200 acabou de mostrar que nem sempre se escolhe a mais provável. Sugestão: "O modelo gera uma continuação provável do texto, não necessariamente verdadeira."

**R14. O objetivo do treino só fica explícito na parada 120.** As paradas 20 a 110 explicam tokens, embeddings e torre sem dizer para que o modelo é treinado. A `takeaway` de `corpus-curadoria` diz "o modelo só pode aprender o que está nos dados", mas não diz *o quê*. A §3.1 começa justamente por "é treinada com muitos dados para prever o próximo token". Sugestão: acrescentar uma frase em `corpus-curadoria.intuition`, por exemplo "No pré-treino, o modelo vai praticar uma tarefa: prever o próximo pedaço de texto (veja na forja)", ou fazer isso no texto da cena `overlook`.

**R15. Ordem da linha de inferência.** As paradas seguem a ordem 180 (geração) → 190 (prompt e contexto) → 200 (softmax e amostragem). O passo de escolha fica separado do laço que o usa: a parada 180 usa "chances" e "escolhe-se" sem a regra de escolha, que só aparece duas paradas depois. O fenômeno da cena `inference-line` descreve outra sequência: contexto entra → opções com chance → uma é escolhida → anexada. Ver D20.

**R16. A ambiguidade de "modelo de conversa".**
- `ajuste-instrucoes`, `pt.technical` e glossário: "modelo de conversa (chat template)". Em PT, "modelo" vira ambíguo, porque nesta jornada a palavra significa a rede treinada (guia §4.2).
- O mesmo trecho e o glossário usam o papel "usuário" sem marcar que é nome técnico de papel.

Sugestão: "formato de conversa (chat template)" e "os papéis de sistema, usuário (*user*) e assistente".

**R17. "Uma IA" no lugar de agente ou modelo.** O verbete `observabilidade-agentes` diz, em `ai.simple.def`, "Um agente (uma IA que cumpre tarefas usando ferramentas)" e, em `ai.simple.gap`, "não por que a IA escolheu cada ação". Sugestão: "um sistema que cumpre tarefas com um modelo e ferramentas" e "não por que o modelo propôs cada ação", em linha com `ciclo-agente-observabilidade.glossary`.

**R18. Repetições.** A ideia de que "os pesos não mudam durante a conversa" aparece como equívoco em `pesos-camadas` (equívoco 3), `prompt-contexto` (equívoco 1) e `rag-ferramentas-memoria` (equívoco 1), e ainda em `atencao.check`. A repetição reforça uma ideia central da §18 ("pesos aprendidos × contexto atual"), mas três equívocos quase idênticos é demais. Sugestão: em `pesos-camadas`, trocar o equívoco 3 por outro, como "mais parâmetros sempre significam um modelo melhor".

**R19. Conceitos usados antes de serem explicados.** Todos estão explicados entre parênteses ou no glossário, então não há salto grave. Mesmo assim, convém uma remissão curta nestes casos:
- "máscara" em `posicao` (50): `limit` e `technical`, antes da parada 90;
- "camada de saída" em `tokenizacao.limit` (20);
- "softmax" no exemplo de `atencao` (80).

### 2.3 Linguagem

**R20. Frases longas no Essencial** (`intuition`, `everydayExample` e `takeaway`). Há 39 frases em PT e 41 em EN acima de 25 palavras. As piores, para quebrar em duas:

| Parada e campo | Palavras |
|---|---|
| `camada-saida.intuition` ("A camada de saída guarda, para cada token possível…") | 39 |
| `mlp-normalizacao.intuition` | 39 e 36 |
| `rag-ferramentas-memoria.takeaway` | 35 |
| `multicabeca-mascara.intuition` | 34 |
| `prompt-contexto.everydayExample` | 33 |
| `prompt-contexto.intuition` | 33 |
| `ciclo-agente-observabilidade.takeaway` | 33 |
| `tokenizacao.everydayExample` | 33 |

**R21. Antropomorfização sem marca.**

| Parada e campo | Trecho | Sugestão |
|---|---|---|
| `previsao-proximo-token.intuition` | "o modelo lê textos reais e, a cada ponto, tenta adivinhar o próximo token… Ele não aposta em uma só resposta" | "calcula a chance de cada próximo token" |
| `atencao.question` | "Como o modelo decide quais outras palavras importam…" | "Como o modelo calcula…" |
| `prompt-contexto.takeaway` | "o texto da conversa que ele relê a cada passo" | aceitável; "que entra de novo a cada passo" é mais preciso |

**R22. Guia §4.5 (datas).** `camada-saida.intuition` usa "Em muitos modelos…", o que está certo. Os textos que citam "em 2026" estão corretos. Não encontrei "atualmente" solto nas paradas.

### 2.4 Espelhos e limites

Os 24 espelhos (`serving-kv-cache` tem `mirror: null`, uma escolha correta e bem justificada) compartilham algum mecanismo. Os limites são concretos em todas as paradas, sempre com uma diferença funcional, não um aviso genérico.

| Parada | Espelho | Avaliação |
|---|---|---|
| `infeccao-viral` (220), `tato-ativo` (230), `sampling-temperatura` (200), `calibracao` (210), `memoria` (190), `estriado-ventral` (170), `segmentacao-estatistica` (20), `impulso-nervoso` (30) | | Fortes: mecanismo nomeado e diferença explícita. |
| `musculo` (110) | | **Fraco.** O mecanismo compartilhado ("saída graduada") é tênue: o recrutamento de unidades motoras não é uma pontuação de alternativas concorrentes. O `limit` reconhece isso. Sugestão: dizer no `mirror` que o paralelo é só "o ponto em que a computação vira saída" e assumir a fragilidade. |
| `sangue` (140) | | **Fraco.** Artérias e veias não levam sinal de erro. O texto acrescenta a diferença de tempo, mas não diz que a circulação não transporta informação de erro. Sugestão: acrescentar essa frase ao `limit`. |
| `coluna` (70) | | Aceitável, com analogia sobretudo estrutural (segmentos e canal contínuo). O `limit` corrige bem ("o caminho residual é uma soma"). |
| `sobrecarga` (150) | | Honesto ao restringir o paralelo ao tamanho do passo. |

### 2.5 Honestidade dos exemplos

- 24 paradas têm `illustrative: true`. Em várias delas (20, 60, 70, 110, 190 e 210), alguns passos trazem números **reais** de fonte, como Petrov, as dimensões do GPT-3, 126 blocos e 56,1%. O texto de cada passo diz o que é real. Mesmo assim, o selo "valores ilustrativos" na interface vai se aplicar também a números verificados. Ver D21 (selo por passo).
- Contas conferidas e corretas:
  - cossenos de `embeddings` (0,99 e 0,36);
  - RMSNorm (2,5);
  - logits (3,5; 3,0; −1,0; −3,0) e softmax em T = 0,2, 1 e 2;
  - −ln de `funcao-perda`;
  - gradientes (−4 e −1) e as quatro taxas de `otimizador` (0,72; 1,84; 2; 18);
  - 12·96·12.288² ≈ 174 bilhões;
  - regras A e B de `alucinacao-avaliacao` (65 e 50);
  - 43 dias de 18/10 a 30/11.
- O único exemplo marcado como não ilustrativo com números inventados é o de `serving-kv-cache` (O2).

### 2.6 Paridade PT e EN (8 paradas sorteadas)

Paradas comparadas campo a campo: `tokenizacao`, `posicao`, `multicabeca-mascara`, `funcao-perda`, `preferencias-alinhamento`, `prompt-contexto`, `guardrails-ataques` e `ciclo-agente-observabilidade`.

- **Sentido:** equivalente em todos os campos.
- **Adaptações bem feitas:**
  - abreviações "w/" e "b/c" no lugar de "q" e "tb";
  - em EN, a frase inglesa vem primeiro e o português é o contraexemplo;
  - "The cat climbed onto the roof" com 7 tokens e 6 pares, coerente nas paradas 120 e 130 em EN;
  - os candidatos "wall" e "fence" no lugar de "muro" e "carro", coerentes entre as paradas 120 e 130.
- **Inglês:** natural, sem calques.
- **Único ponto:** os mesmos excessos de comprimento de frase do PT (R20).

---

## 3. Deliberações (tabela consolidada)

Legenda de "quem decide":
- **Coord.**: coordenação editorial.
- **Técnica**: frente técnica (schema, validador e interface).
- **Jurídico**: revisão jurídica.

| # | Tema (origem) | Opções | Recomendação G7 | Quem decide |
|---|---|---|---|---|
| D1 | Verbetes novos fora das cenas: `curadoria-dados`, `otimizador-gradiente`, `serving-inferencia` e `observabilidade-agentes` (G1, G3, G4, G5; aviso do validador) | (a) incluir nos `itemIds` das cenas `data-nebula`, `training-forge`, `inference-line` e `agent-bridge`; (b) deixar só no atlas | (a). O validador também deveria checar se os `itemIds` de cada parada pertencem à sua cena. | Coord. + Técnica |
| D2 | Camada `sistemas-agentes` com 13 itens (G5) | aceitar o aviso, ou mover `tronco-encefalico` | Aceitar e subir o limite para 13. Mover um item só para cumprir um número arbitrário não ajuda. | Coord. |
| D3 | `dimension` de `tokenizacao` (G1) | `model` (pedido) ou `lifecycle` | `lifecycle`. O próprio texto diz que o tokenizador é criado fora da rede e antes dela; o mapa da §9.4 deve refletir isso. | Coord. |
| D4 | `dimension` de `serving-kv-cache` (G4 D2) | `lifecycle` ou `system` | `system`: é infraestrutura ao redor do modelo, como roteamento. | Coord. |
| D5 | `dimension` de `prompt-contexto` (G4 D3) e de `alucinacao-avaliacao` (G5) | manter, ou trocar | Manter as duas e mostrar no mapa que a janela é propriedade do modelo e que os evals de sistema são `system`. | Coord. |
| D6 | Um `mirror` para paradas com duas ideias, `multicabeca-mascara` e `mlp-normalizacao` (G2) | (a) manter; (b) `mirror` como lista; (c) separar em 4 paradas | (a) agora. O texto já cita o segundo espelho. Reavaliar (b) quando a interface mostrar o holograma. | Coord. + Técnica |
| D7 | Espelho de `funcao-perda`: `dor` ou N400/`proximo-token` (G3) | | Manter `dor`, para não repetir o espelho da parada 120. | Coord. |
| D8 | Espelho de `otimizador`: `sobrecarga` ou `null` (G3) | | Manter `sobrecarga`; o texto já limita o paralelo ao tamanho do passo. | Coord. |
| D9 | Espelho de `guardrails-ataques`: `infeccao-viral` ou `figado` (G5) | | Manter `infeccao-viral`, que é o espelho mais forte da jornada para a injeção indireta. | Coord. |
| D10 | Espelho de `softmax-amostragem`: `sampling-temperatura` ou `normalizacao-divisiva` (G4 D7) | | Manter `sampling-temperatura`, porque a mensagem central é a escolha. | Coord. |
| D11 | Convenção jailbreak × prompt injection (G5) | separar pela origem (Willison) ou seguir o OWASP (jailbreak como subtipo) | Separar pela origem e registrar a divergência, como já feito. Fixar a convenção no guia de linguagem. | Coord. |
| D12 | Convenção de ano: preprint × anais (He 2015/2016; Huang 2023/2024; Carlini 2020/2021) e documentação viva sem data (Anthropic, OpenAI, HF, MCP, OTel, SLP3) (G2, G4 D5, G5) | | Preprint: o ano da versão citada na URL, com o evento na observação. Documentação viva: o ano da versão consultada mais `verified`. Escrever a regra no guia §5 e harmonizar o verbete `coluna` ("He et al., 2016"). | Coord. |
| D13 | Ano do d2l em PT (2021, tirado do BibTeX) (G3) | | Aceitar, e registrar na observação da fonte. | Coord. |
| D14 | Fontes sem autoria visível: CS231n e curso da Hugging Face (G1, G3) | aceitar "Stanford CS231n (curso)" como autoria institucional, ou descartar | Aceitar autoria institucional, como já se faz com "Anthropic" e "Google for Developers". | Coord. + Técnica (validador) |
| D15 | Tokenização real × ilustrativa (G1) | rodar `o200k_base` e trocar os passos por divisões reais datadas | Rodar e trocar, porque aumenta a credibilidade da cena de tokenização. Manter o selo ilustrativo nos IDs. | Técnica |
| D16 | Peso jurídico de LGPD e ANPD em `corpus-curadoria` (G1) | | Revisão jurídica antes de passar para `revisado`. A ANPD diz que o radar não firma posição institucional; o texto já atribui a leitura a ela. | Jurídico |
| D17 | Citar preços de Anthropic e OpenAI em `serving-kv-cache` (G4 D6) | manter com "em 2026", ou generalizar no texto e deixar os números só em `evidence` | Generalizar no `workedExample` ("provedores cobram uma fração do preço normal") e manter os números na evidência. Isso reduz o envelhecimento e a aparência de preferência comercial. | Coord. |
| D18 | Compressão sem parada: `quantizacao`, `poda-sinaptica`, `anticorpos-leite`, `epigenetica` e `sono-replay` na cena 6 (G4 D4) | (a) parada de aprofundamento `compressao-especializacao`; (b) mover `quantizacao` para a cena 7 | (a). O fenômeno da cena promete "partes comprimidas ou especializadas". | Coord. |
| D19 | `periodo-critico` fora de `corpus-curadoria`; `liberacao-sinaptica` sem parada; `esqueleto` e `dna` como contexto na torre (G1, G2, G3) | | `periodo-critico` vai para `training-forge` como aprofundamento; `liberacao-sinaptica` entra no modo Profundo de `funcao-perda` (sobreajuste); manter `esqueleto` e `dna` só em `itemIds`. | Coord. |
| D20 | Ordem da linha de inferência (G7, R15) | manter 180 → 190 → 200, ou passar para 190 → 180 → 200 (contexto entra, laço, escolha) | 190 → 180 → 200. Segue o fenômeno da cena e a §7.3 ("instruções e contexto entram… uma unidade é escolhida, anexada…"). Exige renumerar `order` e ajustar a frase de transição G2 → G4. | Coord. |
| D21 | Selo "valores ilustrativos" por exemplo inteiro ou por passo (G7, §2.5) | manter booleano no exemplo, ou acrescentar `illustrativeSteps` ou uma marca por passo | Marca por passo, para que números reais (Petrov, GPT-3, Liu) não apareçam sob o selo "ilustrativo". | Técnica + Coord. |
| D22 | Síntese final: a cena 10 (`horizon-reframed`) não tem parada nem texto que reconstrua a §3.1 (G7) | (a) parada `sintese` (`essential: true`, ordem 250); (b) texto fixo na cena | (b) ou (a) com só `phenomenon`, `takeaway` e `check`. A pessoa precisa ver a frase da §3.1 montada com o que percorreu. | Coord. |
| D23 | Discordâncias com verbetes existentes, todos sem edição (G1, G2, G4, G5) | | Aplicar numa onda de revisão de verbetes: `celulas-de-grade` ("fórmula fixa" → "em muitos modelos"); `memoria-semantica` (hub em debate, citando Binder e Desai); `coluna` ("quase todas as IAs" → "em 2026, a maioria…" com fonte); `geracao-autoregressiva` (nome sem "com KV cache"); `aprendizagem-imitacao` (frase sem fonte); `dopamina` ("muitas IAs"); `nervos-cranianos` e `pele` (MCP 2025-06-18 → 2026-07-28); `sobrecarga` (WSD sem fonte); vocabulário de 32 mil a 250 mil, harmonizado com SLP3 ("50, 100 ou 200 mil"). | Coord. |
| D24 | PL 2338/2023 (G5) | citar ou não | Não citar nas paradas; no máximo uma nota datada no atlas. | Coord. + Jurídico |

---

## 4. Fontes conferidas

**Método:** abri cada URL com WebFetch. Quando o PDF não era legível ou o acesso era pago, usei ar5iv, arXiv HTML, Crossref ou Europe PMC. Conferi título, autoria e ano. "Afirmação" indica qual evidência ou trecho foi confrontado com a fonte.

**Resultados:** ✔ = confere; ◐ = confere em parte; ✖ = não confere.

### 4.1 Dados e linguagem (paradas 10 a 50; verbete `curadoria-dados`)

| id | Parada | Metadados | Afirmação conferida | Resultado |
|---|---|---|---|---|
| penedo-2024 | 10 | ✔ | E0 (15T tokens, 96 coletas, FineWeb-Edu 1,3T, MMLU e ARC); E1 (Llama-3-70B, 460 mil páginas, notas de 0 a 5); E2 (dedup global "as much as 90%" sem ganho; máscara de e-mail e IP) | ✔ |
| lee-2022 | 10 | ✔ | E3 (61 palavras, mais de 60 mil vezes; 10× menos memorização; mais de 4% de sobreposição) | ✔ |
| carlini-2020 | 10 | ✔ (USENIX 2021) | E4 (centenas de trechos literais, dados pessoais, trechos de um só documento, modelos maiores mais vulneráveis) | ✔ |
| longpre-2023 | 10 | ✔ (17 autores) | E8 (mais de 1.800 conjuntos; omissão de licença em 70% ou mais; erros em 50% ou mais) | ✔ |
| victora-2008 | 10 | ✔ | E12 (cinco coortes; altura para idade aos 2 anos; cerca de 0,5 ano por escore z) | ✔ |
| anpd-2024 | 10 | ✔ (URL abre página intermediária, ver R8) | E7 (p. 20: sites públicos sujeitos à LGPD; raspagem com hipótese legal dos arts. 7º e 11) | ✔ |
| cs324-2022 | 10 | ✔ (instrutores na página do curso) | E10 (datasheets e data statements) | ✔ |
| petrov-2023 | 20 | ✔ | E2 (português 1,48× e o mais próximo do inglês **só no cl100k**; shan 15,05×; "você" com 9 tokens) | ✔ |
| saffran-1996 | 20 | ✔ (Crossref) | E6 (8 meses; só estatística entre sons vizinhos; 2 minutos) | ✔ |
| jurafsky-martin-cap2 | 20, 30 | ✔ (rascunho de 19/08/2026) | E3 (receita: 16 palavras, 33 contra 19 tokens; "h" + "ondo"); E1 (vocabulário de 50 mil, 100 mil ou 200 mil) | ✔ |
| su-2021 | 50 | ✔ | E1 (rotação absoluta, dependência relativa) | ✔ |
| edman-2024 | 30 | ✔ | E2 (conhecem a grafia dos tokens, mas não a usam bem) | ✔ |
| fu-2024 | 30 | ✔ | E3 (reconhecem as letras e falham na contagem; letras repetidas) | ✔ |
| mikolov-2013 | 40 | ✔ | E4 (1,6 bilhão de palavras em menos de um dia) | ✔ |
| huth-2016 | 40 | ✔ | E6 (7 pessoas, mais de 2 h de histórias; padrões "relatively consistent") | ◐ (R5) |
| haviv-2022 | 50 | ✔ | E3 (sem codificação de posição ainda competitivos; conjectura da máscara) | ✔ |
| hafting-2005 | 50 | ✔ (Crossref) | metadados | ✔ |

### 4.2 Torre e forja (paradas 60 a 150; verbete `otimizador-gradiente`)

| id | Parada | Metadados | Afirmação conferida | Resultado |
|---|---|---|---|---|
| brown-2020 | 60, 120, 190 | ✔ | E2 de 60 (175B, 96 camadas, d 12.288, 96 cabeças); E2 de 120 (sem atualização de gradiente) | ✔ |
| grattafiori-2024 | 60 | ✔ | E3 (405B denso; 126 camadas; 128 cabeças; 8B com d 4.096; vocabulário de 128 mil) | ✔ |
| he-2015 | 70 | ✔ | E1 (até 152 camadas) | ✔ |
| elhage-2021 | 70, 110 | ✔ | E2 de 70 (residual stream como canal; leitura por projeção, escrita por soma) | ✔ |
| voita-2019 | 90 | ✔ | E6 (38 de 48 cabeças; −0,15 BLEU) | ✔ |
| geva-2021 | 100 | ✔ | E2 (dois terços dos parâmetros; chaves e valores; camadas baixas e altas) | ✔ |
| zhang-sennrich-2019 | 100 | ✔ | E5 (de 7% a 64%) | ✔ |
| jiang-2024 | 100 | ✔ | E8 (2 de 8 especialistas; 47 bilhões e 13 bilhões) | ✔ |
| openstax-musculo | 110 | ✔ | E7 (recrutamento do menor para o maior; "may generate… 50 times") | ✔ (o texto já usa "podem") |
| radford-2018 | 120, 130, 150 | ✔ (ano fora do PDF) | E6 de 150 (Adam; 2,5e-4; 2.000 atualizações; cosseno até 0); E0 de 120 (objetivo de log-verossimilhança) | ✔ |
| goldstein-2022 | 120 | ✔ | E3 (ECoG, podcast, previsão antes do início da palavra e surpresa depois) | ✔ |
| kutas-federmeier-2011 | 90, 120 | ✔ | E4 de 120 (N400 × cloze; r = 0,9) | ✔ |
| raja-2020 | 130 | ✔ | E4 (dor ≠ nocicepção) | ✔ |
| kingma-ba-2014 | 150 | ✔ | E1 (β1 = 0,9, β2 = 0,999, correção de viés; no Algoritmo 1, não no resumo) | ✔ |
| loshchilov-hutter-2017 | 150 | ✔ | E2 (L2 ≡ decaimento no SGD; não no Adam) | ✔ |
| sutskever-2013 | 150 | ✔ | metadados | ✔ |
| d2l-pt-gradiente-descendente | 150 | ✔ | página 11.3 em PT | ✔ |
| acsm-2009 | 150 | ✔ (acesso pago; Europe PMC) | E7 (de 2% a 10%; "1 ou 2 repetições além da meta" pelo resumo) | ◐ (sustentado pelo resumo, sem acesso ao texto integral) |
| lillicrap-2020 | 140 | ✔ (Crossref) | metadados | ✔ |
| takeuchi-2014 | 60 | ✔ | metadados | ✔ |
| whitwell-2014 | 90 | ✔ | metadados | ✔ |
| abraham-bear-1996 | verbete `otimizador-gradiente` | ✔ (Crossref) | metadados | ✔ |

### 4.3 Preparação, inferência, segurança e agentes (paradas 160 a 240; verbetes `serving-inferencia` e `observabilidade-agentes`)

| id | Parada | Metadados | Afirmação conferida | Resultado |
|---|---|---|---|---|
| ouyang-2022 | 160, 170 | ✔ | E1 de 160 (cerca de 13 mil prompts; cerca de 40 pessoas contratadas; 1,3B preferido ao 175B); E1 de 170 (de 4 a 9 respostas ranqueadas; PPO) | ✔ |
| wei-2021 | 160 | ✔ | E2 (mais de 60 tarefas; 20 de 25) | ✔ |
| zhou-2023 | 160 | ✔ | E4 (65B; mil exemplos; sem RL; conhecimento vindo do pré-treino) | ✔ |
| christiano-2017 | 170 | ✔ | E0 (menos de 1% das interações) | ✔ |
| lambert-2024 | 170 | ✔ | E5 (SFT, DPO e RLVR) | ✔ |
| deepseek-2025 | 170 | ✔ (v2 de jan. 2026; *Nature* 2025) | E5 (RL sem trajetórias anotadas) | ✔ (R7) |
| liu-2023 | 190 | ✔ | E5 (curva em U; 56,1% sem documentos; vale para 20 e 30 documentos) | ✔ |
| anthropic-context-windows | 190 | ✔ | E0, E2 (inclui a resposta; "working memory"; 1M; *context rot*) | ✔ |
| he-2025 | 200 | ✔ | E5 (80 respostas distintas em 1.000; tamanho de lote e falta de invariância em lote) | ✔ |
| verma-2023 | 180, 205 | ✔ | E1 de 205 (fórmula; cerca de 2 GB); E2 (prefill paralelo; decodificação limitada pela memória) | ✔ |
| kwon-2023 | 205 | ✔ | E4 (desperdício quase nulo; compartilhamento; de 2 a 4×) | ✔ |
| zheng-2023 | 205 | ✔ | E5 (RadixAttention; até 6,4×) | ✔ |
| pope-2022 | 205 | ✔ | E9 (contexto até 32× maior; 29 ms por token **com int8**) | ◐ (R2) |
| anthropic-prompt-caching | 205 | ✔ | E6 (0,1× na tarifa padrão, com exceções; escrita de 5 min a 1,25×); E7 (resposta idêntica) | ◐ (R3) |
| openai-prompt-caching | 205 | ✔ | E6 (prefixo idêntico; conteúdo fixo antes, variável no fim) | ✔ |
| nguyen-2025 | 205 | ✔ (02/04/2025) | metadados | ✔ |
| lin-2022 | 210 | ✔ | E4 (817 perguntas, 38 categorias, 58% contra 94%) | ✔ |
| kalai-2025 | 210 | ✔ | metadados | ✔ |
| ganguli-2022 | 220 | ✔ | E8 (38.961 ataques; RLHF mais difícil de atacar com a escala) | ✔ |
| walsh-mohr-2011 | 220 | ✔ | E10 (dependência total da maquinaria de tradução) | ✔ |
| mcp-spec-2026 | 230, 240 | ✔ (a versão 2026-07-28 existe) | E4 de 230 (model-controlled; pessoa com poder de negar; anotações não confiáveis como MUST); E7 de 240 (confirmação, tempo-limite e log para auditoria) | ◐ (JSON-RPC só nos exemplos; R4) |
| huang-2024 | 240 | ✔ | E3 (sem feedback externo; às vezes piora) | ✔ |
| otel-genai-agent-spans | 240 | ✔ (status Development) | E4 (invoke_agent, plan, execute_tool; modelo requisitado; tokens) | ✔ |
| anthropic-agents-2024 | 240 | ✔ (autoria: a página mostra "Erik S.") | E0 (workflows × agentes; "ground truth" a cada passo; número máximo de iterações) | ✔ (R6) |
| anthropic-multiagent-2025 | 240 | ✔ (6 autores conferem) | E5 (stateful; erros se acumulam; tracing; padrões sem conteúdo) | ✔ |
| hf-agents-course | 240 | ✔ | E2 (ciclo pensar, agir e observar) | ✔ |
| fuster-2004 | 240 | ✔ (Crossref) | metadados | ✔ |

### 4.4 Conferência extra (fonte fora do projeto)

| id | Uso | Resultado |
|---|---|---|
| DeepSeek-V3 (arXiv:2412.19437) | contraprova de O1 | 671B no total, 37B ativos, pesos abertos (dez. 2024) |

**Totais:**
- 66 fontes do projeto conferidas: 17 de dados e linguagem, 22 da torre e da forja, 27 da preparação aos agentes.
- 66 evidências com número, data ou atribuição confrontadas com a fonte: 61 ✔ e 5 ◐ (Huth, ACSM, Pope, Anthropic prompt caching e JSON-RPC no MCP). Fora de `evidence`, 1 afirmação ✖ (O1).
- Nenhuma fonte inexistente ou com autoria, título ou ano errados. A única ressalva é o autor abreviado de `anthropic-agents-2024`.

### 4.5 URLs suspeitas ou instáveis (sem abrir, ou a observar)

Nenhum id de arXiv improvável: todos os ids abertos correspondem às obras indicadas, incluindo 2509.04664 (Kalai et al., 2025). URLs a observar:

| Fonte | Observação |
|---|---|
| `owasp-llm-pt-2023` (G5) | Não conferida nesta revisão. O nome do arquivo tem a grafia "Portugese", e o caminho `uploads/2024/05` não combina com o ano 2023. Provavelmente é o arquivo original, mas convém reabrir. |
| `jurafsky-martin-cap2/5/7` e `slp3-cap6/7` | A numeração dos capítulos mudou em agosto de 2026; as URLs `N.pdf` podem passar a apontar para outro capítulo. Fixar o PDF datado. |
| `mcp-spec-2026`, `otel-genai-agent-spans`, `anthropic-*`, `openai-prompt-caching` e `hf-*` | Documentação viva: abrem e conferem hoje, mas mudam sem aviso. O repositório do OTel mudou de lugar em 2026. Vale uma checagem periódica de links. |
| `google-mlcc-llm` e `google-mlcc-tuning` (`?hl=pt-br`) | Páginas traduzidas por IA, segundo o próprio Google. São aceitáveis como material de estudo, não como fonte primária. |
| `anpd-2024` | Abre uma página intermediária (R8). |
