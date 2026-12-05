# Relatório técnico — Fase 0 (conclusão) e Fase 1 (protótipo vertical)

Frente técnica G6 · 18 de outubro de 2026 · referência: `auditoria/proposta-horizonte-da-ia.md` (§2.3, §5, §6, §7, §9, §10, §12, §14, §16, §17)

## 1. Resumo

`dist/index.html` agora abre na **jornada O Horizonte da IA**. É um mundo 3D em primeira pessoa, montado a partir de `data/experience.json` e das 25 paradas de `data/stops/`. O corpo continua disponível, sem regressão, como **modo Atlas** (`#/atlas/body`).

- **Cenas completas:** três cenas têm visual próprio (mirante, portal de segmentação e linha de inferência), além do horizonte reenquadrado, que reaproveita o mirante com os nomes das regiões.
- **Demais cenas:** as outras 7 são navegáveis com um visual genérico que já mostra o mecanismo da etapa.
- **Sem WebGL:** tudo funciona em modo texto.
- **Verificação:** `npm run validate` termina com 0 erros, `npm run build` conclui e `npm test` passa 1560 verificações sem falha.

## 2. Arquivos

### Criados

| Arquivo | Papel |
|---|---|
| `src/journey/markup.html` | Estrutura da página: tela inicial, HUD, painel-guia, cartão, mapa de capítulos (`<dialog>`), atlas em texto e região `aria-live`. |
| `src/journey/css/10-tokens.css` | Tokens de cor e fonte: paleta funcional da §6.3 e marcas de dimensão. |
| `src/journey/css/20-layout.css` | Palco, tela inicial, HUD, guia, barra de navegação, rótulos projetados e cenário 2D de fallback. |
| `src/journey/css/30-card.css` | Cartão de conceito, laboratórios, mapa e atlas em texto. |
| `src/journey/js/00-core.js` | Namespace `HZ`, acesso aos dados, preferências, `HZ.t` (textos de interface), barramento de eventos. Não acessa o DOM ao carregar. |
| `src/journey/js/01-dom.js` | Utilitários de DOM. Todo texto entra por `textContent`, nunca por `innerHTML`. |
| `src/journey/js/10-state.js` | Estados explícitos: INTRO, JOURNEY_SCENE, CONCEPT_DETAIL, ATLAS_BODY e PAUSED. |
| `src/journey/js/20-router.js` | Rotas por hash, com `parse` e `format` puros. |
| `src/journey/js/30-toy-tokenizer.js` | BPE de brinquedo com 94 regras fixas de junção e fallback para bytes. |
| `src/journey/js/35-sampling.js` | Softmax com temperatura, sorteio e porcentagens que somam 100. |
| `src/journey/js/40-gfx.js` | Detecção de WebGL, paleta, registro de recursos compartilhados, sprites de texto e `HZ.registerVisual`. |
| `src/journey/js/43-world.js` | Renderer único, ambiente, rota com partículas, gerenciador de cenas, câmera e descarte. |
| `src/journey/js/50-landmarks.js` | Forma de cada região vista de longe; cada forma mostra o mecanismo da etapa. |
| `src/journey/js/51-vantage.js` | Mirante e horizonte reenquadrado: rótulos DOM projetados sobre as regiões. |
| `src/journey/js/52-token-gate.js` | Cena completa do portal de segmentação. |
| `src/journey/js/53-inference-line.js` | Cena completa da linha de inferência. |
| `src/journey/js/54-generic.js` | Visual genérico das 7 cenas restantes. |
| `src/journey/js/55-labs.js` | Interações em DOM (editor de frase, temperatura, recapitulação final), com o estado em `HZ.labState`. |
| `src/journey/js/61-card.js` | Cartão de conceito (parada ou verbete). |
| `src/journey/js/62-map.js` | Mapa dos capítulos com as três dimensões. |
| `src/journey/js/70-atlas-bridge.js` | Entrada e saída do atlas e atlas em texto sem WebGL. |
| `src/journey/js/99-app.js` | Controlador: rotas, HUD, entrada (botões, setas, rolagem, toque), preferências e carregamento. |
| `scripts/smoke-test.js` | Teste de fumaça (§14.7), em Node puro, sem dependências. |
| `auditoria/horizonte/relatorio-tecnico.md` | Este relatório. |

### Alterados

| Arquivo | Mudança |
|---|---|
| `scripts/build.js` | Injeta `SCALES`, `EXPERIENCE` e `STOPS`, sem o campo interno `_file`, além de `LAYERS`, `ITEMS_META`, `AUX_ITEMS_META` e `I18N_RESOURCES`. Concatena `src/journey/{css,js}` em ordem de nome e insere o markup. A substituição usa funções, para que padrões como `$&` dentro dos dados não sejam expandidos. Escapa `</` no JSON embutido e recusa um placeholder ausente. Imprime o total de paradas escritas. `validateJourney` não foi alterado nem afrouxado. |
| `src/viewer.html` | Edições cirúrgicas, sem reescrever o atlas (detalhes abaixo). |
| `data/ui/pt.json`, `data/ui/en.json` | 149 chaves novas com prefixo `hz`, as mesmas nas duas línguas. `hzDemoInference` é um objeto com o vocabulário e as pontuações ilustrativas da demonstração. |
| `data/experience.json` | Somente valores `camera` (detalhes abaixo). |
| `package.json` | Novo script `"test": "node scripts/build.js && node scripts/smoke-test.js"` e descrição atualizada. |
| `README.md` | Estrutura (`experience.json`, `stops/`, `src/journey/`), `npm test` e rotas. |

Mudanças em `src/viewer.html`:

- os elementos do atlas ficam dentro de `<div id="atlas-root" hidden>`;
- os dados vão para um bloco `<script>` próprio, com os novos placeholders;
- o script do atlas foi envolvido em `function HZ_initAtlas()`, chamada só na primeira visita ao atlas. Ela devolve uma API com `setLang`, `setLevel`, `openConcept`, `pause` e `resume`;
- `animate()` pode ser pausado;
- três ganchos opcionais avisam a jornada: `HZ_onAtlasConcept` (em `openPanel` e `closePanel`) e `HZ_onAtlasPrefs` (troca de idioma ou de nível);
- o cabeçalho do atlas ganhou o botão "← Jornada".

Mudanças de câmera em `data/experience.json`. Nenhum texto foi tocado: o script que fez a troca confirmou que o JSON sem `camera` ficou idêntico.

- As cenas de 1 a 9 ficam numa curva suave. O x de cada região é `round(16·sin(0,8·capítulo))`, ou seja 11, 16, 11, −1, −12, −16, −10, 2 e 13; z e altura não mudaram.
- O mirante e o horizonte reenquadrado ficam em `position [0, 40, 50]`, `lookAt [0, 0, -200]`.
- Motivo: em linha reta, as regiões se empilhavam no mesmo ponto da tela vistas do mirante. Na curva, a próxima região aparece de lado, à frente, e o fluxo de luz leva até ela.

## 3. Decisões

### Dados e build

- **Fonte única.** Textos de cena e parada vêm de `EXPERIENCE` e `STOPS`; os dos verbetes, de `I18N_RESOURCES`; os de interface, de `data/ui/*.json`. O teste de fumaça falha se algum texto de conteúdo com 24 caracteres ou mais (títulos a partir de 10) aparecer em `src/journey/js`, no markup ou no modelo `viewer.html`. Também confere que cada `phenomenon` de cena e cada `limit` de parada aparece uma única vez no dist.
- **Parada ausente.** A jornada aceita qualquer subconjunto de paradas. Se uma parada ainda não existe, a lista da cena mostra "Parada em produção" e um aviso com a contagem; a cena continua com pergunta, mensagem e descrição. Testei com 21 e com 0 paradas numa cópia do projeto: build, teste de fumaça e navegação sem erro.

### Estados e rotas

- O estado é o resumo que o resto do código usa: `data-state` no DOM e o laço de renderização reagem a ele.
- PAUSED guarda o estado a que deve voltar. Navegar enquanto está pausado continua possível, com cortes secos.
- Avançar adiciona uma entrada ao histórico (`location.hash`). Mudanças internas do atlas substituem a entrada atual (`location.replace`).
- `pushState` foi evitado porque falha em `file://` em alguns navegadores.
- Parâmetros que não são slug, ids desconhecidos ou paradas de outra cena são descartados.

### Rota linear e níveis

- A rota é uma sequência de passos: a visão geral de cada cena e, em seguida, cada parada existente. É isso que "Passo 5 de 35" conta.
- No nível Essencial, as paradas com `essential: false` saem da rota, mas continuam na lista da cena com a marca "aprofundamento".
- A troca de nível ou de idioma não muda a rota nem o conceito aberto.
- O topo do HUD mostra o capítulo ("2 de 10"); o capítulo 0 aparece como "Ponto de partida".

### Primeira pessoa e câmera

- A câmera fica sempre na altura dos olhos (y = 1,7) em cada região, com `up` fixo, ou seja, sem rolagem: o horizonte não inclina.
- Entre cenas, a câmera se desloca suavemente olhando para a frente e dá um pequeno salto por cima das estruturas.
- Saltos muito longos, movimento reduzido ou pausa viram corte com esmaecimento (sem esmaecimento quando está pausado).
- Quando o guia ou o cartão cobre parte da tela, o centro da projeção vai para a área livre (`setViewOffset`). O enquadramento recua a câmera até o conteúdo da cena caber, o que vale também para celular em retrato.

### Gramática visual (§5 e §6)

- Estruturas fixas são volumes translúcidos com arestas nítidas; o que se move são os fluxos.
- A rota é uma linha fixa no chão com partículas indo "para a frente" (−z). A cor das partículas muda conforme a função da região por onde passam.
- Cada forma de região mostra um mecanismo, sem astros decorativos:
  - na nascente dos dados, três tipos de fonte e um anel de filtro;
  - na torre, andares iguais em volta de uma coluna (caminho residual);
  - na forja, um arco de retorno (retropropagação) e um regulador;
  - no perímetro, pilares com uma lacuna (falhas escapam);
  - na ponte, uma sonda com ferramentas e um ciclo.
- Distinções nunca dependem só da cor:
  - **dimensão:** círculo, losango, quadrado ou anel, sempre com o nome escrito;
  - **byte no tokenizador:** borda tracejada e a palavra "byte";
  - **token escolhido:** marcador "▼ escolhido";
  - **destaques de parada:** molduras;
  - **limite da analogia:** borda grossa e título.

### Cenas completas

- **Portal (tokenGate).** A frase vem de perto, cruza o portal e sai em peças numeradas que se organizam em linhas dentro do portal. O laço tem uma pausa de 4,5 s.
  - **Interação:** ao editar a frase, as peças que mudaram ganham a marca "mudou" (a diferença é calculada pelo prefixo e pelo sufixo em comum).
  - **Tokenizador:** é de brinquedo e rotulado assim em três lugares: o selo, o letreiro 3D e a nota com a contagem de regras e de unidades. Palavras raras ("cachorro") se partem em muitos pedaços; caracteres fora do vocabulário viram bytes.
- **Linha de inferência (inferenceLine).**
  - **Cena:** o contexto entra no modelo, as barras aparecem, uma peça é sorteada, volta pelo arco de retorno e é anexada ao contexto.
  - **Temperatura:** o controle muda as barras 3D e a lista DOM na hora. Com T = 0,2, "azul" fica com 87%; com T = 2, a distribuição achata.
  - **Rótulos:** as pontuações são marcadas como "valores ilustrativos"; softmax e sorteio são os cálculos reais.
  - **Paradas:** cada uma tem um destaque (contexto, barras, arco ou KV cache, este com um bloco guardado por peça já processada).
- **Mirante e horizonte reenquadrado.** Rótulos DOM projetados, com linha-guia quando se sobrepõem. No mirante aparecem só os números; no final, nome e dimensão.
  - O horizonte reenquadrado traz a recapitulação das nove regiões, com dimensão e mensagem.
  - Ações finais: rever o mapa, entrar no atlas, copiar o link e recomeçar no outro nível.

### Acessibilidade (§12)

- **Teclado:** setas e Page Up/Page Down navegam (fora de campos editáveis e do cartão); Tab percorre os controles; Esc fecha o cartão, o painel e o mapa; há link "pular para o conteúdo".
- **Foco:** contorno de 3px em amarelo, em todos os controles.
- **Equivalente textual:** o palco é `role="img"`, com `aria-describedby="hz-phenomenon"`. Esse texto fica sempre no DOM: quando o guia está recolhido, ele fica oculto só visualmente.
- **Movimento:** `prefers-reduced-motion` define o valor inicial de "Reduzir movimento". Os botões "Pausar movimento" e "Modo texto (sem a cena 3D)" ficam disponíveis.
- **Leitores de tela:** a região `aria-live` anuncia a chegada à cena, o cartão aberto e o resultado do sorteio.
- **Contraste:** calculado sobre o fundo dos painéis: 15,5:1, 9,6:1 e 6,4:1.
- **Celular:** alvos de toque com 34 a 46 px; layout para menos de 640 px com guia e cartão como folhas inferiores e barra de navegação larga.
- **Sem WebGL:** horizonte 2D em CSS, com as mesmas interações em DOM. O atlas vira um índice em texto de todos os verbetes, agrupados pelas camadas.

### Desempenho (§14.5)

- Um renderer da jornada e um gerenciador que liga e desliga grupos.
- Geometrias e materiais compartilhados, descartados juntos.
- As partículas usam um único buffer, com limite de 420, 1000 ou 1800 conforme o aparelho. A qualidade baixa sozinha quando o quadro passa de 34 ms, medido sobre 90 quadros.
- A animação depende do tempo (`dt` limitado a 0,1 s). Sem movimento, só renderiza quando algo muda.
- O laço para com a aba oculta.
- Ao ir para o atlas, a jornada descarta tudo explicitamente: `dispose` das geometrias, dos materiais e das texturas, `renderer.dispose` e `forceContextLoss`.
- A tela inicial é DOM puro e já funciona antes do 3D. O mundo é montado em 15 etapas com `setTimeout(0)`, e a barra de carregamento mostra a porcentagem real dessas etapas.
- O atlas só é montado na primeira visita.

## 4. Verificação executada

| Verificação | Resultado |
|---|---|
| `npm run validate` | 0 erros, 67 avisos editoriais (as paradas estão em `rascunho` e há 6 verbetes novos fora de qualquer cena, ver §6) |
| `npm run build` | Conclui: 11 cenas, 25 de 25 paradas |
| `npm test` | 1560 verificações, 0 falha (detalhes abaixo) |
| Build com 21 e com 0 paradas (cópia no scratchpad) | Build e teste sem falha; no navegador, cenas com o aviso de produção e 0 erros |
| Chrome headless (SwiftShader) via DevTools Protocol, 1366×850 | 0 exceções e `HZ.errors` vazio (detalhes abaixo) |
| Mesmo roteiro em 390×844 (celular) | 0 erros; layout de folha inferior |
| Mesmo roteiro com `--disable-webgl` e movimento reduzido | 0 erros; modo texto, atlas em texto com cartão, laboratórios funcionando |
| Mesmo roteiro com WebGL e `prefers-reduced-motion: reduce` | 0 erros; cortes no lugar de deslocamentos, laboratórios e pausa funcionando |

O que `npm test` confere:

- placeholders preenchidos e nenhum script ou folha de estilo externos;
- todos os blocos `<script>` compilam;
- todas as cenas e paradas presentes no dist;
- chaves de UI iguais em PT e EN, inclusive estrutura e `{{variáveis}}`, e toda chave usada pelo código existe;
- todo `visual` tem renderer;
- nenhum texto de conteúdo duplicado no código;
- testes unitários de rotas, estados, tokenizador e softmax;
- todo id procurado pelo código existe.

O roteiro no Chrome headless passou por:

- as 11 rotas, um conceito aberto, o atlas com `concept=hipocampo` e a volta à jornada;
- a edição da frase e a temperatura (1, 0,2 e 2) com uma geração;
- a seta → e o `history.back()`;
- a troca para EN e para o nível Profundo mantendo a cena;
- a pausa, que leva ao estado PAUSED com retorno a CONCEPT_DETAIL;
- três idas e voltas ao atlas: contagem de geometrias e texturas estável, sem vazamento.

## 5. Como testar manualmente

1. `npm test` e abra `dist/index.html` direto do disco.
2. **Tela inicial:** escolha Essencial ou Profundo, PT ou EN e "Reduzir movimento"; a barra mostra "Preparando a paisagem 3D". Clique em "Iniciar jornada".
3. Avance com **Continuar**, as setas, a rolagem sobre a cena ou um toque deslizando. Use o **Mapa** e a faixa de capítulos. Teste o botão **Voltar do navegador**.
4. **Portal:** `#/journey/token-gate`. Troque "gato" por "cachorro" e veja as peças marcadas "mudou"; teste também um texto com caracteres fora do alfabeto latino.
5. **Linha de inferência:** `#/journey/inference-line?stop=softmax-amostragem`. Mova a temperatura e clique em "Gerar o próximo pedaço" duas ou três vezes.
6. **Cartão:**
   - confira o limite em destaque, o selo "valores ilustrativos", a resposta revelável e as fontes com o tipo de acesso;
   - abra "Ler o verbete" e "Ver no atlas do corpo";
   - no atlas, use "← Jornada".
7. **Acessibilidade:** navegue só com Tab, Enter e Esc. Ative "Modo texto", "Texto maior", "Pausar movimento" e o `prefers-reduced-motion` do sistema.
8. **Sem WebGL:** desative o WebGL no navegador (Chrome: `--disable-webgl`) e repita os passos 3 a 6.

## 6. Limitações e pendências

- **Não testado:**
  - GPU real e fps reais (só SwiftShader no headless, então a meta de 60 e 30 fps não foi medida);
  - aparelhos móveis reais e gestos de toque reais;
  - Firefox e Safari;
  - leitores de tela (NVDA, VoiceOver);
  - mudança do `prefers-reduced-motion` no meio da sessão.
  - O teclado foi testado com eventos sintéticos.
- **Fonte web:** o CSS do atlas ainda faz `@import` do Google Fonts. Não é obrigatório (offline a página usa as fontes do sistema), mas envia o IP da pessoa a terceiros. Recomendo hospedar as fontes em `vendor/` ou remover o import, por privacidade (LGPD).
- **Verbetes fora das cenas:** `curadoria-dados`, `otimizador-gradiente`, `serving-inferencia`, `observabilidade-agentes`, `retina-cnn` e `coclea-audio` não estão em nenhum `itemIds` de cena. É aviso do validador; eu só podia editar `camera`, então cabe à coordenação incluí-los em `experience.json`. Os que estão nos `itemIds` de uma parada já aparecem no cartão.
- **Dois contextos WebGL:** depois da primeira visita ao atlas, o contexto dele continua vivo, pausado e sem renderizar, quando a jornada recria o dela. Se isso pesar em aparelhos fracos, a Fase 4 pode descartar o atlas do mesmo jeito.
- **Mirante:** as regiões mais distantes ficam próximas do horizonte. Os rótulos se separam com linhas-guia, mas a leitura fica densa; um mapa 2D no próprio mirante é uma melhoria possível.
- **Marcador ▁:** aparece como traço baixo, que é o desenho do próprio caractere; a legenda explica.
- **Tema:** o tema claro e escuro do atlas não se aplica à jornada, que é sempre noturna.
- **Qualidade adaptativa:** só reduz, nunca volta a subir.
- **Som:** não há (opcional, §11).

## 7. Próximos passos (Fases 2 a 4)

- **Fase 2, núcleo do modelo:**
  - **Campo de significados:** constelações de embeddings, com alternância entre "significado" e "posição".
  - **Torre Transformer:** atenção que liga tokens, várias cabeças, máscara causal bloqueando o futuro, MLP e normalização como oficinas distintas, caminho residual e camada de saída.
  - **Forja:** a interação de taxa de aprendizado (convergência, lentidão e instabilidade), com a parada `otimizador`.
  - Cada cena entra como um `HZ.registerVisual` próprio, um `HZ.labs` e `onStop`, como nas cenas da Fase 1.
- **Fase 3, sistema completo:**
  - nascente de dados com curadoria e deduplicação visíveis;
  - câmara de pós-treino (SFT, preferências, RL, sem pipeline único);
  - perímetro de avaliação com jailbreak e prompt injection;
  - ponte de agentes com o ciclo perceber → decidir → agir → observar → verificar → encerrar e um painel de rastreamento (tracing);
  - na linha de inferência, a interação "contexto longo, custo e perdido no meio".
- **Fase 4, atlas e acabamento:**
  - filtros de etapa, dimensão, escala biológica e papel no atlas, usando `SCALES` e o mapa item → cena que a jornada já calcula;
  - descarte do atlas ao voltar à jornada;
  - fontes em `vendor/`;
  - teste com leitores de tela e aparelhos reais;
  - medição de fps;
  - compartilhamento de cenas;
  - revisão editorial das paradas, que estão em `rascunho`.
