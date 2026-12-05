# O Horizonte da IA (THoAI)

**THoAI** (de *The Horizon of AI*, o nome em inglês) é um **jogo de aventura em pixel art** sobre como a IA generativa funciona, em PT e EN. Você é um modelo de IA recém-criado: anda pelos mundos, conversa com cada elemento que forma uma IA e se monta, peça por peça. Cada elemento explica uma parte da IA em dois tempos, **"como se fosse"** (uma comparação conhecida) e **"como é"** (o que acontece de verdade), e o coração de cada mundo são os **laboratórios**: você mexe numa entrada e vê o mecanismo responder. Sem vidas, pontos ou punição.

Especificação: `auditoria/proposta-horizonte-v4-jogo.md`. Público: pessoas da área de tecnologia sem formação em IA. Todo texto segue `docs/guia-de-linguagem.md`.

**Estado em 27/10/2026:** jogáveis a abertura, o perfil, a vila, os **10 mundos** e a feira dos modelos, em fases laterais: **73 conceitos** (29 essenciais) e **30 paradas**, com **20 laboratórios**. A jornada termina na cena final, o horizonte. A planilha-base (`npm run planilha:exportar`) é a fonte de trabalho do conteúdo.

**Trilha rápida:** o botão "Sem tempo pra jogar? Vem aqui." do cabeçalho abre todos os conceitos na ordem da jornada, sem jogar: cada cartão tem a imagem, "O que parece", "O que é", exemplos e glossário (os dois últimos vêm da parada do conceito em `data/stops`). Abre só nos essenciais; um interruptor mostra todos.

## Estrutura

```
data/
  worlds/<id>.json  os mundos do jogo: mapa, elementos, "como se fosse / como é / onde para", laboratório, peça ganha
  stops/<id>.json   o conteúdo de aprofundamento e as fontes verificadas (formato em docs/matriz-de-cenarios.md)
  ui/pt.json, en.json  textos da interface compartilhados; ui/game/ (por tela) e ui/labs/ (por laboratório): ver docs/arquitetura-do-codigo.md
  items/<id>.json   os 76 verbetes (backend: o lado da anatomia fica na gaveta, não vai para a página)
  experience.json, layers.json, scales.json  estrutura editorial do acervo (backend)
src/core/           base compartilhada: textos, laboratórios, som, acessibilidade (js/ e css/)
src/game/           o jogo: arte por código, motor, interface (markup/, js/, css/), em partes: ver docs/arquitetura-do-codigo.md
scripts/            validate.js, build.js, export.js, smoke-test.js, a11y-check.js
gaveta/             o que saiu do produto e continua consultável (atlas do corpo, jornada 3D v1) — ver gaveta/README.md
vendor/dev/         axe-core, só para o teste de acessibilidade (nunca entra no dist)
auditoria/          propostas, relatórios e testes
dist/               gerado pelo build — não editar à mão
```

**Estilos de leitura:** em vez de perguntar a idade, o perfil pergunta "Como você prefere ler?" (Simples, Padrão, Técnico), e a escolha pode mudar a qualquer momento em Opções. O estilo **Simples** é uma camada de textos em linguagem simples para todos os conceitos, as paradas e o glossário, em PT e EN (`data/simple/`, regras em `docs/guia-linguagem-simples.md`, conferência com `npm run lint:simples`). O **Técnico** é o texto Padrão com o "Por dentro" aberto. Quando um texto não tem versão Simples, o jogo mostra o Padrão.

**Trilhas de referência:** cada parada aponta para os tópicos e lições das duas trilhas em que o jogo se baseia (roadmap.sh AI Engineer e AI Engineering from Scratch), a partir de um instantâneo datado (`data/referencias/`). Os links são montados pelo build e conferidos pelo validador.

**Medição de uso (Microsoft Clarity):** só no site publicado e só depois que a pessoa permite, com os campos de texto mascarados (`src/game/js/57-measure.js`). Em arquivo local e nos testes nada é carregado.

**Para dar vontade de jogar (sem vidas, sem pontos, sem pressa):** antes de cada laboratório, um **palpite** opcional ("o que você acha que vai acontecer?"), que depois aparece ao lado do que o laboratório mostrou, sem certo nem errado (`data/palpites/`, `62-game/48-guess.js`); e, ao ganhar a peça de um mundo, o **desafio do mundo**, opcional: a pergunta de verificação de cada parada, "pense, depois veja", sem nota (`62-game/49-challenge.js`).

## Comandos

```
npm run validate       erros estruturais + resumo do backlog editorial (verbetes, paradas e mundos)
npm run validate:all   avisos item por item
npm run build          gera dist/index.html (uma página, sem servidor, sem CDN, sem fontes externas)
npm test               build + teste de fumaça (scripts/smoke-test.js)
npm run test:a11y      joga no Chrome headless com teclado real e roda o axe-core (WCAG 2.2 AA); -- --mobile para 390 px
npm run export         planilha completa dos verbetes, com a anatomia, em gaveta/corpo-da-ia/analogias.csv
```

`dist/index.html` abre direto do disco. Nada do perfil nem do progresso é guardado ou enviado: vale só durante a visita.

## Formato de um mundo (`data/worlds/<id>.json`)

- `kind`: `hub` (a vila) ou `world`; `order`; `sound` (perfil de ambiente); `piece` (a peça ganha ao concluir a missão).
- `map`: linhas de caracteres, todas do mesmo tamanho; `legend`: caractere → tipo de bloco (`grass`, `path`, `plaza`, `floor`, `carpet`, `exit`, `water`, `tree`, `wall`, `pillar`).
- `spawn`, `exits` (bloco de saída → mundo e posição de chegada).
- `elements`: cada um com `type` (`element`, `portal`, `sign`), `sprite`, `x`, `y` e, para elementos:
  - `level`: `E` (essencial), `P` (aprofundamento) ou `D` (detalhe fino);
  - `main`: se faz parte da missão; elementos da missão precisam ser `E`;
  - `stop`: a parada que alimenta "Aprofundar";
  - `lab`: o laboratório, se houver;
  - `pt` e `en`: `name`, `comoSeFosse`, `comoE` e `ponte` (a frase que começa com "Diferente de…").
- O validador confere tudo isso: posições, blocos livres em volta, ligações, laboratórios e paridade PT/EN. O teste de fumaça também confere que todo elemento é alcançável a partir do ponto de chegada.

## Regras editoriais dos verbetes (backend)

1. **PT e EN sempre juntos.** Nenhuma analogia, texto de interface ou camada entra em um idioma só.
2. **Anatomia igual nos dois níveis.** `anatomy.name` e `anatomy.desc` servem aos dois modos; `aka` é um nome popular opcional. Só `ai.simple` e `ai.advanced` mudam.
3. **Só biologia vai no corpo.** Analogias fora de anatomia, fisiologia ou biologia usam `domain: "outro"` e `anchor.type: "auxiliary"` — sem ponto no corpo.
4. **Toda analogia diz onde falha.** `gap` preenchido nos dois níveis, com uma diferença funcional concreta (mín. ~40 caracteres; "—" e notas internas são recusados pelo validador). Em itens auxiliares, o `gap` é o limite do próprio conceito.
5. **Duas fontes por analogia:** ao menos uma da biologia (`side: "bio"`) e uma da IA (`side: "ai"`), preferindo referências primárias a Wikipedia.
6. **Força e papel são coisas diferentes.** `validity` (solid/good/weak) mede o paralelo de mecanismo — se o `gap` nega a propriedade definidora de um dos lados, não pode ser `solid`; auxiliares usam `null`. `role` (core/peripheral) diz se o conceito de IA é indispensável.
7. **Só biologia humana vira ponto no corpo.** Analogias com outros organismos entram como auxiliares. Posições: y 0 = pés, 1 = topo da cabeça; **+x = lado esquerdo do paciente**; +z = frente — ver `auditoria/brief-execucao.md`.
8. **Fontes verificadas.** Toda URL/DOI é conferida (título e autores) antes de entrar; só `https://`.
9. **IDs são slugs estáveis** e o nome do arquivo é `<id>.json`. A ordem fica no campo `order` (múltiplos de 10 dentro de cada camada, para permitir inserções sem renumerar).

## Formato de um item

```json
{
  "id": "coluna",
  "order": 2080,
  "layer": "arquitetura",
  "scale": "sistema",
  "domain": "anatomia",
  "anchor": { "type": "body", "part": "spine", "pos": { "x": 0, "y": 0.62, "z": -0.1 } },
  "bodySystem": "esqueletico",
  "validity": "solid",
  "historical": false,
  "sources": [{ "url": "https://arxiv.org/abs/1706.03762", "side": "ai" }],
  "status": "revisado",
  "pt": {
    "anatomy": { "name": "Coluna vertebral", "aka": null, "desc": "…" },
    "ai": {
      "simple":   { "name": "…", "def": "…", "why": "…", "gap": "…" },
      "advanced": { "name": "…", "def": "…", "why": "…", "gap": "…" }
    }
  },
  "en": { "…": "mesma estrutura" }
}
```

`historical: true` marca analogias que foram inspiração real para a técnica de IA (ex.: córtex visual → CNN), e não comparações feitas depois. `status` vai de `rascunho` a `migrado` e a `revisado`.

## Licença

Código sob a licença [MIT](LICENSE); conteúdo (textos dos conceitos, pixel art e imagens) sob a [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.pt-br). O que fica em cada uma, as exceções e como dar o crédito estão em [`LICENSE-CONTEUDO.md`](LICENSE-CONTEUDO.md).
