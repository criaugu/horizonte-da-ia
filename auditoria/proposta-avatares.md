# Nome e avatar na tela inicial — proposta

> **Substituída por `auditoria/proposta-perfil-inicial.md`** (19/10/2026): o usuário simplificou para personagens generalistas e um perfil que só serve para escolher a jornada. Mantida como histórico.

**Data:** 19/10/2026 · **Status:** para deliberação · **Projeto:** O Horizonte da IA

---

## 1. Objetivo

Na tela inicial, a pessoa **escreve como quer ser chamada** e **monta um avatar que a represente**, antes de começar a jornada. As duas coisas são opcionais e podem ser mudadas a qualquer momento.

## 2. Princípio: compor, não categorizar

Escolher de uma lista fechada ("homem", "mulher", "criança", "pessoa com deficiência visual"…) obriga a pessoa a ser *uma* coisa. Identidade não funciona assim: uma mulher surda, uma criança que usa cadeira de rodas e um homem idoso cego precisam caber.

Por isso o avatar é **montado em camadas independentes**, e qualquer combinação é possível:

> **Quem** → **Idade** → **Aparência** → **Pele** → **Cabelo** → **Tecnologias assistivas** → **Cores**

Todas as opções do pedido original estão cobertas:
- homem, mulher e pessoa sem gênero, pela aparência;
- menino e menina, pela idade e pela aparência;
- deficiências auditiva, visual e física, pelas tecnologias assistivas;
- ET e robô, pelo "quem".

Três inclusões a mais:
- **pessoa idosa**;
- **tons de pele** em toda a variedade;
- **tipos de cabelo**, incluindo crespo, tranças e careca.

## 3. O fluxo na tela inicial

| Passo | O que a pessoa faz | Observações |
|---|---|---|
| 1. **Como quer ser chamada?** | escreve um nome ou apelido | opcional; até 30 caracteres; "pular" disponível |
| 2. **Monte o seu avatar** | escolhe camada por camada, com a **prévia ao lado** | opcional; "Surpreenda-me" sorteia uma combinação; "Prefiro não me representar" usa uma silhueta |
| 3. **Ajustes** | idioma, nível, movimento reduzido e som | o que já existe hoje |
| 4. **Começar** | entra na jornada | a saudação usa o nome: "Boas-vindas, Ana" |

Tudo pode ser mudado depois em "Meu perfil", no menu.

## 4. As camadas

| Camada | Opções | Notas |
|---|---|---|
| **Quem** | pessoa · robô · extraterrestre · silhueta ("prefiro não me representar") | robô e ET para quem prefere não se representar como humano ou quer brincar |
| **Idade** (pessoa) | criança · adulta · idosa | escolher criança **não** significa que quem usa é criança: é só representação |
| **Aparência** (pessoa) | traços mais femininos · traços mais masculinos · traços neutros | a interface fala de **aparência**, nunca de identidade de gênero; ninguém declara gênero |
| **Tipo de corpo** (adulta e idosa) | médio · mais largo | evita que todo avatar tenha o mesmo corpo; crianças têm um tipo só na primeira versão |
| **Pele** (pessoa) | de 8 a 10 tons, do mais claro ao mais escuro | inspirada em escalas de tom de pele de uso público, como a escala Monk [conferir licença e referência] |
| **Cabelo** (pessoa) | liso, ondulado, cacheado, crespo, black, tranças, curto, raspado, careca; cores incluindo grisalho e branco | — |
| **Tecnologias assistivas** (pode marcar várias) | **mobilidade:** cadeira de rodas, muletas, andador, prótese de perna, prótese de braço · **visão:** bengala branca, cão-guia, óculos · **audição:** aparelho auditivo, implante coclear · **sensorial:** abafador de ruído | a tecnologia aparece como parte da pessoa, nunca como "problema" |
| **Cores** | cor da roupa e um detalhe (mochila, cachecol) | robô e ET também mudam de cor e de forma |

### Nomes na interface

- A interface nomeia **objetos**, não condições: "cadeira de rodas", "aparelho auditivo", "bengala branca". Não há menu chamado "deficiências".
- Quando for preciso falar do grupo, a expressão é **"pessoa com deficiência"**, a terminologia da Lei Brasileira de Inclusão (Lei nº 13.146/2015). Termos como "deficiente" ou "portador de deficiência" não são usados.
- Os textos da jornada já tratam a pessoa por **"você"** (guia de linguagem, §3.1). Por isso o avatar **nunca** precisa de pronome nem de gênero, e nenhum texto muda conforme a aparência escolhida.

## 5. Regras de representação

1. **Mesma dignidade para todos.** Todos os avatares têm a mesma expressão, as mesmas animações e as mesmas ações. Nenhum é caricato ou "fofo de pena".
2. **O mundo é acessível a todo avatar.** Se a jornada tem locais para acessar, **todos** chegam a todos: rampa e elevador fazem parte do cenário. Nenhuma ação depende de subir escada, ouvir um som ou ver uma cor. Um avatar que usa cadeira de rodas e encontra uma escada sem alternativa seria uma falha de projeto, não um detalhe.
3. **Sem padrão "neutro" escondido.** A prévia inicial é a silhueta ou um sorteio, nunca um homem adulto de pele clara.
4. **Ordem sem hierarquia.** As opções aparecem numa ordem que não sugere "normal primeiro"; os tons de pele vão do claro ao escuro sem destaque para nenhum.
5. **Aparência não define acessibilidade.** Escolher um avatar com aparelho auditivo **não** liga legendas, e escolher bengala não liga o modo texto. Os ajustes de acessibilidade são escolhas separadas, porque quem se representa com uma deficiência pode não precisar do ajuste, e quem precisa pode não querer se representar assim.
6. **O robô é visitante, não o modelo.** Como o projeto explica IA, o avatar robô precisa parecer quem visita (mochila, cachecol), para não ser confundido com "a máquina que é o modelo" na cena.

## 6. Privacidade (LGPD)

- **Nada sai do navegador.** Nome e avatar ficam guardados só no próprio aparelho (armazenamento local) e não são enviados a servidor, análise de uso ou terceiros.
- **Nome opcional**, que pode ser apelido. Não há campo de idade, e-mail, gênero ou deficiência.
- **O avatar é representação, não declaração.** Ele não é tratado como informação sobre a pessoa e não é usado para nada além de aparecer na jornada. Se um dia o perfil for enviado a um servidor, isso precisa ser reavaliado, porque escolhas como tecnologia assistiva poderiam ser lidas como dado pessoal sensível (LGPD, art. 5º, II) [avaliar com quem cuida de privacidade antes de qualquer mudança].
- **"Apagar meu perfil"** no menu remove nome e avatar na hora.

## 7. Acessibilidade do seletor

- Cada camada é um grupo de opções com título (`fieldset`/`legend`), navegável por teclado: setas dentro do grupo, Tab entre os grupos.
- Cada opção tem **texto**, e não só imagem: "Cabelo crespo", "Cadeira de rodas".
- A prévia tem uma **descrição gerada automaticamente**, anunciada ao leitor de tela a cada mudança: *"Seu avatar: pessoa adulta, traços neutros, pele marrom-escura, cabelo crespo, usa cadeira de rodas e aparelho auditivo, roupa verde."*
- "Surpreenda-me" e "Pular" estão sempre visíveis; nada é obrigatório.
- Contraste, foco visível, alvos de 24 px ou mais e movimento reduzido seguem a matriz WCAG 2.2 do projeto (`auditoria/horizonte/acessibilidade-wcag.md`).
- O nome passa só por texto (`textContent`), nunca por HTML, para que não seja possível injetar código.

## 8. Onde o avatar aparece

**Decidido em 19/10/2026: pixel art 2D.** A pessoa vê o próprio avatar andando pelos locais e interagindo com os objetos. A comparação que levou à decisão:

| Estética | Como o avatar aparece | Custo da arte |
|---|---|---|
| **Pixel art 2D** ("aponte e clique") | a pessoa **vê o próprio avatar** andando pelos locais, interagindo com os objetos e usando a rampa | **baixo:** camadas de sprites se sobrepõem, e o tom de pele é troca de paleta |
| **3D em primeira pessoa** | só no menu, na saudação e em algum reflexo; quase não se vê na cena | **alto:** cada combinação exige modelo e animação 3D |

**Recomendação:** o avatar é um bom argumento a mais para o **pixel art**. As camadas tornam barato oferecer muitas combinações, e o avatar ganha presença real na jornada.

### Arte da primeira versão (decidido)

- **Corpos-base** (o bonequinho de partida, antes de cabelo, roupa e acessórios): **15**.
  - adulta e idosa: 3 aparências × 2 tipos de corpo = 12;
  - criança: 3 aparências × 1 tipo de corpo = 3;
  - cada corpo-base em pé e **sentado** (para a cadeira de rodas).
- **Tons de pele:** troca de paleta, sem desenho novo, com todos os tons.
- **Sobreposições:** cerca de 12 cabelos e cerca de 11 tecnologias assistivas, todas incluídas.
- **Animações** (andar, interagir, acenar) para cada corpo-base. O **cão-guia** é um personagem que acompanha o avatar.
- **Robô e ET:** 2 a 3 formas cada.

O corte foi feito só nos corpos-base; tons de pele e tecnologias assistivas entram inteiros. Mais idades e tipos de corpo podem entrar depois sem refazer nada.

## 9. Dados

Perfil guardado localmente, sem servidor:

```json
{
  "name": "Ana",
  "avatar": {
    "kind": "person",
    "age": "adult",
    "look": "neutral",
    "body": "medium",
    "skin": 6,
    "hair": { "style": "coily", "color": "black" },
    "headwear": null,
    "assistive": ["wheelchair", "hearing-aid"],
    "colors": { "outfit": "green", "detail": "yellow" }
  }
}
```

Todos os rótulos ficam em `data/ui/pt.json` e `data/ui/en.json`. A descrição da prévia é montada a partir deles, nos dois idiomas.

## 10. Decisões e pendências

**Decidido em 19/10/2026:**
- estética em **pixel art**;
- **15 corpos-base** na primeira versão (§8);
- **sem Libras** por enquanto (foco no que é viável agora);
- **sem camada de cobertura de cabeça**: o avatar fica simples, e o escopo de acessibilidade já é amplo.

**Em aberto:**
1. **Validação:** testar o seletor com pessoas com deficiência antes de fechar a arte, com atenção a como cada tecnologia assistiva foi desenhada.
