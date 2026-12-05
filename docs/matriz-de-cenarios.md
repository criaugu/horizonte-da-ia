# Matriz de cenários de explicação

Cada **parada** da jornada (`data/stops/<id>.json`) explica **uma ideia** de várias formas. Essas formas são os *cenários de explicação*. Juntas, cobrem quem aprende vendo, quem aprende por comparação, quem precisa de um exemplo concreto e quem quer a definição precisa. A ordem segue a proposta (§4.1): fenômeno → pergunta → intuição → termo → precisão → espelho → limite.

| # | Cenário | Campo | Nível | Para quê |
|---|---|---|---|---|
| 1 | Fenômeno | `phenomenon` | ambos | O que você vê na cena. É também o **equivalente textual** da cena 3D (acessibilidade e fallback sem WebGL). |
| 2 | Pergunta-guia | `question` | ambos | A pergunta que a parada responde. |
| 3 | Mensagem | `takeaway` | ambos | A única ideia a levar da parada, em uma frase. |
| 4 | Intuição | `intuition` | Essencial | Explicação em linguagem comum, sem jargão solto. |
| 5 | Exemplo do cotidiano | `everydayExample` | Essencial | Situação do dia a dia com o **mesmo mecanismo**, não só aparência parecida. |
| 6 | Exemplo trabalhado | `workedExample` | ambos | Caso concreto passo a passo (frase real, números, entrada → saída). `illustrative: true` se os números forem didáticos. |
| 7 | Termo técnico | `technical` | Profundo | Nome técnico e definição precisa. |
| 8 | Espelho biológico | `mirror` + `pt/en.mirror` | ambos | Liga a parada a um verbete do corpo (`mirror` = id do item) e diz por que a comparação ajuda **aqui**. |
| 9 | Limite | `limit` | ambos | Onde esta explicação ou metáfora para de valer, com diferença funcional concreta. |
| 10 | Equívocos comuns | `misconceptions[]` | ambos | Mito → fato. As confusões que a parada desfaz. |
| 11 | Verificação | `check` | ambos | Uma pergunta para a pessoa testar o que entendeu, com resposta. |
| 12 | Glossário | `glossary[]` | ambos | Termos que aparecem na parada, com definição curta. |
| 13 | Evidências | `evidence[]` | — | Cada afirmação factual ligada às fontes que a sustentam. |
| 14 | Fontes | `sources[]` | — | Referências verificadas, com título, autoria, ano, tipo e acesso. |

## Formato

```json
{
  "id": "tokenizacao",
  "order": 20,
  "scene": "token-gate",
  "dimension": "model",
  "essential": true,
  "itemIds": ["tokenizacao-bpe", "segmentacao-estatistica"],
  "mirror": "segmentacao-estatistica",
  "status": "rascunho",
  "sources": [
    {
      "id": "sennrich-2016",
      "url": "https://aclanthology.org/P16-1162/",
      "title": "Neural Machine Translation of Rare Words with Subword Units",
      "authors": "Sennrich, R.; Haddow, B.; Birch, A.",
      "year": 2016,
      "kind": "paper",
      "lang": "en",
      "access": "open",
      "verified": "2026-10-18"
    }
  ],
  "evidence": [
    {
      "pt": "O BPE junta repetidamente os pares de símbolos mais frequentes para formar o vocabulário.",
      "en": "BPE repeatedly merges the most frequent symbol pairs to build the vocabulary.",
      "sources": ["sennrich-2016"]
    }
  ],
  "pt": {
    "title": "…",
    "question": "…",
    "takeaway": "…",
    "phenomenon": "…",
    "intuition": "…",
    "everydayExample": "…",
    "workedExample": { "title": "…", "illustrative": false, "steps": ["…", "…"] },
    "technical": { "term": "…", "def": "…" },
    "mirror": "… (null se a parada não tiver espelho)",
    "limit": "…",
    "misconceptions": [{ "myth": "…", "fact": "…" }],
    "check": { "question": "…", "answer": "…" },
    "glossary": [{ "term": "…", "def": "…" }]
  },
  "en": { "…": "mesma estrutura, mesmos tamanhos de listas" }
}
```

### Valores controlados

- `dimension`: `model` (interior do modelo), `lifecycle` (ciclo de vida: dados, treino, pós-treino, inferência, avaliação) ou `system` (sistema ao redor: prompts, RAG, ferramentas, memória, permissões).
- `essential`: `true` para as 24 paradas da rota essencial; `false` para aprofundamentos que só aparecem no modo Profundo.
- `kind` da fonte: `paper`, `docs`, `book`, `course`, `standard`, `article`, `dataset`.
- `access`: `open`, `partial` ou `paywall`.
- `status`: `rascunho` → `revisado` (o mesmo ciclo dos verbetes).

### Regras do validador

**Erros (bloqueiam o build):** id/arquivo inconsistentes; cena inexistente; `dimension` inválida; `itemIds` ou `mirror` inexistentes; `mirror` fora de `itemIds` ou sem ponto no corpo; campo obrigatório vazio em PT ou EN; `<`/`>` em texto; fonte sem `https`, título, autoria ou ano; `evidence` citando fonte inexistente; listas com tamanhos diferentes entre PT e EN.

**Avisos (pendência editorial):** parada prevista em `experience.json` sem arquivo; menos de 2 fontes ou 2 evidências; fonte nunca citada em `evidence`; `limit` curto; termos do guia de linguagem a evitar; antropomorfização sem marca; status `rascunho`.
