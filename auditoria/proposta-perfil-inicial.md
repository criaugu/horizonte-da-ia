# Tela inicial: perfil e escolha da jornada — proposta

**Data:** 19/10/2026 · **Status:** para deliberação · **Substitui:** `auditoria/proposta-avatares.md` (avatar em camadas), que fica como histórico

---

## 1. Objetivo

Saber **para qual jornada levar a pessoa**, com o mínimo de perguntas. São três perguntas rápidas e a escolha de um personagem, antes de começar.

## 2. As perguntas

| Pergunta | Opções | Para quê |
|---|---|---|
| **Como você quer ser chamado ou chamada?** (opcional) | nome ou apelido, até 30 caracteres | saudação ("Boas-vindas, Ana") |
| **Qual a sua faixa de idade?** (opcional) | até 12 anos · 13 a 17 anos · 18 anos ou mais | ponto de partida (§3) |
| **Quanto você já conhece de IA?** | **Estou começando:** nunca parei para pensar em como a IA funciona · **Uso no dia a dia:** uso, mas não sei o que acontece por dentro · **Quero os detalhes técnicos:** já conheço o básico e quero profundidade | escolha da jornada (§3) |
| **Escolha um personagem** | 8 personagens generalistas em pixel art, variados na aparência e sem rótulos | aparece na jornada; é só estética |

O texto continua tratando a pessoa por "você": nenhum texto muda conforme o personagem escolhido.

## 3. Para qual jornada levar

| Quem | Jornada sugerida | O que muda |
|---|---|---|
| **Estou começando**, ou faixa até 12 anos | **Primeiros passos** | rota curta (11 paradas, §3.1), com os laboratórios do portal de tokens e da temperatura; camadas técnicas fechadas |
| **Uso no dia a dia** | **Jornada completa** | as 24 paradas essenciais, no nível Essencial |
| **Quero os detalhes técnicos** | **Por dentro** | a jornada completa, já no nível Profundo, com os aprofundamentos visíveis |

- **Sugestão, não trava.** A tela mostra "Recomendamos para você: …" e, logo abaixo, "ou escolha outra jornada". Qualquer pessoa entra em qualquer jornada e pode trocar depois pelo menu.
- **Faixa de 13 a 17 anos** segue o nível de conhecimento escolhido, como os adultos.

### 3.1 A trilha Primeiros passos

**Critério:** a trilha é curta, mas precisa deixar a explicação inteira. Quem termina deve conseguir dizer, com as próprias palavras:

> "A IA aprende com muitos textos a prever o próximo pedaço. Ela transforma pedaços em números, relaciona esses números entre si, aprende ajustando-se ao erro e, quando usada, gera uma continuação por vez a partir do que está no contexto. Ela pode errar com confiança, e por isso existem busca de fontes, ferramentas e verificação em volta do modelo."

As 11 paradas, em ordem, e o pedaço da explicação que cada uma garante:

| # | Parada | O que a pessoa leva |
|---|---|---|
| 1 | Corpus e curadoria de dados | a IA aprende com exemplos, e a qualidade deles importa |
| 2 | Tokenização (**laboratório do portal**) | o texto vira pedaços numerados |
| 3 | Embeddings | os números guardam relações de sentido |
| 4 | Atenção | cada pedaço é lido à luz dos outros |
| 5 | Prever o próximo token | o treino é um exercício de prever o que vem a seguir |
| 6 | Função de perda | o erro é medido, e o modelo se ajusta a ele |
| 7 | Prompt e janela de contexto | o que está na conversa é diferente do que ficou aprendido |
| 8 | Geração passo a passo | a resposta sai um pedaço por vez |
| 9 | Softmax e amostragem (**laboratório da temperatura**) | cada pedaço é escolhido por chance |
| 10 | Alucinação, avaliação e calibração | fluente não quer dizer verdadeiro |
| 11 | RAG, ferramentas e memória | o modelo funciona dentro de um sistema que busca, consulta e confere |

O que fica **fora** da trilha curta, porque detalha uma ideia que ela já cobre:
- posição;
- pesos e camadas;
- o interior do bloco Transformer;
- retropropagação e otimizador;
- o pós-treino;
- serving;
- guardrails e ataques;
- o ciclo do agente.

Tudo continua disponível na Jornada completa. Cada parada da trilha oferece "Ver mais nesta etapa", que leva às paradas vizinhas.
- Uma linguagem própria para crianças em toda a jornada seria uma **segunda versão do conteúdo inteiro**. Fica fora desta etapa: aqui, a faixa só ajusta o ponto de partida.

## 4. Privacidade (LGPD)

- **O perfil não é armazenado** (decidido em 19/10/2026). Ele serve só para adaptar a visita: existe enquanto a página está aberta e some ao fechar. Não é enviado a servidor, análise de uso ou terceiros.
- **Pede-se só o necessário:** nome e faixa de idade são opcionais, e a idade é pedida **por faixa**, nunca exata. Isso segue o princípio da necessidade (Lei nº 13.709/2018, art. 6º, III).
### 4.1 Conhecer o perfil de quem navega: contagem anônima

A equipe quer saber quem navega: quantas pessoas escolhem cada nível e cada faixa de idade, e até onde chegam. A proposta é **contar escolhas, não pessoas**.

**O que se conta**, sempre como contagem agregada:
- nível escolhido;
- faixa de idade;
- jornada escolhida;
- paradas concluídas;
- laboratórios usados;
- idioma.

**O que nunca se envia ou guarda:**
- o nome;
- o IP ligado aos registros;
- cookies ou identificadores que reconheçam a mesma pessoa entre visitas;
- a combinação detalhada de escolhas de uma visita, que poderia permitir reidentificação.

**Por que assim:**
- A LGPD vale para **qualquer dado pessoal** (informação ligada a pessoa identificada ou identificável, art. 5º, I), e não só para dados sensíveis.
- Nome, IP ou um identificador persistente tornariam a coleta tratamento de dado pessoal, com base legal, transparência e, no caso da faixa de menores de idade, as regras do art. 14.
- **Dado anonimizado sem possibilidade de reversão não é dado pessoal** (art. 12). Contagens agregadas, sem identificador, ficam fora desse escopo.

**Mesmo assim:**
- **um aviso curto na tela**, por transparência: *"Contamos de forma anônima as escolhas desta tela para melhorar a jornada. Nada identifica você."*;
- **sem ferramenta de análise de terceiros** que use cookies ou guarde IP; se uma for adotada, entram consentimento e aviso de cookies [conferir o guia da ANPD sobre cookies].

**Requisito técnico:** hoje a página é um arquivo que abre sem servidor. Contar exige um ponto de recebimento (um endpoint simples que só soma contadores), e esse ponto depende de onde o projeto será publicado.

**Antes de publicar:** validar o desenho com quem cuida de privacidade no órgão ou na instituição que publicar [preencher].

## 5. Acessibilidade

- Formulário curto, com rótulos visíveis; as opções de nível e de faixa são grupos de escolha navegáveis por teclado.
- Cada personagem tem uma descrição em texto para leitores de tela.
- Tudo pode ser pulado: "Começar sem responder" leva à Jornada completa.
- Segue a matriz WCAG 2.2 do projeto (`auditoria/horizonte/acessibilidade-wcag.md`).

## 6. Dados e implementação

Perfil só em memória durante a visita:

```json
{ "name": "Ana", "ageRange": "18+", "level": "everyday", "character": 3, "journey": "complete" }
```

- As **jornadas** são listas de paradas que já existem em `data/stops/`, declaradas em `data/experience.json`, sem conteúdo novo. A Primeiros passos é um recorte (§3.1).
- Os **8 personagens são desenhados por código** (decidido em 19/10/2026): pixel art gerado no próprio navegador, sem arquivos de imagem, então a página continua leve e funcionando sem internet.
- Os rótulos ficam em `data/ui/pt.json` e `data/ui/en.json`.

## 7. Decisões

**Decidido em 19/10/2026:**
- divisão em três perfis e três jornadas;
- trilha Primeiros passos com 11 paradas que cobrem a explicação inteira (§3.1);
- personagens desenhados por código;
- perfil não armazenado.

**Em aberto:**
- a contagem anônima de uso (§4.1): aprovar o desenho e definir onde o projeto será publicado, porque contar exige um ponto de recebimento.
