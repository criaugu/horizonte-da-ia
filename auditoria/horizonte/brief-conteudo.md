# Brief — conteúdo das paradas (O Horizonte da IA)

Você é uma das cinco frentes de conteúdo que trabalham **em paralelo** neste repositório. Cada frente escreve só os próprios arquivos.

## Leia antes de escrever

1. `auditoria/proposta-horizonte-da-ia.md`: §2, §4, §7 (as suas cenas), §8 e §15.
2. `docs/matriz-de-cenarios.md`: o formato de uma parada e os 14 cenários de explicação.
3. `docs/guia-de-linguagem.md`: clareza, inclusão, precisão e fontes. **Obrigatório.**
4. `data/experience.json`: as suas cenas (título, pergunta, mensagem, fenômeno, `itemIds`).
5. Os verbetes de `data/items/` listados nos `itemIds` das suas cenas. Eles já têm analogias, limites e fontes revisadas. Reaproveite o que estiver certo e não contradiga sem motivo; se discordar de um verbete, registre no relatório e não o edite.
6. `README.md` (regras editoriais) e `auditoria/brief-onda3.md` (regras de verbetes novos), se você criar verbete.

## O que você escreve

- `data/stops/<id>.json`, para cada parada da sua frente, com os campos `id`, `order`, `scene`, `dimension` e `essential` **exatamente** como indicados no seu pedido.
- Os verbetes novos indicados no seu pedido (`data/items/<id>.json`), se houver.
- `auditoria/horizonte/relatorio-<frente>.md`, o seu relatório.

**Não edite** nada além disso: verbetes existentes, `experience.json`, `scripts/`, `src/`, `data/ui/`, nem arquivos de outras frentes.

## Como preencher cada parada

- `itemIds`: os verbetes da cena que de fato ilustram **esta** parada (de 1 a 5).
- `mirror`: o verbete **com ponto no corpo** (`anchor.type: "body"`) cujo mecanismo melhor espelha a parada, incluído também em `itemIds`. Use `null` (e `pt.mirror`/`en.mirror` = `null`) se nenhum espelho for honesto.
- `phenomenon`: descreva o que se vê na cena **nesta parada**, em 2 ou 3 frases concretas. Esse texto substitui a cena 3D para quem usa leitor de tela ou não tem WebGL; precisa se sustentar sozinho.
- `intuition` e `everydayExample`: nível Essencial. Nenhum termo técnico sem explicação na mesma frase. O exemplo do cotidiano precisa compartilhar o **mecanismo**, não só a aparência.
- `workedExample`: **concreto**. Uma frase real, uma conta pequena, um diálogo, uma entrada e a saída correspondente. De 3 a 6 passos. Se os números forem didáticos, ou se você não puder verificar a saída real de um sistema (por exemplo, a divisão exata feita por um tokenizador), use `illustrative: true` e diga isso no texto ("divisão ilustrativa; tokenizadores reais variam").
- `technical`: nível Profundo, com termos corretos e definição precisa.
- `mirror`: em 1 ou 2 frases, por que o espelho biológico ajuda **nesta** parada. O limite do verbete já existe; não o repita, complemente.
- `limit`: onde esta explicação, ou a metáfora visual da cena, deixa de valer. Precisa ser uma diferença funcional concreta.
- `misconceptions`: de 2 a 3 confusões reais e frequentes (mito → fato).
- `check`: uma pergunta que distinga quem entendeu de quem decorou.
- `glossary`: de 3 a 6 termos.
- PT e EN com **o mesmo número** de passos, equívocos e termos de glossário. Adapte os exemplos ao idioma em vez de traduzir literalmente.

## Fontes e evidências: regra mais importante

- **No mínimo 3 fontes por parada**: a referência primária (artigo original ou documentação oficial), um material de estudo acessível e aberto (curso, documentação, livro aberto) e, havendo espelho, uma fonte de biologia.
- **Verifique cada fonte** com WebFetch: abra a URL e confirme título, autoria e ano. Registre `"verified": "2026-10-18"`. Se não conseguir abrir, não use a fonte, ou use outra URL da mesma obra (arXiv, ACL Anthology, PubMed Central, página oficial).
- **Nunca invente** título, autoria, ano, DOI, números ou citações. Na dúvida, deixe de fora e registre no relatório.
- Prefira acesso aberto (`access: "open"`). Inclua material em português de qualidade quando existir (`lang: "pt"`).
- `evidence`: no mínimo 3 afirmações, cada uma em PT e EN, ligadas às fontes que a sustentam. **Toda afirmação com número, data, autoria ou "em geral os modelos fazem X"** precisa estar aqui. Toda fonte é citada por pelo menos uma evidência.

## Validação

Rode `node scripts/validate.js --all` e filtre pelos seus ids. Corrija **todos** os erros e avisos dos seus arquivos, exceto `status "rascunho"`, que é o esperado. Erros em arquivos de outras frentes não são seus: ignore-os.

## Verbetes novos

Siga o formato do `README.md`: `status: "rascunho"`, PT e EN completos e `gap` concreto. Se não houver correlato sólido na biologia humana, use `domain: "outro"`, `anchor: {"type": "auxiliary"}`, `scale: null`, `bodySystem: null` e `validity: null`. Use `related: []` e sugira as ligações no relatório; quem coordena religa depois, de forma recíproca.

## Relatório (`auditoria/horizonte/relatorio-<frente>.md`)

- Uma linha por parada: id, `mirror` escolhido e a ideia central.
- Tabela de fontes: id → URL → título confirmado → acesso.
- Decisões que pedem **deliberação** (por exemplo, a `dimension` de uma parada, ou uma discordância com um verbete existente).
- Sugestões de **interação** para a cena (o que a pessoa poderia manipular para ver o mecanismo).
- Lacunas e riscos de qualidade.
