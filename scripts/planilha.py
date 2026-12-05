"""A planilha-base do Horizonte da IA: exporta os dados do jogo para uma planilha .xlsx (para abrir no
Google Sheets) e importa de volta o que foi editado nela.

    python scripts/planilha.py exportar            -> planilha/horizonte-base.xlsx
    python scripts/planilha.py importar ARQUIVO     -> atualiza data/worlds, data/plano e data/glossary.json

Abas: Leia-me, Trilha (a jornada inteira, passo a passo, colorida por mundo), Resumo, Mundos, Elementos,
Laboratórios, Palpites, Glossário, Paradas, Fontes. Mundos, Elementos, Palpites e Glossário voltam para os dados
na importação (com as colunas do estilo de leitura Simples, que voltam para data/simple/); as demais abas são só
leitura (são geradas a partir dos dados). Depois de importar, rode npm test.

Os mundos jogáveis ficam em data/worlds; os mundos ainda em rascunho, em data/plano (não entram na página).
data/plano/lacunas.json guarda elementos em rascunho para mundos que já são jogáveis: aparecem na Trilha,
em Elementos e em Laboratórios com Estado "rascunho", e a importação devolve o texto editado para esse arquivo.
"""
import json
import os
import sys
from datetime import date

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
OUT = os.environ.get('PLANILHA_OUT') or os.path.join(ROOT, 'planilha', 'horizonte-base.xlsx')

LEVELS = {'E': 'Essencial', 'P': 'Aprofundar', 'D': 'Detalhe'}
TRAILS = [('Primeiros passos', ['E']), ('Completa', ['E', 'P']), ('Por dentro', ['E', 'P', 'D'])]
PIECES = {'data': 'Conjunto de treino', 'tokenizer': 'Tokenizador', 'embeddings': 'Embeddings e posição', 'attention': 'Atenção e camadas',
          'mlp': 'MLP', 'weights': 'Pesos treinados', 'assistant': 'O jeito de assistente', 'published': 'Você é publicado',
          'certificate': 'Certificado', 'tools': 'Ferramentas e memória'}
# laboratórios já construídos (src/core/js/55-labs.js, 56-labs-more.js e 57-labs-order.js)
LABS = {
    'sieve': ('A peneira', 'liga e desliga filtros (repetidos, baixa qualidade, dados pessoais, provas)', 'um modelo de palavras de verdade é treinado na hora só com o que passou, e as respostas dele mudam', 'funciona de verdade, em miniatura'),
    'tokenGate': ('O portal de tokens', 'escreve qualquer frase', 'a frase sai cortada em tokens, cada um com o seu número', 'funciona de verdade, em miniatura'),
    'compareLanguages': ('A mesma frase em três línguas', 'compara a mesma frase em línguas diferentes', 'o número de tokens de cada língua', 'funciona de verdade, em miniatura'),
    'semanticField': ('Mapa de vizinhos', 'escolhe uma palavra', 'as palavras mais próximas no mapa de significados', 'simulação ilustrativa'),
    'transformerTower': ('A torre da atenção', 'escolhe a frase com "banco"', 'para quais palavras a atenção olha, e o sentido que "banco" ganha', 'simulação ilustrativa'),
    'trainingForge': ('Complete a frase', 'acrescenta frases novas ao treino', 'as chances da próxima palavra mudam', 'funciona de verdade, em miniatura'),
    'inferenceLine': ('Temperatura, passo a passo', 'mexe na temperatura e gera palavra por palavra', 'as chances de cada palavra e a escolha a cada passo', 'funciona de verdade, em miniatura'),
    'agentBridge': ('Com e sem a estante', 'faz a mesma pergunta com e sem buscar fontes', 'a resposta com fonte e a resposta sem fonte', 'simulação ilustrativa'),
    'positionShuffle': ('Embaralhe a frase', 'troca a ordem da frase, liga e desliga a marca de posição e pode sortear outros números', 'o que a palavra em foco recebe das outras: igual nas duas ordens sem a marca, diferente com ela', 'conta de verdade (atenção simplificada, sem máscara); números inventados'),
    'neuronUnit': ('O neurônio', 'mexe nos três pesos e no viés (de −1 a 1) e troca a regra entre corte seco (ReLU) e curva suave (GELU)', 'cada entrada × peso, a soma com o viés e a saída depois da ativação, com "mudou" nas linhas que mudaram', 'funciona de verdade, em miniatura (entradas e números iniciais inventados)'),
    'layerNorm': ('Normalização', 'multiplica um vetor de 4 números por 1, 2, 10 ou 100', 'as saídas da LayerNorm e da RMSNorm lado a lado, que não mudam com a escala da entrada', 'funciona de verdade, em miniatura (sem o ganho aprendido; entrada inventada)'),
    'contextDesk': ('A mesa cheia', 'põe e tira papéis da mesa, escolhe a regra quando não cabe (recusar, cortar os mais antigos, resumir), começa uma conversa nova; na pilha, muda o lugar do papel da resposta e o tamanho da pilha', 'os tokens de cada papel, o medidor com espaço guardado para a resposta, o que entrou, não coube, caiu ou virou resumo; na pilha, a chance de acerto por lugar (curva em U)', 'mesa: funciona de verdade, em miniatura (textos inventados); pilha: simulação ilustrativa (curva de um estudo de 2023)'),
    'lossBet': ('Aposte as fichas', 'distribui 100 fichas entre 4 ou 5 palavras candidatas (cada uma com ao menos 1) e revela a próxima palavra', 'a perda, −ln(fichas na palavra certa ÷ 100), com a conta escrita, um medidor e a faixa (pequena a enorme); compara as apostas feitas', 'conta real (entropia cruzada); frases e candidatas inventadas'),
    'weightDescent': ('Desça a montanha', 'escolhe a taxa de aprendizado, dá um passo ou cinco, recomeça ou ajusta o peso à mão', 'a perda em forma de vale, o gradiente (aponta para onde a perda sobe), o passo no sentido contrário e o caminho na curva: devagar, descendo, chegou, oscila ou dispara', 'funciona de verdade, em miniatura (três exemplos inventados)'),
    'agentLoop': ('O agente em ação', 'avança o ciclo passo a passo, muda o estado de cada ferramenta (funcionando, instável, fora do ar) e o limite de tentativas', 'decidir → pedir a ferramenta → executar → observar → conferir → parar, quem faz cada fase (o modelo propõe, o programa executa), a nova tentativa, o outro caminho ou a parada, e o rastro com tempo e tokens', 'simulação ilustrativa (máquina de estados real; tempos, tokens e respostas preparados)'),
    'preferenceJudge': ('Qual resposta é melhor?', 'escolhe a melhor de duas respostas, várias vezes; no segundo modo, liga o defeito "o jurado dá nota extra a respostas longas" e continua o ajuste', 'os pesos do jurado sobre 4 traços e as chances das respostas candidatas antes e depois; no segundo modo, as respostas ficam mais longas e a nota do jurado sobe enquanto a avaliação à parte cai (reward hacking)', 'funciona de verdade, em miniatura (Bradley–Terry e ajuste com penalidade; respostas e traços inventados)'),
    'inboxGuard': ('A caixa de entrada', 'liga e desliga o porteiro (filtro de entrada e saída) e a permissão limitada de enviar, enquanto o assistente resume 5 e-mails fictícios, um com ordem óbvia e outro com um bilhete escondido (injeção indireta)', 'o rastro de cada e-mail: o que o porteiro fez, o que o modelo propôs, o que o programa executou ou bloqueou; o porteiro pega a ordem óbvia e deixa passar o bilhete; a permissão bloqueia os envios', 'simulação ilustrativa (propostas preparadas; filtro e regra de endereços aplicados de verdade, em miniatura)'),
    'calibration': ('Quanto dá para confiar?', 'escolhe o sistema A ou B e confere as respostas uma a uma, de 10 em 10 ou todas (100 por sistema)', 'um gráfico por 5 faixas de certeza (o que acertou × o que disse) com a diagonal da calibração perfeita; o A bate, o B está confiante demais', 'conta real; respostas, certezas e acertos inventados'),
    'causalMask': ('A máscara', 'avança a palavra em foco e liga e desliga a máscara', 'as palavras seguintes cobertas, com peso 0%, e os pesos das visíveis somando 100%', 'conta de verdade; notas de compatibilidade inventadas'),
    'rulesVsExamples': ('Regras ou exemplos?', 'liga e desliga 5 regras escritas à mão ou escolhe quais dos 12 exemplos de treino entram', 'nas mesmas 12 mensagens de teste, a decisão de cada uma e o porquê (a regra que bateu ou as palavras que mais pesaram), o placar e o que só as regras ou só o modelo pegam', 'funciona de verdade, em miniatura (mensagens e exemplos inventados)'),
}

# ---------- cores ----------
WORLD_COLORS = ['D9D2E9', 'D9EAD3', 'D0E0F0', 'FCE5CD', 'EAD1DC', 'FFF2CC', 'F4CCCC', 'D0E8E8', 'E6E0F8', 'DDEBD6', 'F9E0C8']
SIMPLE_KEYS = [('pt', 'comoSeFosse'), ('pt', 'comoE'), ('pt', 'ponte'), ('en', 'comoSeFosse'), ('en', 'comoE'), ('en', 'ponte')]
SIMPLE_COLS = ['Como se fosse — Simples (PT)', 'Como é — Simples (PT)', 'Onde a comparação para — Simples (PT)',
               'Como se fosse — Simples (EN)', 'Como é — Simples (EN)', 'Onde a comparação para — Simples (EN)']
GUESS_BLOCKS = [('pt', None, '(PT)'), ('en', None, '(EN)'), ('pt', 'simple', '— Simples (PT)'), ('en', 'simple', '— Simples (EN)')]
GUESS_HEAD = ['Mundo', 'Elemento', 'Nome (PT)'] + [c + ' ' + sfx for _, _, sfx in GUESS_BLOCKS for c in ('Pergunta', 'Palpites (separe com |)', 'O que o laboratório mostra')]
LEVEL_COLORS = {'E': 'B6D7A8', 'P': 'A4C2F4', 'D': 'D5A6BD'}
STATUS_COLORS = {'construído': 'B6D7A8', 'rascunho': 'FFE599', 'planejado': 'EEEEEE'}
HEAD = PatternFill('solid', fgColor='1F2A44')
HEAD_RO = PatternFill('solid', fgColor='5B6478')
THIN = Side(style='thin', color='C9CED8')
BOX = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)


def fill(c):
    return PatternFill('solid', fgColor=c)


def read(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def write(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)
        f.write('\n')


GAPS_FILE = os.path.join(DATA, 'plano', 'lacunas.json')


def load_gaps():
    if not os.path.exists(GAPS_FILE):
        return {'items': []}
    g = read(GAPS_FILE)
    return g if isinstance(g, dict) else {'items': g, '_list': True}


def load_all():
    worlds = {}
    for d, status in ((os.path.join(DATA, 'worlds'), 'construído'), (os.path.join(DATA, 'plano'), 'rascunho')):
        if not os.path.isdir(d):
            continue
        for fn in sorted(os.listdir(d)):
            if fn.endswith('.json') and os.path.join(d, fn) != GAPS_FILE:
                w = read(os.path.join(d, fn))
                w['_status'] = w.get('status', status) if status == 'rascunho' else status
                w['_file'] = os.path.join(d, fn)
                if w['id'] not in worlds or status == 'construído':
                    worlds[w['id']] = w
    hub = worlds['vila']
    stubs = {s['id']: s for s in hub.get('worlds', [])}
    order = sorted(stubs.values(), key=lambda s: s['order'])
    stops = {}
    for fn in os.listdir(os.path.join(DATA, 'stops')):
        if fn.endswith('.json'):
            s = read(os.path.join(DATA, 'stops', fn))
            stops[s['id']] = s
    glossary = read(os.path.join(DATA, 'glossary.json')) if os.path.exists(os.path.join(DATA, 'glossary.json')) else {'terms': []}
    for t in glossary.get('terms', []):
        t['_src'] = os.path.join(DATA, 'glossary.json')
    extra = os.path.join(DATA, 'glossary-extra')
    if os.path.isdir(extra):
        for fn in sorted(os.listdir(extra)):
            if fn.endswith('.json'):
                for t in read(os.path.join(extra, fn)).get('terms', []):
                    t['_src'] = os.path.join(extra, fn)
                    glossary['terms'].append(t)
    return worlds, hub, order, stops, glossary


# the reading style "Simple" (data/simple/) and the guesses before the labs (data/palpites/)
SIMPLE = os.path.join(DATA, 'simple')
GUESSES = os.path.join(DATA, 'palpites')


def load_simple():
    sw, sg = {}, {}
    d = os.path.join(SIMPLE, 'worlds')
    if os.path.isdir(d):
        for fn in os.listdir(d):
            if fn.endswith('.json'):
                sw[fn[:-5]] = read(os.path.join(d, fn))
    d = os.path.join(SIMPLE, 'glossary')
    if os.path.isdir(d):
        for fn in sorted(os.listdir(d)):
            if fn.endswith('.json'):
                for tid, x in read(os.path.join(d, fn)).get('terms', {}).items():
                    sg[tid] = (os.path.join(d, fn), x)
    return sw, sg


def load_guesses():
    out = {}
    if os.path.isdir(GUESSES):
        for fn in os.listdir(GUESSES):
            if fn.endswith('.json'):
                out[fn[:-5]] = read(os.path.join(GUESSES, fn))
    return out


def simple_el(sw, wid, eid, lang):
    return ((((sw.get(wid) or {}).get('elements') or {}).get(eid) or {}).get(lang) or {})


def elements_of(w):
    return [e for e in w.get('elements', []) if e.get('type', 'element') == 'element']


def elements_view(w, gaps):
    """The world's elements with the draft gaps for it inserted after their `after` element (marked _gap)."""
    out = list(elements_of(w))
    for g in gaps.get('items', []):
        if g.get('world') != w['id']:
            continue
        e = dict(g, _gap=True)
        ids = [x['id'] for x in out]
        out.insert(ids.index(g['after']) + 1 if g.get('after') in ids else len(out), e)
    return out


def lab_info(e):
    lab = e.get('lab')
    if isinstance(lab, dict):
        if lab.get('id') and lab['id'] in LABS:
            n, m, r, s = LABS[lab['id']]
            return lab['id'], n, 'pronto', m, r, s
        st = lab.get('status') or ('previsto' if lab.get('name') else 'nenhum')
        return lab.get('id') or '', lab.get('name') or '', st, lab.get('mexe') or '', lab.get('responde') or '', ''
    if lab and lab in LABS:
        n, m, r, s = LABS[lab]
        return lab, n, 'pronto', m, r, s
    plan = e.get('labPlan')  # a lab still to build, in a playable world
    if isinstance(plan, dict) and plan.get('name'):
        return '', plan['name'], 'previsto', plan.get('mexe') or '', plan.get('responde') or '', plan.get('selo') or ''
    return '', '', 'nenhum', '', '', ''


def trails_of(level):
    return ['●' if level in lv else '' for _, lv in TRAILS]


# ---------- planilha ----------
def sheet(wb, title, headers, widths, editable=None):
    ws = wb.create_sheet(title)
    ws.append(headers)
    for i, h in enumerate(headers, 1):
        c = ws.cell(row=1, column=i)
        ro = editable is not None and h not in editable
        c.fill = HEAD_RO if ro else HEAD
        c.font = Font(bold=True, color='FFFFFF')
        c.alignment = Alignment(wrap_text=True, vertical='center')
        ws.column_dimensions[get_column_letter(i)].width = widths[i - 1] if i - 1 < len(widths) else 18
    ws.freeze_panes = 'B2' if title not in ('Leia-me',) else None
    ws.row_dimensions[1].height = 34
    return ws


def finish(ws, wrap_cols=()):
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.border = BOX
            c.alignment = Alignment(wrap_text=True, vertical='top')
    if ws.max_row > 1:
        ws.auto_filter.ref = ws.dimensions


def export():
    worlds, hub, order, stops, glossary = load_all()
    gaps = load_gaps()
    wb = Workbook()
    wb.remove(wb.active)
    today = date.today().isoformat()

    # ---- Leia-me ----
    ws = wb.create_sheet('Leia-me')
    ws.column_dimensions['A'].width = 120
    drafts = [str(s['order']) for s in order if worlds.get(s['id'], {}).get('_status') == 'rascunho']
    lines = [
        ('O Horizonte da IA · planilha-base', True),
        ('Gerada em ' + today + ' a partir dos dados do projeto (scripts/planilha.py). Esta planilha é a base de trabalho de conceitos e contextos do jogo.', False),
        ('', False),
        ('Como usar', True),
        ('1. Trilha: a jornada inteira, na ordem em que a pessoa joga, do primeiro ao último passo. Cada faixa de cor é um mundo. A coluna "Por que aqui" explica a lógica da sequência.', False),
        ('2. Mundos e Elementos: é onde se trabalha o conteúdo (nomes, "como se fosse", "como é", "onde a comparação para", narrativa, ordem e nível). Cabeçalho azul-escuro = editável; cabeçalho cinza = gerado, não editar.', False),
        ('3. Para mudar a ordem de um mundo, altere a coluna "Ordem no mundo" (1, 2, 3...). Para mudar a trilha em que um elemento aparece, altere o "Nível" (E, P ou D).', False),
        ('4. Glossário: os termos técnicos do "Por dentro", com definição simples e fonte.', False),
        ('5. Laboratórios, Paradas e Fontes: consulta (gerados a partir dos dados).', False),
        ('', False),
        ('Como abrir no Google Sheets', True),
        ('Primeira vez: no Google Drive, Novo > Upload de arquivo > horizonte-base.xlsx; depois clique com o botão direito no arquivo > Abrir com > Planilhas Google (e, se quiser, Arquivo > Salvar como Planilhas Google).', False),
        ('Para atualizar com uma versão nova gerada pelo projeto: na planilha do Google, Arquivo > Importar > Fazer upload > Substituir planilha. Atenção: isso substitui o que estiver lá; importe antes para o projeto o que você editou.', False),
        ('', False),
        ('Como a planilha volta para o jogo', True),
        ('No Google Sheets: Arquivo > Fazer download > Microsoft Excel (.xlsx). No projeto: python scripts/planilha.py importar <arquivo.xlsx> e depois npm test. A importação nunca apaga linhas: um elemento removido da planilha continua nos dados até ser apagado de propósito.', False),
        ('', False),
        ('Legenda', True),
        ('Nível: E = Essencial (todas as trilhas) · P = Aprofundar (trilhas Completa e Por dentro) · D = Detalhe (só Por dentro).', False),
        ('Trilhas: Primeiros passos (E) · Completa (E + P) · Por dentro (E + P + D). ● = o passo aparece nessa trilha.', False),
        ('Estado: construído = jogável hoje · rascunho = texto escrito, ainda não jogável · planejado = só a ideia.', False),
        ('Missão = sim: o elemento é obrigatório para ganhar a peça do mundo (sempre nível E).', False),
        ('', False),
        ('Regras de conteúdo (proposta v4, §7)', True),
        ('Como se fosse: uma imagem do cotidiano, reconhecível em 10 segundos, que compartilha o mecanismo. Uma imagem só, sem empilhar metáforas.', False),
        ('Como é: o que acontece de verdade, em segunda pessoa ("você" é o modelo), em linguagem comum. Todo fato vem das paradas (fichas com fontes verificadas).', False),
        ('Onde a comparação para: começa com "Diferente de…" e diz onde a analogia deixa de servir.', False),
        ('Mundos jogáveis: ' + ', '.join(str(s['order']) for s in order if worlds.get(s['id'], {}).get('_status') == 'construído') + '. ' + ('Rascunhos (data/plano, ainda fora do jogo): ' + ', '.join(drafts) + '.' if drafts else 'Nenhum mundo em rascunho.'), False),
        ('Lacunas em rascunho (data/plano/lacunas.json, ainda fora do jogo): ' + (', '.join(g['id'] + ' → ' + g['world'] for g in gaps.get('items', [])) or 'nenhuma') + '. Aparecem na Trilha, em Elementos e em Laboratórios com Estado "rascunho" (amarelo); para aprovar, revise o texto e avise: cada uma precisa de desenho e laboratório antes de virar jogável.', False),
        ('Antes de virar jogável, cada mundo passa pelos agentes do projeto (.claude/agents): horizonte-roteirista (texto e analogias) e horizonte-revisor-ia (precisão técnica e fontes). Os mundos 3 a 10 foram revisados assim em 20 e 21/10/2026; os relatórios estão em auditoria/horizonte/revisao-*.md.', False),
    ]
    for t, bold in lines:
        ws.append([t])
        c = ws.cell(row=ws.max_row, column=1)
        c.alignment = Alignment(wrap_text=True, vertical='top')
        if bold:
            c.font = Font(bold=True, size=13 if ws.max_row == 1 else 11)

    # ---- Trilha ----
    th = ['Nº', 'Capítulo', 'Mundo', 'Passo', 'Tipo', 'O quê', 'Nível', 'Primeiros passos', 'Completa', 'Por dentro', 'Missão', 'Laboratório', 'Peça', 'Estado', 'Por que aqui', 'Como se fosse (PT)']
    ws = sheet(wb, 'Trilha', th, [5, 12, 24, 6, 14, 32, 11, 10, 10, 10, 8, 26, 20, 11, 60, 60])
    n = [0]

    def row(cap, mundo, passo, tipo, oque, nivel, missao, lab, peca, estado, porque, como, color):
        n[0] += 1
        tr = trails_of(nivel) if nivel in LEVELS else ['●', '●', '●']
        ws.append([n[0], cap, mundo, passo, tipo, oque, LEVELS.get(nivel, ''), *tr, missao, lab, peca, estado, porque, como])
        r = ws.max_row
        for col in range(1, len(th) + 1):
            ws.cell(row=r, column=col).fill = fill(color)
        if nivel in LEVEL_COLORS:
            ws.cell(row=r, column=7).fill = fill(LEVEL_COLORS[nivel])
        if estado in STATUS_COLORS:
            ws.cell(row=r, column=14).fill = fill(STATUS_COLORS[estado])
        if tipo in ('Narrativa', 'Recompensa', 'Portal'):
            ws.cell(row=r, column=6).font = Font(italic=True)
        if tipo == 'Elemento' and missao == 'sim':
            ws.cell(row=r, column=6).font = Font(bold=True)

    c0 = WORLD_COLORS[0]
    row('Antes', 'Abertura', 1, 'Narrativa', 'Abertura: 5 cenas animadas (o computador liga, a partícula, a evolução, os 10 portais, sem vidas)', '', '', '', '', 'construído', 'Explica a proposta do jogo antes de qualquer pergunta.', '', c0)
    row('Antes', 'Perfil', 2, 'Perfil', 'Nome, faixa de idade, nível, personagem e trilha recomendada (uma pergunta por tela, nada é guardado)', '', '', '', '', 'construído', 'Define a trilha (Primeiros passos, Completa ou Por dentro), que decide quais passos aparecem.', '', c0)
    vt = hub['pt']
    row(vt.get('chapter', ''), vt['name'], 1, 'Narrativa', 'Narrativa de abertura: ' + ' '.join(vt.get('intro', [])), '', '', '', '', 'construído', hub.get('logic', ''), '', c0)
    for e in hub['elements']:
        if e['type'] == 'sign':
            row(vt.get('chapter', ''), vt['name'], 2, 'Placa', e['pt']['name'] + ': ' + e['pt']['text'], '', '', '', '', 'construído', (e.get('logic') or ''), '', c0)
    for i, stub in enumerate(order, 1):
        color = WORLD_COLORS[i % len(WORLD_COLORS)]
        w = worlds.get(stub['id'])
        name = (w or stub)['pt']['name']
        status = w['_status'] if w else 'planejado'
        cap = (w['pt'].get('chapter') if w else '') or 'Capítulo ' + str(i)
        row(cap, name, 0, 'Portal', 'Portal ' + str(i) + ' na estrada da vila', '', '', '', '', 'construído' if w and w['_status'] == 'construído' else status, 'Abre quando o mundo ' + str(i - 1) + ' termina.' if i > 1 else 'O primeiro portal abre depois da placa.', '', color)
        if not w:
            continue
        row(cap, name, 1, 'Narrativa', 'Abertura do capítulo: ' + ' '.join(w['pt'].get('intro', [])), '', '', '', '', status, w.get('logic', ''), '', color)
        view = elements_view(w, gaps)
        for k, e in enumerate(view, 2):
            lid, lname, lst, _, _, _ = lab_info(e)
            row(cap, name, k, 'Elemento', e['pt']['name'], e.get('level', ''), 'sim' if e.get('main') else '', (lname + ' (' + lst + ')') if lname else '', '', 'rascunho' if e.get('_gap') else status, e.get('logic', ''), e['pt'].get('comoSeFosse', ''), color)
        row(cap, name, len(view) + 2, 'Recompensa', ('Peça: ' + PIECES.get(w.get('piece'), w.get('piece') or '') + '. ' if w.get('piece') else 'Sem peça (parada extra). ') + ' '.join(w['pt'].get('outro', [])), '', '', '', PIECES.get(w.get('piece'), ''), status, '', '', color)
    # the ending lives in the village (type "horizon"); until it exists, the plan
    horizon = [e for e in hub.get('elements', []) if e.get('type') == 'horizon']
    if horizon:
        h = horizon[0]
        row('Final', h['pt']['name'], 1, 'Narrativa', ' '.join(h['pt'].get('story', [])), '', '', '', '', 'construído', h.get('logic', ''), '', WORLD_COLORS[0])
    else:
        row('Final', 'O horizonte', 1, 'Narrativa', 'De volta à vila com a arquitetura completa: nasce a versão 2, treinada de novo. É assim que um modelo "evolui".', '', '', '', '', 'planejado', 'Fecha a ideia central: você não muda conversando; a evolução real é uma nova versão.', '', WORLD_COLORS[0])
    finish(ws)

    # ---- Resumo ----
    ws = sheet(wb, 'Resumo', ['Ordem', 'Mundo', 'Peça', 'Estado', 'Elementos', 'E', 'P', 'D', 'Missão', 'Labs prontos', 'Labs previstos', 'Passos em Primeiros passos', 'Passos na Completa', 'Passos em Por dentro'], [7, 30, 22, 12, 10, 6, 6, 6, 8, 12, 12, 14, 12, 12])
    for i, stub in enumerate(order, 1):
        w = worlds.get(stub['id'])
        els = elements_of(w) if w else []
        lv = [e.get('level') for e in els]
        labs = [lab_info(e)[2] for e in els]
        ws.append([i, (w or stub)['pt']['name'], PIECES.get((w or {}).get('piece') or '', '—'), w['_status'] if w else 'planejado', len(els), lv.count('E'), lv.count('P'), lv.count('D'),
                   sum(1 for e in els if e.get('main')), labs.count('pronto'), labs.count('previsto'),
                   lv.count('E'), lv.count('E') + lv.count('P'), len(els)])
        ws.cell(row=ws.max_row, column=4).fill = fill(STATUS_COLORS.get(w['_status'] if w else 'planejado', 'FFFFFF'))
    finish(ws)

    # ---- Mundos (editável) ----
    mh = ['ID', 'Ordem', 'Estado', 'Peça', 'Por que aqui', 'Nome (PT)', 'Missão (PT)', 'Ao concluir (PT)', 'Capítulo (PT)', 'Narrativa de abertura (PT)', 'Narrativa de fechamento (PT)',
          'Nome (EN)', 'Missão (EN)', 'Ao concluir (EN)', 'Capítulo (EN)', 'Narrativa de abertura (EN)', 'Narrativa de fechamento (EN)']
    medit = set(mh[4:])
    ws = sheet(wb, 'Mundos', mh, [14, 7, 11, 18, 50, 24, 40, 40, 12, 60, 60, 24, 40, 40, 12, 60, 60], medit)
    for w in [worlds['vila']] + [worlds[s['id']] for s in order if s['id'] in worlds]:
        p, en = w['pt'], w['en']
        ws.append([w['id'], w.get('order', 0), w['_status'], PIECES.get(w.get('piece') or '', '—'), w.get('logic', ''),
                   p.get('name', ''), p.get('mission', ''), p.get('complete', ''), p.get('chapter', ''), '\n\n'.join(p.get('intro', [])), '\n\n'.join(p.get('outro', [])),
                   en.get('name', ''), en.get('mission', ''), en.get('complete', ''), en.get('chapter', ''), '\n\n'.join(en.get('intro', [])), '\n\n'.join(en.get('outro', []))])
        ws.cell(row=ws.max_row, column=3).fill = fill(STATUS_COLORS.get(w['_status'], 'FFFFFF'))
    finish(ws)

    # ---- Elementos (editável) ----
    eh = ['Mundo', 'ID', 'Ordem no mundo', 'Nível', 'Missão', 'Estado', 'Parada', 'Laboratório', 'Estado do lab', 'Interação no mapa', 'Por que aqui',
          'Nome (PT)', 'Como se fosse (PT)', 'Como é (PT)', 'Onde a comparação para (PT)',
          'Nome (EN)', 'Como se fosse (EN)', 'Como é (EN)', 'Onde a comparação para (EN)'] + SIMPLE_COLS
    eedit = {'Ordem no mundo', 'Nível', 'Missão', 'Interação no mapa', 'Por que aqui', 'Nome (PT)', 'Como se fosse (PT)', 'Como é (PT)', 'Onde a comparação para (PT)',
             'Nome (EN)', 'Como se fosse (EN)', 'Como é (EN)', 'Onde a comparação para (EN)'} | set(SIMPLE_COLS)
    sw, sg = load_simple()
    ws = sheet(wb, 'Elementos', eh, [14, 20, 9, 7, 8, 11, 22, 24, 11, 40, 50, 22, 50, 60, 50, 22, 50, 60, 50] + [50] * len(SIMPLE_COLS), eedit)
    for s in order:
        w = worlds.get(s['id'])
        if not w:
            continue
        for k, e in enumerate(elements_view(w, gaps), 1):
            lid, lname, lst, _, _, _ = lab_info(e)
            p, en = e.get('pt', {}), e.get('en', {})
            est = 'rascunho' if e.get('_gap') else w['_status']
            ws.append([w['id'], e['id'], k, e.get('level', ''), 'sim' if e.get('main') else 'não', est, e.get('stop', ''), lname, lst,
                       e.get('interaction', ''), e.get('logic', ''),
                       p.get('name', ''), p.get('comoSeFosse', ''), p.get('comoE', ''), p.get('ponte', ''),
                       en.get('name', ''), en.get('comoSeFosse', ''), en.get('comoE', ''), en.get('ponte', '')]
                      + [simple_el(sw, w['id'], e['id'], lang).get(key, '') for lang, key in SIMPLE_KEYS])
            r = ws.max_row
            for col in range(len(eh) - len(SIMPLE_COLS) + 1, len(eh) + 1):
                ws.cell(row=r, column=col).fill = fill('F3EEFB')
            ws.cell(row=r, column=4).fill = fill(LEVEL_COLORS.get(e.get('level'), 'FFFFFF'))
            ws.cell(row=r, column=6).fill = fill(STATUS_COLORS.get(est, 'FFFFFF'))
            for col in range(1, 4):
                ws.cell(row=r, column=col).fill = fill(WORLD_COLORS[(w.get('order', 0)) % len(WORLD_COLORS)])
    dv = DataValidation(type='list', formula1='"E,P,D"', allow_blank=False)
    ws.add_data_validation(dv)
    dv.add('D2:D2000')
    dv2 = DataValidation(type='list', formula1='"sim,não"', allow_blank=False)
    ws.add_data_validation(dv2)
    dv2.add('E2:E2000')
    finish(ws)

    # ---- Laboratórios ----
    ws = sheet(wb, 'Laboratórios', ['Mundo', 'Elemento', 'Laboratório', 'Estado', 'O que a pessoa mexe', 'O que o mecanismo mostra', 'Selo'], [14, 24, 28, 11, 50, 60, 26])
    for s in order:
        w = worlds.get(s['id'])
        if not w:
            continue
        for e in elements_view(w, gaps):
            lid, lname, lst, mexe, responde, selo = lab_info(e)
            if lname:
                ws.append([w['id'], e['pt']['name'], lname, lst + (' (elemento em rascunho)' if e.get('_gap') else ''), mexe, responde, selo])
                ws.cell(row=ws.max_row, column=4).fill = fill('B6D7A8' if lst == 'pronto' else 'FFE599')
    finish(ws)

    # ---- Palpites (editável): the guess before each lab, no right or wrong ----
    guesses = load_guesses()
    ws = sheet(wb, 'Palpites', GUESS_HEAD, [14, 22, 24] + [44, 44, 56] * 4, set(GUESS_HEAD[3:]))
    for s in order:
        w = worlds.get(s['id'])
        if not w:
            continue
        for e in elements_of(w):
            if not e.get('lab'):
                continue
            g = (guesses.get(w['id']) or {}).get(e['id']) or {}
            row = [w['id'], e['id'], e.get('pt', {}).get('name', '')]
            for blk in (g.get('pt'), g.get('en'), (g.get('simple') or {}).get('pt'), (g.get('simple') or {}).get('en')):
                blk = blk or {}
                row += [blk.get('question', ''), ' | '.join(blk.get('options', [])), blk.get('reveal', '')]
            ws.append(row)
            for col in range(10, 16):
                ws.cell(row=ws.max_row, column=col).fill = fill('F3EEFB')
    finish(ws)

    # ---- Glossário (editável) ----
    gh = ['ID', 'Termo (PT)', 'Formas no texto (PT)', 'Definição (PT)', 'Termo (EN)', 'Formas no texto (EN)', 'Definição (EN)', 'Fonte', 'Link',
          'Definição — Simples (PT)', 'Definição — Simples (EN)', 'Arquivo']
    ws = sheet(wb, 'Glossário', gh, [20, 26, 26, 70, 26, 26, 70, 40, 40, 60, 60, 22], set(gh[1:7]) | set(gh[9:11]))
    src_index = {}
    for st in stops.values():
        for s in st.get('sources', []):
            if not s.get('drawer'):
                src_index[s['id']] = s
    for t in glossary.get('terms', []):
        s = t.get('source')
        s = src_index.get(s) if isinstance(s, str) else s
        simple = (sg.get(t['id']) or (None, {}))[1]
        ws.append([t['id'], t['pt']['term'], ' | '.join(t['pt']['match']), t['pt']['def'], t['en']['term'], ' | '.join(t['en']['match']), t['en']['def'],
                   (s or {}).get('title', '(só dica, sem fonte)'), (s or {}).get('url', ''),
                   (simple.get('pt') or {}).get('def', ''), (simple.get('en') or {}).get('def', ''), os.path.relpath(t['_src'], DATA).replace(os.sep, '/')])
        for col in (10, 11):
            ws.cell(row=ws.max_row, column=col).fill = fill('F3EEFB')
        if s:
            c = ws.cell(row=ws.max_row, column=9)
            c.hyperlink = s['url']
            c.font = Font(color='1155CC', underline='single')
    finish(ws)

    # ---- Paradas ----
    ws = sheet(wb, 'Paradas', ['ID', 'Usada em', 'Termo técnico (PT)', 'A ideia (PT)', 'Fontes na página', 'Fontes na gaveta'], [26, 30, 40, 80, 10, 10])
    used = {}
    for w in worlds.values():
        for e in elements_of(w):
            if e.get('stop'):
                used.setdefault(e['stop'], set()).add(w['id'])
    for sid in sorted(stops, key=lambda x: stops[x].get('order', 0)):
        st = stops[sid]
        src = st.get('sources', [])
        ws.append([sid, ', '.join(sorted(used.get(sid, []))), (st.get('pt', {}).get('technical') or {}).get('term', ''), st.get('pt', {}).get('intuition', ''),
                   sum(1 for s in src if not s.get('drawer')), sum(1 for s in src if s.get('drawer'))])
    finish(ws)

    # ---- Fontes ----
    ws = sheet(wb, 'Fontes', ['Parada', 'ID', 'Título', 'Autores', 'Ano', 'Tipo', 'Acesso', 'Idioma', 'Verificada em', 'Na página?', 'Link'], [24, 24, 60, 40, 7, 10, 9, 8, 13, 10, 50])
    for sid in sorted(stops, key=lambda x: stops[x].get('order', 0)):
        for s in stops[sid].get('sources', []):
            ws.append([sid, s['id'], s.get('title', ''), s.get('authors', ''), s.get('year', ''), s.get('kind', ''), s.get('access', ''), s.get('lang', ''), s.get('verified', ''),
                       'não (gaveta)' if s.get('drawer') else 'sim', s.get('url', '')])
            c = ws.cell(row=ws.max_row, column=11)
            c.hyperlink = s.get('url', '')
            c.font = Font(color='1155CC', underline='single')
            if s.get('drawer'):
                ws.cell(row=ws.max_row, column=10).fill = fill('EEEEEE')
    finish(ws)

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    wb.save(OUT)
    print('planilha gravada:', OUT)


# ---------- importação ----------
def table(ws):
    rows = list(ws.iter_rows(values_only=True))
    head = [str(h).strip() if h is not None else '' for h in rows[0]]
    out = []
    for r in rows[1:]:
        if not any(v not in (None, '') for v in r):
            continue
        out.append({head[i]: ('' if v is None else str(v).strip()) for i, v in enumerate(r) if i < len(head)})
    return out


def paras(text):
    parts = [p.strip() for p in text.replace('\r', '').split('\n\n')]
    if len(parts) == 1:
        parts = [p.strip() for p in text.replace('\r', '').split('\n')]
    return [p for p in parts if p]


def import_(path):
    wb = load_workbook(path, data_only=True)
    worlds, hub, order, stops, glossary = load_all()
    gaps = load_gaps()
    gap_ids = {(g.get('world'), g.get('id')): g for g in gaps.get('items', [])}
    changed, notes = set(), []

    def setf(obj, key, val, wid):
        if val != '' and obj.get(key) != val:
            obj[key] = val
            changed.add(wid)

    for r in table(wb['Mundos']):
        w = worlds.get(r.get('ID'))
        if not w:
            notes.append('Mundos: "' + r.get('ID', '') + '" não existe nos dados (crie o mundo antes); linha ignorada.')
            continue
        setf(w, 'logic', r.get('Por que aqui', ''), w['id'])
        for lang, sfx in (('pt', '(PT)'), ('en', '(EN)')):
            t = w.setdefault(lang, {})
            for key, col in (('name', 'Nome'), ('mission', 'Missão'), ('complete', 'Ao concluir'), ('chapter', 'Capítulo')):
                setf(t, key, r.get(col + ' ' + sfx, ''), w['id'])
            for key, col in (('intro', 'Narrativa de abertura'), ('outro', 'Narrativa de fechamento')):
                v = paras(r.get(col + ' ' + sfx, ''))
                if v and t.get(key) != v:
                    t[key] = v
                    changed.add(w['id'])

    sw, sg = load_simple()
    sw_changed = set()
    by_world = {}
    for r in table(wb['Elementos']):
        by_world.setdefault(r.get('Mundo'), []).append(r)
    for wid, rows in by_world.items():
        w = worlds.get(wid)
        if not w:
            notes.append('Elementos: mundo "' + str(wid) + '" não existe; ' + str(len(rows)) + ' linha(s) ignorada(s).')
            continue
        els = {e['id']: e for e in w.get('elements', [])}
        for r in rows:
            e = els.get(r.get('ID'))
            g = gap_ids.get((wid, r.get('ID')))
            if not e and g:  # a draft gap: its text goes back to lacunas.json; its place stays in "after"
                for key, col in (('interaction', 'Interação no mapa'), ('logic', 'Por que aqui')):
                    setf(g, key, r.get(col, ''), '_gaps')
                lvl = r.get('Nível', '').upper()
                if lvl in LEVELS:
                    setf(g, 'level', lvl, '_gaps')
                for lang, sfx in (('pt', '(PT)'), ('en', '(EN)')):
                    t = g.setdefault(lang, {})
                    for key, col in (('name', 'Nome'), ('comoSeFosse', 'Como se fosse'), ('comoE', 'Como é'), ('ponte', 'Onde a comparação para')):
                        setf(t, key, r.get(col + ' ' + sfx, ''), '_gaps')
                continue
            if not e:
                if w['_status'] == 'construído':
                    notes.append('Elementos: "' + r.get('ID', '') + '" é novo num mundo jogável; crie-o no código (precisa de desenho). Linha ignorada.')
                    continue
                e = {'id': r.get('ID'), 'level': 'P', 'main': False}
                w.setdefault('elements', []).append(e)
                els[e['id']] = e
                notes.append('Elementos: novo elemento "' + e['id'] + '" no rascunho de ' + wid + '.')
            lvl = r.get('Nível', '').upper()
            if lvl in LEVELS:
                setf(e, 'level', lvl, wid)
            main = r.get('Missão', '').lower() in ('sim', 's', 'true', 'x', 'yes')
            if r.get('Missão', '') != '' and e.get('main') != main:
                e['main'] = main
                changed.add(wid)
            setf(e, 'interaction', r.get('Interação no mapa', ''), wid)
            setf(e, 'logic', r.get('Por que aqui', ''), wid)
            for lang, sfx in (('pt', '(PT)'), ('en', '(EN)')):
                t = e.setdefault(lang, {})
                for key, col in (('name', 'Nome'), ('comoSeFosse', 'Como se fosse'), ('comoE', 'Como é'), ('ponte', 'Onde a comparação para')):
                    setf(t, key, r.get(col + ' ' + sfx, ''), wid)
            # the Simple versions go back to data/simple/worlds/<world>.json
            for (lang, key), col in zip(SIMPLE_KEYS, SIMPLE_COLS):
                v = r.get(col, '')
                if v:
                    blk = sw.setdefault(wid, {}).setdefault('elements', {}).setdefault(e['id'], {}).setdefault(lang, {})
                    if blk.get(key) != v:
                        blk[key] = v
                        sw_changed.add(wid)
            try:
                e['_order'] = float(r.get('Ordem no mundo') or 999)
            except ValueError:
                e['_order'] = 999
        # the order of the elements is the order of the path: sort the elements, keep signs/portals first
        others = [e for e in w['elements'] if e.get('type', 'element') != 'element']
        el = [e for e in w['elements'] if e.get('type', 'element') == 'element']
        before = [e['id'] for e in el]
        el.sort(key=lambda e: e.get('_order', 999))
        for e in el:
            e.pop('_order', None)
        if [e['id'] for e in el] != before:
            changed.add(wid)
        w['elements'] = others + el

    # ---- Palpites ----
    guesses, gu_changed = load_guesses(), set()
    if 'Palpites' in wb.sheetnames:
        for r in table(wb['Palpites']):
            wid, eid = r.get('Mundo'), r.get('Elemento')
            w = worlds.get(wid)
            if not w or not any(e['id'] == eid and e.get('lab') for e in elements_of(w)):
                notes.append('Palpites: "' + str(eid) + '" (' + str(wid) + ') não é um elemento com laboratório; linha ignorada.')
                continue
            g = guesses.setdefault(wid, {}).setdefault(eid, {})
            for lang, layer, sfx in GUESS_BLOCKS:
                q, opts, rev = r.get('Pergunta ' + sfx, ''), r.get('Palpites (separe com |) ' + sfx, ''), r.get('O que o laboratório mostra ' + sfx, '')
                if not (q or opts or rev):
                    continue
                blk = (g.setdefault('simple', {}) if layer else g).setdefault(lang, {})
                new = {'question': q or blk.get('question', ''), 'options': [o.strip() for o in opts.split('|') if o.strip()] or blk.get('options', []), 'reveal': rev or blk.get('reveal', '')}
                if blk != new:
                    blk.clear(); blk.update(new)
                    gu_changed.add(wid)

    gchanged = set()
    gterms = {t['id']: t for t in glossary.get('terms', [])}
    sg_changed = set()
    if 'Glossário' in wb.sheetnames:
        for r in table(wb['Glossário']):
            t = gterms.get(r.get('ID'))
            if not t:
                notes.append('Glossário: termo novo "' + r.get('ID', '') + '" precisa de fonte; crie-o em data/glossary.json. Linha ignorada.')
                continue
            for lang, sfx in (('pt', '(PT)'), ('en', '(EN)')):
                x = t[lang]
                for key, col in (('term', 'Termo'), ('def', 'Definição')):
                    v = r.get(col + ' ' + sfx, '')
                    if v and x.get(key) != v:
                        x[key] = v
                        gchanged.add(t['_src'])
                forms = [f.strip() for f in r.get('Formas no texto ' + sfx, '').split('|') if f.strip()]
                if forms and x.get('match') != forms:
                    x['match'] = forms
                    gchanged.add(t['_src'])
                v = r.get('Definição — Simples ' + sfx, '')
                if v:
                    path, sx = sg.get(t['id']) or (os.path.join(SIMPLE, 'glossary', 'planilha.json'), {})
                    blk = sx.setdefault(lang, {})
                    if blk.get('def') != v:
                        blk['def'] = v
                        sg[t['id']] = (path, sx)
                        sg_changed.add(path)

    if '_gaps' in changed:
        changed.discard('_gaps')
        write(GAPS_FILE, gaps['items'] if gaps.get('_list') else gaps)  # keep the file's own shape
        print('atualizado:', os.path.relpath(GAPS_FILE, ROOT))
        gchanged_gaps = True
    else:
        gchanged_gaps = False
    for wid in sorted(changed):
        w = worlds[wid]
        path = w.pop('_file')
        w.pop('_status', None)
        write(path, w)
        print('atualizado:', os.path.relpath(path, ROOT))
    for path in sorted(gchanged):
        terms = [{k: v for k, v in t.items() if k != '_src'} for t in glossary['terms'] if t['_src'] == path]
        base = read(path) if os.path.exists(path) else {}
        base['terms'] = terms
        write(path, base)
        print('atualizado:', os.path.relpath(path, ROOT))
    for wid in sorted(sw_changed):
        path = os.path.join(SIMPLE, 'worlds', wid + '.json')
        write(path, sw[wid])
        print('atualizado:', os.path.relpath(path, ROOT))
    for path in sorted(sg_changed):
        base = read(path) if os.path.exists(path) else {}
        base['terms'] = {tid: x for tid, (pth, x) in sg.items() if pth == path}
        write(path, base)
        print('atualizado:', os.path.relpath(path, ROOT))
    for wid in sorted(gu_changed):
        path = os.path.join(GUESSES, wid + '.json')
        write(path, guesses[wid])
        print('atualizado:', os.path.relpath(path, ROOT))
    if not changed and not gchanged and not gchanged_gaps and not sw_changed and not sg_changed and not gu_changed:
        print('nada mudou.')
    for nline in notes:
        print('AVISO', nline)
    print('Agora rode: npm test')


if __name__ == '__main__':
    if len(sys.argv) >= 2 and sys.argv[1] == 'exportar':
        export()
    elif len(sys.argv) >= 3 and sys.argv[1] == 'importar':
        import_(sys.argv[2])
    else:
        print(__doc__)
        sys.exit(1)
