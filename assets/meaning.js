/* 한국어 답안은 카드에 적힌 뜻과 그 뜻의 허용 표현 전체를 비교한다. */
(function () {
  'use strict';
  var aliases = {
    '毎朝':['아침마다','매일 아침마다','날마다 아침','매일 아침에'], '毎晩':['밤마다','날마다 밤','매일 저녁','저녁마다'],
    '毎日':['하루하루','날마다'], '毎週':['일주일마다'], '毎月':['달마다','한 달마다'],
    '黒':['검은색','검정색','까만색'], '白':['흰색','하얀색','백색'], '赤':['빨간색','빨강','적색'],
    '青':['파란색','파랑','청색'], '黒い':['검은','까만','까맣다'], '白い':['하얀','흰'],
    '問題':['물음','문젯거리'], '台所':['부엌','주방'], '花瓶':['화병'], '勉強':['공부','학습하다'],
    'きれい':['이쁘다','아름답다','깔끔하다'], '綺麗':['이쁘다','아름답다','깔끔하다'],
    '易しい':['쉬운','간단한'], '難しい':['어려운','난해하다'], '近く':['가까운 곳','가까운 데'],
    '少し':['조금','약간','좀'], 'とても':['아주','정말','무척'], '静か':['조용한','고요한'],
    'いつも':['늘','언제나'], '時々':['이따금','가끔씩','종종'], '並ぶ':['줄서다','줄지어 서다'],
    '美味しい':['맛나다'], 'おいしい':['맛나다'], 'たくさん':['많이','잔뜩'], '大学':['대학','대학교'],
    '今朝':['오늘 아침에'], '起きる':['잠에서 깨다','잠을 깨다'],
    '写真':['사진'], '男の子':['남자애','사내아이'], '女の子':['여자애','여자아이'],
    '子供':['아이','어린아이','어린이'], '名前':['성명'], '今年':['금년'], '去年':['지난해','작년'],
    '来年':['다음 해','내년'], '昨日':['어저께'], '明日':['내일'], '全部':['전부','모두','다'],
    '使う':['사용하다'], '始める':['시작하다'], '終わる':['끝나다','종료되다']
  };
  // 사전형에서 바로 알 수 없는 불규칙 활용. 같은 철자라도 뜻이 다르면 카드의 다른 뜻을 보지 않는다.
  var informal = {
    '걷다':'걸어','듣다':'들어','돕다':'도와','덥다':'더워','춥다':'추워','맵다':'매워','쉽다':'쉬워',
    '어렵다':'어려워','아름답다':'아름다워','가볍다':'가벼워','무겁다':'무거워','귀엽다':'귀여워',
    '고맙다':'고마워','가깝다':'가까워','즐겁다':'즐거워','새롭다':'새로워','두껍다':'두꺼워',
    '하얗다':'하얘','빨갛다':'빨개','까맣다':'까매','파랗다':'파래','그렇다':'그래','모르다':'몰라',
    '부르다':'불러','빠르다':'빨라','다르다':'달라','오르다':'올라','고르다':'골라','예쁘다':'예뻐',
    '이쁘다':'이뻐','기쁘다':'기뻐','슬프다':'슬퍼','아프다':'아파','바쁘다':'바빠','배고프다':'배고파',
    '나쁘다':'나빠','크다':'커','끄다':'꺼','쓰다':'써','치르다':'치러','모으다':'모아','낫다':'나아'
  };
  function compact(s) { return s.normalize('NFKC').trim().toLowerCase().replace(/[.!?。！？]+$/g, '').replace(/\s+/g, ''); }
  function matches(raw, gloss, pos) {
    var base = compact(gloss);
    if (raw === base) return true;
    if (!base) return false;
    if (raw === base + '요' || raw === base + '입니다' || raw === base + '이에요' || raw === base + '예요') return true;
    var predicate = gloss.endsWith('다') && (/동사|형용사/.test(pos) || /하다$|되다$|있다$|없다$/.test(gloss));
    if (!predicate) return false;
    var tail = gloss.trim().split(/\s+/).pop(), prefix = base.slice(0, -tail.length);
    var stem = tail.slice(0, -1), code = stem.charCodeAt(stem.length - 1) - 0xac00;
    if (code < 0 || code > 11171) return false;
    var coda = code % 28, vowel = Math.floor(code / 28) % 21;
    var formal = coda && coda !== 8 ? stem + '습니다' : stem.slice(0, -1) + String.fromCharCode(0xac00 + code - coda + 17) + '니다';
    if (raw === prefix + formal) return true;
    if (/동사/.test(pos) && !/형용사/.test(pos)) {
      var verb = coda === 8 ? stem.slice(0,-1) + String.fromCharCode(0xac00 + code - 8) : stem;
      if (raw === prefix + verb + '는것' || raw === prefix + verb + '는거') return true;
    }
    var casual = informal[tail];
    if (!casual) {
      if (stem.endsWith('하')) casual = stem.slice(0,-1) + '해';
      else if (stem.endsWith('되')) casual = stem.slice(0,-1) + '돼';
      else if (coda) casual = stem + (vowel === 0 || vowel === 8 ? '아' : '어');
      else if (vowel === 20 || vowel === 8 || vowel === 13) {
        var to = vowel === 20 ? 6 : vowel === 8 ? 9 : 14;
        casual = stem.slice(0,-1) + String.fromCharCode(0xac00 + code + (to - vowel) * 28);
      } else if ([0,1,4,5,6].indexOf(vowel) >= 0) casual = stem;
      else return false;
    }
    return raw === prefix + casual || raw === prefix + casual + '요';
  }
  window.matchesKoreanMeaning = function (w, value) {
    var raw = compact(value);
    if (!raw) return false;
    var senses = (w.ko || []).concat(aliases[w.w] || []);
    if (w.w === '一月' && w.k === 'ひとつき') senses.push('1개월', '한 개월');
    return senses.some(function (gloss) {
      var short = gloss.replace(/\([^()]*\)/g, '').trim();
      var full = gloss.replace(/[()]/g, '');
      return [gloss, short, full].some(function (g) {
        return matches(raw, g, w.p || '') || matches(raw, g.replace(/([가-힣])[을를] (?=\S+다$)/, '$1 '), w.p || '');
      });
    });
  };
})();
