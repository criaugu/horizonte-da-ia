# Brief de execução — Ondas 1 e 2 (correções + trocas de analogia aprovadas)

Fonte do que mudar: `auditoria/2026-10-01-diagnostico.md` (§1 erros factuais, §2 posições, §3 trocas aprovadas — **todas as recomendações da §3 foram aprovadas pelo dono**).

## Regras editoriais (obrigatórias)
1. **PT e EN sempre juntos e equivalentes.** PT-BR com registro "para" (nunca "pra/pros"), concordância correta, tom acessível.
2. **Anatomia igual nos dois níveis** (`anatomy.name/aka/desc`). `aka` só se for um nome popular diferente do nome — senão `null`.
3. **Nível simples**: zero jargão técnico não explicado (nada de "fine-tuning", "MLP", "loss", "agente", "harness", "token" sem explicar na mesma frase). Nível avançado: termos técnicos corretos e atuais (2026) — acrescenta precisão real, não só palavras difíceis.
4. **Correção factual acima de tudo.** Biologia: sem mitos, sem "sempre/nunca" falsos. IA: estado da arte de 2026 (RoPE, RMSNorm/pre-norm, modelos de raciocínio treinados com RL, multimodalidade comum, KV cache, etc.).
5. **`gap` obrigatório nos dois níveis**, específico, com **diferença funcional que tenha consequência** (proibido: "um é biológico, o outro é matemático", "—", notas internas). Mínimo ~40 caracteres. Itens auxiliares: `gap` = limite/armadilha do próprio conceito.
6. **`validity`** = força do paralelo de MECANISMO: `solid` só se o mesmo princípio computacional opera nos dois lados; `good` paralelo específico com limites claros; `weak` só ilustração. **Se o `gap` nega a propriedade definidora de um dos lados, não pode ser `solid`.** Auxiliares: `validity: null`.
7. **`historical: true`** só se a técnica de IA foi de fato inspirada pela biologia descrita (e há fonte que mostra isso). Em dúvida, `false`.
8. **`role`**: `core` = indispensável para entender um LLM/agente; `peripheral` = legítimo, não essencial.
9. **Fontes**: pelo menos uma `bio` e uma `ai` (auxiliar: só `ai`), preferindo artigo primário/revisão a Wikipedia. **Toda URL/DOI que você adicionar ou mantiver precisa ser verificada nesta sessão** (WebSearch e/ou WebFetch confirmando título/autores) — nunca de memória. Três DOIs escritos de memória já se mostraram errados. Se não conseguir verificar, não use; mantenha a anterior e anote no relatório. Só `https://`.
10. **Texto sem `<` ou HTML.**
11. `status`: itens cuja analogia foi **trocada** ou que são **novos** → `"rascunho"` (o dono vai revisar). Itens só corrigidos → mantêm `"revisado"`.

## Troca de analogia e ids
- Se a estrutura biológica mudou (ex.: cicatriz → vacinação), **renomeie o id/arquivo** para o slug da nova estrutura (ex.: `vacinacao`). Registre `{ "antigo": "novo" }` em `auditoria/renomeacoes-<seu-grupo>.json`.
- Fusões aprovadas: registre o id removido como `{ "antigo": null, "fundido_em": "novo" }` e **apague** o arquivo antigo.
- **`related`**: não adicione links para ids fora do seu grupo. Pode ligar itens do seu próprio grupo (sempre recíproco). Remova referências a ids que você apagou ou renomeou dentro dos seus arquivos. O coordenador vai religar o resto depois.
- **`order`**: só altere se o item mudar de camada; escolha um valor livre na faixa da camada de destino (dados 1xxx, arquitetura 2xxx, treino 3xxx, pos-treino 4xxx, inferencia 5xxx, avaliacao-seguranca 6xxx, sistemas-agentes 7xxx), múltiplo de 5, sem colidir. A reordenação completa da jornada vem depois.

## Sistemas do corpo (`bodySystem`) — lista nova
`nervoso`, `esqueletico`, `circulatorio`, `tegumentar`, `imune`, `muscular`, `cognitivo` (funções cerebrais superiores: memória, decisão, linguagem), **`digestivo`**, **`endocrino`**, **`celular`** (genético/celular — DNA, expressão gênica, epigenética). Auxiliares: `null`.

## Sistema de coordenadas do modelo 3D (`anchor.pos`)
Derivado de `src/viewer.html` (`bodySpaceToWorld`, L1781). **y**: 0 = pés, 1 = topo. **+x = lado ESQUERDO do paciente** (o corpo encara a câmera). **+z = frente**. Não há oclusão (pontos de trás aparecem através). O ponto precisa ficar **dentro ou sobre a malha** da parte indicada.

| Estrutura | Faixa normalizada |
|---|---|
| Cabeça | y 0,875 (queixo) → 0,98 (vértice). Mais larga em y≈0,93: x ±0,45, frente z +0,55, nuca z −0,41. Em y 0,90: x ±0,34. Em y 0,97: x ±0,31. **y ≥ 0,99 = fora** |
| Crânio | centro (0; 0,938; 0,02), x ±0,32, z −0,36…+0,40 |
| Pescoço | y 0,845–0,89, x ±0,18 (evitar pontos aqui) |
| Coluna | x 0, y 0,59–0,90, z −0,045 (o modelo põe a coluna no centro do tronco) |
| Tronco | y 0,595–0,805; mais largo em y 0,66: x ±0,60, frente +0,55, costas −0,46; em y 0,75: x ±0,48, frente +0,46 |
| Pelve | y 0,484–0,561, x ±0,51, frente +0,52 |
| Ombro | (±0,71; 0,777) |
| Braço (úmero) | x ±0,885, y 0,632–0,75, z ≈ +0,21 frente |
| Cotovelo | (±0,985; 0,591; 0,045) |
| Antebraço | x ±1,06, y 0,452–0,557, z ≈ 0,11 (não há mão; punho ≈ y 0,465) |
| Quadril | (±0,31; 0,50) |
| Coxa | x ±0,32 (raio 0,22), y 0,31–0,455, frente z +0,29 |
| Joelho | (±0,32; 0,277; 0,09) |
| Perna/canela | y 0,086–0,232, frente z +0,25 |
| Pé | y 0,036–0,055 |
| Órgãos (não modelados; usar proporção) | coração (+0,10; 0,715; 0,2) · fígado (−0,30; 0,64–0,70; 0,25) · estômago (+0,18; 0,665; 0,3) · rim (±0,25; 0,64; −0,25) · intestino (0; 0,61; 0,3) · timo (0; 0,775; 0,3) · umbigo (0; 0,60; 0,42) · centro de massa (0; 0,555; 0) |

**Regiões da cabeça** (redistribuir em 3D, não tudo na frente): olhos/face e pré-frontal na frente (z +0,3 a +0,5); córtex motor/área motora suplementar no topo (y 0,96–0,97); parietal e V1/occipital atrás (z −0,2 a −0,36); temporal/cóclea/ouvidos nas laterais (|x| 0,30–0,38, y ≈ 0,92); tronco encefálico, locus coeruleus, bulbo e cerebelo na base posterior (y 0,888–0,91, z −0,04 a −0,25); tálamo no centro (0; 0,93; −0,02); hipocampos centrais-laterais (±0,20; 0,915; 0). Mantenha ≥ 0,06 de distância entre pontos vizinhos.

**Posições já propostas pela auditoria anatômica** (use-as, ajustando se a analogia mudar de estrutura):
segmentacao-estatistica (0,30;0,945;−0,20) nervoso · periodo-critico (0,06;0,93;−0,36) · retina-cnn (0,16;0,925;0,50) · coclea-audio (−0,36;0,92;0) · poda-sinaptica (−0,16;0,958;−0,22) · aprendizagem-imitacao (0,34;0,93;0,20) · dopamina (0,05;0,908;−0,04) · sono-replay (−0,18;0,928;−0,14) · sampling-temperatura (0,03;0,90;−0,14) · memoria (0,36;0,92;−0,08) · posicao-serial (0,20;0,958;0,32) cognitivo · sensorial (0,12;0,905;−0,25) · confabulacao (0;0,935;0,42) cognitivo · ensaio-motor (−0,10;0,968;0,14) · homeostase-cerebral (0;0,888;−0,08) · talamo (0;0,93;−0,02) · cerebro (0;0,978;0) cognitivo · cortex-motor (0,20;0,963;0,04) · hipocampo (−0,20;0,915;0) · planejamento (−0,20;0,958;0,32) cognitivo · nervos-cranianos (−0,14;0,893;0,06) · nutricao (0;0,60;0,42) core digestivo · sangue (0,10;0,715;0,18) · dor (−1,04;0,54;0,20) arm nervoso · homeostase (0,08;0,645;0,05) core endocrino · tecido (0,50;0,38;0,10)→ verificar: coxa esquerda é x +0,32 (o valor 0,50 está fora; use (0,32;0,40;0,20)) leg muscular · imunologico (0;0,775;0,30) timo · anticorpos-leite (0,18;0,665;0,30) digestivo/imune · figado (−0,30;0,67;0,25) digestivo · mimetismo-molecular (−0,10;0,61;0,28) imune · moe (−0,25;0,64;−0,25) · alometria (0;0,555;0) core · expressao (0,14;0,72;0,44) · epigenetica (0,15;0,52;0,25) core celular · dna (0;0,52;0,15) core celular · celula (0,05;0,83;−0,08) spine nervoso · sinapse-forca (0,20;0,912;0) head nervoso · coluna OK · sistema-nervoso (0;0,80;−0,10) spine · nervo (−0,78;0,66;0,05) arm · feixe (−0,93;0,60;−0,03) arm · sinapse (1,08;0,48;0,14) arm · impulso-nervoso (1,04;0,53;0,18) arm · musculo (0,89;0,69;0,24) arm muscular · hipertrofia (−0,89;0,69;0,24) arm muscular · feedforward (−0,12;0,905;−0,25) head (cerebelo) · toque (−1,08;0,465;0,18) arm tegumentar · articulacao (fundida) · cartilagem (−0,32;0,277;0,10) skeleton · esqueleto (0,32;0,40;0,07) skeleton · propriocepcao (0,32;0,17;−0,12) leg · sobrecarga (−0,32;0,40;0,27) leg muscular · catabolismo (−0,32;0,18;−0,15) leg muscular · cicatriz→vacinação: deltoide (±0,75;0,76;0,15) arm imune · pele (0;0,74;−0,38) skin.
Atenção: algumas dessas posições colidem entre si (ex.: sensorial × feedforward na base posterior) — resolva mantendo ≥ 0,06 de distância. Itens com `part: "skeleton"` ou `"skin"` também precisam cair sobre a malha.

## Entregável de cada agente
- Arquivos `data/items/*.json` do seu grupo corrigidos/reescritos.
- `auditoria/renomeacoes-<grupo>.json`.
- Relatório final curto: o que mudou por item (1 linha cada), fontes verificadas (id → URL → título confirmado), o que não conseguiu verificar, dúvidas para o dono.
- Rode `node scripts/validate.js --all` no fim (outros agentes editam em paralelo; erros em itens de outros grupos não são seus). Não rode `build` e não edite nada fora de `data/items/` e `auditoria/`.
