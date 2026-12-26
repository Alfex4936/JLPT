/* 네 줄씩 읽고 마지막 줄을 구별한다. 각 묶음 끝의 두 표현은 오답 보기다. */
window.createPace = function ($, lsGet, lsSet, shuffled, settings, kana) {
  'use strict';
  var sets = [
    { title: '밤 기차', groups: [
      ['よるの ホーム', 'きっぷを にぎる', 'あおい ランプ', 'ドアが ひらく', 'ドアが しまる', 'ドアが ひかる'],
      ['まどの むこう', 'ちいさな まち', 'トンネルを ぬけ', 'うみが みえた', 'うみが きえた', 'つきが みえた'],
      ['ガラスに うつる', 'ねむそうな かお', 'バッグを もって', 'つぎで おりる', 'つぎで のる', 'ここで おりる']
    ] },
    { title: '비 오는 카페', groups: [
      ['あめの ひるさがり', 'カフェの すみで', 'メニューを ひらく', 'ラテを たのむ', 'パフェを たのむ', 'ラテを のんだ'],
      ['ミルクの あわに', 'ちいさな ねこ', 'スプーンの さきで', 'みみを かいた', 'めを かいた', 'みみを けした'],
      ['ドアの ベルが', 'ちりんと なる', 'ぬれた コートで', 'きみが わらう', 'きみが うたう', 'ぼくが わらう']
    ] },
    { title: '여름 축제', groups: [
      ['ゆかたの そで', 'りんごあめの あか', 'ラムネを あけて', 'ビーだまが なる', 'ビーだまが ある', 'ビーだまが とぶ'],
      ['はしの うえで', 'カメラを かまえ', 'シャッターを きる', 'そらに はなび', 'うみに はなび', 'そらに ひかり'],
      ['やたいの あかり', 'ソースの におい', 'さいごに ふたりで', 'アイスを わける', 'アイスを たべる', 'ジュースを わける']
    ] },
    { title: '아침 산책', groups: [
      ['シャツを きて', 'くつひも むすぶ', 'ポケットに かぎ', 'そっと でかける', 'さっと でかける', 'そっと かける'],
      ['パンやの まえ', 'バターの かおり', 'ベンチに すわる', 'はとが あつまる', 'ひとが あつまる', 'はとが はばたく'],
      ['こうえんを ぬけ', 'コンビニに よる', 'きょうの おやつは', 'チョコと プリン', 'チョコと メロン', 'チーズと プリン']
    ] },
    { title: '공연 직전', groups: [
      ['ステージの うら', 'マイクを もって', 'しんこきゅう して', 'ライトが ついた', 'ライトが きえた', 'ライトが つよい'],
      ['ギターが ひびく', 'ドラムに あわせ', 'リズムを きざむ', 'いっしょに うたう', 'いっしょに おどる', 'ひとりで うたう'],
      ['さいごの おとが', 'ホールに のこる', 'いっぱいの はくし', 'もういちど サビを', 'もういちど うたを', 'もういちど ソロを']
    ] },
    { title: '카메라 여행', groups: [
      ['しはつの バスで', 'みなとへ むかう', 'フェリーの デッキ', 'かぜが つめたい', 'あめが つめたい', 'かぜが つよい'],
      ['レンズを かえて', 'ピントを あわせ', 'しゃしんを とる', 'しろい ヨット', 'しろい ボート', 'あおい ヨット'],
      ['ちいさな しまの', 'オレンジの やね', 'カードの のこりは', 'あと いちまい', 'あと いちだい', 'あと にまい']
    ] }
  ];
  function asScript(text, mode) {
    if (mode === 'mix') return text;
    var hira = mode === 'hira';
    return text.replace(hira ? /[ァ-ヶ]/g : /[ぁ-ゖ]/g, function (ch) {
      return String.fromCharCode(ch.charCodeAt(0) + (hira ? -96 : 96));
    });
  }
  function convert(text) { return asScript(text, script); }
  function splitSounds(word) {
    return word.match(/.[ぁぃぅぇぉゃゅょァィゥェォャュョ]?/g);
  }

  // 영어에서 온 단어는 두 표기를 각각 한 번씩 읽어야 한다.
  var loans = [
    'ライト light', 'ナイト night', 'ハート heart', 'ビート beat',
    'ドリーム dream', 'タイム time', 'スマイル smile', 'スタイル style',
    'ミュージック music', 'ダンス dance', 'ステージ stage', 'チケット ticket',
    'メッセージ message', 'メール mail', 'スマホ smartphone', 'カメラ camera',
    'ブルー blue', 'スカイ sky', 'スター star', 'ムーン moon',
    'ラブ love', 'ソング song', 'マイク microphone', 'ライブ live'
  ];
  var english = {};
  loans.forEach(function (item) {
    var pair = item.split(' ');
    english[pair[0]] = english[asScript(pair[0], 'hira')] = pair[1];
  });
  function addPractice(title, lines, kind) {
    var groups = [];
    for (var i = 0; i < lines.length; i += 4) {
      var groupLines = lines.slice(i, i + 4);
      var parts = groupLines[3].split(' ');
      groupLines.push(parts[0] + ' ' + groupLines[0].split(' ')[1]);
      groupLines.push(groupLines[1].split(' ')[0] + ' ' + parts[1]);
      groups.push(groupLines);
    }
    sets.push({ title:title, groups:groups, kind:kind });
  }
  ['kata', 'hira'].forEach(function (mode) {
    var lines = [];
    for (var i = 0; i < loans.length; i += 2) {
      lines.push(asScript(loans[i].split(' ')[0] + ' ' + loans[i + 1].split(' ')[0], mode));
    }
    addPractice(mode === 'kata' ? '영어 · 가타카나' : '영어 · 히라가나', lines, 'loan');
  });

  var deck = kana ? Object.keys(kana.i) : [];
  function glyphs(id) { return deck.filter(function (ch) { return kana.i[ch].g === id; }); }
  function addDrill(name, sounds, perLine) {
    var lines = [];
    // 표 순서를 암기해서 읽는 일을 막되 진도를 다시 열면 같은 줄이 나오게 한다.
    if (!sounds.length) return;
    var pool = sounds.slice();
    while (pool.length < 12 * perLine) pool.push(sounds[pool.length % sounds.length]);
    var order = shuffled(pool, 2026 + sets.length);
    for (var i = 0; i < 12; i++) {
      var row = order.slice(i * perLine, (i + 1) * perLine);
      var half = perLine / 2;
      lines.push(row.slice(0, half).join('') + ' ' + row.slice(half).join(''));
    }
    addPractice('리듬 · ' + name, lines, 'drill');
  }
  if (deck.length) {
    addDrill('히라가나', glyphs('hb'), 6);
    addDrill('가타카나', glyphs('kb'), 6);
    addDrill('요음', glyphs('hy').concat(glyphs('ky')), 6);
    addDrill('확장음', glyphs('ke'), 4);
  }
  sets.push({ title:'작은 글자와 옛 가나', kind:'shape', groups:[
    ['ぁ あ ァ ア', 'ぃ い ィ イ', 'ぅ う ゥ ウ', 'ぇ え ェ エ', 'ぇ え ォ オ', 'ぃ い ェ エ'],
    ['ぉ お ォ オ', 'ゃ や ャ ヤ', 'ゅ ゆ ュ ユ', 'ょ よ ョ ヨ', 'ゅ ゆ ョ ヨ', 'ょ よ ャ ヤ'],
    ['ゎ わ ヮ ワ', 'ゕ ゖ ヵ ヶ', 'ゐ ゑ ヰ ヱ', 'ゔ ヴ っ ッ ー', 'ゔ ヴ つ ツ ー', 'ゔ ヴ っ ツ ー']
  ] });
  var progressKey = 'jlpt.pace.progress.v1';
  var done = lsGet(progressKey, {}) || {};
  var extra = Array.from('っッーぁぃぅぇぉゃゅょゎゕゖァィゥェォャュョヮヵヶゐゑヰヱゔ');
  var goals = deck.concat(extra);
  var loanForms = Object.keys(english);
  var missing;
  var key = 'jlpt.pace.v1', saved = lsGet(key, {}) || {};
  var tempo = saved.tempo >= 60 && saved.tempo <= 210 && saved.tempo % 10 === 0 ? Number(saved.tempo) : 100;
  var script = ['hira', 'kata'].indexOf(saved.script) >= 0 ? saved.script : 'mix';
  var song = $('paceSong'), play = $('pacePlay'), repeat = $('paceRepeat');
  var now = $('paceNow'), next = $('paceNext'), choices = $('paceOptions');
  var group, line, score, questions, attempted, phase, cells, elapsed, origin, frame, lastTick, audio;
  var ticking = saved.tick === true;
  var flow = $('paceFlow');
  flow.checked = saved.flow === true;
  flow.onchange = function () {
    if (phase === 'ready') showLine();
    save(); controls();
  };
  sets.forEach(function (set, i) { song.add(new Option((i + 1) + '. ' + set.title, i)); });
  song.value = sets[saved.song] && sets[saved.song].groups ? saved.song : '0';

  function save() {
    lsSet(key, { song: song.value, tempo: tempo, script: script, tick: ticking, flow: flow.checked });
  }
  function targets(set, text) {
    var words = text.split(' ');
    var result = [];
    words.forEach(function (word) {
      result = result.concat(splitSounds(word));
      if (set.kind === 'loan') result.push(word);
    });
    return result;
  }
  function refreshProgress() {
    function unread(item) { return !done[item]; }
    var left = goals.filter(unread), words = loanForms.filter(unread);
    var remaining = left.length + words.length;
    var bar = $('paceBar');
    bar.max = goals.length + loanForms.length;
    bar.value = bar.max - remaining;
    $('paceTrackTitle').textContent = remaining ? '전체 진도' : '전체 속독 완료';
    $('paceExtra').textContent = '보충 ' + (extra.length - extra.filter(unread).length) + ' / ' + extra.length;
    $('paceGlyphs').textContent = '가나 ' + (deck.length - deck.filter(unread).length) + ' / ' + deck.length;
    $('paceLoans').textContent = '영어 표기 ' + (loanForms.length - words.length) + ' / ' + loanForms.length;
    $('paceContinue').hidden = $('paceDetails').hidden = !remaining;
    if (!remaining) $('paceDetails').open = false;
    if (bar.value) {
      $('pacePlan').textContent = remaining ? '남은 글자와 영어 표기 ' + remaining + '개' : '전체 글자와 영어 표기 연습 완료';
    }
    $('paceInventory').textContent = '';
    function row(label, list) {
      if (!list.length) return;
      var title = document.createElement('h3'), body = document.createElement('p');
      title.textContent = label + ' · ' + list.length;
      body.lang = 'ja';
      body.textContent = list.join('  ');
      $('paceInventory').append(title, body);
    }
    if (kana) kana.g.forEach(function (g) { row(g.n, glyphs(g.k).filter(unread)); });
    row('작은 글자 · 장음 · 옛 가나 등', extra.filter(unread));
    row('영어 단어', words.map(function (word) { return word + ' (' + english[word] + ')'; }));
    missing = null;
    if (!remaining) return;
    var pending = new Set(left.concat(words));
    for (var i = 0; i < sets.length; i++) {
      var set = sets[i];
      for (var section = 0; section < set.groups.length; section++) {
        for (var n = 0; n < 4; n++) {
          var items = targets(set, set.groups[section][n]);
          if (items.some(function (item) { return pending.has(item); })) {
            missing = { song:i, group:section, line:n };
            return;
          }
        }
      }
    }
  }
  function creditLine() {
    var latest = lsGet(progressKey, done) || {};
    targets(sets[song.value], convert(passage()[line])).forEach(function (item) {
      if (goals.indexOf(item) >= 0 || english[item]) latest[item] = true;
    });
    done = latest;
    lsSet(progressKey, done);
  }
  function continueMissing() {
    var target = missing;
    if (!target) return;
    song.selectedIndex = target.song;
    script = 'mix';
    save();
    open();
    group = target.group;
    line = target.line;
    showLine();
    $('stage').scrollTop = 0;
  }
  $('paceContinue').onclick = continueMissing;
  function passage() { return sets[song.value].groups[group]; }
  function showLine() {
    var words = convert(passage()[line]).split(' ');
    now.textContent = '';
    cells = [];
    words.forEach(function (word) {
      var part = document.createElement('span');
      splitSounds(word).forEach(function (mora) {
        var cell = document.createElement('span');
        cell.textContent = mora;
        cells.push(cell);
        part.appendChild(cell);
      });
      now.appendChild(part);
    });
    now.style.setProperty('--length', Math.max(7.5, words.join('').length + .5 * (words.length - 1)));
    var hint = '';
    if (sets[song.value].kind === 'loan') {
      hint = words.map(function (word) { return english[word]; }).join(' · ');
    } else if (sets[song.value].kind === 'drill') {
      hint = cells.map(function (cell) {
        var value = cell.textContent;
        var item = kana.i[value] || kana.i[asScript(value, 'kata')];
        return item ? item.r : value;
      }).join('  ');
    }
    $('paceHint').textContent = hint;
    var preview = line < 3 ? passage()[line + 1] : '';
    if (flow.checked && line === 3 && group < 2) preview = sets[song.value].groups[group + 1][0];
    next.textContent = convert(preview);
    $('paceCount').textContent = (group * 4 + line + 1) + ' / 12줄';
    $('paceProgress').value = group * 4 + line;
  }

  function controls() {
    var running = phase === 'run', test = phase === 'quiz' || phase === 'answer' || phase === 'end';
    $('paceLyrics').hidden = test;
    $('paceTest').hidden = !test;
    song.disabled = running;
    $('paceContinue').disabled = running || phase === 'quiz';
    if (running) $('paceDetails').open = false;
    flow.disabled = phase !== 'ready' && phase !== 'end';
    var kind = sets[song.value].kind;
    $('paceHint').hidden = phase !== 'pause' || !$('paceHint').textContent;
    var drill = kind === 'drill';
    $('paceTip').textContent = (drill ? '낱말이 아닌 글자 조합이에요. ' : '한 박자에 두 칸씩 읽어요. ') + (flow.checked ? '중간 문제 없이 끝까지 이어집니다.' : '네 줄마다 마지막 줄을 고르세요.');
    if (kind === 'shape') $('paceTip').textContent = '모양 비교용이에요. 작은 글자와 옛 표기를 한 칸씩 살펴보세요.';
    if (kind === 'loan' || drill) $('paceTip').textContent += drill ? ' 멈추면 로마자가 보여요.' : ' 멈추면 영어 원문이 보여요.';
    play.disabled = phase === 'quiz';
    play.textContent = {ready:'읽기 시작', run:'일시정지', pause:'계속 읽기', quiz:'답을 고르세요',
      answer:group === 2 ? '결과 보기' : '다음 구간', end:'다음 글 읽기'}[phase];
    if (phase === 'end' && song.selectedIndex === sets.length - 1) {
      play.textContent = missing ? '남은 연습' : '첫 글로';
    }
    repeat.hidden = phase === 'ready' || phase === 'quiz';
    repeat.textContent = phase === 'end' ? '처음부터' : phase === 'answer' && tempo > 60 ? '느리게 다시' : '구간 다시';
    $('paceTick').setAttribute('aria-pressed', String(ticking && settings.tts));
    $('paceBpm').textContent = tempo + ' BPM';
    $('paceDown').disabled = tempo === 60;
    $('paceUp').disabled = tempo === 210;
    document.querySelectorAll('#pace [data-script]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(script === b.dataset.script));
      b.disabled = running || phase === 'quiz' || phase === 'answer';
    });
    $('paceState').textContent = {ready:'준비', run:'읽는 중', pause:'일시정지', quiz:'문장 확인', answer:'문장 확인', end:'연습 완료'}[phase];
  }
  function prepare() {
    cancelAnimationFrame(frame);
    phase = 'ready';
    line = 0;
    elapsed = -8;
    lastTick = null;
    showLine();
    controls();
  }
  function open() {
    done = lsGet(progressKey, {}) || {};
    refreshProgress();
    score = group = questions = 0;
    attempted = false;
    prepare();
    play.focus({preventScroll:true});
  }
  function pause() {
    if (phase !== 'run') return;
    cancelAnimationFrame(frame);
    phase = 'pause';
    refreshProgress();
    controls();
  }

  function quiz() {
    phase = 'quiz';
    refreshProgress();
    controls();
    $('paceProgress').value = (group + 1) * 4;
    $('paceFeedback').textContent = '';
    $('paceQuestion').textContent = '마지막에 읽은 줄은?';
    choices.textContent = '';
    shuffled(passage().slice(3), Date.now()).forEach(function (text) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = convert(text);
      b.onclick = function () {
        var correct = text === passage()[3];
        if (!attempted) {
          questions++;
          if (correct) score++;
        }
        attempted = true;
        phase = 'answer';
        controls();
        Array.prototype.forEach.call(choices.children, function (choice) {
          choice.disabled = true;
          if (choice.textContent === convert(passage()[3])) choice.className = 'right';
          else if (choice === b) choice.className = 'wrong';
        });
        $('paceFeedback').textContent = correct ? '맞았어요!' : '정답은 ' + convert(passage()[3]) + '예요.';
        play.focus({preventScroll:true});
      };
      choices.appendChild(b);
    });
    $('paceQuestion').focus({preventScroll:true});
  }

  function enableSound() {
    var Context = window.AudioContext || window.webkitAudioContext;
    if (!ticking || !settings.tts) return;
    if (!Context) { ticking = false; return; }
    if (!audio) {
      try { audio = new Context(); } catch (e) { ticking = false; return; }
    }
    if (audio.state === 'suspended') audio.resume()['catch'](function () { ticking = false; controls(); });
  }
  function tick() {
    if (!audio || !ticking || !settings.tts) return;
    var t = audio.currentTime, oscillator = audio.createOscillator(), gain = audio.createGain();
    oscillator.frequency.value = 840;
    gain.gain.setValueAtTime(.18 * settings.vol, t);
    gain.gain.exponentialRampToValueAtTime(.0001, t + .035);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(t);
    oscillator.stop(t + .04);
  }
  function finish() {
    phase = 'end';
    refreshProgress();
    choices.textContent = '';
    $('paceProgress').value = 12;
    $('paceQuestion').textContent = flow.checked ? '마지막 줄까지 읽었어요' : '문장 구별 ' + score + ' / ' + questions;
    var faster = flow.checked || score === questions;
    $('paceFeedback').textContent = faster
      ? (tempo === 210 ? '최고 속도예요. 다음 글에도 도전해 보세요.' : '여유가 있었다면 10 BPM 올려 보세요.')
      : '첫 시도 기준이에요. 같은 글을 조금 더 천천히 읽어 보세요.';
    if (song.selectedIndex === sets.length - 1) {
      $('paceFeedback').textContent = missing ? '다른 표기로 남은 글자를 마저 읽어 보세요.' : '전체 속독 완료 · 모든 글자와 영어 표기를 읽었어요.';
    }
    controls();
  }
  function highlight(position) {
    cells.forEach(function (cell, i) {
      cell.className = i === position ? 'live' : i < position ? 'pace-read' : '';
    });
  }
  function advance(time) {
    // 모라 단위로 시간을 누적하면 도중에 속도를 바꿔도 읽는 위치는 유지된다.
    time = Math.max(time, origin);
    // 긴 화면 정지 뒤 보이지 않은 줄까지 읽음 처리하지 않는다.
    elapsed += Math.min(time - origin, 350) * tempo / 30000;
    origin = time;
    var length = cells.length + cells.length % 2;
    if (elapsed >= length) {
      creditLine();
      if (line === 3) {
        if (!flow.checked) { quiz(); return; }
        if (group === 2) { finish(); return; }
        group++;
        line = 0;
      } else line++;
      elapsed -= length;
      showLine();
      lastTick = null;
    }
    var position = Math.floor(elapsed);
    if (position !== lastTick) {
      if (position % 2 === 0) tick();
      var status = position < 0 ? '준비 ' + Math.ceil(-position / 2) : '읽는 중';
      if ($('paceState').textContent !== status) $('paceState').textContent = status;
      highlight(position);
      lastTick = position;
    }
    frame = requestAnimationFrame(advance);
  }
  function start() {
    enableSound();
    phase = 'run';
    controls();
    origin = performance.now();
    frame = requestAnimationFrame(advance);
  }
  function changeTempo(delta) {
    tempo = Math.max(60, Math.min(210, tempo + delta));
    save();
    controls();
  }
  play.onclick = function () {
    if (phase === 'run') { pause(); return; }
    if (phase === 'end') {
      if (song.selectedIndex === sets.length - 1 && missing) {
        continueMissing();
        start();
        return;
      }
      song.selectedIndex = (song.selectedIndex + 1) % sets.length;
      save();
      open();
    }
    if (phase === 'answer') {
      if (group === 2) { finish(); return; }
      group++;
      attempted = false;
      prepare();
    }
    start();
  };
  repeat.onclick = function () {
    if (phase === 'end') open();
    else {
      if (phase === 'answer') changeTempo(-10);
      prepare();
    }
    start();
    play.focus({preventScroll:true});
  };
  song.onchange = function () { save(); open(); };
  $('paceDown').onclick = function () { changeTempo(-10); };
  $('paceUp').onclick = function () { changeTempo(10); };
  $('paceTick').onclick = function () {
    if (!settings.tts) {
      $('paceTip').textContent = '홈 설정에서 음소거를 해제하면 박자음을 켤 수 있어요.';
      return;
    }
    ticking = !ticking;
    enableSound();
    save();
    controls();
    if (phase !== 'run') tick();
  };
  document.querySelectorAll('#pace [data-script]').forEach(function (b) {
    b.onclick = function () {
      if (script === b.dataset.script) return;
      script = b.dataset.script;
      if (phase === 'pause') { elapsed = -4; lastTick = null; }
      if (phase !== 'end') {
        showLine();
        highlight(Math.floor(elapsed));
      }
      controls();
      save();
    };
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
  window.addEventListener('pagehide', pause);
  refreshProgress();
  return { open: open, pause: pause };
};
