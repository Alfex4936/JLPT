// node tools/check-pace-words.js
'use strict';
const assert = require('node:assert/strict');
global.window = global;
require('../data/kana.js');
require('../assets/pace-words.js');

let day = '2026-12-01', saved, seed = 1;
function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function engine() {
  return createPaceWords(
    () => saved && JSON.parse(saved),
    (key, value) => {
      assert.equal(key, 'jlpt.pace.words.v1');
      saved = JSON.stringify(value);
    },
    list => list.map(value => [random(), value]).sort((a, b) => a[0]-b[0]).map(pair => pair[1]),
    () => day,
    w => w.match(/.[ぁぃぅぇぉゃゅょァィゥェォャュョ]?/g),
    (w, mode) => w.replace(mode === 'hira' ? /[ァ-ヶ]/g : /[ぁ-ゖ]/g,
      c => String.fromCharCode(c.charCodeAt(0) + (mode === 'hira' ? -96 : 96)))
  );
}
const quiz = engine(), all = new Set();
for (const {group} of quiz.report().rows) {
  for (const word of group.list) {
    const sounds = [];
    if (/[ゃゅょャュョ]/.test(word)) sounds.push('요음');
    if (/[っッ]/.test(word)) sounds.push('촉음');
    if (/ー/.test(word)) sounds.push('장음');
    assert.equal(sounds.join(' · ') || '긴 외래어', group.name, word);
    if (group.id === 'long') assert.match(word, /^[ァ-ヶ]{6,}$/);
    assert(!all.has(word), word);
    all.add(word);
  }
}
assert.equal(all.size, 80);
for (let n = 0; n < 800; n++) {
  const q = quiz.select();
  assert.equal(q.choices.length, 4);
  assert.equal(new Set(q.choices).size, 4, q.choices.join('/'));
  assert(q.choices.includes(q.answer));
  assert(q.choices.every(c => c && c !== q.word));
  assert(q.sounds.every(c => JLPT_KANA.i[c] || /[っッー]/.test(c)), q.word);
  assert(q.display <= 5500);
  if (n < 80) assert(all.delete(q.word), q.word);
  quiz.grade(q, true, 800);
}
assert.equal(all.size, 0);
assert(quiz.report().rows.every(r => r.stat.tempo === 210));
saved = undefined;
const first = quiz.select('mix');
quiz.grade(first, false, 500);
const sibling = quiz.select();
assert.equal(sibling.group.id, 'mix');
assert.notEqual(sibling.word, first.word);
quiz.grade(sibling, true, 3150);
assert.equal(quiz.report().weak.length, 2);
assert.equal(quiz.report().rows.find(r => r.group.id === 'mix').stat.right, 1);
assert.equal(quiz.select('long').tempo, 100);
for (let i = 0; i < 4; i++) {
  const q = quiz.select('weak');
  assert.equal(q.tempo, 90);
  assert.equal(q.word, i % 2 ? sibling.word : first.word);
  quiz.grade(q, true, 1000);
}
assert.equal(quiz.report().weak.length, 0);
assert.equal(quiz.report().tomorrow.length, 2);
day = '2026-12-02';
const next = engine();
for (const n of [2, 1]) {
  assert.equal(next.report().due.length, n);
  const q = next.select();
  assert(q.due && q.tempo === 90);
  next.grade(q, true, 3000);
}
assert.equal(next.report().tomorrow.length, 0);
console.log('낱말 80개, 보기 800세트, 조합별 속도와 복습 확인');
