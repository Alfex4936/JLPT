/* 낱말을 통째로 읽은 기록은 가나 한 글자의 통과 여부나 속도에 섞지 않는다. */
window.createPaceWords = function (lsGet, lsSet, shuffled, todayKey, splitSounds, asScript) {
  'use strict';
  var key = 'jlpt.pace.words.v1';
  var groups = [
    ['long', '긴 외래어', 'プログラミング コンタクトレンズ インスタグラム クリスマスイブ コンサルタント トライアスロン インタラクティブ アルミホイル フライドポテト コンビニエンスストア'],
    ['small', '요음', 'きゃく しゃしん きょねん りょかん しゅくだい でんしゃ キャラメル シャツ チャンネル チャレンジ'],
    ['stop', '촉음', 'きっぷ ざっし らっぱ せっけん ポケット ロケット チケット スタッフ ペットボトル パイナップル'],
    ['stretch', '장음', 'スピード スーパー カーテン コーヒー アイスクリーム エレベーター エンターテインメント ビデオゲーム スマートフォン トレーニング'],
    ['smallStop', '요음 · 촉음', 'しゅっぱつ ちょっと いっしょ しゅっせき けっきょく キャッチ ショップ ショッピング チャット リュック'],
    ['smallStretch', '요음 · 장음', 'ニュース ジュース シューズ シャワー チョコレート キャンペーン コンピューター ミュージカル コミュニケーション ドキュメンタリー'],
    ['stopStretch', '촉음 · 장음', 'インターネット バスケットボール サッカーボール クレジットカード ポップコーン ホットケーキ ジェットコースター カップラーメン ネットワーク キッチンペーパー'],
    ['mix', '요음 · 촉음 · 장음', 'ミュージック キャッシュカード ショッピングモール チューリップ ショートカット シャッター シュレッダー キャッチボール キャッチフレーズ ショートケーキセット']
  ].map(function (row) { return { id:row[0], name:row[1], list:row[2].split(' ') }; });

  function load() {
    var data = lsGet(key, null);
    return data && data.items && data.stats ? data : { items:{}, stats:{}, count:0 };
  }
  function groupStat(data, id) {
    return data.stats[id] || { tempo:100, total:0, right:0, fast:[], misses:0 };
  }
  function item(data, word) {
    return data.items[word] || { total:0, weight:0, last:0 };
  }
  function report() {
    var data = load(), day = todayKey(), due = [], weak = [], tomorrow = [];
    var rows = groups.map(function (group) {
      var score = 0, trouble = [];
      group.list.forEach(function (w) {
        var it = item(data, w);
        if (it.missed) tomorrow.push(w);
        if (it.missed && it.missed < day) due.push(w);
        if (it.weight) {
          weak.push(w);
          trouble.push(w);
          score += it.weight;
        }
      });
      return { group:group, stat:groupStat(data, group.id), score:score, trouble:trouble };
    });
    return { rows:rows, data:data, due:due, weak:weak, tomorrow:tomorrow };
  }
  function random(list) { return shuffled(list, Math.random() * 4294967296); }
  function select(filter, review) {
    var state = report(), data = state.data;
    var rows = state.rows.filter(function (r) {
      return filter === 'weak' ? r.score : !filter || r.group.id === filter;
    });
    if (!rows.length) rows = state.rows;
    var due = state.due.filter(function (w) { return rows.some(function (r) { return r.group.list.indexOf(w) >= 0; }); });
    due.sort(function (a, b) { return data.items[a].missed.localeCompare(data.items[b].missed); });
    var word = due[0], row;
    if (word) {
      row = rows.filter(function (r) { return r.group.list.indexOf(word) >= 0; })[0];
    } else {
      // 틀린 직후엔 같은 조합의 다른 낱말을 내고, 사이에 한 문제 이상 두고 원래 낱말을 다시 묻는다.
      var focus = random(rows.filter(function (r) { return r.score; }));
      if (focus.length && (review || filter || data.count % 3 !== 0 || data.justMissed)) {
        focus.sort(function (a, b) {
          return b.score / (b.stat.last === data.count ? 2 : 1) - a.score / (a.stat.last === data.count ? 2 : 1);
        });
        row = focus.filter(function (r) { return r.group.id === data.justMissed; })[0] || focus[0];
      } else {
        row = random(rows).sort(function (a, b) { return a.stat.total - b.stat.total; })[0];
      }
      var pool = random(row.group.list.filter(function (w) { return item(data, w).last !== data.count || !data.count; }));
      pool.sort(function (a, b) {
        var x = item(data, a), y = item(data, b);
        return y.weight - x.weight || x.total - y.total || x.last - y.last;
      });
      word = pool[0];
    }
    var script = /[ァ-ヶ]/.test(word) ? 'hira' : 'kata';
    var answer = asScript(word, script), sounds = splitSounds(word);
    var other = random(row.group.list.filter(function (w) { return w !== word; }))[0];
    var foil = asScript(other, script);
    return {
      group:row.group, word:word, answer:answer, sounds:sounds, tempo:row.stat.tempo,
      due:!!due.length, display:sounds.length * 30000 / row.stat.tempo,
      choices:random([answer, variant(answer), foil, variant(foil)])
    };
  }
  function variant(text) {
    var choices = [], large = 'やゆよヤユヨ', small = 'ゃゅょャュョ';
    text.split('').forEach(function (c, i) {
      var n = small.indexOf(c);
      if (n >= 0 || /[っッー]/.test(c)) choices.push(text.slice(0, i) + (n >= 0 ? large[n] : '') + text.slice(i + 1));
    });
    if (choices.length) return random(choices)[0];
    var parts = splitSounds(text);
    for (var k = 1; k < parts.length; k++) {
      if (parts[k] !== parts[k-1]) {
        var copy = parts.slice();
        copy.splice(k-1, 2, parts[k], parts[k-1]);
        choices.push(copy.join(''));
      }
    }
    return random(choices)[0];
  }
  function grade(q, correct, elapsed) {
    var data = load(), day = todayKey(), stat = groupStat(data, q.group.id), it = item(data, q.word);
    var fast = correct && elapsed <= 3000;
    stat.total++;
    it.total++;
    stat.last = it.last = ++data.count;
    if (correct) stat.right++;
    data.justMissed = fast ? '' : q.group.id;
    if (fast) {
      if (it.missed && it.missed < day) delete it.missed;
      if (it.weight && ++it.streak >= 2) it.weight = 0;
      stat.misses = 0;
      if (stat.fast.indexOf(q.word) < 0) stat.fast.push(q.word);
      if (stat.fast.length >= 4) {
        stat.tempo = Math.min(210, stat.tempo + 10);
        stat.fast = [];
      }
    } else {
      it.streak = 0;
      it.weight = Math.min(8, it.weight + (correct ? 1 : 2));
      it.missed = day;
      stat.fast = [];
      if (++stat.misses >= 2) {
        stat.tempo = Math.max(60, stat.tempo - 10);
        stat.misses = 0;
      }
    }
    data.stats[q.group.id] = stat;
    data.items[q.word] = it;
    lsSet(key, data);
    return { fast:fast, tempo:stat.tempo, weak:!!it.weight };
  }
  return { select:select, grade:grade, report:report };
};
