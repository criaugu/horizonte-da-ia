<?php
// Satisfaction survey of O Horizonte da IA (THoAI): receives one answer (JSON, POST) and appends it to a file
// OUTSIDE the public folder. What is kept: the answers, the language, the reading style, the trail, how far the
// person went and the date. Never kept: IP address, cookies, user agent, name. A comment that looks like an e-mail
// or a phone number has that part removed before it is written (the form also asks not to write personal data).
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

$home = getenv('HOME') ?: dirname(__DIR__, 5);
$DATA_DIR = $home . '/thoai-dados';
$FILE = $DATA_DIR . '/respostas.jsonl';
$MAX_BODY = 4096;

function out($code, $body) { http_response_code($code); echo json_encode($body); exit; }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(405, ['ok' => false]);
// only the game page itself may send (same site)
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && $origin !== 'https://thoai.augustobrasil.com') out(403, ['ok' => false]);

$raw = file_get_contents('php://input', false, null, 0, $MAX_BODY + 1);
if ($raw === false || strlen($raw) > $MAX_BODY) out(413, ['ok' => false]);
$in = json_decode($raw, true);
if (!is_array($in)) out(400, ['ok' => false]);

function pick($v, $allowed) { return in_array($v, $allowed, true) ? $v : null; }
$r = [
  'when'      => gmdate('Y-m-d\TH:i:s\Z'),
  'rating'    => (is_int($in['rating'] ?? null) && $in['rating'] >= 1 && $in['rating'] <= 5) ? $in['rating'] : null,
  'learned'   => pick($in['learned'] ?? null, ['yes', 'some', 'no']),
  'recommend' => pick($in['recommend'] ?? null, ['yes', 'maybe', 'no']),
  'helped'    => array_values(array_intersect(is_array($in['helped'] ?? null) ? $in['helped'] : [], ['comparisons', 'labs', 'guess', 'challenge', 'quick', 'simple', 'art'])),
  'comment'   => '',
  'lang'      => pick($in['lang'] ?? null, ['pt', 'en']),
  'style'     => pick($in['style'] ?? null, ['simple', 'standard', 'technical']),
  'trail'     => pick($in['trail'] ?? null, ['start', 'complete', 'deep']),
  'worlds'    => (is_int($in['worlds'] ?? null) && $in['worlds'] >= 0 && $in['worlds'] <= 11) ? $in['worlds'] : null,
  'from'      => pick($in['from'] ?? null, ['finale', 'about']),
];
$c = is_string($in['comment'] ?? null) ? $in['comment'] : '';
$c = mb_substr(trim(preg_replace('/\s+/u', ' ', strip_tags($c))), 0, 600);
// personal data the person may have typed despite the warning
$c = preg_replace('/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i', '[e-mail removido]', $c);
$c = preg_replace('/(\+?\d[\d\s().-]{7,}\d)/', '[número removido]', $c);
$r['comment'] = $c;
if ($r['rating'] === null && $r['learned'] === null && $r['recommend'] === null && !$r['helped'] && $c === '') out(400, ['ok' => false]);

// a light limit per address, without keeping the address: a hash with a salt that changes every day, in a
// separate file that only holds the last hour of counts
if (!is_dir($DATA_DIR)) @mkdir($DATA_DIR, 0700, true);
$saltFile = $DATA_DIR . '/sal-' . gmdate('Ymd');
if (!is_file($saltFile)) { foreach (glob($DATA_DIR . '/sal-*') ?: [] as $old) @unlink($old); file_put_contents($saltFile, bin2hex(random_bytes(16))); @chmod($saltFile, 0600); }
$who = hash('sha256', file_get_contents($saltFile) . ($_SERVER['REMOTE_ADDR'] ?? ''));
$limFile = $DATA_DIR . '/limite.json';
$lim = is_file($limFile) ? (json_decode(file_get_contents($limFile), true) ?: []) : [];
$now = time();
$lim = array_filter($lim, function ($t) use ($now) { return $now - $t < 3600; });
$recent = array_filter($lim, function ($t, $k) use ($who) { return strpos($k, $who) === 0; }, ARRAY_FILTER_USE_BOTH);
if (count($recent) >= 5) out(429, ['ok' => false]);
$lim[$who . '-' . $now . '-' . mt_rand()] = $now;
file_put_contents($limFile, json_encode($lim), LOCK_EX);

$ok = file_put_contents($FILE, json_encode($r, JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);
@chmod($FILE, 0600);
if ($ok === false) out(500, ['ok' => false]);

// each answer also goes to the author's e-mail; the address lives in a config file outside the public folder and
// outside the repository: ~/thoai-dados/config.json -> {"email": "..."}
$cfgFile = $DATA_DIR . '/config.json';
$cfg = is_file($cfgFile) ? (json_decode(file_get_contents($cfgFile), true) ?: []) : [];
if (!empty($cfg['email']) && filter_var($cfg['email'], FILTER_VALIDATE_EMAIL)) {
  $L = ['yes' => 'sim', 'some' => 'um pouco', 'no' => 'não', 'maybe' => 'talvez'];
  $H = ['comparisons' => 'comparações', 'labs' => 'laboratórios', 'guess' => 'palpites', 'challenge' => 'desafio do mundo', 'quick' => 'trilha rápida', 'simple' => 'estilo Simples', 'art' => 'arte e som'];
  $stars = $r['rating'] ? str_repeat('★', $r['rating']) . str_repeat('☆', 5 - $r['rating']) . ' (' . $r['rating'] . '/5)' : '—';
  $body = "Nova resposta da pesquisa do Horizonte da IA (THoAI)\n\n"
    . "Gostou da jornada: $stars\n"
    . "Entendeu melhor como a IA funciona: " . ($r['learned'] ? $L[$r['learned']] : '—') . "\n"
    . "Indicaria a alguém: " . ($r['recommend'] ? $L[$r['recommend']] : '—') . "\n"
    . "O que mais ajudou: " . ($r['helped'] ? implode(', ', array_map(function ($h) use ($H) { return $H[$h]; }, $r['helped'])) : '—') . "\n"
    . "Comentário: " . ($r['comment'] !== '' ? $r['comment'] : '—') . "\n\n"
    . "Idioma: " . ($r['lang'] ?: '—') . " · estilo: " . ($r['style'] ?: '—') . " · trilha: " . ($r['trail'] ?: '—')
    . " · mundos concluídos: " . ($r['worlds'] ?? '—') . " · respondeu em: " . ($r['from'] === 'finale' ? 'final da jornada' : 'Sobre') . "\n"
    . "Data (UTC): " . $r['when'] . "\n\n"
    . "Todas as respostas também ficam em ~/thoai-dados/respostas.jsonl no servidor.\n";
  $subject = '=?UTF-8?B?' . base64_encode('THoAI · opinião ' . $stars) . '?=';
  $headers = "From: THoAI <opiniao@augustobrasil.com>\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\nMIME-Version: 1.0";
  @mail($cfg['email'], $subject, $body, $headers);
}
out(200, ['ok' => true]);
