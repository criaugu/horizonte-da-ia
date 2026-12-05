# Pedagogia das analogias: base de evidências para a v3

**Data:** 19/10/2026 · **Status:** subsídio para deliberação · **Refere-se a:** `auditoria/proposta-horizonte-v3.md`

---

## 0. Como ler este documento

**Escopo.** O documento reúne o que a literatura diz sobre cinco perguntas e o que isso implica para a v3:
1. ensinar com analogias;
2. usar uma analogia ou várias;
3. lugar e memória;
4. analogias correntes para explicar IA;
5. antropomorfismo.

**Método de verificação.** Cada fonte foi conferida em pelo menos um registro primário: a página da editora, o DOI no Crossref ou no OpenAlex, o PubMed ou o PDF da autoria. Quando foi possível, li o texto integral. Na tabela da seção (c), a coluna "Verificado" diz até onde fui:

| Marca | Significado |
|---|---|
| **texto** | li o texto integral, ou a seção citada |
| **resumo** | li o resumo oficial e confirmei os metadados (autoria, ano, veículo, DOI) |
| **metadados** | só confirmei que a obra existe e seus dados; o conteúdo não foi lido |
| **[não verificado]** | não consegui abrir a fonte primária; a informação vem de fonte secundária |

**Três ressalvas que valem para tudo:**
1. **Quem foi estudado.** Quase toda a pesquisa sobre analogias vem de aulas de ciências do ensino fundamental e médio, **com professor mediando**. O público da v3 são adultos de tecnologia, sozinhos diante de uma interface. Transferir esses achados é **inferência minha**, sinalizada como tal.
2. **Autoria das sínteses.** Em cada recomendação, separo "o que a fonte diz" de "o que proponho para a v3".
3. **Datas.** Várias fontes sobre IA são de 2025 e 2026 e têm amostras pequenas ou são ensaios. Elas indicam riscos, mas não medem prevalência.

---

## Síntese

- O formato **"como se fosse → como é"** está alinhado com os três modelos clássicos: TWA (Glynn), mapeamento estrutural (Gentner) e FAR (Treagust, Harrison e Venville). Falta, porém, o passo que os três tratam como indispensável: **dizer explicitamente onde a analogia falha**. Na v3 esse passo existe só como regra ("ela não é esticada") e, no exemplo do quebra-cabeça, como "a passagem". Ele precisa virar **campo obrigatório de cada objeto**.
- Para conceitos difíceis, a literatura favorece **várias analogias que se corrigem entre si**, não uma só ampla, desde que **integradas** e com os limites ditos. Um único escritório com objetos relacionados entre si é um bom suporte para isso.
- A evidência de que **lugares ajudam a lembrar** é real, mas estreita: listas, recordação em ordem e estudos com risco alto de viés. Ela não demonstra que um ambiente 3D melhora a **compreensão** de conceitos. O escritório deve ser vendido internamente como **organizador**, não como "palácio da memória".
- Slogans como "autocompletar turbinado", "papagaio estocástico" e "o modelo pensa" **capturam algo verdadeiro, mas tomam a parte pelo todo** (Lin, 2026). Na v3 eles devem aparecer como **equívocos comentados**, nunca como explicação.
- A distinção entre **memória paramétrica, contextual e externa** (Lin, 2026) coincide com a geografia da sala: estante, mesa, agenda e arquivo. Ela deve ser tornada explícita.
- Quanto ao antropomorfismo, a v3 já acerta na regra 5. Falta estendê-la aos **papéis humanos** (chefe, mestre de obras, entregador, aluno corrigido), categoria que a literatura considera difícil de corrigir só trocando palavras (Inie, Zukerman e Bender, 2026).

---

## (a) Dez recomendações práticas

### 1. Tornar obrigatório o passo "onde a comparação para"

**O que as fontes dizem.**
- O modelo TWA tem seis passos; o quinto é **"indicar onde a analogia falha"** (Glynn, 1991, via Herr [S3]; versão adaptada aplicada em Harrison e Treagust, 1993 [S4]).
- No guia FAR, a fase de ação inclui, além da familiaridade com o análogo e do mapeamento, **negociar onde a analogia falha**: "ways that the analogue and the target are not alike are explicitly identified" (Treagust, Harrison e Venville, 1998, descrito por Jonāne, 2015 [S5, S6]).
- Brown e Salter (2010) [S8] recomendam especificar "both its components and its limitations".
- A prática real raramente cumpre esse passo:
  - analogias de livros didáticos frequentemente "not discussing limitations" (Körhasan e Hıdır, 2019 [S9]);
  - professores experientes raramente declaram os limites (Thiele e Treagust, 1994 [S10]);
  - no estudo de Harrison e De Jong (2005) [S12], o professor "planned to discuss where each analogy broke down but did not", e os autores insistem que se mostre sempre onde ela falha.

**Para a v3.**
- Criar no catálogo (fase A) um campo **"Onde a comparação para"** para cada objeto, com uma ou duas frases.
- Esse campo deve dizer qual inferência errada a analogia convida e por que ela não vale.
- O campo aparece na camada 2, junto do "como é", e não só na camada 4 ("equívocos comuns"). O texto "A passagem" do quebra-cabeça (§3.5) é o modelo a seguir.

**Força da evidência:** alta como consenso de modelos instrucionais. Ensaios controlados que isolem só esse passo são escassos; Harrison e Treagust (1993) é um estudo de caso.

### 2. Escolher e explicar o objeto pela relação que ele compartilha, não pela aparência

**O que as fontes dizem.**
- Na teoria do mapeamento estrutural, o que se transfere da base para o alvo são **relações entre objetos, não atributos**. O mapeamento prefere **sistemas de relações conectadas** (sistematicidade) (Gentner, 1983 [S1]).
- O exemplo clássico de Gentner é a bateria comparada a um reservatório. A analogia vale porque ambos armazenam e liberam energia potencial, e não porque os dois são cilíndricos.
- Richland e Simms (2015) [S16] acrescentam três condições para a analogia funcionar:
  - quem aprende precisa notar que a relação é o que importa;
  - precisa ter recursos de atenção para manter as relações na cabeça;
  - precisa reconhecer **semelhanças e diferenças**.

**Para a v3.**
- A regra 2 da §4 ("faz o mesmo movimento que a IA faz") é exatamente o critério de Gentner, e está correta.
- Proponho complementá-la com um teste de catálogo: **"Quais são as duas ou três relações que valem nos dois lados?"**. Se a resposta for só "parece" ("o arquivo de aço parece um banco de dados"), o objeto é fraco.
- Cada objeto deve levar uma linha de mapeamento explícita, por exemplo: *pasta da gaveta : documentos parecidos :: região do espaço : vetores de sentido parecido*.

**Força:** alta (teoria clássica, com vasta replicação em ciência cognitiva).

### 3. Conferir a familiaridade com o público real, nas duas línguas

**O que as fontes dizem.**
- O guia FAR começa pela **familiaridade**: o conceito é difícil ou abstrato? O análogo é familiar? Se o análogo não é familiar, a compreensão fica limitada (Jonāne, 2015 [S6], sobre Treagust et al., 1998 [S5]).
- Harrison e De Jong (2005) [S12] relatam que uma estudante rejeitou analogias que percebia como masculinas.
- Long e Magerko (2020) [S30] recomendam considerar identidade, valores e origem de quem aprende (*Design Consideration 9*).

**Para a v3.**
- A regra 1 ("se reconhece em 10 segundos") testa o **reconhecimento**, mas não a familiaridade com o **funcionamento** do objeto. Muita gente reconhece um termostato sem saber que girar demais "esquenta e esfria de novo".
- No teste da fase C, verificar duas coisas: se a pessoa **sabe como o objeto funciona** e se o mapeamento que ela faz é o pretendido.
- Revisar o elenco de figuras humanas com a regra de alternância de gênero do `docs/guia-de-linguagem.md` §3.1. Hoje a lista tem chefe, mestre de obras e entregadores, figuras que tendem a ser imaginadas como masculinas.

**Força:** moderada (estudos de caso e diretriz de síntese).

### 4. Mostrar o objeto e o mecanismo real lado a lado, e pedir que a pessoa compare

**O que as fontes dizem.**
- Matlen et al. (2011) [S18] compararam dois grupos de crianças:
  - um viu figuras **do análogo e do alvo**;
  - o outro viu só figuras do alvo.
  O primeiro grupo transferiu melhor o que aprendeu, em tarefas próximas e distantes.
- A meta-análise de Alfieri, Nokes-Malach e Schunn (2013) [S15] reuniu 57 experimentos. **Comparar casos** produziu mais aprendizagem do que estudá-los em sequência (d = 0,50). O efeito foi maior quando:
  - se pediu a quem aprende que **procurasse as semelhanças**;
  - o **princípio** foi dado **depois** da comparação.
- Gentner, Loewenstein e Thompson (2003) [S14]: comparar dois casos lado a lado superou estudá-los separadamente.
- Brown e Clement (1989), citados por Jonāne (2015) [S6], defendem engajar quem aprende no raciocínio, em vez de só apresentar a analogia [não verificado no original].

**Para a v3.**
- Ao "aproximar", o objeto continua visível enquanto o "como é" anima o mecanismo real ao lado, por exemplo as peças do quebra-cabeça junto de uma frase real cortada em tokens. Isso dá à pessoa as duas representações ao mesmo tempo.
- Antes de revelar o "como é", fazer uma **pergunta curta de comparação** ("O que a peça e o pedaço de texto têm em comum?"), com resposta opcional que não bloqueia o avanço.
- Isso substitui, numa interface sem professor, a "negociação" que o FAR atribui ao docente. A substituição é inferência minha; nenhuma fonte testou essa troca.

**Força:** alta para a comparação lado a lado (meta-análise). Moderada para a pergunta de comparação numa interface autoguiada (extrapolação).

### 5. Para conceitos difíceis, usar duas ou mais analogias que se corrigem, ligadas entre si

**O que as fontes dizem.**
- Spiro, Feltovich, Coulson e Anderson (1989) [S11] afirmam que analogias simples, úteis no começo, "may later become serious impediments". Elas "seduce learners into reducing complex concepts to a simpler and more familiar analogical core". A alternativa que os autores defendem é **múltiplas analogias**: cada uma cobre aspectos que a outra distorce.
- Harrison e De Jong (2005) [S12] recomendam múltiplas analogias, mas observaram que estudantes "tended to see elements of the multiple models in isolation" e fizeram mapeamentos pouco confiáveis.
- Chiu e Lin (2005) [S13] usaram múltiplas analogias como andaime e relatam ganhos de compreensão e superação de equívocos sobre corrente elétrica, com quatro grupos: sem analogia, analogia única, analogias semelhantes e analogias complementares. Pelo resumo, não consegui confirmar qual grupo se saiu melhor [não verificado].
- Clement (1993) [S19] mostrou ganhos com **cadeias de analogias-ponte**: casos intermediários que levam de uma intuição firme ao caso-alvo.

**Para a v3.**
- Manter um objeto principal por conceito e prever, para os **conceitos de maior risco de equívoco**, um **segundo objeto que corrige o primeiro**. Exemplos:
  - **Pesos:** a estante ("o que se leu fica na cabeça") convida a pensar que o modelo guarda páginas. O arquivo de aço (embeddings) e o livro tirado da estante (RAG) corrigem essa ideia, porque mostram que guardar e consultar são coisas diferentes.
  - **Alucinação:** o quebra-cabeça sem imagem na tampa explica a coerência sem verdade. A previsão do tempo pela janela explica a calibração. Uma analogia não basta para as duas ideias.
- As ligações "isso se conecta com…" (já previstas na §3.5) devem **nomear a diferença**, não só a vizinhança: "a estante é o que ficou nos pesos; o livro na mesa é o que foi buscado agora".
- **Evitar objetos sobrecarregados.** O cardápio hoje carrega temperatura, amostragem, softmax e camada de saída. Isso aproxima a "analogia única ampla" que Spiro critica. Proponho uma ou duas relações por objeto e os subconceitos em objetos vizinhos.

**Força:** moderada (capítulo teórico muito citado e estudos de caso e de intervenção pequenos).

### 6. Fazer da sala o mapa das três memórias do modelo

**O que as fontes dizem.**
- Lin (2026) [S34] propõe um "modelo mínimo" de sistemas com LLM em quatro distinções. Uma delas separa:
  - **memória paramétrica**: o que fica nos pesos, uma compressão com perdas e enviesada dos dados;
  - **memória contextual**: o que está na janela de contexto, uma memória de trabalho limitada;
  - **memória externa**: registros, perfis e bases consultadas pelo produto.
- Segundo Lin, as confusões sobre "lembrar", "esquecer" e "aprender com a conversa" vêm de misturar essas camadas.
- Schneller et al. (2026) [S35] entrevistaram 21 pessoas leigas e encontraram exatamente essas confusões: o ChatGPT "consulta seu banco de dados", "aprende" com cada correção, guarda cada entrada e a reutiliza.

**Para a v3.**
- A sala já tem essa estrutura: a **estante** é a memória paramétrica, a **mesa** é o contexto, e a **agenda, o arquivo e o livro buscado** são a memória externa.
- Proponho declarar isso na própria interface, por exemplo num texto curto ao olhar para a direita: "O que está na estante ficou nos pesos. O que está na mesa é só desta conversa. O que está na agenda fica guardado fora do modelo."
- Isso também prepara o tema de privacidade (LGPD), porque Lin associa os riscos de privacidade sobretudo à memória externa.

**Força:** moderada. Lin é uma *Perspective* (síntese argumentada, não experimento). Schneller et al. é qualitativo, com n = 21. A convergência das duas fontes é o que pesa.

### 7. Tratar slogans como equívocos comentados e confrontar as preconcepções

**O que as fontes dizem.**
- Lin (2026) [S34] cataloga os slogans "glorified autocomplete", "just next-token predictors", "stochastic parrots", "a blurry JPEG of the Web", "bullshit generators" e "average of the internet". Ele argumenta que cada um "capture[s] genuine features" mas toma a parte pelo todo. Sobre o primeiro: a descrição como previsor do próximo token é correta no nível do mecanismo, mas fica enganosa quando vira explicação completa. Com ferramentas, "the predictor is unchanged; the system is not".
- O termo "papagaio estocástico" nasceu num artigo sobre riscos de escala, origem dos dados e texto sintético. Ali, o modelo é descrito como um sistema que costura formas linguísticas "without any reference to meaning" (Bender et al., 2021 [S32], §6). Lin observa que o slogan foi depois descolado desse escopo.
- Shanahan (2024) [S31] diz que, no nível de engenharia, o LLM faz previsão do próximo token, mas que isso não esgota o que o **sistema** em volta faz.
- A Anthropic (2025) [S53] relata indícios de que um modelo "plans ahead" ao escolher rimas, com ressalvas do próprio texto: o método capta "a fraction of the total computation" e pode ter artefatos.
- Mitchell e Krakauer (2023) [S33] mostram que a questão "o modelo entende?" está em aberto entre especialistas.
- Até "alucinação" é contestada: Hicks, Humphries e Slater (2024) [S46] propõem outro enquadramento.
- Sobre preconcepções do público:
  - Long e Magerko (2020) [S30] recomendam reconhecer preconcepções vindas da mídia e trabalhar a partir delas (*Design Consideration 13*);
  - Schneller et al. (2026) [S35] sugerem **cenários que contradigam** o modelo mental da pessoa, como repetir a mesma pergunta e comparar as respostas.

**Para a v3.**
- Nenhum slogan aparece como "como se fosse" ou "como é".
- Na camada 4 ("por dentro"), cada objeto relevante ganha uma linha "Você pode ter ouvido que…", com o que o slogan acerta e o que ele deixa de fora. No caderno à caneta, por exemplo: "É verdade que o modelo gera um token por vez. Não é verdade que isso o impeça de produzir textos com estrutura de longo alcance."
- Incluir pelo menos **um "teste do equívoco" interativo** na mesa. O cardápio é candidato natural: o mesmo pedido gera respostas diferentes. A experiência contradiz diretamente a crença de que "a resposta está guardada num banco de dados".
- Manter "alucinação" como termo de mercado, explicado e com a ressalva de que é contestado.

**Força:** moderada (ensaios e estudos qualitativos convergentes; não há ensaio controlado sobre "slogan comentado" contra "slogan omitido").

### 8. Escrever o "como é" em linguagem funcional e cuidar dos papéis humanos

**O que as fontes dizem.**
- **O risco existe.**
  - Shanahan (2024) [S31] afirma que termos como "knows", "believes" e "thinks" "obfuscate mechanism and actively encourage anthropomorphism". Ele recomenda voltar sempre ao funcionamento real.
  - Long e Magerko (2020) [S30] relatam que explicações com agência ("I selected this because it seemed like something you would enjoy") elevam a inteligência percebida mais do que explicações técnicas.
- **Os danos também.**
  - Abercrombie et al. (2023) [S43]: a personificação pode levar a confiança excessiva nas saídas.
  - Placani (2024) [S44]: o antropomorfismo funciona como *hype* e distorce julgamentos de responsabilidade e confiança.
  - O Guia PAIR do Google [S52]: "Don't create unrealistic expectations by presenting the AI as human-like."
- **O mecanismo psicológico.** Antropomorfizamos mais quando o conhecimento sobre pessoas está acessível e quando queremos entender e prever um comportamento (Epley, Waytz e Cacioppo, 2007 [S45]). Uma experiência em primeira pessoa num escritório cheio de gente ativa as duas condições.
- **O remédio.** Inie, Zukerman e Bender (2026) [S42] propõem o princípio *functionality-first*: descrever o sistema pelo que se pode fazer com ele, deixando o pensar com as pessoas. A taxonomia deles inclui a categoria **"Human role analogy"** (tutor, assistente, mentor). Para essa categoria, dizem os autores, "there were no simple replacements": é preciso reenquadrar a explicação.
- **A nuance.** Num experimento com 954 participantes, descrições antropomorfizadas não aumentaram a confiança de modo geral; o efeito dependeu do tipo de produto e da categoria (Inie, Druga, Zukerman e Bender, 2024 [S41]). O risco é real, mas não é automático.

**Para a v3.**
- A regra 5 ("os objetos explicam; a pessoa observa") está bem fundamentada. Proponho estendê-la:
  - **(a) O sujeito da frase é o mecanismo ou a pessoa usuária, nunca "a IA quer, acha ou sabe".** No "como é", escrever "o modelo calcula…" e "o sistema busca…", nunca "o modelo entende que…".
  - **(b) A agência humana fica com humanos.** O post-it do chefe (system prompt) e o formulário de avaliação (RLHF) estão certos: quem escreve e quem avalia são pessoas.
  - **(c) As figuras que fazem o papel do modelo precisam de revisão**, porque são *human role analogies* para o próprio sistema:
    - os **entregadores** fazem o papel dos agentes; proposta: deslocar a analogia para o **aplicativo de rota que recalcula**, com a pessoa entregadora como quem define o destino e confere;
    - o **mestre de obras** faz o papel do orquestrador de vários agentes; proposta: deslocar para o quadro de tarefas;
    - a **prova corrigida** põe o modelo no lugar de um estudante;
    - a **pasta que circula** dá a cada camada uma pessoa que comenta.
  - Essas trocas são propostas para deliberação. Nenhuma fonte testou estes objetos específicos.

**Força:** moderada a alta para o risco (múltiplas fontes); baixa e heterogênea para o tamanho do efeito na confiança.

### 9. Calibrar a confiança: dizer o que o sistema não faz e não deixar a explicação inflar

**O que as fontes dizem.**
- Steyvers et al. (2025) [S37] mostraram que as pessoas **superestimam a precisão** das respostas de LLMs quando recebem as explicações padrão do modelo. Também mostraram que **explicações mais longas aumentaram a confiança** sem aumentar o acerto.
- Colombatto, Birch e Fleming (2025) [S39], com n = 410: atribuir **inteligência** ao modelo correlacionou fortemente com aceitar seus conselhos.
- Colombatto e Fleming (2024) [S38]: a maioria de uma amostra de 300 residentes dos EUA atribuiu alguma possibilidade de consciência a LLMs.
- Cheng et al. (2026) [S40] analisaram mais de 12 mil metáforas espontâneas e encontraram percepção crescente de IA como "calorosa e humana", com efeito preditivo sobre a confiança.
- O Guia PAIR [S52] recomenda dizer desde o início o que o produto "can and can't do".

**Para a v3.**
- A **previsão do tempo pela janela** (calibração) é um bom objeto e deve ficar na fase B, não só na D.
- Em cada objeto, o "como é" termina, quando couber, com **uma frase do que aquilo não garante**. Por exemplo, no RAG: "buscar a fonte não garante que o resumo esteja fiel a ela".
- **Limitar o tamanho das camadas 1 e 2.** O achado de Steyvers sugere que mais texto pode gerar mais confiança, e não mais compreensão. Isso é extrapolação, porque o estudo trata de explicações do próprio modelo, não de material didático, e deve ser observado no teste.

**Força:** moderada (experimentos recentes, amostras online, majoritariamente dos EUA).

### 10. Usar o ambiente como organizador leve: revelar aos poucos e cortar o que distrai

**O que as fontes dizem.**
- **O método dos lugares funciona,** dentro de um escopo estreito:
  - meta-análise de 13 ensaios randomizados: g = 0,65 (Twomey e Kroneisen, 2021 [S20]);
  - revisão de 2025: d = 0,88 na recordação **serial imediata** (Ondřej, 2025 [S21]).
  Os dois trabalhos alertam para **risco alto de viés** e qualidade de evidência **baixa a muito baixa**.
- **Ambientes virtuais servem de "palácio",** mas com limites:
  - um ambiente virtual estudado por poucos minutos funcionou tão bem quanto um lugar familiar, em listas de palavras e com a estratégia ensinada (Legge et al., 2012 [S22]);
  - num desenho quase idêntico ao da v3 (pessoa no centro, só girando a visão, sem andar), a recordação foi 8,8 pontos maior com capacete de realidade virtual do que no desktop com mouse (Krokos, Plaisant e Varshney, 2019 [S23]). A recordação foi testada **dentro da mesma cena**. A v3 roda em desktop e celular, a condição pior desse estudo.
- **Imersão e detalhes podem atrapalhar:**
  - imersão aumentou a presença, **reduziu a aprendizagem** e aumentou a carga cognitiva (Makransky, Terkildsen e Mayer, 2019 [S28]);
  - detalhes interessantes, mas irrelevantes, pioram a aprendizagem, segundo meta-análise de 58 estudos (Sundararajan e Adesope, 2020 [S29]).
- **Revelar aos poucos:** Long e Magerko (2020) [S30] recomendam explicar poucos componentes por vez, com andaimes que se retiram (*Design Consideration 5, Unveil Gradually*).

**Para a v3.**
- O verbo **"aproximar e aprofundar"** é exatamente o "revelar aos poucos" e está validado.
- A animação do objeto deve mostrar **o mecanismo**, não enfeitar.
- A cidade pela janela e o som ambiente (já desligado por padrão, o que está correto) não devem competir com o objeto em foco. Proposta: ao aproximar, o restante da sala esmaece.
- **Não prometer, nem afirmar internamente, que a sala "faz lembrar mais".** A evidência não cobre compreensão de conceitos nem ambientes desenhados por terceiros (no método dos lugares clássico, quem aprende escolhe onde colocar cada coisa).
- Na fase C, medir também a **recordação depois de alguns dias**, além da explicação imediata, para ter dado próprio sobre isso.

**Força:** moderada para o método dos lugares em listas; baixa para a transferência a conceitos; moderada a alta para o efeito dos detalhes sedutores.

---

## (b) Implicações

### b.1 O formato "como se fosse → como é"

**O que a literatura valida:**
- partir de algo conhecido (TWA passo 2; FAR, fase de foco);
- escolher pela relação, não pela aparência (Gentner; §4, regra 2);
- não esticar a analogia (Spiro; §1 e §4, regra 4);
- revelar aos poucos (Long e Magerko, DC5; as camadas 1 a 6).

**O que precisa ser corrigido ou completado:** dois passos do TWA e do FAR estão implícitos ou ausentes na v3.

| Passo (TWA / FAR) | Na v3 hoje | Proposta |
|---|---|---|
| 1. Introduzir o conceito-alvo | Nomeado na frase da camada 1 ("Token é como se fosse…") | manter |
| 2. Evocar o análogo / Foco: familiaridade | Regra 1 (reconhecível em 10 s) | testar também se a pessoa sabe **como o objeto funciona** (rec. 3) |
| 3. Identificar as características relevantes | Implícito | linha de mapeamento: **"o que passa"**, duas ou três relações (rec. 2) |
| 4. Mapear semelhanças | Implícito no "como é" | objeto e mecanismo **lado a lado** e uma pergunta de comparação (rec. 4) |
| 5. Indicar onde a analogia falha | Regra "não é esticada"; "A passagem" só no exemplo | campo obrigatório **"onde a comparação para"** na camada 2 (rec. 1) |
| 6. Tirar conclusões / Reflexão | Fase C (teste com 5 pessoas) | registro por objeto: **equívocos observados no teste** e revisão do texto (FAR, fase de reflexão) |

**Estrutura proposta para a camada 2 de cada objeto.** Os rótulos visíveis "como se fosse" e "como é" se mantêm; muda o conteúdo obrigatório por trás deles.

1. **Como se fosse:** uma frase que nomeia o alvo.
2. **O que passa:** as duas ou três relações que valem nos dois lados.
3. **Onde para:** uma ou duas diferenças que importam, incluindo o equívoco que a analogia pode criar.
4. **Como é:** o mecanismo em linguagem funcional (rec. 8), terminando, se couber, com o que ele não garante (rec. 9).

**Objetos da v3 com risco de equívoco que a literatura ajuda a apontar.** São inferências minhas, para revisão na fase A.

| Objeto | Equívoco que pode induzir | Base | Ajuste sugerido |
|---|---|---|---|
| Estante de livros já lidos | "o modelo consulta um banco ou copia textos" | Schneller et al., 2026; Lin, 2026 (equívoco 3) | "onde para": não há páginas guardadas; contrastar com o livro tirado da estante (RAG) |
| Notebook com filtro de spam (guardrails) | "a segurança é um filtro por cima de um núcleo neutro" | Lin, 2026 (equívoco 5: parte está nos pesos, parte em filtros externos) | dizer que uma parte vem do treino e outra de filtros |
| Manual da empresa (SFT) | "o ajuste é um documento consultado à parte" | Lin, 2026 (SFT e RLHF alteram os mesmos parâmetros) | "onde para": o manual é "absorvido"; diferenciar dos post-its (LoRA, que de fato fica à parte) |
| Caderno à caneta | "um token por vez = sem estrutura de longo alcance" | Shanahan, 2024; Anthropic, 2025 (com ressalvas) | nuance na camada 4 |
| Cardápio do almoço | sobrecarga (quatro conceitos num objeto) | Spiro et al., 1989 | dividir entre objetos vizinhos |
| Entregadores; mestre de obras; prova corrigida; pasta que circula | o modelo como pessoa com intenções | Inie et al., 2026 (*human role analogy*); Epley et al., 2007 | ver rec. 8(c) |

### b.2 Um ambiente único ou vários

**O que a evidência sustenta:**
1. **Lugares ajudam a lembrar listas** quando a pessoa usa ativamente a estratégia (Twomey e Kroneisen, 2021; Ondřej, 2025). Um ambiente virtual novo serve tão bem quanto um familiar (Legge et al., 2012). Nada disso compara diretamente "um ambiente com muitos objetos" e "vários ambientes".
2. **Imersão e riqueza visual têm custo.** Mais presença não significa mais aprendizagem (Makransky et al., 2019), e detalhes irrelevantes atrapalham (Sundararajan e Adesope, 2020). Isso favorece **um cômodo simples**, como a v3 propõe, em vez de um bairro ou de vários cenários elaborados.
3. **Várias analogias são desejáveis, mas tendem a ser vistas isoladamente** (Harrison e De Jong, 2005). Um ambiente único, em que os objetos estão à vista ao mesmo tempo e as ligações são explícitas, é um suporte plausível para integrá-las. Isso é inferência, não resultado testado.

**O que a evidência não sustenta, ou sustenta mal:**
- O "efeito da porta" (esquecer ao passar de um cômodo a outro; Radvansky et al., 2011) seria argumento contra vários ambientes, mas uma replicação em quatro experimentos não o encontrou (McFadyen et al., 2021). **Não usar esse argumento.**
- Não há evidência de que o escritório, por si, melhore a **compreensão**. O ganho esperado é de **organização**: cada lado agrupa um tipo de ideia. Esse ganho é plausível pela literatura de comparação e integração, mas precisa ser medido.

**Conclusão para deliberação.** A literatura é **compatível** com a escolha da v3 (um escritório e a janela como camada de escala) e oferece razões para preferi-la a vários cenários: menos carga, mais integração e uma geografia que pode codificar as três memórias. A literatura **não prova** que essa escolha seja superior. A fase C deve incluir uma medida tardia (por exemplo, depois de alguns dias) para gerar evidência própria.

**Sobre a escolha do escritório (§8 da v3).** O critério do FAR é a familiaridade do público. Pelo princípio da familiaridade, o escritório doméstico é provavelmente o mais universal; os escritórios de empresa e de repartição explicam melhor crachá, fila e protocolo. A literatura não decide entre eles. A decisão é de público e cabe à equipe.

### b.3 Decidido × para deliberar

| Já sustentado pela literatura (pode seguir) | Requer deliberação interna |
|---|---|
| Manter "como se fosse → como é" | Rótulo visível para "onde para" (terceiro rótulo ou campo dentro do "como é") |
| Aproximar e aprofundar como revelação gradual | Quais conceitos ganham segunda analogia corretiva |
| Regras 2, 4 e 5 da §4 | Substituir ou reenquadrar entregadores, mestre de obras, prova corrigida e pasta |
| Cômodo simples, cidade em camadas, som desligado por padrão | Tipo de escritório e tipo de cidade |
| Slogans fora do "como é" | Incluir ou não o "teste do equívoco" interativo já na fase B |

---

## (c) Tabela de fontes

Legenda de acesso: **aberto** (gratuito na editora ou com licença aberta), **pago** (paywall na editora), **pago + cópia** (paywall, com cópia gratuita da autoria ou de repositório).

### Analogias no ensino

| # | Título | Autoria | Ano | URL | Acesso | Verificado | O que sustenta |
|---|---|---|---|---|---|---|---|
| S1 | Structure-mapping: A theoretical framework for analogy | D. Gentner | 1983 | https://doi.org/10.1207/s15516709cog0702_3 | pago + cópia (https://groups.psych.northwestern.edu/gentner/papers/Gentner83.2b.pdf) | texto (pp. 155–156) | relações, não atributos; sistematicidade (rec. 2) |
| S2 | Explaining science concepts: A teaching-with-analogies model (cap. em *The psychology of learning science*) | S. M. Glynn | 1991 | https://doi.org/10.4324/9780203052396-17 (reedição Routledge 2012) | pago | metadados; **conteúdo [não verificado] no original**. As páginas divergem: 219–240 (ed. 1991, segundo S3) e 229–250 (reedição, segundo o Crossref) | origem do TWA |
| S3 | Analogies (página do *Sourcebook*, CSUN) | N. Herr | [sem data] | https://www.csun.edu/~vceed002/ref/analogy/analogy.htm | aberto | texto | os seis passos do TWA, inclusive "Indicate where analogy breaks down" (fonte secundária) |
| S4 | Teaching with analogies: A case study in grade-10 optics | A. G. Harrison; D. F. Treagust | 1993 | https://doi.org/10.1002/tea.3660301010 | pago | resumo | TWA adaptado em sala; analogias geram concepções alternativas quando transferências inválidas não são contestadas (rec. 1) |
| S5 | Teaching science effectively with analogies: An approach for preservice and inservice teacher education | D. F. Treagust; A. G. Harrison; G. J. Venville | 1998 | https://doi.org/10.1023/A:1009423030880 | pago | metadados (o conteúdo foi conferido via S6) | origem do guia FAR (rec. 1, 3) |
| S6 | Using analogies in teaching physics: A study on Latvian teachers' views and experience | L. Jonāne | 2015 | https://doi.org/10.1515/jtes-2015-0011 | aberto | texto | descrição das fases do FAR (foco, ação e reflexão), incluindo a identificação explícita das diferenças; riscos de análogo pouco familiar (rec. 1, 3, 4) |
| S7 | The Focus-Action-Reflection (FAR) guide: Science teaching analogies (cap. em Harrison e Coll, orgs., *Using analogies in middle and secondary science classrooms*, Corwin) | G. Venville | 2008 | http://hdl.handle.net/1885/260178 | pago | metadados | versão do FAR em livro (referência para a equipe) |
| S8 | Analogies in science and science teaching | S. Brown; S. Salter | 2010 | https://doi.org/10.1152/advan.00022.2010 | pago + cópia em repositório (acesso à cópia a confirmar) | resumo | especificar componentes **e limites**; minimizar equívocos (rec. 1) |
| S9 | How should textbook analogies be used in teaching physics? | N. D. Körhasan; M. Hıdır | 2019 | https://doi.org/10.1103/PhysRevPhysEducRes.15.010109 | aberto | resumo | analogias de livros didáticos frequentemente não discutem os limites (rec. 1) |
| S10 | An interpretive examination of high school chemistry teachers' analogical explanations | R. B. Thiele; D. F. Treagust | 1994 | https://doi.org/10.1002/tea.3660310304 | pago | resumo | professores raramente declaram os limites; analogias estendidas e pictóricas (rec. 1) |
| S11 | Multiple analogies for complex concepts: Antidotes for analogy-induced misconception in advanced knowledge acquisition (cap. em Vosniadou e Ortony, orgs., *Similarity and analogical reasoning*, pp. 498–531) | R. J. Spiro; P. J. Feltovich; R. L. Coulson; D. K. Anderson | 1989 | https://doi.org/10.1017/CBO9780511529863.023 | pago (cópia em repositório bloqueada no acesso) | resumo | analogia única reduz o conceito; múltiplas analogias (rec. 5) |
| S12 | Exploring the use of multiple analogical models when teaching and learning chemical equilibrium | A. G. Harrison; O. De Jong | 2005 | https://doi.org/10.1002/tea.20090 | pago + cópia | resumo | múltiplas analogias recomendadas; vistas isoladamente; limites não ditos; rejeição de analogias percebidas como masculinas (rec. 1, 3, 5; b.2) |
| S13 | Promoting fourth graders' conceptual change of their understanding of electric current via multiple analogies | M.-H. Chiu; J.-W. Lin | 2005 | https://doi.org/10.1002/tea.20062 | pago | resumo (a comparação entre grupos está **[não verificada]**) | múltiplas analogias como andaime (rec. 5) |
| S14 | Learning and transfer: A general role for analogical encoding | D. Gentner; J. Loewenstein; L. Thompson | 2003 | https://doi.org/10.1037/0022-0663.95.2.393 | pago | resumo | comparar dois casos supera estudá-los separadamente (rec. 4) |
| S15 | Learning through case comparisons: A meta-analytic review | L. Alfieri; T. J. Nokes-Malach; C. D. Schunn | 2013 | https://doi.org/10.1080/00461520.2013.775712 | pago | resumo | comparação: d = 0,50; pedir semelhanças e dar o princípio depois (rec. 4) |
| S16 | Analogy, higher order thinking, and education | L. E. Richland; N. Simms | 2015 | https://doi.org/10.1002/wcs.1336 | pago | resumo | suporte explícito; reconhecer semelhanças **e diferenças**; carga de processamento (rec. 2) |
| S17 | Commentary: Analogical thinking in geoscience education | B. D. Jee et al. | 2010 | https://doi.org/10.5408/1.3544291 | pago | resumo | estrutura cognitiva para analogias eficazes e seus limites (apoio geral) |
| S18 | Enhancing the comprehension of science text through visual analogies (CogSci 2011) | B. J. Matlen; S. Vosniadou; B. D. Jee; M. Ptouchkina | 2011 | https://escholarship.org/uc/item/6fq355bv | aberto | resumo | figuras do análogo **e** do alvo melhoram a transferência (rec. 4) |
| S19 | Using bridging analogies and anchoring intuitions to deal with students' preconceptions in physics | J. Clement | 1993 | https://doi.org/10.1002/tea.3660301007 | pago | resumo | cadeias de analogias-ponte (rec. 5) |

### Lugar, ambiente e memória

| # | Título | Autoria | Ano | URL | Acesso | Verificado | O que sustenta |
|---|---|---|---|---|---|---|---|
| S20 | The effectiveness of the loci method as a mnemonic device: Meta-analysis | C. D. Twomey; M. Kroneisen | 2021 | https://doi.org/10.1177/1747021821993457 | pago | resumo | g = 0,65 em 13 ensaios randomizados; risco alto de viés (rec. 10; b.2) |
| S21 | The method of loci in the context of psychological research: A systematic review and meta-analysis | J. Ondřej | 2025 | https://doi.org/10.1111/bjop.12799 | aberto | resumo | d = 0,88 em recordação serial imediata; evidência de qualidade baixa a muito baixa (rec. 10) |
| S22 | Building a memory palace in minutes: Equivalent memory performance using virtual versus conventional environments with the method of loci | E. L. G. Legge; C. R. Madan; E. T. Ng; J. B. Caplan | 2012 | https://doi.org/10.1016/j.actpsy.2012.09.002 | pago | resumo (PubMed) | ambiente virtual novo funciona como lugar familiar, em listas (rec. 10; b.2) |
| S23 | Virtual memory palaces: Immersion aids recall | E. Krokos; C. Plaisant; A. Varshney | 2019 (online 2018) | https://doi.org/10.1007/s10055-018-0346-3 | aberto | texto | cena só com rotação; capacete 8,8 pontos acima do desktop; teste na mesma cena; n = 40 (rec. 10) |
| S24 | The method of loci as a mnemonic device to facilitate learning in endocrinology leads to improvement in student performance as measured by assessments | A. Qureshi et al. | 2014 | https://doi.org/10.1152/advan.00092.2013 | aberto (PMC) | resumo | aplicação a conteúdo conceitual, com palácios **gerados pelos estudantes** (limite: não é cena pronta) |
| S25 | Mnemonic training reshapes brain networks to support superior memory | M. Dresler et al. | 2017 | https://doi.org/10.1016/j.neuron.2017.02.003 | aberto | resumo | o efeito depende de treino (seis semanas), não só do ambiente |
| S26 | Walking through doorways causes forgetting: Further explorations | G. A. Radvansky; S. A. Krawietz; A. K. Tamplin | 2011 | https://doi.org/10.1080/17470218.2011.571267 | pago | resumo | "efeito da porta" (b.2) |
| S27 | Doorways do not always cause forgetting: A multimodal investigation | J. McFadyen et al. | 2021 | https://doi.org/10.1186/s40359-021-00536-3 | aberto | resumo | falha de replicação do efeito da porta (b.2) |
| S28 | Adding immersive virtual reality to a science lab simulation causes more presence but less learning | G. Makransky; T. S. Terkildsen; R. E. Mayer | 2019 (online 2017) | https://doi.org/10.1016/j.learninstruc.2017.12.007 | pago | resumo | mais presença, menos aprendizagem, mais carga (rec. 10; b.2) |
| S29 | Keep it coherent: A meta-analysis of the seductive details effect | N. Sundararajan; O. Adesope | 2020 | https://doi.org/10.1007/s10648-020-09522-4 | pago | metadados e nota oficial da WSU (https://news.wsu.edu/press-release/2020/03/19/seductive-details-inhibit-learning) | detalhes sedutores pioram a aprendizagem (58 estudos) (rec. 10) |

### Ensino de IA: analogias, modelos mentais e equívocos

| # | Título | Autoria | Ano | URL | Acesso | Verificado | O que sustenta |
|---|---|---|---|---|---|---|---|
| S30 | What is AI literacy? Competencies and design considerations (CHI '20) | D. Long; B. Magerko | 2020 | https://doi.org/10.1145/3313831.3376727 | pago + cópia dos autores (arquivada no Internet Archive) | texto | DC5 (revelar aos poucos), DC9 (identidades), DC13 (preconcepções); linguagem com agência eleva a inteligência percebida (rec. 3, 7, 8, 10) |
| S31 | Talking about large language models | M. Shanahan | 2024 (arXiv 2022, v5 2023) | https://doi.org/10.1145/3624724 · https://arxiv.org/abs/2212.03551 | aberto | texto (arXiv v5) | termos carregados encorajam antropomorfismo; previsão do próximo token × sistema (rec. 7, 8) |
| S32 | On the dangers of stochastic parrots: Can language models be too big? | E. M. Bender; T. Gebru; A. McMillan-Major; S. Shmitchell | 2021 | https://doi.org/10.1145/3442188.3445922 | aberto | texto (§6) | origem e escopo de "papagaio estocástico" (rec. 7) |
| S33 | The debate over understanding in AI's large language models | M. Mitchell; D. C. Krakauer | 2023 | https://doi.org/10.1073/pnas.2215907120 | aberto | resumo | "entender" é questão em aberto entre especialistas (rec. 7) |
| S34 | Six misconceptions about large language models: A minimal model and diagnostic taxonomy | Z. Lin | 2026 | https://doi.org/10.1093/pnasnexus/pgag236 · https://arxiv.org/abs/2608.20421 | aberto | texto (arXiv v1) | catálogo de slogans; três memórias; "núcleo neutro e filtro" (rec. 6, 7; b.1) |
| S35 | Behind the screen: Laypersons' mental models about ChatGPT | M. Schneller; J. Seier; S. E. Huber; I. Loi; D. Albert | 2026 | https://doi.org/10.3389/fcomp.2026.1915035 | aberto | texto | equívocos de leigos (banco de dados, aprendizado imediato, intenção); cenários contraditórios; n = 21 (rec. 6, 7) |
| S36 | Laypersons' perceptions and misconceptions of AI-chatbots: A systematic review | M. Schneller; J. Seier; D. Albert | 2026 | https://doi.org/10.1007/s10209-026-01323-w | aberto | resumo | 28 estudos; conhecimento e consciência dos leigos são o tema menos estudado (contexto) |
| S37 | What large language models know and what people think they know | M. Steyvers et al. | 2025 | https://doi.org/10.1038/s42256-024-00976-7 | aberto | resumo | superestimação da precisão; explicações longas inflam a confiança (rec. 9) |
| S38 | Folk psychological attributions of consciousness to large language models | C. Colombatto; S. M. Fleming | 2024 | https://doi.org/10.1093/nc/niae013 | aberto | resumo | a maioria atribui alguma possibilidade de consciência (rec. 9) |
| S39 | The influence of mental state attributions on trust in large language models | C. Colombatto; J. Birch; S. M. Fleming | 2025 | https://doi.org/10.1038/s44271-025-00262-1 | aberto | resumo | atribuir inteligência prediz aceitar conselhos (rec. 9) |
| S40 | Metaphors of AI indicate that people increasingly perceive AI as warm and human-like | M. Cheng et al. | 2026 | https://doi.org/10.1038/s44271-025-00376-6 | aberto | resumo | mais de 12 mil metáforas; humanização crescente prediz confiança (rec. 9) |
| S49 | Transmission versus truth, imitation versus innovation: What children can do that large language and language-and-vision models cannot (yet) | E. Yiu; E. Kosoy; A. Gopnik | 2024 (online 2023) | https://doi.org/10.1177/17456916231201401 | aberto | resumo | analogia da "tecnologia cultural" e "motores de imitação" (catálogo de analogias) |
| S50 | Large AI models are cultural and social technologies | H. Farrell; A. Gopnik; C. Shalizi; J. Evans | 2025 | https://doi.org/10.1126/science.adt9819 | pago | metadados | mesma linha de S49 (leitura sugerida) |
| S51 | The metaphors of artificial intelligence | M. Mitchell | 2024 | https://doi.org/10.1126/science.adt6140 | pago | metadados e primeiro parágrafo (PubMed); **conteúdo [não verificado]** | ensaio sobre metáforas de IA (leitura sugerida; não usado nas recomendações) |
| S52 | People + AI Guidebook, capítulo "Mental Models" | Google PAIR | [sem data na página] | https://pair.withgoogle.com/chapter/mental-models/ | aberto (CC BY-NC-SA 4.0) | texto | dizer o que pode e o que não pode; não apresentar a IA como humana (rec. 8, 9) |
| S53 | Tracing the thoughts of a large language model | Anthropic | 2025 | https://www.anthropic.com/research/tracing-thoughts-language-model | aberto | texto | indícios de planejamento, com ressalvas do método (rec. 7) |
| S54 | Large language models explained briefly | G. Sanderson (3Blue1Brown) | 2024 | https://www.3blue1brown.com/lessons/mini-llm | aberto | texto | analogias correntes: roteiro com a fala arrancada; probabilidade da próxima palavra (catálogo) |
| S55 | The illustrated transformer | J. Alammar | 2018 | https://jalammar.github.io/illustrated-transformer/ | aberto | texto | analogias visuais correntes: abrir a caixa-preta; "besta de muitas cabeças" para atenção multi-cabeça (catálogo) |
| S56 | What is ChatGPT doing … and why does it work? | S. Wolfram | 2023 | https://writings.stephenwolfram.com/2023/02/what-is-chatgpt-doing-and-why-does-it-work/ | aberto | texto (primeira parte) | "continuação razoável"; temperatura (catálogo) |
| S57 | ChatGPT is a blurry JPEG of the web (*The New Yorker*) | T. Chiang | 2023 | https://www.newyorker.com/tech/annals-of-technology/chatgpt-is-a-blurry-jpeg-of-the-web | pago (paywall) | **[não verificado]**: a página não abriu; dados conferidos só em fonte secundária e na citação de S34 | analogia da compressão com perdas (catálogo) |

### Antropomorfismo

| # | Título | Autoria | Ano | URL | Acesso | Verificado | O que sustenta |
|---|---|---|---|---|---|---|---|
| S41 | From "AI" to probabilistic automation: How does anthropomorphization of technical systems descriptions influence trust? (FAccT '24) | N. Inie; S. Druga; P. Zukerman; E. M. Bender | 2024 | https://doi.org/10.1145/3630106.3659040 | aberto | resumo | n = 954; efeito sobre a confiança depende do contexto (rec. 8) |
| S42 | De-anthropomorphizing "AI": From wishful mnemonics to accurate nomenclature (*First Monday* 31(2)) | N. Inie; P. Zukerman; E. M. Bender | 2026 | https://doi.org/10.5210/fm.v31i2.14366 | aberto | texto (§4.2.6, §5.1, Tabela 3) | *functionality-first*; categoria *human role analogy*, sem troca simples (rec. 8; b.1) |
| S43 | Mirages: On anthropomorphism in dialogue systems (EMNLP 2023) | G. Abercrombie; A. Cercas Curry; T. Dinkar; V. Rieser; Z. Talat | 2023 | https://doi.org/10.18653/v1/2023.emnlp-main.290 | aberto | resumo | personificação leva a confiança excessiva; pistas linguísticas (rec. 8) |
| S44 | Anthropomorphism in AI: Hype and fallacy | A. Placani | 2024 | https://doi.org/10.1007/s43681-024-00419-4 | aberto | resumo | antropomorfismo como *hype* e falácia (rec. 8) |
| S45 | On seeing human: A three-factor theory of anthropomorphism | N. Epley; A. Waytz; J. T. Cacioppo | 2007 | https://doi.org/10.1037/0033-295X.114.4.864 | pago | resumo | quando as pessoas antropomorfizam (rec. 8) |
| S46 | ChatGPT is bullshit | M. T. Hicks; J. Humphries; J. Slater | 2024 | https://doi.org/10.1007/s10676-024-09775-5 | aberto | resumo | contestação do termo "alucinação" (rec. 7) |
| S47 | Unsafe AI for education: A conversation on stochastic parrots and other learning metaphors | E. M. Bender; E. Costello; K. Lee; R. Farrow; G. Ferreira | 2025 | https://doi.org/10.5334/jime.1079 | aberto | resumo | metáforas e antropomorfismo podem apagar danos e responsabilidades (rec. 7, 8) |
| S48 | The language on GenAI: A critical exploration of personification metaphors in UNESCO's guidance for generative AI in education and research | B. D. Heinsfeld; G. Veletsianos | 2025 | https://doi.org/10.5334/jime.983 | aberto | resumo | até guias institucionais personificam a IA (alerta para a revisão de texto) |
| S58 | Taxonomy of risks posed by language models (FAccT '22) | L. Weidinger et al. | 2022 | https://doi.org/10.1145/3531146.3533088 | aberto | resumo | "danos de interação humano-computador" como área de risco (contexto da rec. 8) |

### Pontos que não consegui verificar e que ficaram de fora

- A afirmação de que Gentner e Gentner (1983) mostraram que o análogo da água funciona melhor para baterias e o da multidão para resistores [não verificado: só o resumo, que não traz esse resultado].
- O texto de Gick e Holyoak (1983) sobre indução de esquema com dois análogos [não verificado: sem resumo acessível]. Usei Alfieri et al. (2013) e Gentner et al. (2003) no lugar.
- O conteúdo de Shanahan, McDonell e Reynolds (2023), "Role play with large language models" (*Nature* 623), sobre a analogia do "jogo de papéis" [não verificado: o resumo não abriu; só os metadados, em https://doi.org/10.1038/s41586-023-06647-8].
- O conteúdo de Mitchell (2024), S51, e de Chiang (2023), S57, como descrito na tabela.
