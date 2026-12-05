# Guia da linguagem Simples (estilo de leitura)

O jogo tem três **estilos de leitura**, escolhidos pela pessoa (não pela idade) no perfil ou em Opções, e mudados a qualquer momento:

| Estilo | O que a pessoa lê |
|---|---|
| **Simples** | A camada deste guia: frases curtas, exemplos do dia a dia, o termo técnico depois do fenômeno. |
| **Padrão** | O texto atual do jogo (`docs/guia-de-linguagem.md`). |
| **Técnico** | O texto Padrão, com o "Por dentro" aberto por padrão e a trilha completa sugerida. Não tem texto próprio. |

A camada Simples **complementa** `docs/guia-de-linguagem.md`: tudo o que aquele guia pede continua valendo. Este guia só acrescenta o que muda.

## O que nunca muda (invariantes)

1. **A ideia central e a correção técnica.** Simplificar é escolher o que dizer, nunca dizer algo falso. Se a versão simples só fica correta com uma omissão, a omissão é consciente e a frase não afirma o contrário ("o modelo entende", "escolhe", "sabe que errou" são proibidos).
2. **As três camadas de cada elemento**: "Como se fosse" (comparação do dia a dia), "Como é" (o que acontece de verdade) e "Onde a comparação para" (a `ponte`). A `ponte` pode ser mais curta, **nunca omitida e nunca vaga**: ela diz um ponto específico em que a comparação falha. "A comparação não é perfeita" não cumpre o papel.
3. **Os nomes técnicos**: nunca são trocados por outro nome. Só entram depois, explicados. O mesmo termo é usado do mesmo jeito em todo o jogo (uma coisa, um nome).
4. **Números e fontes**: números só quando ensinam, e sempre corretos; nada é inventado para soar simples. Valores ilustrativos continuam marcados como ilustrativos.
5. **A ordem dos mundos e dos passos**, os identificadores (`id`, `stop`, `lab`) e a quantidade de itens de cada lista.
6. **O tratamento "você"** e a voz do jogo (você é a IA). Sem tom de professor: nada de "Muito bem!", diminutivos, exclamações ou elogio automático. A camada Simples **não é infantil**: adolescentes e adultos também a leem.

## Regras objetivas da camada Simples

1. **Frase de até 15 palavras** e uma ideia por frase. Parágrafo de até 3 frases.
2. **Voz ativa**, sujeito explícito, sem oração intercalada.
3. **Termo técnico**: primeiro o fenômeno, depois o nome, no padrão "[o que acontece]. Esse passo se chama [termo]."
4. **Um termo novo (ou uma sigla) por parágrafo.** A sigla só aparece depois da explicação.
5. **Exemplos do cotidiano de uma criança brasileira**: casa, escola, comida, jogos, rua, bola, feira, ônibus. Evite banco, empresa, cofre, roteador, mesa de som, concurso, júri.
6. **Números**: um ou dois por bloco; o resto vira "muitos" ou "milhões" (sem mudar a ordem de grandeza).
7. **Estrangeirismos** só quando são o nome técnico (token, prompt). Nada de "forward pass" sem tradução, "cabelo black" etc.
8. **Mensagens de estado ou erro**: até 20 palavras: o que aconteceu e o que fazer.
9. **Palavras difíceis**: prefira a mais comum que continue correta ("juntar" a "agregar", "peça" a "componente").

## Cuidados de conteúdo (onde a simplificação costuma virar erro)

- **Atenção, embedding, perda, pós-treino**: não diga que o modelo "entende", "escolhe uma palavra", "presta atenção de verdade", "sabe que errou" ou "quer agradar". Diga o que o cálculo faz.
- **Token** não é palavra: pode ser parte de palavra, sinal, espaço.
- **Aleatoriedade e probabilidade**: se for citar, use "mais provável", não porcentagens soltas.
- **Ataques e segurança**: explique o princípio (confiar no que não devia), sem passo a passo.
- **Quando a simplificação omite algo** (por exemplo, o mecanismo interno): deixe a camada "Como é" correta e curta; o detalhe fica no Padrão e no "Por dentro".

## Onde ficam os textos Simples

```
data/simple/worlds/<mundo>.json      textos dos elementos e do mundo (missão, conclusão, narrativas)
data/simple/stops/<parada>.json      textos da parada (exemplo do dia a dia, exemplo passo a passo, limite etc.)
data/simple/glossary/<parte>.json    definições do glossário
```

Cada arquivo tem blocos `pt` e `en` com **as mesmas chaves** e os mesmos tipos do texto original. O que faltar cai no texto Padrão (nada quebra se um campo não tiver versão Simples). O formato exato está nos arquivos de exemplo e é conferido por `npm test` e por `npm run lint:simples`.

## Como conferir

`npm run lint:simples` mede, em cada texto Simples, frases acima de 15 palavras (aviso acima de 18, erro de estilo acima de 25), parágrafos acima de 3 frases, estrangeirismos da lista de atenção e paridade PT/EN. É um apoio: a correção técnica é conferida por revisão humana e pelo agente revisor de IA (`.claude/agents/horizonte-revisor-ia.md`), e o texto deve ser testado com leitores reais antes de ser promovido (`docs/guia-de-linguagem.md`).
