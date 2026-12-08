const assert = require('node:assert/strict');
global.window = { JLPT: [] };
require('../assets/meaning.js');
for (const level of [5, 4, 3, 2, 1]) require('../data/words-n' + level + '.js');
const words = window.JLPT;
const match = window.matchesKoreanMeaning;
for (const word of words) {
  for (const gloss of word.ko) assert.ok(match(word, gloss), word.w + ' · ' + gloss);
}
const cases = [
  ['毎朝', ['아침마다', '매일 아침이에요'], ['매일 저녁', '', '매일']],
  ['台所', ['주방', '부엌'], ['주방이 없다']],
  ['暑い', ['더워요', '덥습니다'], ['춥다', '덥지 않다']],
  ['食べる', ['먹어요', '먹는 것'], ['먹지 않다', '먹이다']],
  ['問題', ['문제', '물음'], ['문제가 없다']]
];
for (const [term, yes, no] of cases) {
  const word = words.find(w => w.w === term);
  for (const answer of yes) assert.ok(match(word, answer), term + ' · ' + answer);
  for (const answer of no) assert.ok(!match(word, answer), term + ' · ' + answer);
}
console.log(words.length + '개 낱말의 사전 뜻, 활용형, 동의어, 오답 검사 통과');
