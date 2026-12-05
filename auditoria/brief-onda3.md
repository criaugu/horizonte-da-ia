# Brief — Onda 3 (itens novos + modo simples sem jargão)

Vale integralmente o `auditoria/brief-execucao.md` (regras editoriais, coordenadas, verificação de fontes, formato de entrega). Leia também `auditoria/2026-10-01-diagnostico.md` §4–§5 e `auditoria/estado-itens.txt` (ids, `order` e posições ATUAIS de todos os itens — novos pontos precisam ficar **≥ 0,06** de qualquer ponto existente e dentro da malha da `part`).

Mudanças desde o brief anterior:
- `bodySystem` válidos: nervoso, esqueletico, circulatorio, tegumentar, imune, muscular, cognitivo, digestivo, endocrino, celular. `torso` aceita também `celular`.
- O validador agora recusa `gap` com < 40 caracteres ou placeholder, URL que não seja https, `<`/`>` nos textos, `validity` não-null em auxiliar e ponto fora da malha. Rode `node scripts/validate.js --all`.
- **Itens novos nascem com `status: "rascunho"`** e precisam de textos PT e EN completos (anatomy name/aka/desc; ai.simple e ai.advanced com name/def/why/gap).
- Nível simples: **explique qualquer termo técnico na mesma frase** ("token" = pedaço de palavra; "modelo" = a IA; "peso" = número interno ajustado no treino; "agente" = IA que executa tarefas usando ferramentas). Sem jargão solto.
- `related` só entre itens do seu próprio grupo (recíproco). O coordenador religa o resto depois.
- **Não edite itens existentes** (exceto se você for o Grupo F). Crie apenas arquivos novos e `auditoria/novos-<grupo>.json` listando os ids criados.
- Só biologia **humana** vira ponto no corpo; sem correlato humano sólido → item auxiliar (validity null; gap = limite do próprio conceito).
- Ordem na jornada: use os `order` indicados (múltiplos de 5, sem colidir com `estado-itens.txt`).

Entregável: relatório curto (1 linha por item + fontes verificadas id → URL → título confirmado + dúvidas).
