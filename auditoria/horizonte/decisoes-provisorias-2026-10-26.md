# Decisões provisórias (26/10/2026)

O usuário pediu: "tome as decisões por mim nesse primeiro momento, depois eu analiso e evoluo". Todas as decisões abaixo podem ser revistas; cada uma diz o que foi feito e como desfazer.

## Visual em 16 bits (SNES)

| # | Decisão | Por quê | Feito | Como desfazer |
|---|---|---|---|---|
| V1 | **A direção 16 bits está aprovada** e vale para todos os mundos, não só para a vila e o mundo 1. | É a referência que o usuário deu (Super Mario World, Street Fighter II, Aladdin). | Feito: os 73 desenhos do jogo estão em 16 bits (`60h-snes.js` e `60i-snes-2-4/5-7/8-10.js`). | Desligar a opção em Ajustes; o pixel art de hoje continua intacto. |
| V2 | **O personagem fica em 32×32**, num bloco, com proporções de boneco pequeno. | Do mesmo tamanho que portas e portais; com 1,5 bloco ficaria mais alto que eles. É como o Mario pequeno do Super Mario World. | Mantido. | Fazer o personagem com 32×48 de arte (muda a altura em relação às portas). |
| V3 | **As montanhas ficam azuladas e distantes** (perspectiva aérea, como no Super Mario World). | O cáqui misturava o verde do mundo com o céu e parecia sujo. | `63-side.js`: a cor das montanhas puxa para `#5b7bb8`. | Voltar para `S.mix(th.wall, low, 0.55)`. |
| V4 | **As luzes no peito também aparecem de lado.** | O personagem quase sempre está de lado; "você se monta peça por peça" precisa ser visto durante o jogo. | `60h-snes.js`, `character()`. | Remover o ramo `else if (dir !== 'up')`. |
| V5 | **A transição de entrada (o círculo) também é em pixel.** | Era o único elemento ainda liso. | `63-side.js`, a transição em degraus. | — |
| V6 | **O 16 bits vira o visual padrão quando todos os mundos estiverem prontos.** O pixel art de hoje continua como opção em Ajustes. | Para o usuário analisar o jogo inteiro no novo visual. | Feito: `flatArt: true` em `00-core.js`. A opção em Ajustes passou a se chamar "Desenho em 16 bits (desligue para o pixel art simples)". | Pôr `flatArt: false` em `00-core.js`. |

## Lacunas S1–S8 (rascunho na planilha)

| # | Decisão | Por quê | Feito |
|---|---|---|---|
| L1 | **Fica "todos terminarem em sim"** na ponte de `exemplos-na-mesa`. | Zhao et al. 2021 descrevem o viés do rótulo mais frequente no corpo do artigo (§4, "majority label bias"). O revisor só tinha lido o resumo. | Mantido. Falta conferir a seção antes de virar jogável. |
| L2 | **Fica a motorista de aplicativo** em `bajulacao`. | A imagem é outra (nota em estrelas × histórico do pedido) e o mecanismo é outro. O barbeiro é mais fraco. | Mantido. |
| L3 | **As paradas novas** (`imagem-em-pedacos`, `foi-ia`, `escala`) só são criadas quando a lacuna virar jogável. | Uma parada exige fontes abertas na versão primária. Enquanto for rascunho, as fontes ficam listadas em `fontes`. | Adiado. |
| L4 | **Glossário:** "cadeia de pensamento" (chain of thought) e "bajulação" (sycophancy), com "sicofancia" como sinônimo. | Um termo por conceito. É o termo mais comum em português. | Aplicar quando as lacunas virarem jogáveis. Na mesma ocasião, o item `fala-interna` passa a usar "cadeia de pensamento". |
| L5 | **A frase sobre Content Credentials sai do "como é" de `foi-ia`** e vai para a parada. | O "como é" estava com seis frases. | `lacunas.json`: o campo `paraParada` guarda a frase. |
| L6 | **As lacunas continuam em rascunho.** Nenhuma vira fase jogável sem a aprovação do usuário. | Cada uma precisa de desenho, laboratório e ajustes nos vizinhos (`ajustesVizinhos`). | — |
