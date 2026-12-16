# A gaveta

O que saiu do produto, mas continua consultável pela equipe. **Nada daqui é carregado na página do jogo** (`dist/index.html`).

| Pasta | O que é |
|---|---|
| `corpo-da-ia/viewer.html` | o atlas 3D do corpo humano (projeto "O Corpo da IA") |
| `corpo-da-ia/analogias.csv` | planilha de todos os verbetes, com o lado da anatomia; gerada por `npm run export` |
| `jornada-v1/src-journey/` | a jornada cósmica 3D da proposta v1 (cenas, mapa, cartão, controlador) |
| `jornada-v1/vendor/` | Three.js e i18next, usados só pelo atlas e pela jornada antiga |

Os textos de anatomia, as posições no corpo e as fontes de biologia continuam em `data/items/*.json`. Eles servem ao backend (validação, exportação) e não vão para o front.

A jornada antiga **não roda mais sozinha**: os módulos que ela compartilhava (laboratórios, som, textos) foram para `src/core/` e passaram a servir ao jogo. A gaveta fica como referência, não como produto.

Decisão de 19/10/2026 (proposta interna do jogo, fora do repositório).
