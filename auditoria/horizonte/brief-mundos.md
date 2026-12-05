<!-- Recuperado em 20/10/2026 da pasta temporária da sessão anterior (quando o projeto se chamava corpo-como-arquitetura). Usado para os rascunhos dos mundos 3 a 10 em data/plano/. Os laboratórios citados como prontos agora incluem também sieve, tokenGate, compareLanguages, positionShuffle e causalMask. -->

# Briefing: rascunho dos mundos do jogo "O Horizonte da IA"

Projeto: `D:\CriAugu\HorizonteIA`. É um jogo educativo em pixel art (PT-BR e EN) em que **você é um modelo de IA** que nasce como a menor partícula e se monta peça por peça, um mundo por vez. Cada mundo é uma fase linear; cada **elemento** é uma estação no caminho. A pessoa interage com cada elemento, lê três falas curtas e, quando houver, mexe num laboratório interativo.

## Leia antes de escrever (obrigatório)
- `auditoria/proposta-horizonte-v4-jogo.md`, seções 3, 4, 5 (o plano de cada mundo, com os elementos, níveis e laboratórios previstos) e 7 (regras de conteúdo).
- `docs/guia-de-linguagem.md` (guia de linguagem: clareza, linguagem inclusiva, não antropomorfizar sem marcar).
- `data/worlds/dados.json` e `data/worlds/tokens.json`: os dois mundos prontos. **Imite o tom, o tamanho e a estrutura** deles.
- As fichas técnicas ("paradas") de cada mundo, em `data/stops/<id>.json` (listadas abaixo). Toda afirmação factual do "como é" **tem de vir dessas fichas** (campos pt/en: intuition, technical, misconceptions, limit, evidence). Não invente fatos, números nem fontes.

## As três falas de cada elemento
- **comoSeFosse** ("É como se fosse…" / "It is as if it were…"): UMA imagem do cotidiano brasileiro, reconhecível em 10 segundos, que compartilha o **mecanismo** (não só a aparência). Nada de exemplos rebuscados, nada de empilhar metáforas, nada de "capital da Austrália", nada de governança de pesquisa. Uma frase, no máximo duas.
- **comoE**: o que acontece de verdade, em linguagem comum, **em segunda pessoa** ("você"), porque a pessoa é o modelo. Duas ou três frases. Sem jargão sem explicar.
- **ponte**: começa com "Diferente de…" / "Unlike…" e diz onde a comparação para de servir. Uma frase.

## Formato de saída
Grave um arquivo JSON (UTF-8, sem comentários) no caminho indicado na sua tarefa, com uma lista de mundos:

```json
[
  {
    "id": "significados",
    "order": 3,
    "piece": "embeddings",
    "logic": "PT: por que este mundo vem depois do anterior (o que ele precisa do que você já tem) e o que ele prepara para o próximo. 2 a 3 frases.",
    "pt": { "name": "...", "mission": "uma frase", "complete": "uma frase, o que você ganhou", "chapter": "Capítulo 3",
            "intro": ["3 parágrafos curtos: onde você está, o que falta, a missão"], "outro": ["2 parágrafos: o que você ganhou; o gancho para o próximo mundo"] },
    "en": { "...": "a mesma coisa em inglês natural (não tradução palavra por palavra)" },
    "elements": [
      {
        "id": "slug-em-minusculas",
        "level": "E | P | D",
        "main": true,
        "stop": "id da parada em data/stops que sustenta o elemento",
        "interaction": "PT: o que a pessoa vê e faz nesta estação do mapa (uma frase)",
        "spriteIdea": "PT: o objeto em pixel art que representa o elemento (curto, desenhável em 16x16)",
        "lab": { "id": "id de laboratório pronto, ou null", "status": "pronto | previsto | nenhum", "name": "nome do laboratório", "mexe": "o que a pessoa mexe", "responde": "o que o mecanismo mostra em resposta" },
        "logic": "PT: por que este passo vem exatamente aqui: o que ele usa do passo anterior e o que prepara para o seguinte. 1 a 2 frases.",
        "pt": { "name": "...", "comoSeFosse": "...", "comoE": "...", "ponte": "Diferente de ..." },
        "en": { "name": "...", "comoSeFosse": "...", "comoE": "...", "ponte": "Unlike ..." }
      }
    ]
  }
]
```

Regras do formato:
- **A ordem dos elementos na lista é a ordem do caminho** (sem pular etapas). Pense na sequência didática: do concreto ao abstrato, do essencial ao detalhe; um elemento P ou D vem logo depois do E que ele aprofunda.
- `main: true` só em elementos de nível E (são a missão do mundo); todo mundo tem pelo menos 2 elementos `main`.
- Laboratórios **prontos** que podem ser usados: `semanticField` (mapa de vizinhos de palavras, mundo 3), `transformerTower` (atenção na frase com "banco", mundo 4), `trainingForge` (complete a frase e treine com frases novas, mundo 6), `inferenceLine` (temperatura e geração passo a passo, mundo 8), `agentBridge` (com e sem a estante de fontes, RAG, mundo 10). Os demais laboratórios do plano são "previsto": descreva em `mexe`/`responde` o que seria, em uma frase cada.
- Siga a tabela do mundo na proposta (§5), mas você **pode ajustar** (juntar, reordenar, cortar) se isso deixar a sequência mais clara; explique no `logic`.
- Narrativa: o personagem já ganhou as peças dos mundos anteriores (1 dados: conjunto de treino; 2 tokens: tokenizador; 3 embeddings e posição; 4 atenção e camadas; 5 MLP; 6 pesos treinados; 7 o jeito de assistente; 8 publicado; 9 certificado; 10 ferramentas e memória). O intro retoma o gancho do mundo anterior; o outro fecha e aponta para o próximo.
- Linguagem: PT-BR claro e inclusivo, frases curtas, sem anglicismos desnecessários (quando o termo técnico for inevitável, explique-o na mesma frase).

Ao terminar, responda só com: o caminho do arquivo gravado, quantos elementos por mundo, e qualquer ponto em que você ajustou o plano da §5 ou ficou em dúvida sobre um fato (para revisão humana).
