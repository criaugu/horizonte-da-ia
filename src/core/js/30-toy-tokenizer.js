/* A deliberately tiny BPE ("byte pair encoding") tokenizer, used only to illustrate the mechanism
   in the segmentation gate. It is NOT the tokenizer of any real model: the merge table below is
   fixed, short and hand-picked, and the ids are positions in this toy vocabulary. Real tokenizers
   learn tens of thousands of merges from a corpus. The interface labels it as illustrative.

   How it works (same algorithm as BPE inference):
   1. pre-split the text into words; a word that follows a space starts with the marker "▁";
   2. start from single characters (unknown characters fall back to their UTF-8 bytes);
   3. repeatedly merge the adjacent pair with the best (lowest) rank in MERGES, until none applies. */
HZ.toyTokenizer = (function () {
  var SPACE = '▁'; // "▁", the visible word-start marker (as in SentencePiece)
  var ALPHABET = (SPACE + 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789' +
    'áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ' +
    '.,;:!?\'"()-').split('');
  // ordered merge rules "left right" (rank = position). Like a real vocabulary built from mostly English text, it has
  // more whole English words than Portuguese ones, so the same sentence costs more pieces in Portuguese (and far
  // more in a language it barely saw): the effect the "cost of a language" element describes.
  var MERGES = [
    // word starts
    '▁ t', '▁ a', '▁ o', '▁ c', '▁ s', '▁ p', '▁ d', '▁ n', '▁ e', '▁ m', '▁ g', '▁ r',
    '▁ i', '▁ u', '▁ h', '▁ w', '▁ l', '▁ f', '▁ b', '▁ v', '▁ q', '▁ é',
    // frequent pairs inside words
    'h e', 'e r', 'i n', 'o n', 'a r', 'e n', 'o s', 'a s', 'e s', 'a t', 'o u', 'd o',
    'd a', 'r o', 'e d', 'i s', 'a n', 'q u', 'e m', 'a l', 'o r', 'i c', 'i a',
    'h a', 'l i', 'm b', 'i u', 'ã o', 'ç ão', 'n g', 'i ng',
    // frequent short words and stems
    '▁t he', 'T he', '▁c at', '▁g at', '▁n o', '▁o n', '▁on t', '▁ont o',
    '▁d e', '▁p ar', '▁par a', '▁u m', '▁r o', '▁ro o', '▁roo f', '▁s u', 
    '▁t e', '▁te l', 'li mb', '▁c limb', '▁climb ed', '▁i n', '▁i s', '▁a n', '▁an d', '▁q u', '▁qu e', '▁c o',
    '▁co m', '▁p o', '▁e m', '▁s e', '▁d o', '▁d a', '▁a s', '▁o s',
    'n t', 'e nt', 'm ent', 'ment e'
  ];
  var RANK = {};
  MERGES.forEach(function (m, i) { if (!(m in RANK)) RANK[m] = i; });
  // vocabulary: alphabet, then 256 byte-fallback slots, then merged tokens in merge order
  var VOCAB = {};
  var next = 0;
  ALPHABET.forEach(function (c) { if (!(c in VOCAB)) VOCAB[c] = next++; });
  var BYTE_BASE = next;
  next += 256;
  MERGES.forEach(function (m) { var tok = m.replace(' ', ''); if (!(tok in VOCAB)) VOCAB[tok] = next++; });

  function utf8Bytes(ch) {
    var out = [];
    var code = ch.codePointAt(0);
    if (code < 0x80) out.push(code);
    else if (code < 0x800) out.push(0xc0 | (code >> 6), 0x80 | (code & 63));
    else if (code < 0x10000) out.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 63), 0x80 | (code & 63));
    else out.push(0xf0 | (code >> 18), 0x80 | ((code >> 12) & 63), 0x80 | ((code >> 6) & 63), 0x80 | (code & 63));
    return out;
  }
  function hex(b) { return '<0x' + (b < 16 ? '0' : '') + b.toString(16).toUpperCase() + '>'; }

  // "O gato subiu" -> ["O", "▁gato", "▁subiu"]; punctuation becomes its own word
  function preSplit(text) {
    var words = [];
    var re = /(\s*)([A-Za-z0-9À-ɏ]+|[^\sA-Za-z0-9À-ɏ])/g;
    var m;
    while ((m = re.exec(text)) !== null) {
      words.push((m[1] && words.length ? SPACE : '') + m[2]);
    }
    return words;
  }

  function encodeWord(word) {
    // initial symbols: characters, or byte tokens for characters outside the toy alphabet
    var syms = [];
    Array.from(word).forEach(function (ch) {
      if (ch in VOCAB) syms.push({ text: ch, kind: 'char' });
      else utf8Bytes(ch).forEach(function (b) { syms.push({ text: hex(b), kind: 'byte', byte: b }); });
    });
    for (;;) {
      var best = -1, bestRank = Infinity;
      for (var i = 0; i < syms.length - 1; i++) {
        if (syms[i].kind === 'byte' || syms[i + 1].kind === 'byte') continue;
        var r = RANK[syms[i].text + ' ' + syms[i + 1].text];
        if (r !== undefined && r < bestRank) { bestRank = r; best = i; }
      }
      if (best === -1) break;
      syms.splice(best, 2, { text: syms[best].text + syms[best + 1].text, kind: 'merge' });
    }
    return syms;
  }

  function encode(text) {
    var out = [];
    preSplit(String(text || '')).forEach(function (w) {
      encodeWord(w).forEach(function (s) {
        out.push({
          text: s.text,
          id: s.kind === 'byte' ? BYTE_BASE + s.byte : VOCAB[s.text],
          kind: s.kind
        });
      });
    });
    return out;
  }

  return { encode: encode, SPACE: SPACE, vocabSize: next, mergeCount: MERGES.length };
})();
