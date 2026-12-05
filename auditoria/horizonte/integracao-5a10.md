# Integração dos mundos 5 a 10: pendências (20–21/10/2026)

- [x] Cena final (o horizonte), revisada pelo horizonte-revisor-ia (21/10/2026).

Lista de trabalho de quem integra (não é documento para o usuário). Marcar ao resolver.

- [x] Parada `prompt-contexto`: alinhar o tamanho das janelas ("de alguns milhares a um milhão de tokens ou mais", também no `limit`) e a ponte "simplesmente não entra" → o sistema ao redor recusa, corta os mais antigos ou resume (revisão técnica 7–8, itens 6 e 7; lab `contextDesk`).
- [ ] `auditoria/proposta-laboratorios.md`: "o que é mais antigo cai da mesa" → as três regras.
- [x] Parada `mlp-normalizacao`: "preserva a direção" só na RMSNorm (F1 deve corrigir; conferir).
- [x] Nota do lab `agentBridge` (RAG): "tende a" em vez de regra fixa; conferir o selo (revisão técnica 9–10).
- [ ] `contextDesk`: números da pilha talvez mais redondos (5: 84/76/81; 10: 80/64/74; 20: 76/52/66); a ordem da mesa faz a pergunta cair primeiro com "cortar os mais antigos" (conferir se agrada).
- [ ] `mountLab` não diz de qual elemento veio: `perdido-no-meio` abre o laboratório inteiro, não a parte da pilha (possível melhoria: passar o elemento ao laboratório).
- [ ] `weightDescent`: o exemplo do lab (3 pontos, taxas 0,02/0,15/0,4/0,5) difere do da parada (y = 2·w, alvo 3, taxas 0,01/0,1/0,5/1,0); o mecanismo reproduz os números da parada — avaliar adotar o exemplo da parada. Rótulos "boa"/"grande" só valem para este vale. "Você está no fundo do vale" mistura você = modelo com você = pessoa (trocar por "o peso chegou ao fundo").
- [ ] `agentLoop`: a tarefa ganhou uma visita de 1h30 (para a calculadora ter uso); só há um outro caminho (cálculo → a agenda sugere horário); a nova tentativa aparece como proposta do modelo dentro do limite do programa (em muitos sistemas é o programa que repete): conferir se o elemento `ferramentas`/`ciclo-agente` fala igual.
- [x] `labMode`: o jogo passa `{ mode, element }` ao laboratório; `agradar-jurado` → "hack", `perdido-no-meio` → "pile" (pedido aos agentes L3, L4 e F2).
- [ ] `preferenceJudge`: catálogo `proposta-laboratorios.md` diz "simulação ilustrativa"; o lab usa "funciona de verdade, em miniatura" (contas reais). Atualizar o catálogo. Peso de "é educada" pode ficar negativo por correlação dos pares: decidir se a tela diz isso. Exemplo da Austrália trocado por um do cotidiano (pedido ao L3).
- [ ] `inboxGuard`: o porteiro é uma lista de frases (nota avisa); a ordem óbvia vem num e-mail (é injeção também) — decidir se basta para "disfarce" ou se o jailbreak deve vir da própria pessoa. "Crachá" trocado por "permissão limitada"; exemplos de conhecimentos gerais trocados por cotidiano (pedido ao L5).
- [x] Planilha: entradas de LABS para inboxGuard, calibration, agentLoop.
- [x] a11y-check: jogar mundos 5 a 10 com cada laboratório novo; axe nas telas dos laboratórios.
- [x] Proposta v4 §5, §11 e §14, README, memória.
- [ ] Decisões a levar ao usuário (vindas dos agentes de fases e de laboratório).
- [x] Glossário `retropropagacao`: "quanto a perda mudaria" (sensibilidade), não "quanto contribuiu para o erro".
- [ ] Fontes novas a acrescentar às paradas (revisão técnica 5–6): PaLM §2 (viés) em `pesos-camadas`; Carlini et al. 2023 e Goodfellow cap. 5 em `funcao-perda` (sobreajuste); Hendrycks e Gimpel 2016 (GELU, URL a verificar). Conferir se `grattafiori-2024` (Llama 3) cita a SwiGLU (termo `swiglu` do glossário).
- [ ] Mundo 6: a §5 prevê "Escala e computação" e "dropout", ausentes do rascunho (decisão: ficam fora?).
- [ ] Decisões F1 a levar ao usuário: 4 analogias novas no mundo 5–6 (caixa do mercado, fotos do álbum, central de atendimento eletrônico, app de filmes).
- [ ] Fonte para "texto sintético misturado a texto humano pode ajudar" (mundo 1, `sinteticos`): candidata Gerstgrasser, Schaeffer et al. 2024, "Is Model Collapse Inevitable?" (a verificar) na parada `corpus-curadoria`.
- [ ] Decisão do usuário: "agradar o jurado" com o chef em dois papéis (ver `analogias-decisoes.md`).
