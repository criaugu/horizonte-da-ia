# Revisão técnica: mundos 5 (`neuronios`) e 6 (`treino`)

**Agente:** horizonte-revisor-ia · **Data:** 20/10/2026 · **Paradas:** pesos-camadas, mlp-normalizacao, previsao-proximo-token, camada-saida, funcao-perda, retropropagacao, otimizador.

Conferido e correto: os 47 bi / 13 bi do Mixtral, os dois terços dos pesos na MLP, o efeito da taxa de aprendizado, "calcular o gradiente não muda o peso", a ReLU. Fontes novas confirmadas: PaLM §2 ("No biases were used in any of the dense kernels or layer norms"), Carlini et al. 2023, a análise de roteamento do Mixtral.

| elemento | trecho | problema | correção mínima PT | correção mínima EN | fonte |
|---|---|---|---|---|---|
| especialistas (m5) | analogia da triagem | **induz erro**: sugere especialista por assunto | acrescentar à ponte: "…e os especialistas não são de assuntos: no Mixtral, a escolha não segue o tema do texto." | "…and the experts are not subject experts: in Mixtral, routing does not follow the topic." | jiang-2024 (análise de roteamento) |
| normalizacao (m5) | "sem mudar a direção dele" | **impreciso**: só vale para a RMSNorm antes do ganho | "…para um tamanho padrão; na RMSNorm, sem mudar a direção." | "…to a standard size; with RMSNorm, without changing its direction." | zhang-sennrich-2019, ba-2016 |
| normalizacao (m5) | "Sem isso… os números poderiam crescer ou encolher demais" | **impreciso** (na pre-norm, o residual continua crescendo) | "Ela mantém numa escala estável o que entra em cada atenção e em cada MLP, e isso deixa o treino mais estável." | "It keeps what enters each attention and MLP at a stable scale, which makes training more stable." | ba-2016, xiong-2020 |
| lab trainingForge (m6, pronto) | "Treinar com esta frase"; "0% para o modelo" | **induz erro** no mundo do gradiente: o modelo só conta trigramas; um modelo real nunca dá 0% | na nota: "Ele não ajusta pesos: só conta. O treino de verdade é o ciclo perda, retropropagação, otimizador." Trocar "0%" por "quase 0% (num modelo de verdade, nunca exatamente zero)" | "It does not adjust weights: it only counts. Real training is the loss, backpropagation, optimizer loop." | funcao-perda, camada-saida |
| retropropagacao (m6) | "o erro é repartido de trás para a frente" | **induz erro**: o gradiente mede sensibilidade, não é fatia do erro | "Depois vem a volta: de trás para a frente, calcula-se quanto a perda mudaria se cada peso mudasse um pouco; isso é o gradiente…" | "Then comes the way back: from back to front, it works out how much the loss would change if each weight changed slightly; that is the gradient…" | goodfellow-2016-cap6, d2l-pt-retropropagacao |
| lab "Um peso aprende" (m6) | nome; "para que lado esse peso deveria ir" | **induz erro**: o gradiente aponta para onde a perda sobe | nome "A seta de um peso"; "a seta mostra para onde a perda sobe; o passo vai no sentido contrário" | "A weight's arrow"; "the arrow points to where the loss rises; the step goes the other way" | retropropagacao, otimizador |
| outro/complete (m5); intro/logic (m6) | "estrutura completa", "corpo inteiro", "Você está montado" | **ordem**: a camada de saída só aparece no mundo 6 | m5 outro: "…Falta só a peça do alto da torre, que você conhece no próximo mundo." | "…Only the piece at the top of the tower is missing; you'll meet it in the next world." | camada-saida |
| pesos (m5) | "cada conta também tem um viés" | **impreciso** | "muitas contas também têm um viés" | "many sums also have a bias" | nova: Chowdhery et al. 2022, PaLM, arXiv 2204.02311 §2 (verificado) |
| mlp e pesos (m5) | "associações que você aprende", "ficam sobrepostas", "fica espalhado" | **ordem** | "que você vai aprender", "vão ficar sobrepostas", "vai ficar espalhado" | "will learn", "will overlap", "will be spread" | pesos-camadas, mlp-normalizacao |
| mlp (m5) | "cerca de dois terços dos seus pesos"; "quatro vezes mais larga" | **impreciso** | "dois terços dos pesos dos andares"; "em geral, cerca de quatro vezes" | "two-thirds of the floors' weights"; "usually about four times" | geva-2021, slp3-cap7, vaswani-2017 |
| mlp (m5) | "recebe só os ajustes que a bancada reconhece" | **leve** | "recebe só os acréscimos…" | "gets only the additions…" | mlp-normalizacao |
| ativacao (m5) | "como a GELU" | **sem fonte** | "como a GELU e a SwiGLU" | "such as GELU and SwiGLU" | nova: Hendrycks e Gimpel 2016, arXiv 1606.08415 (URL a verificar); slp3-cap7 |
| sobreajuste (m6) | comoE e ponte | **sem fonte** | sem mudança no texto; acrescentar fontes | — | novas: Goodfellow et al., *Deep Learning*, cap. 5 §5.2; Carlini et al. 2023, arXiv 2202.07646 (verificado) |
| neuronio (m5) | "Por dentro, você é essa conta" | **impreciso** | "Boa parte de você é essa conta…"; na ponte, "e podem ser negativos" | "Much of you is this sum…"; "and they can be negative" | pesos-camadas |
| pesos (m5) | comoE; logic "pela primeira vez" | **ordem**: risco de achar que os pesos ficam só na MLP | acrescentar: "Os vetores do mundo 3 e as contas da atenção também são feitos deles." | "The vectors from world 3 and the attention sums are made of them too." | pesos-camadas |
| proximo-token (m6) | ponte: "milhares de opções" | **impreciso** | "dezenas de milhares" | "tens of thousands" | slp3-cap7 |
| lab "Aposte as fichas" (m6) | 0 fichas na certa | **induz erro** | "com 0 fichas, a perda é infinita" | "with 0 chips, the loss is infinite" | funcao-perda |
| lab "O neurônio" (m5) | "o que mudou foi só um peso" ao girar o viés | **inconsistente** | "o que mudou foi só um número" | "only one number changed" | — |

Sem problemas: camada-saida, perda (comoE e ponte) e otimizador.

**Veredito m5:** pronto com correções. **Veredito m6:** pronto com correções (o mais urgente é a nota do trainingForge, laboratório já pronto). Os ajustes de laboratório foram repassados aos agentes L1 e L2.
