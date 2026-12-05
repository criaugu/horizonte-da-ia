# Briefing: alinhar as analogias ("como se fosse") dos 10 mundos

**Pedido do usuário (21/10/2026):** alinhar as analogias depois de ele recusar "o corpus é como um rio que traz de tudo: notícias, conversas, livros" ("um rio nunca traz livros, notícias, conversas"). A troca escolhida foi "tudo o que uma criança ouve e lê nos primeiros anos" (`data/worlds/dados.json`, elemento `corpus`): é o padrão de qualidade.

**Modo: só revisão.** Não edite os mundos. Grave o resultado no arquivo indicado na sua tarefa.

## O teste (para cada `pt.comoSeFosse` e o `en.comoSeFosse` correspondente)
Siga o seu arquivo de agente (`.claude/agents/horizonte-roteirista.md`), com o critério 0 primeiro:

0. **Verdadeira no próprio mundo dela:** o que a frase afirma acontece de fato com o objeto da comparação? Um rio não traz livros; uma peneira de verdade não separa "dados pessoais". Atenção a verbos e listas que só valem para a IA e foram colados na imagem.
1. **Reconhecível em 10 segundos**, em PT e em EN. A pessoa sabe *como o objeto funciona*.
2. **Compartilha o mecanismo**: escreva a linha de mapeamento das relações.
3. **Leva ao "como é"**, e a ponte diz a inferência errada que a imagem convida.

Mais as regras herdadas:
- cotidiano comum: nada de trabalho, Ministério, saúde institucional nem conhecimentos gerais de prova;
- pessoas só onde a pessoa é real;
- uma imagem por elemento, sem empilhar metáforas;
- coerência com o cenário e a narrativa do mundo: uma gramática só;
- não repetir a mesma imagem em dois elementos (ex.: "cobrir o texto" na máscara do mundo 4 e no próximo token do mundo 6).

## Saída (arquivo `auditoria/horizonte/analogias-<grupo>.md`)
1. **Uma tabela curta com todas as analogias do grupo:** mundo · elemento · nota 0/1/2/3 de cada critério · total · veredito (ok / ajustar redação / trocar).
2. **Para cada uma que não está ok:**
   - o problema em uma frase;
   - **2 ou 3 opções**, cada uma com `comoSeFosse` PT, `comoSeFosse` EN, `ponte` PT e `ponte` EN prontas para colar, e a nota do teste;
   - a **recomendada** marcada.
   - Se a troca da analogia exigir mudar a narrativa do mundo (intro/outro), diga onde e proponha o texto.
3. Seja exigente, mas não troque o que já passa com folga só por gosto: o usuário vai decidir item por item.

Resposta final: o caminho do arquivo e quantas ficaram ok, quantas ajustar e quantas trocar.
