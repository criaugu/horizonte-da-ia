# Briefing: a Feira dos modelos (os conceitos que faltavam)

**Pedido do usuário (22/10/2026):** incluir os conceitos de um infográfico de "7 conceitos para entender a IA" que o jogo ainda não cobre, seguindo a linha das nossas analogias. Os outros quatro (redes neurais, aprendizado profundo, IA generativa, IA agêntica) já estão nos mundos 3 a 10. O infográfico é de terceiros (@luciolacoelho): **não copie texto nem desenho dele**; tudo sai das nossas fontes verificadas.

## Lugar no jogo
A **Feira dos modelos** é a 11ª parada da estrada da vila, depois do mundo 10 e antes do horizonte (proposta v4, §4: "Conhecer outros"). Vale para todas as trilhas e **não dá peça** (as 10 peças são as de um modelo de linguagem). Você, já montado e publicado, visita barracas com **outros tipos de IA**, mais antigos e mais novos, alguns que nem aprendem.

**Cuidado com a hierarquia:** as categorias se sobrepõem. A IA simbólica fica **ao lado** do aprendizado de máquina, não abaixo; as redes neurais estão **dentro** do aprendizado de máquina; o aprendizado profundo, dentro das redes neurais; você (um modelo de linguagem) é aprendizado profundo **e** IA generativa. Nada de "níveis" nem "evolução" de uma categoria para outra.

## Elementos (nesta ordem; ids fixos)
| id | Conceito | Nível | Missão | Parada (`stop`) | Laboratório |
|---|---|---|---|---|---|
| `regras` | IA simbólica e sistemas de regras (regras escritas por pessoas, lógica, busca, sistemas especialistas) | E | sim | `regras-e-aprendizado` | `rulesVsExamples`, modo `rules` |
| `aprendizado-maquina` | Aprendizado de máquina (o sistema aprende padrões a partir de exemplos; árvores de decisão, florestas aleatórias e SVM como exemplos clássicos) | E | sim | `regras-e-aprendizado` | `rulesVsExamples`, modo `examples` |
| `jeitos-de-aprender` | Supervisionado, não supervisionado, por reforço (e onde cada um aparece na sua própria jornada: o pré-treino é auto-supervisionado; o mundo 7 usou preferências e reforço) | P | não | `regras-e-aprendizado` | — |
| `redes-convolucionais` | Redes convolucionais: o modelo que enxerga imagens com filtros que deslizam | P | não | `outras-arquiteturas` | — |
| `difusao` | Modelos de difusão: geram imagens tirando ruído, passo a passo | P | não | `outras-arquiteturas` | — |
| `agi` | AGI (inteligência artificial geral): uma pergunta em aberto, sem definição combinada; não é um produto nem o "próximo nível" | P | não | `agi` | — |

## Quem faz o quê (em paralelo)
- **Paradas** (`data/stops/regras-e-aprendizado.json`, `outras-arquiteturas.json`, `agi.json`): no formato das paradas existentes (veja `docs/matriz-de-cenarios.md` e, como modelo, `data/stops/embeddings.json` e `rag-ferramentas-memoria.json`), PT e EN, com **fontes conferidas** (título, autores, ano, URL https que abre), preferindo primárias e livros-texto (ex.: Russell e Norvig; Jurafsky e Martin; LeCun et al. 1998 para CNN; Ho, Jain e Abbeel 2020 para difusão; para AGI, fontes que mostram a falta de consenso). Nada de fonte inventada; o que não conseguir conferir fica de fora. Campo `order` e demais campos como nos modelos; `technical.def` com termos que o glossário possa explicar.
- **Rascunho** (`data/plano/feira.json`): no formato dos rascunhos (como era `data/plano/*.json`; veja `auditoria/horizonte/brief-mundos.md` e, como forma final, `data/worlds/agentes.json`), com `id: "feira"`, `order: 11`, sem `piece`, `chapter` "A feira dos modelos" (EN "The model fair"), `intro[]` (3 falas), `outro[]` (2 falas que levam ao horizonte), `mission`, `complete`, e os 6 elementos acima com `comoSeFosse`, `comoE`, `ponte`, `interaction`, `spriteIdea`, `logic`, `lab`/`labMode` conforme a tabela.
- **Laboratório** `rulesVsExamples` "Regras ou exemplos?": ver `brief-labs-5a10.md` (mesmas regras de arquivos próprios); mecanismo em `src/core/js/47-rules.js` (`HZ.rules`), interface em `src/core/js/64-labs-rules.js`, CSS `src/core/css/39-lab-rules.css`, textos `data/ui/labs/rules.*.json`, verificações `scripts/lab-checks/rules.js`.

## Regras de texto (as nossas analogias)
- `.claude/agents/horizonte-roteirista.md`: o critério 0 ("verdadeira no próprio objeto"), o teste da esquina com nota, a ponte que diz a inferência errada, pessoas só onde a pessoa é real, cotidiano comum (nada de trabalho, Ministério, prova de conhecimentos gerais).
- Segunda pessoa: "você" é o modelo de linguagem que visita a feira; os outros tipos são "eles", e a comparação com você é parte da graça ("diferente de você, este sistema não aprendeu nada: alguém escreveu cada regra").
- AGI com cautela: nada de previsão de data, nada de "está chegando"; o "como é" diz que não há definição combinada e que é tema de pesquisa e de avaliação.
