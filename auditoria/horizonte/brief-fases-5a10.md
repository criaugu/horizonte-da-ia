# Briefing: montar as fases dos mundos 5 a 10 (trabalho em paralelo)

Três agentes `horizonte-fases` transformam, ao mesmo tempo, os rascunhos dos mundos 5 a 10 em fases jogáveis, um par de mundos cada. Ao mesmo tempo, seis agentes de laboratório estão escrevendo os laboratórios (veja `brief-labs-5a10.md`). **Cada agente só cria os próprios arquivos; não edite arquivos de outros nem os registros comuns.**

| Agente | Mundos | Rascunhos | Revisões a aplicar | Desenhos | Glossário |
|---|---|---|---|---|---|
| F1 | 5 `neuronios`, 6 `treino` | `data/plano/neuronios.json`, `treino.json` | `auditoria/horizonte/revisao-tecnica-mundos-5-6.md`, `revisao-texto-mundos-5-6.md` | `src/game/js/60a-sprites-5-6.js` | `data/glossary-extra/mundos-5-6.json` |
| F2 | 7 `pos-treino`, 8 `uso` | `pos-treino.json`, `uso.json` | `revisao-tecnica-mundos-7-8.md`, `revisao-texto-mundos-7-8.md` | `60b-sprites-7-8.js` | `mundos-7-8.json` |
| F3 | 9 `confianca`, 10 `agentes` | `confianca.json`, `agentes.json` | `revisao-tecnica-mundos-9-10.md`, `revisao-texto-mundos-9-10.md` | `60c-sprites-9-10.js` | `mundos-9-10.json` |

## Passos
1. **Leia** o seu arquivo de agente, `auditoria/proposta-horizonte-v4-jogo.md` (§2, §5, §7), os mundos jogáveis `data/worlds/significados.json` e `atencao.json` (o formato final e o tom das correções já aplicadas), os seus rascunhos e as **duas revisões** do seu par.
2. **Aplique as revisões.** Correções técnicas marcadas como obrigatórias entram sempre. Nas de texto, aplique as propostas prontas; quando a revisão técnica e a de texto discordarem, vale a técnica no conteúdo e a de texto na forma. Quando a revisão disser "precisa de deliberação" ou "a verificar", **não invente**: mantenha o texto mais conservador e registre a pendência na sua resposta final.
   - Analogias que dependem de decisão do usuário (ex.: o crachá no mundo 10, que a §5 reserva como sinal dos personagens que são modelos): aplique a proposta do roteirista se ela passar no teste da esquina e diga isso na resposta, como decisão a confirmar.
   - Nomes das três memórias em PT: **pesos**, **mesa** e **caderno de anotações** (memória externa). Em EN, use **weights**, **desk** e **notebook** em todos os mundos (as duas revisões de texto divergiram entre desk e table: fique com *desk*). EN em inglês britânico, como os mundos já jogáveis.
3. **Monte `data/worlds/<id>.json`** no formato de `significados.json`: `layout: "side"`, `sound` (um destes: `trainingForge`, `alignmentChamber`, `inferenceLine`, `safetyPerimeter`, `agentBridge`, `semanticField`, `transformerTower`; para o mundo 5 use `transformerTower`), `piece`, `theme` (cores próprias, com bom contraste entre `sky`/`skyLow` e os objetos), `pt`/`en` com `name`, `mission`, `complete`, `chapter`, `intro[]`, `outro[]`; elementos com `id`, `type`, `sprite`, `level`, `main`, `stop`, `lab` (string), textos, `interaction`, `logic`. **Remova `spriteIdea`.** O arquivo vai em `data/worlds/<id>.json`; depois **apague o rascunho** `data/plano/<id>.json` (o mundo jogável substitui o rascunho).
4. **Laboratórios** (ids já registrados; podem ainda não estar prontos quando você terminar, e tudo bem):
   - mundo 5: `pesos`, `neuronio`, `ativacao` → `neuronUnit`; `normalizacao` → `layerNorm`;
   - mundo 6: `proximo-token` → `trainingForge`; `perda` → `lossBet`; `retropropagacao`, `otimizador` → `weightDescent`;
   - mundo 7: `preferencias`, `agradar-jurado` → `preferenceJudge`;
   - mundo 8: `janela-contexto`, `perdido-no-meio` → `contextDesk`; `geracao`, `temperatura` → `inferenceLine`; `corte-opcoes` → **sem lab**, com `labPlan` ("Temperatura: top-k e top-p", o que mexe, o que mostra; lembre que a temperatura vem antes do corte);
   - mundo 9: `guardrails`, `prompt-injection` → `inboxGuard`; `calibracao` → `calibration`;
   - mundo 10: `rag` → `agentBridge`; `permissoes` → `inboxGuard`; `ferramentas`, `ciclo-agente`, `observabilidade` → `agentLoop`.
   - Elemento sem laboratório: sem `lab`. Laboratório previsto que não está na lista: `labPlan` com `name`, `mexe`, `responde`.
5. **Desenhos**: um objeto 16 × 16 por elemento, no seu arquivo de sprites, com `HZ.pixel.add('<nome>', { pal: {...}, rows: [...] })`, no formato de `OBJECTS` em `src/game/js/60-pixel.js` (16 linhas de 16 caracteres; `tall: true` e 32 linhas só se precisar de dois blocos de altura). Nomes em inglês, minúsculos, **únicos no jogo inteiro** (confira os existentes em `60-pixel.js` e `scripts/lib.js`; prefixe com o mundo se houver risco de colisão, ex.: `w9-wall`). Silhueta legível em 1 segundo, sem depender só de cor. O personagem que representa um modelo usa o crachá de IA (§5); pessoas são pessoas.
6. **Glossário**: o teste exige pelo menos **3 termos explicados** no texto "Por dentro" (`technical.def`) de cada parada usada pelos seus mundos. Rode `npm test`: as falhas "its Inside text explains only N term(s)" dizem quais paradas faltam. Acrescente os termos no **seu** arquivo `data/glossary-extra/mundos-x-y.json` (formato `{ "terms": [ ... ] }`, como `data/glossary.json`): `id` único (confira os existentes), `source` = id de uma fonte **não-drawer** que já existe em alguma parada (ou um objeto com `title`, `url` https, `authors`, `year`, `lang`, só se você tiver conferido), `pt`/`en` com `term`, `match` (as formas exatas que aparecem no texto) e `def` (uma ou duas frases simples).
7. **Teste**: `npm test`. Falhas de outros agentes (textos de laboratório incompletos, etc.) não são suas: rode de novo depois. Não rode `npm run test:a11y`.

## Resposta final (curta)
- arquivos criados e apagados;
- correções aplicadas (contagem) e as que você **não** aplicou, com o motivo;
- decisões a confirmar com o usuário;
- pendências "a verificar".
