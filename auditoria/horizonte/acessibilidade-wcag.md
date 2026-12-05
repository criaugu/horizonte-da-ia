# Acessibilidade e som — O Horizonte da IA

**Data:** 19/10/2026 · **Referência:** WCAG 2.2, níveis A e AA (W3C, 2023) · **Escopo:** a jornada (`src/journey/`). O modo Atlas (`src/viewer.html`, legado de "O Corpo da IA") foi verificado apenas onde se conecta à jornada; ver §6.

## 1. Resumo

| | Resultado |
|---|---|
| Verificação automática (axe-core 4.10.2, regras WCAG 2.0/2.1/2.2 A+AA) | **0 violações** em 4 telas (intro, jornada com cartão aberto, mapa, portal com laboratório), em desktop (1366 px) e celular (390 px) |
| Roteiro de teclado e som no Chrome (17 verificações) | **17/17** em desktop e celular |
| Teste estático (`npm test`) | 1722 verificações, 0 falhas, incluindo contraste dos tokens e regras de som |
| Leitores de tela reais (NVDA, JAWS, VoiceOver, TalkBack) | **Não testado**; pendente (§6) |

Falhas encontradas e corrigidas nesta rodada:

| Critério | Falha | Correção |
|---|---|---|
| 2.4.1 Ignorar blocos | O link "Pular para o conteúdo" mudava o endereço para `#hz-main`, que o roteador lia como "tela inicial": quem usava teclado era **devolvido ao início** | O link agora só move o foco (para o guia na jornada e para o conteúdo na intro) e não toca na rota |
| 1.4.11 Contraste de não texto | Bordas de botões, campos e capítulos tinham entre 1,4:1 e 2,2:1 | Novo token `--hz-edge` com 5,1:1 (3,9:1 no pior caso, painel sobre pixel branco da cena) |
| 4.1.2 Nome, função, valor | Botões de região **focáveis dentro de uma imagem** (`role="img"`): invisíveis ao leitor de tela, mas o Tab passava por eles | Camada de rótulos tirada da imagem; rótulos viraram atalho de mouse (`tabindex="-1"`, `aria-hidden`), com equivalentes por teclado na faixa de capítulos e no mapa |
| 1.1.1 Conteúdo não textual | Na tela inicial, a cena 3D ao fundo ficava sem texto alternativo | Rótulo e descrição do mirante preenchidos também na intro e na troca de idioma |
| 4.1.2 | O botão "Pausar" mudava o rótulo **e** o `aria-pressed`, gerando anúncio contraditório | Rótulo fixo; o estado fica só em `aria-pressed` (mesmo padrão no botão Som) |
| 2.4.3 Ordem do foco | Ao fechar o mapa com Esc, o foco se perdia | O foco volta ao botão que abriu o mapa |
| 2.1.4 Atalhos | As setas sequestravam a rolagem do guia e do painel, e não havia como desligá-las | Dentro dos painéis, ↑/↓ rolam; preferência "Avançar e voltar com as setas" pode ser desligada |
| 1.3.1 / 2.4.6 | Sem `h1` durante a jornada; Voltar/Continuar fora de região de navegação | `h1` da página; `<header>`, `<main>` (intro e guia) e `<nav>` nomeados |
| 3.1.2 Idioma das partes | Títulos de fontes em inglês dentro da página em português | `lang` por fonte; aviso "abre em nova aba" no nome do link |
| 2.5.8 Tamanho do alvo | Botões textuais com menos de 24 px de altura | Mínimo de 24 × 24 px em todo controle isolado |

## 2. Som

### 2.1 Princípios

1. **Opcional e desligado por padrão.** Nada toca até a pessoa ligar o som, e ele nunca volta ligado sozinho numa nova visita (WCAG 1.4.2; regra de autoplay dos navegadores).
2. **Nunca é o único portador de informação.** Todo som repete algo que já está na tela e no texto (1.1.1, 1.3.3). Quem não ouve não perde nada.
3. **Controles separados:** ambiente de cada cena, sons de navegação e interações, e volume, na intro e no painel "Acessibilidade e som". Para quem usa leitor de tela, a recomendação é manter só os sons de navegação.
4. **Sem arquivos de áudio.** Tudo é sintetizado com a Web Audio API, então a página continua abrindo sem internet. Numa aba oculta, o áudio é suspenso.
5. **Sem estética de alarme.** Há compressor no final da cadeia para que sons simultâneos nunca estourem.

### 2.2 Ambiente por cena (proposta §11)

| Cena | Textura | O que o som espelha |
|---|---|---|
| Mirante / Horizonte | vento largo, grave | escala e distância |
| Nascente dos dados | névoa difusa de ruído filtrado | dados brutos, amplos e misturados |
| Portal de segmentação | grupos de 3 a 6 cortes secos | a frase sendo cortada em pedaços |
| Campo de significados | pontos agudos espalhados no estéreo | pontos que acendem no campo |
| Torre Transformer | tons breves que cruzam de um lado ao outro | feixes de atenção procurando posições |
| Forja do aprendizado | pulso que sobe à direita e volta descendo à esquerda | ida (previsão) e retorno (correção) |
| Câmara de preparação | coro suave e lento | ajuste fino, sem pressa |
| Linha de inferência | um tique por vez, em ritmo constante | um token por vez |
| Perímetro de segurança | sinais curtos e secos, sem eco | inspeção, sem alarme |
| Ponte dos agentes | duas notas de ação e uma de retorno | agir → observar |

Quando o movimento é pausado, os eventos da cena também param; fica só o fundo, baixo.

### 2.3 Sons de navegação e de interação

Seguem a gramática espacial da proposta (§5): **avançar sobe e vem da direita** (à frente), **voltar desce e vem da esquerda** (atrás) e o cartão soa do lado em que aparece. Há também sons para chegar a um capítulo, para o limite da rota (que o leitor de tela anuncia como "começo" ou "fim da jornada"), para abrir e fechar o mapa e para ligar e desligar opções.

Nos laboratórios:
- **Portal:** cada pedaço da frase vira um clique com altura própria, e os pedaços de reserva em bytes soam mais ásperos.
- **Inferência:** a temperatura gera um acorde em que cada nota tem o volume da probabilidade do seu candidato. Em temperatura baixa soa uma nota clara; em temperatura alta, um aglomerado. É o mesmo que as barras mostram.

## 3. Matriz WCAG 2.2 (A e AA)

Legenda: **Atende** (verificado) · **Atende\*** (por construção, sem teste específico) · **Parcial** · **N/A**.

| Critério | Nível | Situação | Como |
|---|---|---|---|
| 1.1.1 Conteúdo não textual | A | Atende | Cena 3D com `role="img"`, rótulo e descrição (`phenomenon`) sempre no DOM; marcas de forma com `aria-hidden` e texto ao lado |
| 1.2.1–1.2.5 Mídia | A/AA | N/A | Não há áudio ou vídeo gravado; o som sintetizado é redundante (§2) |
| 1.3.1 Informações e relações | A | Atende | Cabeçalhos, listas, `fieldset`/`legend`, `dl` no glossário, regiões nomeadas |
| 1.3.2 Sequência significativa | A | Atende | Ordem do DOM igual à ordem visual (ver ordem de tabulação no relatório do teste) |
| 1.3.3 Características sensoriais | A | Atende | Nenhuma instrução depende de cor, posição ou som |
| 1.3.4 Orientação | AA | Atende\* | Sem trava de orientação; testado em retrato (390 × 844) |
| 1.3.5 Propósito da entrada | AA | N/A | Não há campos de dados pessoais |
| 1.4.1 Uso de cor | A | Atende | Dimensões com forma (círculo, losango, quadrado) e nome; acesso às fontes com símbolo e texto |
| 1.4.2 Controle de áudio | A | Atende | Som desligado por padrão, liga e desliga, volume próprio |
| 1.4.3 Contraste (mínimo) | AA | Atende | Textos de 5,7:1 a 12:1 no pior caso (painel sobre pixel branco); o axe deixa casos "incompletos" porque o fundo é translúcido sobre o canvas, e o cálculo manual cobre o pior caso |
| 1.4.4 Redimensionar texto | AA | Atende\* | Opção "texto maior" e zoom do navegador sem bloqueio; falta testar 200% |
| 1.4.5 Imagens de texto | AA | Atende | Nenhum texto essencial é imagem; textos no canvas são decorativos e repetidos no DOM |
| 1.4.10 Refluxo | AA | Parcial | Testado em 390 px; falta conferir 320 px |
| 1.4.11 Contraste de não texto | AA | Atende | Bordas de controle com 3,9:1 no pior caso; foco com 13,7:1 |
| 1.4.12 Espaçamento de texto | AA | Atende\* | Alturas fixas trocadas por mínimas; falta teste com o bookmarklet de espaçamento |
| 1.4.13 Conteúdo em foco ou hover | AA | Atende | A jornada não abre conteúdo em hover além do `title` nativo |
| 2.1.1 Teclado | A | Atende | Tudo é operável por teclado; as alternativas aos gestos são botões |
| 2.1.2 Sem armadilha de teclado | A | Atende | O diálogo nativo fecha com Esc; o Tab percorre e sai da página |
| 2.1.4 Atalhos de teclado | A | Atende | Só setas e Page Up/Down (não são caracteres), e podem ser desligadas |
| 2.2.1 Tempo ajustável | A | N/A | Não há limite de tempo |
| 2.2.2 Pausar, parar, ocultar | A | Atende | Botão "Pausar movimento", movimento reduzido e modo texto |
| 2.3.1 Três flashes | A | Atende\* | A única transição é um esmaecimento de 120 a 360 ms, sem piscar |
| 2.4.1 Ignorar blocos | A | Atende | Link de pular corrigido (§1) e regiões |
| 2.4.2 Título da página | A | Atende | O título muda com a cena |
| 2.4.3 Ordem do foco | A | Atende | Foco vai ao título do cartão ao abrir e volta ao abridor ao fechar mapa e cartão |
| 2.4.4 Propósito do link | A | Atende | Links com o título da fonte e aviso de nova aba |
| 2.4.5 Várias formas | AA | Atende | Voltar/Continuar, faixa de capítulos, mapa, lista de paradas e URL direta |
| 2.4.6 Cabeçalhos e rótulos | AA | Atende | — |
| 2.4.7 Foco visível | AA | Atende | Contorno amarelo de 3 px com halo escuro |
| 2.4.11 Foco não oculto (mínimo) | AA | Atende\* | `scroll-padding` nos painéis; as barras fixas não cobrem o foco nos testes |
| 2.5.1 Gestos de ponteiro | A | Atende | Deslizar e rolar têm botões equivalentes |
| 2.5.2 Cancelamento de ponteiro | A | Atende | Ações no `click` (soltar) |
| 2.5.3 Rótulo no nome | A | Atende | O nome acessível contém o texto visível (por exemplo, "Capítulo 3: …" para o botão "3") |
| 2.5.4 Atuação por movimento | A | N/A | — |
| 2.5.7 Movimentos de arrastar | AA | Atende | A jornada não exige arrastar; o controle de temperatura também aceita setas |
| 2.5.8 Tamanho do alvo (mínimo) | AA | Atende | Todos os controles da ordem de tabulação com 24 × 24 px ou mais (verificado) |
| 3.1.1 Idioma da página | A | Atende | `lang` muda com PT/EN |
| 3.1.2 Idioma das partes | AA | Atende | Botões PT/EN e fontes em outro idioma marcados |
| 3.2.1 / 3.2.2 Em foco e em entrada | A | Atende | Mudar o idioma ou o nível não muda de cena |
| 3.2.3 / 3.2.4 Consistência | AA | Atende | Mesmo HUD em todas as cenas |
| 3.2.6 Ajuda consistente | A | Atende | Ajuda de teclado sempre no mesmo painel |
| 3.3.1–3.3.4 Erros de entrada | A/AA | N/A | O único campo (frase do portal) não tem erro possível |
| 3.3.7 / 3.3.8 | A/AA | N/A | Não há formulários nem autenticação |
| 4.1.2 Nome, função, valor | A | Atende | Botões de alternância com `aria-pressed`, `aria-expanded`/`aria-controls`, `aria-current` na rota, `aria-valuetext` nos controles deslizantes |
| 4.1.3 Mensagens de status | AA | Atende | Região viva anuncia a chegada à cena (com a pergunta), a abertura do cartão, o limite da rota, o som ligado/desligado e os resultados dos laboratórios |

Além do mínimo AA:
- suporte a `prefers-reduced-motion`, `prefers-contrast: more` e `forced-colors` (Alto Contraste do Windows), mantendo as formas das dimensões e o foco;
- modo texto sem a cena 3D;
- versão completa sem WebGL.

## 4. Como verificar

```
npm test            build + 1722 verificações estáticas (inclui contraste dos tokens e regras de som)
npm run test:a11y   Chrome headless: teclado real, som, mapa, setas e axe-core em 4 telas
npm run test:a11y -- --mobile
```

O relatório do `test:a11y` vai para `auditoria/horizonte/a11y-run/results.json`, com a ordem de tabulação completa. O `axe-core` fica em `vendor/dev/` e é usado só no teste: nunca entra no `dist`.

### Roteiro manual (leitor de tela)

1. **NVDA + Firefox** e **JAWS + Chrome** no Windows: Tab desde o topo → "Pular para o conteúdo" → ouvir pergunta e descrição → Continuar com Enter e com setas → abrir uma parada → "Mostrar resposta" → Esc → mapa → Esc.
2. **VoiceOver** no macOS/iOS e **TalkBack** no Android: o mesmo percurso por gestos de deslizar, conferindo se os anúncios da região viva não se sobrepõem à leitura.
3. **Com som ligado e leitor de tela ativo:** confirmar que o ambiente desligado deixa a fala limpa e que os sons de navegação não mascaram o anúncio.
4. **Zoom de 200% e 400%** (320 px) e bookmarklet de espaçamento de texto (1.4.12).

## 5. Decisões

- **Rótulos 3D só para mouse.** Manter botões dentro da cena exigiria tirar o `role="img"` e duplicaria a navegação para o leitor de tela. A faixa de capítulos e o mapa são o caminho acessível para o mesmo destino.
- **Setas ligadas por padrão, desligáveis.** São atalho de navegação, não de caractere; desligá-las atende quem usa tecnologia assistiva que também usa as setas.
- **Som nunca restaurado ligado.** Mesmo que a pessoa o tenha ligado na visita anterior, uma página que começa a fazer barulho surpreende e fere o 1.4.2.

## 6. Pendências e riscos

1. **Testes com leitores de tela e com pessoas com deficiência:** não foram feitos. A conformidade acima é técnica; só um teste com usuários mostra se a jornada é compreensível.
2. **Atlas legado (`src/viewer.html`):** os pontos do corpo são `<button>` com nome. Ainda assim, ele não foi auditado como a jornada. Pontos a verificar:
   - a prévia que abre ao passar o mouse na régua (1.4.13);
   - a rotação do corpo só por arrasto (2.5.7), embora haja zoom por botões e giro automático;
   - o contraste do tema claro.
3. **Google Fonts no atlas:** o `@import` envia o IP de quem visita a terceiros. Isso é tema de LGPD, não de WCAG; a recomendação é hospedar as fontes em `vendor/`.
4. **eMAG 3.1** (Modelo de Acessibilidade em Governo Eletrônico): o mapeamento item a item ainda não foi feito. O eMAG se baseia na WCAG 2.0, coberta pela matriz acima, mas tem recomendações próprias, como atalhos de teclado padronizados para conteúdo, menu e busca, e barra de acessibilidade. A Portaria SLTI/MP nº 3/2007 tornou o eMAG obrigatório nos sítios do governo federal [conferir vigência e atos posteriores]. Se o produto for publicado em domínio gov.br, esse mapeamento precisa ser feito antes da publicação.
5. **Testes de refluxo em 320 px, zoom de 200% e espaçamento de texto** ainda não foram feitos (§3).

## Contraste: revisão de 26/10/2026 (visual 16 bits)
- O axe (`npm run test:a11y`) reprova só o contraste que consegue medir. O texto sobre degradê, imagem ou camada translúcida fica como "incompleto". O teste agora lista esses casos no fim ("contraste que o axe não mediu").
- Foram conferidos à mão contra o ponto mais claro de cada fundo:
  - degradês das telas (`#1b2440` e `#22305a`): ink de 10,5 a 12,5:1, ink-dim de 7,6 a 9:1, muted de 5 a 6:1, primary de 9,9 a 11,8:1. As bordas dos controles (`--hz-edge`) ficam entre 3,4 e 4,1:1.
  - fundo animado da tela inicial: o cenário fica a 32% e, por cima, o cartão a 80% (`rgba(8,12,26,.8)`) com desfoque. Mesmo sob o pixel mais claro do cenário (uma nuvem), o fundo efetivo fica perto de `#1b1b27`.
  - barra do mundo (`.hg-top`): degradê de 94% a 88% de escuro sob o nome e a missão.
  - botão "Aperte E": fundo sólido `--hz-panel-solid`, com borda `--hz-primary`.
- Estrutura:
  - um `header` (banner) com o nome do projeto em todas as telas antes do jogo;
  - um `main` visível por vez;
  - o `footer` (contentinfo) com o crédito;
  - o link de pular conteúdo segue a tela visível.
  - na tela inicial, um `h1` e um `h2` "Como funciona";
  - o menu Opções segue o padrão de disclosure: o foco fica no botão, e o Tab entra no menu.
- Nos testes, a narração toca com volume 0 e o Chrome roda com `--mute-audio`, para que os testes nunca falem pelos alto-falantes.
