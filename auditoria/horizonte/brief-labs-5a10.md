# Briefing: laboratórios dos mundos 5 a 10 (trabalho em paralelo)

Seis agentes `horizonte-laboratorios` constroem, ao mesmo tempo, os laboratórios que faltam para os mundos 5 a 10. Para ninguém pisar no arquivo do outro, **cada agente só cria os próprios arquivos** (tabela abaixo) e **não edita nenhum arquivo existente**. A integração nos registros comuns já foi feita:
- `scripts/lib.js` (`LABS`) e `src/game/js/62-game.js` (`LAB_EVENTS`) já conhecem os ids;
- o evento que marca o laboratório como experimentado é **`lab:<id>`** (ex.: `HZ.emit('lab:neuronUnit', {...})`), emitido **só quando a pessoa mexe em algo**, nunca no primeiro desenho.

## Quem faz o quê

| Agente | Laboratório(s) (id) | Mundo · elementos | Mecanismo puro | Interface | CSS | Textos | Verificações |
|---|---|---|---|---|---|---|---|
| L1 | `neuronUnit` "O neurônio"; `layerNorm` "Normalização" | 5 · pesos, neuronio, ativacao; normalizacao | `src/core/js/39-neuron.js` (`HZ.neuron`) | `src/core/js/58-labs-neuron.js` | `src/core/css/33-lab-neuron.css` | `data/ui/labs/neuron.pt.json` e `.en.json` | `scripts/lab-checks/neuron.js` |
| L2 | `lossBet` "Aposte as fichas"; `weightDescent` "Desça a montanha" | 6 · perda; retropropagacao, otimizador | `40-descent.js` (`HZ.descent`) | `59-labs-training.js` | `34-lab-training.css` | `training.*.json` | `training.js` |
| L3 | `preferenceJudge` "Qual resposta é melhor?" | 7 · preferencias, agradar-jurado | `41-preference.js` (`HZ.preference`) | `60-labs-preference.js` | `35-lab-preference.css` | `preference.*.json` | `preference.js` |
| L4 | `contextDesk` "A mesa cheia" | 8 · janela-contexto, perdido-no-meio | `42-context.js` (`HZ.contextDesk`) | `61-labs-context.js` | `36-lab-context.css` | `context.*.json` | `context.js` |
| L5 | `inboxGuard` "A caixa de entrada"; `calibration` "Quanto dá para confiar?" | 9 · guardrails, prompt-injection, calibracao; 10 · permissoes | `43-trust.js` (`HZ.trust`) | `62-labs-trust.js` | `37-lab-trust.css` | `trust.*.json` | `trust.js` |
| L6 | `agentLoop` "O agente em ação" | 10 · ferramentas, ciclo-agente, observabilidade | `44-agent.js` (`HZ.agentLoop`) | `63-labs-agent.js` | `38-lab-agent.css` | `agent.*.json` | `agent.js` |

## O que cada laboratório deve fazer
A ideia de cada um está nos rascunhos (`data/plano/<mundo>.json`, campo `lab` dos elementos: `name`, `mexe`, `responde`) e no catálogo `auditoria/proposta-laboratorios.md`. Leia também as paradas ligadas (`data/stops/<stop>.json`) para não contradizer os fatos.

## Regras
1. **Padrão do projeto**: copie a forma de `src/core/js/57-labs-order.js` (interface) e `38-order.js` (mecanismo puro, sem DOM, testável no Node). Registre com `HZ.labs.<id> = função(root)`; a função monta tudo dentro de `root` e devolve `null` ou uma função de limpeza.
2. **O mecanismo puro não pode usar DOM nem `HZ.dom`** ao carregar: ele roda no Node pelo teste. A interface usa `HZ.dom.el`, `HZ.t`, `HZ.tData`, `HZ.emit` e o estado em `HZ.labState.<algo>` (crie o seu; zere quando o idioma mudar, como em `57-labs-order.js`).
3. **Textos**: todas as chaves novas começam com `hz` + um prefixo próprio (ex.: `hzNeu…`, `hzLoss…`, `hzPref…`, `hzCtx…`, `hzInbox…`, `hzCal…`, `hzAgent…`), em **PT e EN com a mesma forma** (listas de objetos com o mesmo tamanho nos dois idiomas; o teste compara). Dados de exemplo em `hzDemo<Nome>` com `"illustrative": true` quando os números forem inventados. Nada de texto no código.
4. **Selo honesto** (`hz…Badge`): "funciona de verdade, em miniatura" quando a conta é real; "simulação ilustrativa" quando o resultado é preparado; se a conta é real e a entrada inventada, diga as duas coisas. **Nenhuma IA real, nenhuma rede.**
5. **Sem possibilidade de erro**: não há resposta certa a acertar; o laboratório termina quando a pessoa experimentou.
6. **Um conceito, três passos visíveis**: o que entra → o controle → o que muda, com "mudou" marcado onde a pessoa olha, e o resultado também numa frase com `aria-live="polite"`.
7. **Acessível (WCAG 2.2 AA)**: controles nativos (button, input checkbox/range, fieldset/legend, label `for`), tudo no DOM, nada só por cor, foco visível, funciona a 390 px. Use as classes e variáveis que já existem (`hz-lab-box`, `hz-label`, `hz-badge-illustrative`, `hz-btn hz-btn-small`, `hz-pick`/`hz-pick-btn`, `hz-check`, `hz-lab-count`, `hz-note`, `hz-att-words`, `--hz-primary`, `--hz-muted`, `--hz-representation`, `--hz-line`, `--hz-ink-dim`); o título do laboratório leva `id="hz-lab-title"` e começa com "Experimente:" / "Try it:".
8. **Linguagem**: `docs/guia-de-linguagem.md`. Segunda pessoa, frases curtas, sem antropomorfizar sem marcar ("o modelo calcula", não "pensa").
9. **Verificações** (`scripts/lab-checks/<nome>.js`):
   ```js
   module.exports = {
     files: ['core/js/39-neuron.js'],          // os seus módulos puros, carregados no sandbox
     run(HZ, data, ok, LANGS) {                 // data.ui[l] já inclui os seus textos
       ok(condição, 'mensagem de falha');
     }
   };
   ```
   Teste o mecanismo de verdade (ex.: o peso mudou → a saída mudou; a soma dos pesos dá 100%; a perda é menor quando mais fichas estão na palavra certa) e a forma dos dados nos dois idiomas.
10. **Antes de entregar**: `npm test` sem falhas (se falhar algo que não é seu, rode de novo: outros agentes estão gerando o mesmo `dist/` ao mesmo tempo). **Não rode `npm run test:a11y`** (o navegador é um só; a integração roda depois).

## Entrega (resposta final, curta)
- arquivos criados;
- para cada laboratório: nome PT, o que a pessoa mexe, o que o mecanismo mostra, selo (uma linha cada, para a planilha);
- em que elementos ele deve ser ligado (`lab: "<id>"`);
- dúvidas de conteúdo para revisão humana.
