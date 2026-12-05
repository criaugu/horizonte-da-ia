# Laboratórios interativos — catálogo

**Data:** 19/10/2026 · **Status:** para deliberação · **Projeto:** O Horizonte da IA

---

## 1. O padrão

Todo laboratório segue o que já funcionou no portal de tokens e na temperatura:

> **A pessoa mexe numa entrada ou num controle, e o mecanismo responde na hora.**

Regras comuns a todos:
1. **Sem pontos, vidas ou punição.** Não existe errar, só ver o que acontece.
2. **Honestidade sobre o que é real.** Cada laboratório leva um selo:
   - **"funciona de verdade, em miniatura"**: a conta é feita no navegador;
   - **"simulação ilustrativa"**: os resultados foram preparados para mostrar o efeito.
3. **Sem IA de verdade por trás**: nada de servidor, custo ou envio de dados. Tudo roda no navegador e sem internet.
4. **Resultado também em texto**, anunciado ao leitor de tela; controles por teclado; nada que exija arrastar sem uma alternativa por botão.
5. **Cada laboratório responde a uma pergunta** da parada em que está.

## 2. Os laboratórios da trilha Primeiros passos

Um por parada. Os dois primeiros já existem.

| # | Parada | Laboratório | Você mexe em… | E vê… | Tipo |
|---|---|---|---|---|---|
| 1 | Corpus e curadoria | **A peneira** | ligar e desligar filtros num monte de textos: tirar repetidos, tirar dados pessoais, tirar textos de baixa qualidade, tirar cópias de provas | o monte encolher e o "modelo de brinquedo" mudar: com repetidos, ele papagaia o mesmo slogan; com a prova vazada, a "nota" sobe sem ele saber mais | simulação ilustrativa |
| 2 | Tokenização | **O portal** (existe) + **comparar idiomas** | escrever a mesma frase em português, inglês e outra língua | quantos pedaços cada versão gasta, e por quê | funciona de verdade |
| 3 | Embeddings | **O mapa de vizinhos** | escolher uma palavra | as palavras mais próximas num mapa; "banco" fica entre "dinheiro" e "praça", porque sozinho é ambíguo | simulação ilustrativa (coordenadas preparadas) |
| 4 | Atenção | **De quem esta palavra depende?** | clicar numa palavra da frase; trocar a frase ("sentei no banco da praça" × "fui ao banco sacar dinheiro") | linhas de força para as palavras que mais pesam; o "banco" se mexe no mapa do laboratório 3 conforme a frase | simulação ilustrativa |
| 5 | Prever o próximo token | **Complete a frase** | primeiro você chuta a próxima palavra; depois **acrescenta frases ao "texto de treino"** | as chances que o modelo de brinquedo dá para cada palavra, e como elas mudam quando o texto de treino muda | **funciona de verdade**: um modelo minúsculo que conta quais palavras vêm depois de quais, treinado ali mesmo |
| 6 | Função de perda | **Aposte as fichas** | distribuir 100 fichas entre as palavras candidatas | a resposta real aparecer e a "nota de erro" ser calculada: errar com toda a convicção pesa muito mais do que errar dividido | funciona de verdade |
| 7 | Prompt e contexto | **A mesa cheia** | pôr mensagens e documentos sobre uma mesa de tamanho fixo; mudar onde fica a informação importante (começo, meio ou fim) | quando passa do limite, o que é mais antigo cai da mesa; a informação do meio é a que mais se perde ("perdido no meio") | simulação ilustrativa (a curva vem de pesquisa real, e o 56,1% é o número medido) |
| 8 | Geração passo a passo | **Volte e escolha outra** (extensão do laboratório atual) | em qualquer passo, escolher outra palavra no lugar da sorteada | a continuação inteira mudar a partir dali: cada escolha muda todo o resto | funciona de verdade |
| 9 | Softmax e temperatura | **A temperatura** (existe) + top-k e top-p | o controle de temperatura e um "corte" das opções raras | o leque ficar pontiagudo ou achatado; opções sem sentido saírem do sorteio | funciona de verdade |
| 10 | Alucinação e calibração | **Quanto dá para confiar?** | ver dez respostas com a confiança declarada e revelar quais estão certas | um gráfico se formar: "disse 90% de certeza" × "acertou de fato"; quando os dois não batem, falta calibração | simulação ilustrativa |
| 11 | RAG, ferramentas e memória | **Com e sem a estante** | fazer uma pergunta sobre um documento fictício (o horário da biblioteca do bairro) e escolher quais documentos buscar: o certo, um irrelevante, um desatualizado | sem fonte, o modelo inventa; com a fonte certa, acerta e cita; com a desatualizada, erra com confiança | simulação ilustrativa |

## 3. Laboratórios para a Jornada completa

| Parada | Laboratório | Você mexe em… | E vê… | Tipo |
|---|---|---|---|---|
| Posição | **Embaralhe a frase** | ligar e desligar a "informação de posição" em "o cachorro mordeu o homem" × "o homem mordeu o cachorro" | sem posição, as duas frases ficam idênticas para o modelo | funciona de verdade |
| Otimizador e taxa de aprendizado | **Desça a montanha** | o tamanho do passo e o botão "dar passos" | a bola chegar ao fundo, demorar ou ficar quicando de um lado para o outro, e a curva de erro ao lado | funciona de verdade |
| Preferências e alinhamento | **Qual resposta é melhor?** | escolher, várias vezes, entre duas respostas | o estilo do assistente de brinquedo ir se ajustando às suas escolhas; se você sempre escolhe a mais longa, ele fica prolixo (o risco de aprender a agradar) | simulação ilustrativa |
| Guardrails e ataques | **A caixa de entrada** | um assistente resumindo e-mails, um deles com uma instrução escondida; ligar e desligar o filtro e a permissão de enviar e-mails | o filtro barra parte dos ataques; a permissão limitada impede o estrago mesmo quando o ataque passa; uma camada só não basta | simulação ilustrativa |
| Ciclo do agente e observabilidade | **O agente em ação** | dar uma tarefa ("descobrir o horário da biblioteca e marcar na agenda") e "quebrar" uma ferramenta no meio | o ciclo passo a passo (decidir, usar ferramenta, observar, conferir), a nova tentativa ou a parada, e o registro de cada passo se formando ao lado | simulação ilustrativa |
| Quantização | **Menos bits** | um controle de "precisão dos números" | uma imagem em pixel art perdendo detalhe e o modelo de brinquedo ficando um pouco pior, mas bem mais leve | funciona de verdade |

## 4. Ligações entre laboratórios

Alguns laboratórios conversam entre si, e isso cria as associações que se quer:
- **Banco (3 → 4):** o "banco" ambíguo do mapa de vizinhos se resolve no laboratório de atenção. É a prova visível de que a atenção muda o sentido.
- **Do treino ao uso (5 → 6 → 8):** o mesmo modelo de brinquedo aprende no "Complete a frase", é avaliado no "Aposte as fichas" e gera no "Volte e escolha outra".
- **Da invenção à fonte (10 → 11):** quem viu a confiança enganar no laboratório 10 vê, no 11, a fonte resolver.

## 5. Construídos em 19/10/2026

| Laboratório | Cena (rota) | Código | Tipo |
|---|---|---|---|
| Complete a frase | `#/journey/training-forge` | `src/journey/js/36-word-model.js` + `56-labs-more.js` | funciona de verdade |
| Mapa de vizinhos | `#/journey/semantic-field` | `37-meaning.js` + `56-labs-more.js` | simulação ilustrativa (a conta de distância é real) |
| De quem esta palavra depende? | `#/journey/transformer-tower` | `37-meaning.js` + `56-labs-more.js` | simulação ilustrativa (a mistura ponderada é real) |
| Com e sem a estante | `#/journey/agent-bridge` | `56-labs-more.js` | simulação ilustrativa |

Os textos e os dados dos exemplos estão em `data/ui/*.json` (`hzDemoWords`, `hzDemoMeaning`, `hzDemoAttention`, `hzDemoRag`) e os estilos em `src/journey/css/32-labs-more.css`.

Verificado:
- `npm test` com 2096 verificações. Entre elas, o modelo de palavras aprende de verdade: uma frase acrescentada aumenta a chance da palavra. O "banco" sozinho fica entre dois grupos e, em cada frase, vai para um grupo diferente.
- `npm run test:a11y` no Chrome: os 4 laboratórios usados de verdade e axe sem violações.

Ajuste feito junto: em telas com menos de 1600 px, o painel com o laboratório não se recolhe mais sozinho quando um cartão abre.

## 6. Ordem sugerida de construção

1. **Complete a frase (5).** É o mecanismo real mais didático: mostra que o modelo aprende só com o texto que recebe, e reaproveita o motor de chances do laboratório da temperatura.
2. **De quem esta palavra depende? (4) com o mapa de vizinhos (3).** A atenção é o conceito mais difícil da jornada, e o exemplo do "banco" a torna visível.
3. **Com e sem a estante (11).** Mostra, de uma vez, por que a IA inventa e como a busca de fontes ajuda.

Depois: aposte as fichas, a mesa cheia, a peneira e a calibração.

## 7. Para decidir

1. A ordem de construção (§5).
2. Para as simulações ilustrativas, quem confere os exemplos preparados, para que o efeito mostrado seja fiel ao que acontece de verdade.
