# Briefing: protótipo 16 bits (vila + mundo 1)

**Pedido do usuário (26/10/2026):** "implemente também a proposta 2d". A primeira versão foi um 2D vetorial liso (desenhos de `HZ.flat`). O usuário corrigiu: **"Não é bem duas dimensões que quero, é como no Mario, mas com curvas melhores… como no Street Fighter, no Aladdin, aqueles jogos de Super Nintendo"**, e citou o Super Mario World como referência.

Ou seja: **continua pixel art, mas no padrão de 16 bits do SNES**, não o 8 bits de 16×16 que temos hoje.

## O que define o 16 bits (o que precisamos ter)
- **Resolução:** o dobro de pixels por bloco. Cada bloco do jogo tem 32×32 pixels de arte, no mesmo tamanho de tela de hoje. As curvas saem em degraus finos ("curvas melhores").
- **Volume:** cada cor tem uma rampa de 3 a 4 tons (sombra, base, luz e brilho), e a luz vem sempre do alto à esquerda. Nada de cor chapada em área grande.
- **Contorno seletivo:** contorno escuro, mas na cor da sombra do próprio objeto, e não preto puro. O lado da luz pode ficar mais claro.
- **Pontilhado (dithering):** em transições e degradês grandes, com moderação.
- **Cenário com textura:**
  - céu em faixas horizontais de cor, como os degradês de HDMA do SNES;
  - nuvens arredondadas com sombra;
  - morros com luz e sombra e manchas de vegetação;
  - chão em ladrilhos de 32×32 com borda de grama (tufos e brilho) e terra com pedrinhas e camadas;
  - as camadas em paralaxe continuam.
- **Personagem:** 32×32 de arte no mesmo bloco, ou 32 de largura × 48 de altura se precisar de mais detalhe (diga qual escolheu e por quê). Rosto legível, cabelo com volume, roupa com dobras de sombra, caminhada de pelo menos 2 quadros.
- **Selos** (✓, cadeado, número, +, seta): também em pixel art de 16 bits, com contorno e brilho.

## Como já está montado (motor)
- A preferência `flatArt` ("Desenho 16 bits (protótipo: vila e mundo 1)") vale só para `vila` e `dados` (`FLAT_WORLDS` em `63-side.js`).
- Com ela ligada, `draw()` pinta a cena numa tela pequena de 2 pixels de arte por pixel antigo (`scene(lw, lh, 2)`, então `n = 32`) e amplia sem suavizar.
- Hoje os objetos e o personagem vêm de `HZ.flat` (vetor), reduzidos com suavização. **Isso é o que deve ser trocado:** o resultado parece vetor pixelado.
- O cenário (`flatScene`, `hills`) e os selos (`mark`) estão no motor. Ajuste-os para o padrão acima: faixas de céu, chão em ladrilhos com textura, morros sombreados. Pinte em pixels inteiros dessa tela pequena (sem suavização).

## Como fazer
- Arquivo novo `src/game/js/60h-snes.js` com `HZ.snes = { object(name, state), character(index, dir, frame, pieces), tile(kind, theme, variant), has(name) }`.
  - Pixel art por código: linhas de 32 caracteres e uma paleta com rampas, como em `60-pixel.js`, mas em 32×32.
  - O personagem usa template com troca de paleta (os 8 PRESETS; cabelos short/afro/long/bald/bun; óculos; robô) e os estágios de `pieces` (partícula, nuvem de pontos, silhueta lilás, cores por parte; veja `character()` em 60-pixel.js).
  - Os canvases são de 32×32, sem a marca `flat`, para que `put` desenhe sem suavizar.
- No motor, `art()` passa a devolver `HZ.snes` com `flatArt` ligado. Um nome sem desenho 16 bits cai em `HZ.pixel.object` ampliado 2×, sem suavizar.
- `60g-flat.js` (o vetor) deixa de ser usado no jogo. Pode ficar como referência de forma ou ser apagado (diga qual).
- Os objetos do protótipo:
  - vila: `sign`, `portal` (open/locked/building/fechado, com o estado pela forma), `horizon`;
  - mundo 1: `door`, `scroll`, `media`, `megaphone`, `bot`, `exam`, `blurred-photo`, `sieve`.
  - Sempre o MESMO objeto e as mesmas cores-base do pixel art atual (critério 0 também no desenho).

## Regras
- Tudo por código: nada de imagens, CDN ou fontes.
- Contraste contra o céu e o chão de cada tema. O estado nunca é mostrado só por cor.
- `npm test` e `npm run test:a11y` passam.
- Capturas em `auditoria/horizonte/2d/capturas/` (o script `capturas.js` já existe; ajuste os nomes para `-16bits`).
