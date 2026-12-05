# Arquitetura do código

O jogo é construído em **um único `dist/index.html`**, sem servidor, sem CDN e sem dependências. O build (`scripts/build.js`) apenas **junta os arquivos em ordem de nome**: primeiro `src/core`, depois `src/game`. Uma subpasta é lida no lugar, na ordem dos próprios nomes, então um arquivo grande pode virar uma pasta sem mudar a ordem de carga.

## Mapa

```
src/core/js/            base compartilhada: textos (00-core), laboratórios (55 a 64), som (45), voz (46), acessibilidade
src/core/css/           estilos da base e dos laboratórios
src/game/js/
  58-glossary.js        termos técnicos e a mochila (dados)
  59-intro.js           a abertura animada
  60-*.js               arte por código (pixel e visual 16 bits)
  61-engine.js          o motor do mapa (interface comum aos motores)
  62-game/              o controlador do jogo, em partes (ver abaixo)
  63-side/              o motor da fase lateral, em partes (ver abaixo)
  64-stage.js           escolhe o motor (mapa ou fase lateral)
src/game/markup/        a página, em partes (uma por tela ou janela), juntas em ordem de nome
src/game/css/50-game/   os estilos do jogo, em partes (uma por tela ou recurso)
data/ui/<idioma>.json   textos da interface compartilhados (base, laboratórios)
data/ui/game/           textos das telas do jogo, um arquivo por área e idioma: <área>.<idioma>.json
data/ui/labs/           textos de cada laboratório: <lab>.<idioma>.json
publicar/               arquivos que vão ao lado da página no servidor (og.png, robots.txt, .htaccess)
```

## Como as partes se falam

**Controlador (`62-game/`).** Antes era um bloco único de 1.172 linhas. Agora são arquivos que dividem um objeto, `HZ.gc`: **só o que mais de um arquivo usa mora nele** (estado como `worldId`, `progress`, `profile`, e as funções chamadas entre telas, como `G.openElement` ou `G.showReward`). O resto continua privado dentro do arquivo. Dentro de cada arquivo o objeto se chama `G`.

| Arquivo | Responsabilidade |
|---|---|
| `00-state.js` | estado compartilhado (mundos, perfil, progresso) e funções auxiliares |
| `10-static-text.js` | textos estáticos (`data-i18n`) e troca de idioma |
| `20-home.js` | telas, barra superior, tela inicial e perfil (uma pergunta por tela) |
| `24-welcome.js` | boas-vindas e abertura |
| `30-worlds.js` | entrar e sair dos mundos |
| `32-story.js` | narrativa de cada capítulo |
| `34-journey.js` | a jornada em ordem, um passo de cada vez |
| `36-continue.js` | o elemento ao lado e o botão "Continuar" |
| `40-element-window.js` | a janela do elemento (como se fosse, como é, onde para, laboratório) |
| `42-card-width.js` | a janela cresce até a borda esquerda sem tampar o logotipo |
| `44-rewards.js` | ganhar uma peça e o final |
| `50-modals.js` | painéis e janelas (abrir, fechar, devolver o foco) |
| `52-quick-trail.js` | a trilha rápida ("Sem tempo pra jogar? Vem aqui.") |
| `54-backpack.js` | a mochila de termos |
| `60-input.js` | botões, teclado e toque |
| `90-boot.js` | inicialização e a interface pública `HZ.game` (usada pelos testes) |

**Fase lateral (`63-side/`).** Mesma ideia, com o objeto `HZ.side`: `00-state.js` (canvas, nível, jogador, câmera), `10-level.js` (o nível a partir da ordem dos elementos, movimento), `20-effects.js` (faíscas), `30-drawing.js` (laço de quadros e cena simples), `40-scenery.js` (cenário 16 bits e itens) e `90-api.js` (a interface `HZ.sideEngine`).

## Camadas de conteúdo e extras

- `data/simple/`: textos em linguagem simples (`worlds/`, `stops/`, `glossary/`), juntados pelo `lib.js` em cada elemento, parada e termo (`.simple`). `HZ.tx` troca o texto quando o estilo é Simples e cai no Padrão se faltar. Validado em `validateSimple` (mesmos campos e mesmo formato do original, PT e EN).
- `data/referencias/`: instantâneos datados das duas trilhas e o mapeamento parada → tópicos; `validateTracks` confere cada referência. O bloco aparece em `62-game/46-trails.js`.
- `57-measure.js`: Microsoft Clarity, só no site publicado e após permissão.

## Regras para evoluir

1. **Novo recurso de tela**: crie um arquivo `NN-nome.js` na pasta do controlador, com o número que define o lugar na carga. Use `G.nome = function nome() {...}` só para o que outro arquivo precisa chamar; o resto fica local.
2. **Não execute nada no carregamento** que dependa de outro arquivo. Só `90-boot.js` liga as coisas, depois de todos carregados.
3. **Texto de interface** vai em `data/ui/game/<área>.pt.json` e `.en.json`, com as **mesmas chaves** nos dois idiomas (o teste de fumaça confere). Uma chave só pode existir uma vez.
4. **Estilos** ficam no arquivo de `css/50-game/` da tela correspondente; a ordem dos arquivos é a ordem da cascata.
5. **Marcação** fica em `markup/`. O `<div id="hg-app">` abre em `00-header.html` e fecha em `99-end.html`: as partes do meio são blocos completos.
6. Rode `npm test` e `npm run test:a11y` (também `-- --mobile`) antes de publicar.

## Como foi feita a divisão (e por que é segura)

A divisão do `62-game.js` e do `63-side.js` foi feita por uma ferramenta de análise de escopo, não à mão: cada referência a uma variável ou função de nível superior foi reescrita para `G.nome` apenas quando usada por mais de um arquivo. Depois da divisão, os conjuntos de globais do código antes e depois são idênticos, o teste de fumaça (5.873 verificações) e o teste de acessibilidade (223 verificações, 0 violações do axe) passam como antes. As partes de marcação e CSS foram cortadas por linha, com verificação de que juntá-las reproduz o arquivo original sem diferença.
