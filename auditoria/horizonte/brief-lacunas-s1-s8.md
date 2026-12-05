# Briefing: lacunas S1 a S8 (rascunho para aprovação)

**Pedido do usuário (26/10/2026):** depois da feira, levar para a planilha, como rascunho para aprovação, as lacunas de nível simples encontradas na segunda análise (`auditoria/horizonte/analise-materiais-externos.md`), com revisão dos agentes. **Nada vira fase jogável ainda**: o rascunho fica em `data/plano/lacunas.json` e a planilha o mostra como "rascunho".

## As lacunas
| id | Conceito | Mundo de destino | Posição sugerida | Laboratório previsto (`labPlan`) |
|---|---|---|---|---|
| `raciocinio` | Pensar antes de responder (modelos de raciocínio, cadeia de pensamento) | 8 `uso` | depois de `geracao` | "Pense em voz alta": a mesma pergunta respondida direto e com passos; tokens gastos × acertos (simulação) |
| `exemplos-na-mesa` | Mostrar exemplos na mesa (few-shot, aprendizado em contexto) | 8 `uso` | depois de `prompt` | "Mostre como": 0, 1 ou 3 exemplos mudam o formato da resposta, sem mudar os pesos |
| `bajulacao` | Bajulação: concordar com a pessoa para agradar (diferente de "agradar o jurado") | 7 `pos-treino` | depois de `agradar-jurado` | "Você tem certeza?": a resposta muda quando a pessoa insiste (simulação) |
| `vies` | Viés: o modelo repete desequilíbrios dos dados | 9 `confianca` | depois de `calibracao` | "Quem aparece?": modelo de contagem treinado num corpus desequilibrado completa frases sobre profissões (de verdade, em miniatura; liga ao mundo 1) |
| `imagem-em-pedacos` | Uma imagem também vira pedaços (retalhos viram tokens) | 2 `tokens` | depois de `bytes` | "Recorte a foto": uma imagem pixelada vira uma grade de retalhos numerados |
| `foi-ia` | "Foi IA que fez?": conteúdo gerado, deepfake, marca d'água, por que detectores erram | 9 `confianca` | no fim | (opcional) "Verdadeiro ou gerado?": o detector erra para os dois lados |
| `meus-dados` | "Ensinar com os meus dados": buscar (RAG), ajustar (ajuste fino) ou treinar do zero | 10 `agentes` | depois de `rag` | escolher o caminho para três pedidos do cotidiano e ver custo, atualização e risco |
| `escala` | Por que treinar exige tanto (escala, computação, energia) | 6 `treino` | no fim | — |

## Regras
- Cada item no formato dos rascunhos (`auditoria/horizonte/brief-mundos.md`): `id`, `world`, `after` (o id do elemento depois do qual entra), `level` (E para S1–S4 e S7; P para os demais, a decidir na revisão), `stop` (uma parada existente que sustente os fatos, ou `"nova"` com a sugestão de fontes), `labPlan` (nome, o que mexe, o que mostra), `pt`/`en` com `name`, `comoSeFosse`, `comoE`, `ponte`, e `interaction`, `spriteIdea`, `logic` (com a nota do teste da esquina).
- Analogias com o critério 0 ("verdadeira no próprio objeto"), cotidiano comum, pessoas só onde a pessoa é real, sem repetir imagens já usadas nos mundos (veja `auditoria/horizonte/analogias-decisoes.md`).
- Segunda pessoa: "você" é o modelo; o mundo de destino diz em que momento da vida do modelo você está (ex.: no mundo 2 os seus números ainda são aleatórios).
- Fatos só de conhecimento estabelecido; o revisor técnico confere depois e aponta fontes.
