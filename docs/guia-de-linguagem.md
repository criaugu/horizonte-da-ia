# Guia de linguagem — O Horizonte da IA

Vale para todo texto que a pessoa visitante lê: cenas (`data/experience.json`), paradas (`data/stops/*.json`), verbetes novos (`data/items/*.json`) e interface (`data/ui/*.json`). O validador aplica parte destas regras como **aviso** (`npm run validate:all`); o resto depende de revisão humana.

## 1. Para quem escrevemos

Pessoas da área de tecnologia **sem formação em IA**, estudantes, lideranças técnicas e público curioso. A pessoa pode ler com leitor de tela, em celular, em segunda língua, com pouco tempo ou com movimento reduzido. Escreva para que qualquer uma delas entenda na primeira leitura.

## 2. Clareza

1. **Fenômeno antes do nome.** Primeiro o que acontece; depois o termo técnico. Nunca o contrário no modo Essencial.
2. **Frases curtas.** No Essencial, até ~25 palavras por frase e uma ideia por frase. Voz ativa ("o modelo gera", não "é gerado pelo modelo").
3. **Termo técnico explicado na mesma frase** em que aparece pela primeira vez: "um *token* (pedaço de palavra que o modelo manipula)".
4. **Siglas expandidas** na primeira ocorrência de cada parada: "RAG (geração aumentada por recuperação)".
5. **Sem dupla negação, sem ironia, sem expressões regionais** que não se traduzem.
6. **Números com fonte e ordem de grandeza.** "Dezenas de milhares", "cerca de 15 vezes (Petrov et al., 2023)". Nada de falsa precisão.
7. **Valores inventados para ensinar são marcados.** Todo exemplo com números que não vêm de uma fonte leva `"illustrative": true` e a interface mostra "valores ilustrativos".

## 3. Inclusão

### 3.1 Gênero

- Trate a pessoa por **"você"**: é neutro em português e em inglês.
- Para terceira pessoa, use formas neutras **sem neopronomes nem marcas gráficas** (`x`, `@`, `e` final), que leitores de tela leem mal: "quem visita", "a pessoa", "as pessoas", "a equipe", "quem desenvolve".
- Evite: "o usuário", "o visitante", "os alunos", "todos". Prefira: "quem usa", "quem visita", "estudantes", "todas as pessoas".
- Em exemplos com profissões ou nomes, **alterne gêneros e origens** e não reforce estereótipos (a engenheira e o enfermeiro, não só o contrário).

### 3.2 Capacitismo

Não use deficiência como metáfora de erro ou ignorância.

| Evite | Prefira |
|---|---|
| às cegas, cegamente | sem verificar, sem informação |
| ponto cego | ponto não observado, lacuna |
| "o modelo fica surdo/cego para…" | "o modelo não recebe…" |
| louco, doido, insano | inesperado, absurdo, instável |
| EN: blind spot, blindly | gap, unobserved area; without checking |
| EN: sanity check | quick check, consistency check |
| EN: dummy | placeholder, sample |
| EN: crazy, lame, crippled | unexpected, weak, degraded |

Quando a biologia trata de fato de visão, audição ou deficiência (por exemplo, no verbete da cóclea), descreva com precisão e respeito. A restrição vale para o uso metafórico.

### 3.3 Racismo linguístico e termos técnicos legados

| Evite | Prefira |
|---|---|
| lista negra / lista branca | lista de bloqueio / lista de permissão |
| denegrir | difamar, desqualificar |
| mestre/escravo | principal/réplica, coordenador/executor |
| EN: blacklist / whitelist | blocklist / allowlist |
| EN: master/slave | primary/replica |

### 3.4 Exemplos diversos e seguros

- Varie línguas, países e contextos. Não use só exemplos em inglês e cenários dos EUA. Quando a parada trata de idioma (tokenização), compare português, inglês e ao menos uma língua sub-representada.
- **Nunca use dados pessoais reais** (nome + CPF, prontuário, endereço) em exemplos, em respeito à LGPD (Lei 13.709/2018). Dados de saúde, só genéricos e fictícios.
- Evite exemplos que dependam de cultura pop muito local ou de conhecimento prévio de matemática além do ensino médio no modo Essencial.

## 4. Precisão sobre IA

1. **Não antropomorfize sem marcar.** O modelo não "pensa", "sente", "quer", "entende" ou "sabe" no sentido humano. Prefira "calcula", "representa", "gera", "atribui probabilidade". Quando o nome técnico é antropomórfico (atenção, memória, alucinação), diga que é um nome técnico e o que ele significa de fato.
2. **Modelo ≠ agente ≠ produto.** "Modelo" é a rede treinada; "agente" é modelo + programa ao redor + ferramentas + ciclo de execução; "sistema" ou "produto" inclui também interface, regras e infraestrutura.
3. **Nada de pipeline universal.** Diferentes famílias de modelos combinam métodos diferentes. Use "em geral", "em muitos modelos", "uma abordagem comum é".
4. **Toda metáfora tem limite explícito.** Campo `limit` obrigatório, com uma diferença funcional concreta, não um aviso genérico.
5. **Datas e estado da arte.** Escreva "em 2026, é comum…" em vez de "atualmente" quando a afirmação puder envelhecer.

## 5. Fontes consultáveis

1. Toda afirmação factual relevante aparece em `evidence` com ao menos uma fonte.
2. **Prefira acesso aberto** (arXiv, documentação oficial, cursos abertos, ACL Anthology, PubMed Central). Marque `access: "paywall"` quando não for aberta.
3. **Prefira fontes primárias** (artigo original, documentação do fornecedor, norma) a resumos. Use Wikipédia apenas como último recurso.
4. Inclua **material em português** de boa qualidade quando existir (`lang: "pt"`), sem forçar.
5. Toda fonte é **verificada antes de entrar**: abra a URL e confira título, autoria e ano; registre a data em `verified`. Só `https://`.
6. Nunca invente título, autoria, ano, DOI ou número. Na dúvida, deixe de fora e registre no relatório.

## 6. PT e EN

- Os dois idiomas entram juntos, com o **mesmo sentido e a mesma estrutura** (mesmo número de passos, equívocos e termos de glossário), mas **não são tradução literal**: o exemplo pode ser adaptado ao idioma ("O gato subiu no telhado" / "The cat climbed onto the roof").
- Se um exemplo depende do idioma (contagem de tokens), os números de cada versão precisam valer para aquela versão ou ser marcados como ilustrativos.
