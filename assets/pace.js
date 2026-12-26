/* 네 줄씩 읽고 마지막 줄을 구별한다. 각 묶음 끝의 두 표현은 오답 보기다. */
window.createPace = function ($, lsGet, lsSet, shuffled, settings, kana, todayKey, goHome, keepAwake) {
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
  function validTempo(value) {
    return value >= 60 && value <= 210 && value % 10 === 0;
  }
  var tempo = validTempo(saved.tempo) ? Number(saved.tempo) : 100;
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
    lsSet(key, { song: routine ? free.song : song.value, tempo: routine ? free.tempo : tempo, script: routine ? free.script : script,
      tick: ticking, flow: routine ? free.flow : flow.checked });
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
    $('paceTrackTitle').textContent = remaining ? '재생 기록' : '모든 표기 재생 완료';
    $('paceExtra').textContent = '보충 ' + (extra.length - extra.filter(unread).length) + ' / ' + extra.length;
    $('paceGlyphs').textContent = '가나 ' + (deck.length - deck.filter(unread).length) + ' / ' + deck.length;
    $('paceLoans').textContent = '영어 표기 ' + (loanForms.length - words.length) + ' / ' + loanForms.length;
    $('paceContinue').hidden = $('paceDetails').hidden = !remaining;
    if (!remaining) $('paceDetails').open = false;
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
    if (routine) routine.lines++;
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
  var selectedCell = null;
  function closeHint() {
    if (selectedCell) selectedCell.removeAttribute('aria-pressed');
    selectedCell = null;
    $('paceKorean').hidden = true;
    $('paceKorean').textContent = '';
  }
  var scriptNames = {h:'히라가나', k:'가타카나'};
  var scripts = ['h', 'k'];
  function scriptOf(ch) {
    return kana.i[ch] ? kana.i[ch].s : /^[ぁ-ゖ]/.test(ch) ? 'h' : 'k';
  }
  function dailySpeeds(last, resume) {
    var result = {};
    scripts.forEach(function (id) {
      // 이전 단일 속도 기록은 양쪽의 출발값으로 쓰고, 응답은 실제 글자별로 나눈다.
      var old = last && (last.speeds ? last.speeds[id] : last);
      var bpm = old && validTempo(old.tempo) ? Number(old.tempo) : tempo;
      var today = resume && old || {};
      function history(list) {
        return Array.isArray(list) ? list.filter(function (v) { return v && v.ch && (v.ch === 'ー' || scriptOf(v.ch) === id); }) : [];
      }
      result[id] = {
        tempo:bpm, startTempo:validTempo(today.startTempo) ? Number(today.startTempo) : bpm,
        ceiling:validTempo(today.ceiling) ? Number(today.ceiling) : Math.min(210, bpm + 20),
        samples:history(today.samples), hints:history(today.hints), asked:today.asked || 0
      };
    });
    return result;
  }
  function lineSpeed() {
    var label = (group * 4 + line + 1) + ' / 12줄';
    if (routine) {
      // 모라별 소요 시간을 평균 내서 글자가 바뀌어도 한 줄 안에서는 박자를 유지한다.
      var counts = {h:0, k:0};
      cells.forEach(function (cell) { counts[cell.dataset.kana]++; });
      var speeds = routine.speeds;
      tempo = cells.length / (counts.h / speeds.h.tempo + counts.k / speeds.k.tempo);
      label += ' · ' + (counts.h && counts.k ? '혼합 ' : '') + Math.round(tempo) + ' BPM';
      $('paceBpm').textContent = Math.round(tempo) + ' BPM';
    }
    $('paceCount').textContent = label;
  }
  function showLine() {
    closeHint();
    var words = convert(passage()[line]).split(' ');
    now.textContent = '';
    cells = [];
    words.forEach(function (word) {
      var part = document.createElement('span');
      splitSounds(word).forEach(function (mora) {
        var cell = document.createElement('button');
        cell.type = 'button';
        if (routine) {
          cell.dataset.kana = mora === 'ー' && cells.length ? cells[cells.length - 1].dataset.kana : scriptOf(mora);
        }
        cell.onclick = function () {
          pause();
          var hide = cell === selectedCell;
          closeHint();
          if (!hide) {
            selectedCell = cell;
            cell.setAttribute('aria-pressed', 'true');
            $('paceKorean').textContent = mora + '  ·  ' + pronunciation(mora, cell);
            $('paceKorean').hidden = false;
            var keyMora = routine || deck.indexOf(mora) >= 0 ? mora : asScript(mora, 'kata');
            if (deck.indexOf(keyMora) >= 0) recordAnswer(keyMora, false);
            if (routine) trackHint(mora, cell.dataset.kana);
          }
          controls();
        };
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
    if (routine && !preview) preview = sets[(song.selectedIndex + 1) % sets.length].groups[0][0];
    next.textContent = convert(preview);
    lineSpeed();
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
    $('paceHint').hidden = !!selectedCell || phase !== 'pause' || !$('paceHint').textContent;
    var drill = kind === 'drill';
    $('paceTip').textContent = (drill ? '낱말이 아닌 글자 조합이에요. ' : '한 박자에 두 칸씩 읽어요. ') + (flow.checked ? '중간 문제 없이 끝까지 이어집니다.' : '네 줄마다 마지막 줄을 고르세요.');
    if (kind === 'shape') $('paceTip').textContent = '모양 비교용이에요. 작은 글자와 옛 표기를 한 칸씩 살펴보세요.';
    if (kind === 'loan' || drill) $('paceTip').textContent += drill ? ' 멈추면 로마자가 보여요.' : ' 멈추면 영어 원문이 보여요.';
    $('paceTip').textContent += ' 글자를 누르면 한글 발음이 보여요.';
    play.disabled = phase === 'quiz';
    play.textContent = {ready:'읽기 시작', run:'일시정지', pause:'계속 읽기', quiz:'답을 고르세요',
      answer:group === 2 ? '결과 보기' : '다음 구간', end:'다음 글 읽기'}[phase];
    if (phase === 'end' && song.selectedIndex === sets.length - 1) {
      play.textContent = missing ? '남은 연습' : '첫 글로';
    }
    repeat.hidden = phase === 'ready' || phase === 'quiz';
    repeat.textContent = phase === 'end' ? '처음부터' : phase === 'answer' && tempo > 60 ? '느리게 다시' : '구간 다시';
    $('paceTick').disabled = !!routine && !settings.tts;
    $('paceTick').setAttribute('aria-pressed', String(ticking && settings.tts));
    $('paceBpm').textContent = Math.round(tempo) + ' BPM';
    if (routine) scripts.forEach(function (id) {
      var bpm = routine.speeds[id].tempo;
      $(id + 'Bpm').textContent = bpm;
      $(id + 'Down').disabled = bpm === 60;
      $(id + 'Up').disabled = bpm === 210;
    });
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
  function open(daily) {
    leave();
    switchMode('lines');
    if (daily && deck.length) { openRoutine(); return; }
    done = lsGet(progressKey, {}) || {};
    refreshProgress();
    score = group = questions = 0;
    attempted = false;
    prepare();
    play.focus({preventScroll:true});
  }
  function pause() {
    pauseContent();
    if (routine && running) {
      running = false;
      keepAwake(false);
      cancelAnimationFrame(routineFrame);
      saveRoutine();
      paintRoutine();
    }
  }
  function pauseContent() {
    interruptCheck();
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
    $('paceQuestion').textContent = flow.checked ? '마지막 줄까지 재생했어요' : '문장 구별 ' + score + ' / ' + questions;
    var faster = flow.checked || score === questions;
    $('paceFeedback').textContent = faster
      ? (tempo === 210 ? '최고 속도예요. 다음 글에도 도전해 보세요.' : '여유가 있었다면 10 BPM 올려 보세요.')
      : '첫 시도 기준이에요. 같은 글을 조금 더 천천히 읽어 보세요.';
    if (song.selectedIndex === sets.length - 1) {
      $('paceFeedback').textContent = missing ? '다른 표기로 남은 글자를 마저 읽어 보세요.' : '모든 표기를 재생했어요. 속도 확인에서 실력을 확인해 보세요.';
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
        if (group === 2) {
          if (!routine) { finish(); return; }
          song.selectedIndex = (song.selectedIndex + 1) % sets.length;
          group = 0;
        } else group++;
        line = 0;
      } else line++;
      var remainderMs = (elapsed - length) * 30000 / tempo;
      showLine();
      elapsed = remainderMs * tempo / 30000;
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
    closeHint();
    enableSound();
    phase = 'run';
    controls();
    origin = performance.now();
    frame = requestAnimationFrame(advance);
  }
  function changeTempo(delta, id, reason) {
    if (routine) {
      var profile = routine.speeds[id];
      var before = profile.tempo;
      profile.tempo = Math.max(60, Math.min(210, before + delta));
      profile.samples = [];
      profile.hints = [];
      if (!reason) profile.ceiling = Math.min(210, profile.tempo + 20);
      if (before !== profile.tempo) {
        routine.change = scriptNames[id] + ' ' + (reason || '직접 조절') + ' · ' + before + ' → ' + profile.tempo + ' BPM';
        routine.showUntil = routine.ms + 4500;
      }
      if (mode === 'lines') lineSpeed();
      saveRoutine();
      paintRoutine();
    } else {
      tempo = Math.max(60, Math.min(210, tempo + delta));
      save();
    }
    controls();
    updateRecord();
    if (mode !== 'lines' && !routine) checkIntro();
  }
  scripts.forEach(function (id) {
    $(id + 'Down').onclick = function () { changeTempo(-10, id); };
    $(id + 'Up').onclick = function () { changeTempo(10, id); };
  });

  function trackHint(ch, id) {
    var profile = routine.speeds[id];
    profile.hints = profile.hints.filter(function (hint) {
      return hint.ch !== ch && routine.ms - hint.ms <= 30000;
    });
    profile.hints.push({ch:ch, ms:routine.ms});
    if (profile.hints.length >= 3) changeTempo(-10, id, '힌트 3개');
    else saveRoutine();
  }
  function adaptTempo(correct, responseMs) {
    // 이번 문제는 기존 속도로 채점하고 같은 문자의 다음 문제부터 새 속도를 적용한다.
    var id = scriptOf(target), profile = routine.speeds[id], samples = profile.samples;
    profile.asked++;
    samples.push({ch:target, ok:correct, fast:correct && responseMs <= 2000});
    var misses = samples.slice(-6).filter(function (s) { return !s.ok; }).length;
    if (misses >= 3) {
      changeTempo(-10, id, '오답 3개');
      return;
    }
    if (samples.length < 10) return;
    var right = samples.filter(function (s) { return s.ok; });
    var fast = right.filter(function (s) { return s.fast; });
    var distinct = new Set(right.map(function (s) { return s.ch; }));
    if (step === 1 && profile.tempo < profile.ceiling && right.length >= 9 && fast.length >= 7 && distinct.size >= 4) {
      changeTempo(10, id, right.length + '/10 정답');
    } else samples.shift();
  }
  play.onclick = function () {
    if (routine) { toggleRoutine(); return; }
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
  /* 재생 기록과 별개로, 가린 뒤 물어본 한 칸만 채점한다. */
  var checkKey = 'jlpt.pace.check.v1', record, mode = 'lines';
  var check = $('speedCheck'), action = $('speedAction'), prompt = $('speedPrompt');
  var answers = $('speedChoices'), message = $('speedMessage'), flash = $('speedFlash');
  var timer = $('speedTimer'), limit = 3000, checkPhase, clockFrame;
  var target, slot, trio, recent, trials, correctCount, deadline, weak;
  var positions = ['첫 번째', '두 번째', '세 번째'];
  var similar = ['シツソン', 'メヌス', 'クケワウ', 'コユヨ', 'マム', 'チテ', 'アヤ', 'さきち', 'ねれわ', 'ぬめ', 'はほ', 'るろ', 'あお', 'いり', 'つし', 'らう', 'きゃきゅきょ', 'キャキュキョ'];

  // 한글로 같게 보이는 청음과 탁음은 속독 보기에서 구분한다.
  var clearSounds = {
    'か':'카','き':'키','く':'쿠','け':'케','こ':'코','きゃ':'캬','きゅ':'큐','きょ':'쿄',
    'た':'타','ち':'치','つ':'츠','て':'테','と':'토','ちゃ':'차','ちゅ':'추','ちょ':'초','ん':'ㄴ·ㅁ·ㅇ'
  };
  function korean(ch) {
    return clearSounds[asScript(ch, 'hira')] || kana.i[ch].h;
  }
  function soundLabel(ch) { return korean(ch) + ' · ' + kana.i[ch].r; }
  function pronunciation(mora, button) {
    var value = asScript(mora, 'hira');
    if (value === 'っ') return '다음 자음 앞에서 한 칸 멈춤';
    if (value === 'ー') return '앞 모음을 한 칸 더 길게';
    if (value === 'ん') return 'ㄴ·ㅁ·ㅇ 계열의 코로 내는 소리';
    if (value === 'は' && /は$/.test(passage()[line]) && !sets[song.value].kind && button === cells[cells.length - 1]) return '와 · 조사';
    if (value === 'へ' && passage()[line] === 'みなとへ むかう' && button === cells[3]) return '에 · 조사';
    var small = {'ぁ':'아','ぃ':'이','ぅ':'우','ぇ':'에','ぉ':'오','ゃ':'야','ゅ':'유','ょ':'요','ゎ':'와','ゕ':'카','ゖ':'케','ゐ':'이 · 옛 표기','ゑ':'에 · 옛 표기'};
    if (small[value]) return small[value];
    var form = kana && kana.i[mora] ? mora : asScript(mora, 'kata');
    return kana && kana.i[form] ? soundLabel(form) : '발음 정보 없음';
  }

  function updateRecord(homeSpeeds) {
    var speeds = routine ? routine.speeds : homeSpeeds;
    record = lsGet(checkKey, {}) || {};
    weak = deck.filter(function (ch) { return record[ch] && record[ch].weak; });
    var passed = deck.filter(function (ch) {
      return record[ch] && record[ch].best >= (speeds ? speeds[scriptOf(ch)].tempo : tempo);
    }).length;
    $('weakCount').textContent = weak.length;
    $('speedLabel').textContent = speeds ? '문자별 속도 통과' : tempo + ' BPM 통과';
    $('speedTotal').textContent = passed + ' / ' + deck.length;
    $('speedBar').max = deck.length || 1;
    $('speedBar').value = passed;
    $('speedRule').textContent = speeds
      ? '히라가나 ' + speeds.h.tempo + ' · 가타카나 ' + speeds.k.tempo + ' BPM 이상에서 각각 두 번 연속 맞힌 글자예요.'
      : '같은 글자를 두 번 연속 맞히면 통과해요. 한 문제에 3초씩, 줄 재생은 제외해요.';
    $('weakList').hidden = !weak.length;
    $('weakList').textContent = '헷갈림  ·  ' + weak.slice(0, 16).join('  ') + (weak.length > 16 ? ' …' : '');
    if (speeds) $('paceStats').textContent = 'あ ' + speeds.h.tempo + '  ·  ア ' + speeds.k.tempo + ' BPM  ·  통과 ' + passed + '/' + deck.length + '  ·  헷갈림 ' + weak.length;
  }
  function recordAnswer(ch, correct) {
    record = lsGet(checkKey, {}) || {};
    var item = record[ch] || {};
    if (correct) {
      var pair = Math.min(item.last || 0, tempo);
      item.best = Math.max(item.best || 0, pair);
      item.last = tempo;
      if (pair >= tempo) item.weak = false;
      if (item.missed && item.missed < todayKey()) delete item.missed;
    } else {
      item = { weak:true, last:0, best:0, missed:todayKey() };
    }
    record[ch] = item;
    lsSet(checkKey, record);
    updateRecord();
  }
  var words = window.createPaceWords(lsGet, lsSet, shuffled, todayKey, splitSounds, asScript);
  var wordQuestion, wordFilter, flashMs, wordLimit = 4000;

  function wordPanel() {
    var panel = $('wordRecord');
    panel.hidden = mode !== 'words' || action.hidden;
    if (panel.hidden) return;
    var state = words.report(), list = $('wordGroups');
    $('wordAuto').setAttribute('aria-pressed', String(!wordFilter));
    $('wordWeak').hidden = !state.weak.length;
    $('wordWeak').textContent = '집중 복습 ' + state.weak.length;
    $('wordWeak').setAttribute('aria-pressed', String(wordFilter === 'weak'));
    $('wordTip').textContent = wordFilter === 'weak' ? '막힌 낱말과 같은 조합을 번갈아 읽어요.' : '유형을 누르면 그 조합만 연습해요.';
    list.textContent = '';
    state.rows.forEach(function (row) {
      var g = row.group, stat = row.stat;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(wordFilter === g.id));
      btn.onclick = function () { wordFilter = wordFilter === g.id ? '' : g.id; checkIntro(); };
      var title = document.createElement('strong'), meta = document.createElement('span');
      title.textContent = g.name;
      meta.textContent = (stat.total ? stat.right + '/' + stat.total + ' 정답' : '미연습') + ' · ' + stat.tempo + ' BPM';
      btn.appendChild(title);
      btn.appendChild(meta);
      if (row.trouble.length) {
        var tag = document.createElement('b');
        tag.textContent = '복습 ' + row.trouble.length;
        btn.appendChild(tag);
      }
      list.appendChild(btn);
    });
  }
  function wordIntro() {
    var selected = words.report().rows.filter(function (r) { return r.group.id === wordFilter; })[0];
    $('speedCount').textContent = selected ? selected.group.name : wordFilter === 'weak' ? '집중 복습' : '자동 추천';
    $('speedTime').textContent = '낱말 10문제';
    prompt.textContent = '낱말을 통째로 읽어 보세요';
    flash.style.removeProperty('--letters');
    flash.textContent = 'ミュージック → みゅーじっく';
    message.textContent = '낱말이 사라지면 같은 소리를 4초 안에 고르세요. 3초를 넘겨 맞힌 낱말도 다시 연습해요.';
    action.textContent = '낱말 연습 시작';
    $('stage').scrollTop = 0;
    action.focus({preventScroll:true});
  }
  function nextWord() {
    if (!routine) return mode === 'words';
    if (bounds[step+1] - routine.ms < 13000) return false;
    var state = words.report(), n = routine.wordTotal[step];
    var since = routine.total[step] - (routine.lastWord[step] || 0);
    return (!n && state.due.length) || since >= (step === 2 && state.weak.length ? 1 : 2);
  }
  function startWord() {
    var q = wordQuestion = words.select(routine ? '' : wordFilter, routine && step === 2);
    flashMs = q.display;
    $('speedCount').textContent = q.due ? '지난 낱말 복습' : routine ? '낱말 조합' : '낱말 ' + (trials + 1) + ' / 10';
    $('speedTime').textContent = q.tempo + ' BPM';
    prompt.textContent = '한 번에 읽어 보세요';
    flash.style.setProperty('--letters', q.word.length);
    flash.textContent = q.word;
    message.textContent = '';
    if (routine) paintRoutine();
  }
  function askWord() {
    flash.textContent = '';
    prompt.textContent = '같은 소리로 읽는 낱말은?';
    $('speedTime').textContent = '제한 시간 4초';
    var longest = 0;
    wordQuestion.choices.forEach(function (choice) {
      longest = Math.max(longest, choice.length);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.lang = 'ja';
      btn.textContent = choice;
      btn.onclick = function () { grade(choice); };
      answers.appendChild(btn);
    });
    answers.style.setProperty('--longest', longest);
  }
  function gradeWord(ch, late, elapsed) {
    var q = wordQuestion, correct = !late && ch === q.answer;
    var result = words.grade(q, correct, elapsed);
    trials++;
    if (correct) correctCount++;
    var cleared = wordFilter === 'weak' && !words.report().weak.length;
    if (cleared) wordFilter = '';
    var finished = !routine && (trials === 10 || cleared);
    checkPhase = finished ? 'result' : 'feedback';
    timer.value = 0;
    checkControls(false);
    flash.textContent = '';
    var cues = q.sounds.map(function (s) {
      var part = document.createElement('span');
      part.textContent = s;
      if (/[っッーゃゅょャュョ]/.test(s)) part.className = 'beat';
      flash.appendChild(part);
      if (s === 'ー') return '늘임';
      if (s === 'っ' || s === 'ッ') return '멈춤';
      if (s === 'ん' || s === 'ン') return '콧소리';
      return kana.i[s] ? korean(s) : s;
    });
    prompt.textContent = late ? '시간 초과' : !correct ? '다시 연습해요' : result.fast ? '정답' : '정답 · 한 번 더 연습해요';
    $('speedTime').textContent = late ? '4초' : (elapsed / 1000).toFixed(2) + '초';
    var detail = q.answer + (ch && !late && !correct ? '  (내 답 ' + ch + ')' : '');
    message.textContent = detail + '\n' + cues.join(' · ') + '\n' + q.group.name + '  ·  ' +
      (result.tempo !== q.tempo ? q.tempo + ' → ' + result.tempo + ' BPM' : result.weak ? '집중 복습' : q.sounds.length + '칸');
    if (routine) {
      routine.lastWord[step] = routine.total[step];
      routine.wordTotal[step]++;
      if (correct) routine.wordRight[step]++;
      $('speedCount').textContent = '낱말 ' + routine.wordRight[step] + ' / ' + routine.wordTotal[step] + ' 정답';
      action.hidden = true;
      nextAt = routine.ms + (result.fast ? 1800 : 3400);
      saveRoutine();
      if (late) pause();
    } else {
      $('speedCount').textContent = (finished ? '결과 ' : '') + correctCount + ' / ' + trials + ' 정답';
      if (cleared) prompt.textContent = '집중 복습 완료';
      action.textContent = cleared ? '자동 추천 시작' : finished ? '한 번 더' : '다음 문제';
      action.focus({preventScroll:true});
    }
  }

  function switchMode(nextMode) {
    if (mode === nextMode) { updateRecord(); return; }
    pauseContent();
    closeHint();
    mode = nextMode;
    wordQuestion = null;
    wordFilter = '';
    check.classList.toggle('word-quiz', mode === 'words');
    $('paceWords').setAttribute('aria-pressed', String(mode === 'words'));
    $('wordRecord').hidden = true;
    var lines = mode === 'lines';
    $('pacePractice').hidden = $('paceExposure').hidden = song.hidden = !lines;
    $('pace').querySelector('.pace-footer').hidden = !lines;
    $('pace').querySelector('.pace-script').hidden = !lines;
    check.hidden = lines;
    $('paceLines').setAttribute('aria-pressed', String(lines));
    $('paceAssess').setAttribute('aria-pressed', String(mode === 'all'));
    $('paceWeak').setAttribute('aria-pressed', String(mode === 'weak'));
    $('stage').scrollTop = 0;
    updateRecord();
    if (!lines) checkIntro();
    else controls();
  }
  function checkControls(busy) {
    $('paceDown').disabled = busy || tempo === 60;
    $('paceUp').disabled = busy || tempo === 210;
    action.hidden = busy;
    wordPanel();
    answers.hidden = $('speedSkip').hidden = checkPhase !== 'answer';
  }
  function checkIntro() {
    checkPhase = 'intro';
    recent = [];
    trials = correctCount = 0;
    checkControls(false);
    timer.value = 0;
    $('speedCount').textContent = mode === 'weak' ? '헷갈린 글자만' : '가나 10문제';
    $('speedTime').textContent = (90 / tempo).toFixed(2) + '초 표시';
    flash.textContent = '';
    if (mode === 'words') { wordIntro(); return; }
    prompt.textContent = '세 칸을 빠르게 읽어 보세요';
    message.textContent = '글자가 사라지면 물어본 칸의 발음을 3초 안에 고르세요.';
    action.textContent = '확인 시작';
    if (mode === 'weak') {
      message.textContent = '세 칸이 사라지면 물어본 소리가 몇 번째였는지 3초 안에 고르세요.';
    }
    if (mode === 'weak' && !weak.length) {
      prompt.textContent = '헷갈린 글자가 없어요';
      message.textContent = '틀리거나 시간을 넘긴 글자, 발음을 찾아본 글자가 여기에 모여요.';
      action.textContent = '전체 가나 확인';
    }
  }
  function interruptCheck() {
    if (mode === 'lines' || (checkPhase !== 'flash' && checkPhase !== 'answer')) return;
    cancelAnimationFrame(clockFrame);
    checkPhase = 'break';
    checkControls(false);
    timer.value = 0;
    flash.textContent = '';
    prompt.textContent = '잠시 멈췄어요';
    message.textContent = '풀던 문제는 채점에서 뺐어요.';
    action.textContent = '계속하기';
  }
  function pickTarget() {
    function fresh(ch) { return recent.indexOf(ch) < 0; }
    if (routine) {
      var review = reviewTarget(fresh);
      if (review) return review;
    }
    // 지난 복습을 먼저 처리한 뒤 한쪽 오답만으로 속도 확인이 채워지지 않게 한다.
    var id = null;
    if (routine && step === 1) {
      var speeds = routine.speeds;
      if (speeds.h.asked !== speeds.k.asked) id = speeds.h.asked < speeds.k.asked ? 'h' : 'k';
    }
    function eligible(ch) { return fresh(ch) && (!id || scriptOf(ch) === id); }
    function required(ch) { return routine ? routine.speeds[scriptOf(ch)].tempo : tempo; }
    var retry = weak.filter(eligible);
    if (retry.length) return retry[Math.floor(Math.random() * retry.length)];
    if (mode === 'weak' && weak.length) return weak.length === 1 ? weak[0] : weak.filter(function (ch) { return ch !== target; })[0];
    var pool = deck.filter(eligible);
    var pending = pool.filter(function (ch) { return !record[ch] || !(record[ch].best >= required(ch)); });
    var once = pending.filter(function (ch) { return record[ch] && record[ch].last >= required(ch); });
    if (once.length) return once[0];
    return shuffled(pending.length ? pending : pool, Date.now())[0];
  }
  function randomSounds(ch, count) {
    var same = deck.filter(function (other) { return kana.i[ch].s === kana.i[other].s; });
    var used = [korean(ch)], values = [];
    var near = similar.filter(function (groupText) { return groupText.indexOf(ch) >= 0; })[0];
    var pool = shuffled(same, Math.random() * 4294967296);
    if (near && (count === 3 || mode === 'weak')) {
      pool = shuffled(splitSounds(near), Math.random() * 4294967296).slice(0, 2).concat(pool);
    }
    for (var i = 0; i < pool.length && values.length < count; i++) {
      var sound = kana.i[pool[i]];
      if (sound && used.indexOf(korean(pool[i])) < 0) {
        used.push(korean(pool[i]));
        values.push(pool[i]);
      }
    }
    return values;
  }
  function drawTrio(reveal) {
    flash.textContent = '';
    trio.forEach(function (ch, index) {
      var cell = document.createElement('span');
      if (reveal && index === slot) cell.className = 'asked';
      cell.textContent = reveal || checkPhase === 'flash' ? ch : mode === 'weak' ? index + 1 : index === slot ? '?' : '·';
      flash.appendChild(cell);
    });
  }
  function countDown(time) {
    if (document.hidden) { interruptCheck(); return; }
    var remaining = deadline - time;
    timer.value = Math.max(0, remaining / (checkPhase === 'flash' ? flashMs : wordQuestion ? wordLimit : limit));
    if (remaining > 0) clockFrame = requestAnimationFrame(countDown);
    else if (checkPhase === 'flash') askSound();
    else grade(null);
  }
  function startCheck() {
    updateRecord();
    if (!routine && mode === 'weak' && !weak.length) { switchMode('all'); return; }
    if (checkPhase === 'result') checkIntro();
    $('stage').scrollTop = 0;
    checkPhase = 'flash';
    checkControls(true);
    var isWord = nextWord();
    check.classList.toggle('word-quiz', isWord);
    if (isWord) startWord();
    else startKana();
    timer.value = 1;
    deadline = performance.now() + flashMs;
    clockFrame = requestAnimationFrame(countDown);
  }
  function startKana() {
    wordQuestion = null;
    target = pickTarget();
    if (routine) tempo = routine.speeds[scriptOf(target)].tempo;
    slot = Math.floor(Math.random() * 3);
    trio = shuffled(randomSounds(target, 2), Date.now());
    trio.splice(slot, 0, target);
    flashMs = 90000 / tempo;
    if (routine) paintRoutine();
    $('speedCount').textContent = routine ? (due(target) ? '지난 복습' : '문제 ' + (routine.total[step] + 1)) : (trials + 1) + ' / 10';
    $('speedTime').textContent = (routine ? scriptNames[scriptOf(target)] + ' ' : '') + tempo + ' BPM';
    prompt.textContent = '왼쪽부터 읽으세요';
    message.textContent = '';
    drawTrio(false);
  }
  function askSound() {
    checkPhase = 'answer';
    answers.textContent = '';
    if (wordQuestion) askWord();
    else askKana();
    checkControls(true);
    answers.firstChild.focus({preventScroll:true});
    timer.value = 1;
    deadline = performance.now() + (wordQuestion ? wordLimit : limit);
    clockFrame = requestAnimationFrame(countDown);
  }
  function askKana() {
    drawTrio(false);
    var locate = mode === 'weak';
    prompt.textContent = locate ? '「' + soundLabel(target) + '」는 몇 번째?' : positions[slot] + ' 칸의 발음은?';
    $('speedTime').textContent = '제한 시간 3초';
    var options = locate ? trio : shuffled([target].concat(randomSounds(target, 3)), Date.now());
    options.forEach(function (ch, index) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.textContent = locate ? positions[index] : soundLabel(ch);
      btn.onclick = function () { grade(ch); };
      answers.appendChild(btn);
    });
  }
  function grade(ch) {
    if (checkPhase !== 'answer') return;
    cancelAnimationFrame(clockFrame);
    var remaining = deadline - performance.now();
    var late = ch === null || remaining <= 0;
    if (wordQuestion) { gradeWord(ch, late, wordLimit - remaining); return; }
    var correct = !late && ch === target;
    trials++;
    if (correct) correctCount++;
    recordAnswer(target, correct);
    recent.push(target);
    if (recent.length > 2) recent.shift();
    var finished = !routine && (trials === 10 || (mode === 'weak' && !weak.length));
    checkPhase = finished ? 'result' : 'feedback';
    checkControls(false);
    timer.value = 0;
    drawTrio(true);
    prompt.textContent = late ? '시간 초과' : correct ? '정답' : '다시 연습해요';
    var detail = target + '  ·  ' + soundLabel(target);
    if (ch && !correct && !late) detail = '내 답 ' + korean(ch) + '  →  ' + detail;
    var passed = routine ? '  ✓ ' + tempo + ' BPM 통과' : '  ✓ 통과';
    message.textContent = detail + (correct ? (record[target].best >= tempo ? passed : '  ·  한 번 더 맞히면 통과') : '  ·  헷갈림에 추가');
    $('speedTime').textContent = late ? '3초' : ((limit - remaining) / 1000).toFixed(2) + '초';
    $('speedCount').textContent = (finished ? '결과 ' : '') + correctCount + ' / ' + trials + ' 정답';
    if (routine) {
      routine.total[step]++;
      if (correct) routine.right[step]++;
      if (routine.seen.indexOf(target) < 0) routine.seen.push(target);
      if (step === 2) routine.reviewed[target] = (routine.reviewed[target] || 0) + 1;
      $('speedCount').textContent = routine.right[step] + ' / ' + routine.total[step] + ' 정답';
      action.hidden = true;
      adaptTempo(correct, limit - remaining);
      nextAt = routine.ms + (correct ? 1080 : 1900);
      saveRoutine();
      if (late) pause();
      return;
    }
    action.textContent = finished ? (mode === 'weak' && !weak.length ? '전체 가나 확인' : '한 번 더') : '다음 문제';
    action.focus({preventScroll:true});
  }
  function initCheck() {
    if (!deck.length) {
      $('pacePlan').textContent = '다음 줄을 보며 박자에 맞춰 읽어요';
      $('paceDaily').hidden = true;
      $('paceModes').hidden = $('speedRecord').hidden = true;
      return;
    }
    updateRecord();
    $('paceLines').onclick = function () { switchMode('lines'); };
    $('paceAssess').onclick = function () { switchMode('all'); };
    $('paceWords').onclick = function () { switchMode('words'); };
    $('wordWeak').onclick = function () { wordFilter = 'weak'; checkIntro(); };
    $('wordAuto').onclick = function () { wordFilter = ''; checkIntro(); };
    $('paceWeak').onclick = function () { switchMode('weak'); };
    action.onclick = startCheck;
    $('speedSkip').onclick = function () { grade(''); };
    document.addEventListener('keydown', function (e) {
      if (checkPhase !== 'answer' || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      if (/^[1-4]$/.test(e.key) && answers.children[e.key - 1]) {
        e.preventDefault();
        answers.children[e.key - 1].click();
      }
    });
  }
  /* 오늘의 속독은 자유 연습의 재생기와 채점을 공유한다. 진행 시간은 화면을 보는 동안만 센다. */
  var routineKey = 'jlpt.pace.routine.v1', daysKey = 'jlpt.pace.days.v1';
  var routine, free, running, routineFrame, previous, nextAt, step, lastSecond;
  var bounds = [0, 300000, 480000, 600000];
  var parts = $('routineSteps').children;
  function timeText(ms) {
    var seconds = Math.ceil(ms / 1000);
    return Math.floor(seconds / 60) + ':' + ('0' + seconds % 60).slice(-2);
  }
  function practiced(day) {
    return (lsGet(daysKey, []) || []).indexOf(day) >= 0;
  }
  function due(ch) {
    var item = record[ch];
    return item && item.missed && item.missed < (routine ? routine.day : todayKey());
  }
  function routineHome() {
    if (!deck.length) return;
    var last = lsGet(routineKey, null);
    updateRecord(dailySpeeds(last, false));
    var count = deck.filter(due).length + words.report().due.length;
    var label = '오늘의 속독 10분';
    var plan = count ? '지난 복습 ' + count + '개 · 오늘 다시 확인해요' : '줄 읽기 5분 · 속도 확인 3분 · 복습 2분';
    if (last && last.day === todayKey()) {
      var complete = last.ms >= bounds[3];
      label = complete ? '오늘 결과 보기' : '속독 이어하기';
      plan = complete ? '오늘의 속독 10분 완료' :
        '오늘의 속독 · ' + timeText(bounds[3] - last.ms) + ' 남음';
    }
    $('paceDaily').textContent = label;
    $('pacePlan').textContent = plan;
  }
  function saveRoutine() {
    if (step === 0) {
      routine.song = song.selectedIndex;
      routine.row = group * 4 + line;
    }
    lsSet(routineKey, routine);
  }
  function leave() {
    pause();
    if (!routine) return;
    song.value = free.song;
    tempo = free.tempo;
    flow.checked = free.flow;
    script = free.script;
    routine = null;
    $('pace').removeAttribute('data-routine');
    $('routineHead').hidden = $('routineResult').hidden = true;
    switchMode('lines');
  }
  function openRoutine() {
    var day = todayKey(), last = lsGet(routineKey, null);
    if (last && (!sets[last.song] || !(last.row >= 0 && last.row < 12) ||
        !(last.ms >= 0 && last.ms <= bounds[3]) || !last.total || !last.right || !last.seen || !last.reviewed)) last = null;
    free = { song:song.value, flow:flow.checked, script:script, tempo:tempo };
    var speeds = dailySpeeds(last, last && last.day === day);
    routine = last && last.day === day ? last : {
      day:day, ms:0, song:last ? (last.song + 1) % sets.length : 0, row:0, lines:0,
      total:[0,0,0], right:[0,0,0], seen:[], reviewed:{}
    };
    routine.lastWord = routine.lastWord || [0,0,0];
    routine.wordTotal = routine.wordTotal || [0,0,0];
    routine.wordRight = routine.wordRight || [0,0,0];
    routine.speeds = speeds;
    ['tempo','startTempo','ceiling','samples','hints'].forEach(function (key) { delete routine[key]; });
    updateRecord();
    $('pace').dataset.routine = 'active';
    $('routineHead').hidden = false;
    flow.checked = true;
    script = 'mix';
    song.selectedIndex = routine.song;
    group = Math.floor(routine.row / 4);
    prepare();
    line = routine.row % 4;
    showLine();
    step = -1;
    resumeRoutine();
  }
  function paintRoutine() {
    var over = step === 3;
    $('routineClock').textContent = over ? '10분 완료' : timeText(bounds[3] - routine.ms) + ' 남음';
    $('routinePause').hidden = over || step === 0;
    $('routinePause').textContent = running ? '일시정지' : '계속하기';
    for (var i = 0; i < 3; i++) {
      parts[i].classList.toggle('past', step > i);
      if (step === i) parts[i].setAttribute('aria-current', 'step');
      else parts[i].removeAttribute('aria-current');
      parts[i].querySelector('progress').value = Math.max(0, routine.ms - bounds[i]) / 1000;
    }
    var note = '';
    if (!over) {
      if (wordQuestion && running) note = '낱말 조합 · 3초를 넘겨 맞히면 복습해요.';
      else if (routine.showUntil > routine.ms) note = routine.change;
      else if (!running) note = '시간이 멈췄어요. 준비되면 이어서 하세요.';
      else if (step === 0) note = sets[song.value].title + '  ·  모르는 글자를 누르면 발음이 보여요.';
      else if (step === 1) note = '세 칸을 읽고 가린 칸의 발음을 고르세요.';
      else note = weak.length ? '헷갈린 소리의 위치를 찾으세요.' : '오늘 읽은 글자를 복습해요.';
    }
    if ($('routineNote').textContent !== note) $('routineNote').textContent = note;
    $('routineNote').hidden = over;
  }
  function reviewTarget(fresh) {
    // 어제 틀렸다가 통과한 글자도 새 글자보다 먼저 한 번 더 묻는다.
    var overdue = deck.filter(due);
    if (overdue.length) {
      overdue.sort(function (a, b) { return record[a].missed.localeCompare(record[b].missed); });
      return overdue[0];
    }
    if (step !== 2) return null;
    var trouble = deck.filter(function (ch) { return record[ch] && record[ch].missed === routine.day; });
    var first = trouble.filter(function (ch) { return !routine.reviewed[ch]; });
    var pool = first.length ? first : weak;
    if (!pool.length) {
      // 모두 맞혔다면 오늘 연습한 글자를 섞되, 헷갈렸던 글자는 조금 더 자주 복습한다.
      pool = routine.seen.concat(trouble, trouble);
    }
    if (!pool.length) return null;
    var others = pool.filter(fresh);
    if (others.length) pool = others;
    else if (pool.length > 1 && pool.some(function (ch) { return ch !== target; })) {
      pool = pool.filter(function (ch) { return ch !== target; });
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function endRoutine() {
    running = false;
    keepAwake(false);
    pauseContent();
    var days = lsGet(daysKey, []) || [];
    if (days.indexOf(routine.day) < 0) lsSet(daysKey, days.concat(routine.day).slice(-7));
    $('pace').dataset.routine = 'done';
    $('routineResult').hidden = false;
    $('routineLines').textContent = routine.lines + '줄';
    var h = routine.speeds.h, k = routine.speeds.k;
    $('routineHira').textContent = h.startTempo + ' → ' + h.tempo;
    $('routineKata').textContent = k.startTempo + ' → ' + k.tempo;
    $('routineScore').textContent = routine.right[1] + ' / ' + routine.total[1];
    $('routineReview').textContent = routine.right[2] + ' / ' + routine.total[2];
    var again = deck.filter(function (ch) { return record[ch] && record[ch].missed; });
    var wordCount = routine.wordTotal[1] + routine.wordTotal[2], tomorrow = words.report().tomorrow.length;
    $('routineWordResult').hidden = !wordCount;
    $('routineWordResult').textContent = '낱말 조합  ' + (routine.wordRight[1] + routine.wordRight[2]) + ' / ' + wordCount + ' 정답';
    $('routineTomorrow').textContent = again.length || tomorrow ? '다음 복습 · 글자 ' + again.length + '개 · 낱말 ' + tomorrow + '개' : '내일은 새 글로 시작해요.';
    $('routineKana').textContent = again.join('  ');
    $('routineDone').focus({preventScroll:true});
  }
  function beginStep(index) {
    if (index === 2 && step === 1) scripts.forEach(function (id) { routine.speeds[id].samples = []; });
    step = index;
    $('stage').scrollTop = 0;
    if (step === 0) {
      start();
    } else if (step === 3) {
      endRoutine();
    } else {
      switchMode(step === 1 ? 'all' : 'weak');
      checkPhase = 'intro';
      checkControls(false);
      action.hidden = true;
      flash.textContent = '';
      timer.value = 0;
      $('speedCount').textContent = step === 1 ? '속도 확인' : '헷갈림 복습';
      $('speedTime').textContent = step === 1 ? '3분' : '2분';
      prompt.textContent = step === 1 ? '어떤 소리였나요?' : '몇 번째 소리였나요?';
      message.textContent = step === 1 ? '세 칸이 사라지면 한 칸의 발음을 고르세요.' : '물어본 소리가 있던 자리를 고르세요.';
      nextAt = routine.ms + 2600;
    }
    saveRoutine();
    paintRoutine();
  }
  function resumeRoutine() {
    if (routine.day !== todayKey()) { goHome(); return; }
    running = true;
    previous = performance.now();
    lastSecond = -1;
    beginStep(routine.ms >= bounds[3] ? 3 : routine.ms >= bounds[2] ? 2 : routine.ms >= bounds[1] ? 1 : 0);
    if (running) {
      keepAwake(true);
      routineFrame = requestAnimationFrame(runRoutine);
    }
  }
  function runRoutine(time) {
    if (!running) return;
    // 절전이나 장시간 화면 정지 후 건너뛴 시간으로 학습을 완료하지 않는다.
    if (document.hidden || time - previous > 2000) { pause(); return; }
    routine.ms = Math.min(bounds[3], routine.ms + Math.max(0, time - previous));
    previous = time;
    if (routine.ms >= bounds[step + 1]) {
      if (step === 0) saveRoutine();
      beginStep(step + 1);
      if (!running) return;
    }
    var second = Math.floor(routine.ms / 1000);
    if (second !== lastSecond) {
      if (routine.day !== todayKey()) { goHome(); return; }
      lastSecond = second;
      paintRoutine();
      if (second % 5 === 0) saveRoutine();
    }
    if (step && routine.ms >= nextAt && (checkPhase === 'intro' || checkPhase === 'feedback')) {
      // 새 문제에 답할 시간이 모두 남아 있을 때만 시작한다.
      var slowest = Math.min(routine.speeds.h.tempo, routine.speeds.k.tempo);
      if (bounds[step + 1] - routine.ms >= 90000 / slowest + limit + 300) startCheck();
    }
    routineFrame = requestAnimationFrame(runRoutine);
  }
  function toggleRoutine() {
    if (running) pause();
    else resumeRoutine();
  }
  $('routinePause').onclick = toggleRoutine;
  $('routineHome').onclick = goHome;
  $('routineFree').onclick = function () { open(false); $('stage').scrollTop = 0; };

  initCheck();
  refreshProgress();
  return { open: open, pause: pause, leave: leave, home: routineHome, practiced: practiced };
};
