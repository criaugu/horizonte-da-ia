// Onda 3 — reordena a jornada (do dado ao agente) e religa os `related` entre grupos.
// Uso: node auditoria/reordenar-jornada.js   (idempotente; ids ausentes são ignorados e listados)
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'data', 'items');

// Ordem pedagógica: cada conceito aparece depois daquilo de que depende.
// impulso-nervoso (token) sobe para "dados": o token nasce na etapa de dados, antes de embedding e atenção.
const ORDER = {
  dados: ['nutricao', 'segmentacao-estatistica', 'tokenizacao-bpe', 'impulso-nervoso', 'dados-sinteticos', 'periodo-critico'],
  arquitetura: ['dna', 'esqueleto', 'neuronio', 'sinapse-forca', 'tecido', 'coluna', 'mapa-semantico', 'celulas-de-grade',
    'atencao-seletiva', 'vias-visuais', 'compreensao-incremental', 'memoria-semantica', 'escalonamento-sinaptico', 'musculo',
    'ativacao-esparsa', 'multimodalidade', 'retina-cnn', 'coclea-audio'],
  treino: ['proximo-token', 'dor', 'sangue', 'sobrecarga', 'pecado-antigenico-original', 'liberacao-sinaptica', 'alometria', 'gpu-compute'],
  'pos-treino': ['hipertrofia', 'epigenetica', 'aprendizagem-imitacao', 'dopamina', 'estriado-ventral', 'imunologico',
    'interferencia-retroativa', 'sono-replay', 'anticorpos-leite', 'poda-sinaptica', 'quantizacao'],
  inferencia: ['geracao-autoregressiva', 'system-prompt', 'memoria', 'posicao-serial', 'normalizacao-divisiva',
    'sampling-temperatura', 'fala-interna', 'confabulacao', 'sensorial'],
  'avaliacao-seguranca': ['evals-benchmarks', 'calibracao', 'interpretabilidade', 'figado', 'mimetismo-molecular',
    'infeccao-viral', 'vacinacao', 'reward-hacking'],
  // cerebro fecha a jornada: "agente = modelo + harness" costura tudo que veio antes
  'sistemas-agentes': ['cortex-motor', 'tato-ativo', 'nervos-cranianos', 'planejamento', 'hipocampo', 'compactacao-de-contexto',
    'auto-verificacao', 'talamo', 'pele', 'tronco-encefalico', 'colonia-multiagente', 'cerebro']
};

// Pares que formam o mesmo mecanismo ou o mesmo trecho do pipeline (sempre recíprocos).
const PAIRS = [
  // do token ao embedding
  ['segmentacao-estatistica', 'impulso-nervoso'], ['tokenizacao-bpe', 'impulso-nervoso'], ['impulso-nervoso', 'mapa-semantico'],
  ['mapa-semantico', 'celulas-de-grade'], ['mapa-semantico', 'tato-ativo'], ['mapa-semantico', 'multimodalidade'],
  // estrutura básica
  ['neuronio', 'sinapse-forca'], ['sinapse-forca', 'tecido'], ['dna', 'esqueleto'], ['esqueleto', 'coluna'], ['tecido', 'coluna'],
  // atenção e bloco do Transformer
  ['atencao-seletiva', 'vias-visuais'], ['atencao-seletiva', 'compreensao-incremental'], ['atencao-seletiva', 'celulas-de-grade'],
  ['atencao-seletiva', 'posicao-serial'], ['atencao-seletiva', 'normalizacao-divisiva'], ['coluna', 'atencao-seletiva'],
  ['coluna', 'memoria-semantica'], ['coluna', 'escalonamento-sinaptico'],
  // saída
  ['musculo', 'normalizacao-divisiva'], ['normalizacao-divisiva', 'sampling-temperatura'], ['musculo', 'sampling-temperatura'],
  ['musculo', 'geracao-autoregressiva'],
  // MoE e multimodal
  ['ativacao-esparsa', 'talamo'], ['ativacao-esparsa', 'memoria-semantica'],
  ['multimodalidade', 'retina-cnn'], ['multimodalidade', 'coclea-audio'], ['multimodalidade', 'sensorial'], ['retina-cnn', 'coclea-audio'],
  // treino
  ['proximo-token', 'dor'], ['proximo-token', 'nutricao'], ['proximo-token', 'geracao-autoregressiva'],
  ['proximo-token', 'compreensao-incremental'], ['dor', 'sangue'], ['sangue', 'sobrecarga'], ['sangue', 'sinapse-forca'],
  ['pecado-antigenico-original', 'liberacao-sinaptica'], ['alometria', 'gpu-compute'], ['alometria', 'nutricao'],
  ['nutricao', 'periodo-critico'], ['nutricao', 'dados-sinteticos'],
  // pós-treino: do ajuste ao alinhamento
  ['hipertrofia', 'epigenetica'], ['hipertrofia', 'interferencia-retroativa'], ['hipertrofia', 'aprendizagem-imitacao'],
  ['aprendizagem-imitacao', 'dopamina'], ['aprendizagem-imitacao', 'imunologico'], ['dopamina', 'estriado-ventral'],
  ['estriado-ventral', 'imunologico'], ['dopamina', 'imunologico'], ['estriado-ventral', 'reward-hacking'],
  ['dopamina', 'sono-replay'], ['interferencia-retroativa', 'sono-replay'], ['dados-sinteticos', 'anticorpos-leite'],
  ['anticorpos-leite', 'poda-sinaptica'], ['poda-sinaptica', 'quantizacao'], ['anticorpos-leite', 'quantizacao'],
  // inferência
  ['geracao-autoregressiva', 'system-prompt'], ['memoria', 'posicao-serial'], ['memoria', 'tato-ativo'], ['memoria', 'hipocampo'],
  ['memoria', 'memoria-semantica'], ['confabulacao', 'tato-ativo'], ['confabulacao', 'calibracao'],
  ['fala-interna', 'planejamento'], ['fala-interna', 'auto-verificacao'], ['system-prompt', 'infeccao-viral'],
  // avaliação e segurança
  ['figado', 'tronco-encefalico'], ['figado', 'mimetismo-molecular'], ['figado', 'infeccao-viral'],
  ['mimetismo-molecular', 'imunologico'], ['mimetismo-molecular', 'vacinacao'], ['mimetismo-molecular', 'infeccao-viral'],
  ['vacinacao', 'imunologico'], ['evals-benchmarks', 'interpretabilidade'], ['evals-benchmarks', 'calibracao'],
  ['evals-benchmarks', 'reward-hacking'], ['evals-benchmarks', 'tronco-encefalico'], ['interpretabilidade', 'memoria-semantica'],
  ['calibracao', 'auto-verificacao'],
  // sistemas e agentes
  ['talamo', 'cortex-motor'], ['cortex-motor', 'nervos-cranianos'], ['nervos-cranianos', 'pele'], ['pele', 'cortex-motor'],
  ['cerebro', 'planejamento'], ['cerebro', 'hipocampo'], ['cerebro', 'cortex-motor'], ['cerebro', 'pele'],
  ['cerebro', 'colonia-multiagente'], ['cerebro', 'tronco-encefalico'], ['hipocampo', 'compactacao-de-contexto'],
  ['compactacao-de-contexto', 'planejamento'], ['planejamento', 'auto-verificacao'], ['tato-ativo', 'hipocampo'],
  ['colonia-multiagente', 'talamo']
];
const MAX_RELATED = 6;

const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
const items = {};
files.forEach(f => { const it = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); items[it.id] = it; });
const missing = new Set();
const known = id => { if (items[id]) return true; missing.add(id); return false; };

// 1) camada e order
Object.entries(ORDER).forEach(([layer, ids]) => {
  ids.forEach((id, i) => {
    if (!known(id)) return;
    items[id].layer = layer;
    items[id].order = (layer === 'dados' ? 1000 : layer === 'arquitetura' ? 2000 : layer === 'treino' ? 3000 : layer === 'pos-treino' ? 4000
      : layer === 'inferencia' ? 5000 : layer === 'avaliacao-seguranca' ? 6000 : 7000) + (i + 1) * 10;
  });
});
// cerebro fecha a jornada com folga
if (items['cerebro']) items['cerebro'].order = 7950;

// 2) related: parte do que já existe, acrescenta os pares (recíprocos, com teto por item)
Object.values(items).forEach(it => { it.related = Array.from(new Set((it.related || []).filter(r => items[r]))); });
const link = (a, b) => {
  if (a === b || !known(a) || !known(b)) return;
  const A = items[a], B = items[b];
  if (A.related.includes(b) && B.related.includes(a)) return;
  if ((!A.related.includes(b) && A.related.length >= MAX_RELATED) || (!B.related.includes(a) && B.related.length >= MAX_RELATED)) return;
  if (!A.related.includes(b)) A.related.push(b);
  if (!B.related.includes(a)) B.related.push(a);
};
PAIRS.forEach(([a, b]) => link(a, b));
// reciprocidade para o que já vinha de fora da lista de pares
Object.values(items).forEach(it => it.related.slice().forEach(r => {
  if (!items[r].related.includes(it.id)) { if (items[r].related.length < MAX_RELATED + 2) items[r].related.push(it.id); else it.related = it.related.filter(x => x !== r); }
}));

Object.values(items).forEach(it => {
  if (!it.related.length) delete it.related;
  fs.writeFileSync(path.join(dir, it.id + '.json'), JSON.stringify(it, null, 2) + '\n');
});
const noLayer = Object.values(items).filter(it => !Object.values(ORDER).some(ids => ids.includes(it.id))).map(it => it.id);
console.log('itens:', Object.keys(items).length, '| sem posição na ordem:', noLayer.join(', ') || '—');
console.log('ids da lista que não existem (ignorados):', [...missing].join(', ') || '—');
