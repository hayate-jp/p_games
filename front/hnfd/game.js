(() => {
  'use strict';
  GaTracker.init({
    gameName: 'hanafuda',
    config: {
      page_title: 'AIサポート付き花札（こいこい）',
      page_path: '/front/hnfd/index.html'
    },
    defaultParams: {
      game_name: 'hanafuda',
      language: I18N.getLang()
    }
  });
})();

(() => {
  'use strict';

  // =========================================================================
  // 0. 多言語ヘルパー ＆ 静的UI辞書
  // =========================================================================
  const L = (ja, en) => I18N.tr(ja, en);

  const HNFD_DICT = {
    ja: {
      _pageTitle: 'AIサポート付き花札（こいこい） | ブラウザゲームコレクション',
      _metaDesc: 'リアルタイムAI最善手＆こいこい判断サポート付き！昔ながらの48枚絵柄で楽しむ花札『こいこい』をPC・スマホで無料プレイ。',
      title: '花札 こいこい',
      title_badge: 'AI戦術サポート',
      btn_guide: '📖 役・ルール',
      btn_new: '🔄 新規対局',
      you: 'あなた',
      oya: '親',
      koikoi_active: 'こいこい中',
      pts_unit: '文',
      cpu_zone_title: '🤖 CPU の手札・獲得札',
      cancel_select: '選び直す',
      deck_label: '山札',
      player_cap_title: '🌸 あなたの獲得札',
      player_hand_title: '✋ あなたの手札',
      hand_hint: '緑枠＝場で取れる札',
      ai_panel_title: '✨ AI戦術サポート',
      ai_toggle: '推奨表示',
      ai_mode_label: '方針:',
      mode_balanced: '総合バランス（AI最善手）',
      mode_yaku: '高得点・役づくり重視',
      mode_defense: '相手妨害・防御重視',
      mode_quick: '堅実・早あがり重視',
      btn_ai_auto: '🤖 AIに1手任せる',
      btn_ai_refresh: '🔍 理由を再分析',
      yaku_panel_title: '🏆 成立役 ＆ リーチ状況',
      settings_title: '⚙️ 対局設定',
      cpu_level_lbl: 'CPUの強さ',
      lv_easy: '初級（入門）',
      lv_normal: '中級（標準）',
      lv_hard: '上級（達人）',
      rounds_lbl: '対局の長さ',
      rounds_3: '3ヶ月戦（3局）',
      rounds_6: '6ヶ月戦（6局）',
      rounds_12: '12ヶ月戦（12局）',
      log_title: '📜 進行ログ',
      btn_agari: '🏆 あがり（確定）',
      btn_koikoi: '🔥 こいこい（続行）',
      guide_title: '花札「こいこい」役一覧と遊び方',
      guide_intro: '① 手札から1枚選び、場の同じ月（数字）の札と合わせて獲得します（合う札がなければ場に出します）。<br />② 続けて山札から1枚めくり、同じく場の同月札と合わせます。<br />③ 役が揃ったら<strong>「あがり」</strong>で点数獲得、または<strong>「こいこい」</strong>で続行して高得点を狙います（7文以上で2倍、相手がこいこい中ならさらに2倍）。<br />④ <strong>AI戦術サポート</strong>をONにすると、青い光枠と解説で最善手・こいこい判断をリアルタイム案内します。',
      guide_rows: `
        <div class="guide-row"><div><strong>五光</strong><small>光札5枚すべて（松・桜・芒・柳・桐）</small></div><span class="pts">10文</span></div>
        <div class="guide-row"><div><strong>四光 / 雨四光</strong><small>光札4枚（柳に小野道風を含まない / 含む）</small></div><span class="pts">8文 / 7文</span></div>
        <div class="guide-row"><div><strong>三光</strong><small>柳以外の光札3枚</small></div><span class="pts">5文</span></div>
        <div class="guide-row"><div><strong>猪鹿蝶</strong><small>萩に猪・紅葉に鹿・牡丹に蝶（＋追加タネ1枚ごと+1文）</small></div><span class="pts">5文〜</span></div>
        <div class="guide-row"><div><strong>赤短 / 青短</strong><small>松・梅・桜の赤短3枚 / 牡丹・菊・紅葉の青短3枚（両方揃うと10文〜）</small></div><span class="pts">5文〜</span></div>
        <div class="guide-row"><div><strong>花見で一杯 / 月見で一杯</strong><small>桜に幕＋菊に盃 / 芒に月＋菊に盃</small></div><span class="pts">各5文</span></div>
        <div class="guide-row"><div><strong>タネ / タン</strong><small>タネ札5枚以上 / 短冊札5枚以上（1枚追加ごと+1文）</small></div><span class="pts">1文〜</span></div>
        <div class="guide-row"><div><strong>カス</strong><small>カス札10枚以上（1枚追加ごと+1文・菊に盃はカス兼用）</small></div><span class="pts">1文〜</span></div>
        <div class="guide-row"><div><strong>手四 / くっつき（手役）</strong><small>配札時に同月4枚 / 2枚×4組が揃うと即勝利</small></div><span class="pts">6文</span></div>
      `,
      close_btn: '閉じる'
    },
    en: {
      _pageTitle: 'Hanafuda Koi-Koi with AI Support | Browser Game Collection',
      _metaDesc: 'Play traditional 48-card Japanese Hanafuda Koi-Koi free in your browser with real-time AI move hints, Koi-Koi decision advice, and authentic card animations.',
      title: 'Hanafuda Koi-Koi',
      title_badge: 'AI Advisor',
      btn_guide: '📖 Yaku & Rules',
      btn_new: '🔄 New Match',
      you: 'You',
      oya: 'Dealer',
      koikoi_active: 'Koi-Koi!',
      pts_unit: 'pts',
      cpu_zone_title: '🤖 CPU Hand & Captures',
      cancel_select: 'Reselect',
      deck_label: 'Deck',
      player_cap_title: '🌸 Your Captures',
      player_hand_title: '✋ Your Hand',
      hand_hint: 'Green glow = Matches field',
      ai_panel_title: '✨ AI Tactical Support',
      ai_toggle: 'Hints',
      ai_mode_label: 'Style:',
      mode_balanced: 'Balanced (Best Move)',
      mode_yaku: 'High-Scoring Yaku',
      mode_defense: 'Defense & Block CPU',
      mode_quick: 'Quick & Safe Win',
      btn_ai_auto: '🤖 Let AI Play 1 Turn',
      btn_ai_refresh: '🔍 Re-analyze',
      yaku_panel_title: '🏆 Yaku & One-Away Radar',
      settings_title: '⚙️ Match Settings',
      cpu_level_lbl: 'CPU Strength',
      lv_easy: 'Easy (Novice)',
      lv_normal: 'Normal (Standard)',
      lv_hard: 'Hard (Master)',
      rounds_lbl: 'Match Length',
      rounds_3: '3 Months (3 Rounds)',
      rounds_6: '6 Months (6 Rounds)',
      rounds_12: '12 Months (12 Rounds)',
      log_title: '📜 Play Log',
      btn_agari: '🏆 Stop & Win (Agari)',
      btn_koikoi: '🔥 Koi-Koi (Continue)',
      guide_title: 'Hanafuda Koi-Koi — Rules & Yaku Guide',
      guide_intro: '1. Pick a card from your hand to match a field card of the same month (1–12). If none match, discard it to the field.<br />2. Automatically flip the top card from the deck and match it with the field the same way.<br />3. Once you form a scoring combination (<strong>Yaku</strong>), choose <strong>Stop &amp; Win</strong> to score, or declare <strong>Koi-Koi</strong> to continue for more points (7+ pts = ×2, beating opponent\'s Koi-Koi = ×2).<br />4. Turn on <strong>AI Tactical Support</strong> for real-time move highlights and Koi-Koi decision analysis.',
      guide_rows: `
        <div class="guide-row"><div><strong>Five Brights (Goko)</strong><small>All 5 Bright cards (Pine, Cherry, Pampas, Willow, Paulownia)</small></div><span class="pts">10 pts</span></div>
        <div class="guide-row"><div><strong>Four Brights / Rainy Four Brights</strong><small>4 Brights without / with Willow (Ono no Michikaze)</small></div><span class="pts">8 / 7 pts</span></div>
        <div class="guide-row"><div><strong>Three Brights (Sanko)</strong><small>3 non-Willow Bright cards</small></div><span class="pts">5 pts</span></div>
        <div class="guide-row"><div><strong>Boar-Deer-Butterfly</strong><small>Clover Boar + Maple Deer + Peony Butterflies (+1 per extra Animal)</small></div><span class="pts">5+ pts</span></div>
        <div class="guide-row"><div><strong>Red / Blue Ribbons</strong><small>3 Poetry Red Ribbons / 3 Blue Ribbons (Both together = 10+ pts)</small></div><span class="pts">5+ pts</span></div>
        <div class="guide-row"><div><strong>Flower / Moon Viewing</strong><small>Cherry Curtain + Sake Cup / Pampas Moon + Sake Cup</small></div><span class="pts">5 pts each</span></div>
        <div class="guide-row"><div><strong>Animals / Ribbons</strong><small>5+ Animal cards / 5+ Ribbon cards (+1 per extra card)</small></div><span class="pts">1+ pts</span></div>
        <div class="guide-row"><div><strong>Chaff (Kasu)</strong><small>10+ Chaff cards (+1 per extra • Sake Cup also counts as Chaff)</small></div><span class="pts">1+ pts</span></div>
        <div class="guide-row"><div><strong>Lucky Hand (Teshi / Kuttsuki)</strong><small>4 of the same month or 4 pairs in opening hand = instant win</small></div><span class="pts">6 pts</span></div>
      `,
      close_btn: 'Close'
    }
  };

  const CARD_NAMES_EN = {
    '01_h': 'Pine & Crane', '01_t': 'Pine Red Ribbon', '01_k1': 'Pine Chaff 1', '01_k2': 'Pine Chaff 2',
    '02_a': 'Plum & Warbler', '02_t': 'Plum Red Ribbon', '02_k1': 'Plum Chaff 1', '02_k2': 'Plum Chaff 2',
    '03_h': 'Cherry & Curtain', '03_t': 'Cherry Red Ribbon', '03_k1': 'Cherry Chaff 1', '03_k2': 'Cherry Chaff 2',
    '04_a': 'Wisteria & Cuckoo', '04_t': 'Wisteria Ribbon', '04_k1': 'Wisteria Chaff 1', '04_k2': 'Wisteria Chaff 2',
    '05_a': 'Iris & Bridge', '05_t': 'Iris Ribbon', '05_k1': 'Iris Chaff 1', '05_k2': 'Iris Chaff 2',
    '06_a': 'Peony & Butterflies', '06_t': 'Peony Blue Ribbon', '06_k1': 'Peony Chaff 1', '06_k2': 'Peony Chaff 2',
    '07_a': 'Clover & Boar', '07_t': 'Clover Ribbon', '07_k1': 'Clover Chaff 1', '07_k2': 'Clover Chaff 2',
    '08_h': 'Pampas & Moon', '08_a': 'Pampas & Geese', '08_k1': 'Pampas Chaff 1', '08_k2': 'Pampas Chaff 2',
    '09_a': 'Chrysanthemum & Sake', '09_t': 'Chrysanthemum Blue Ribbon', '09_k1': 'Chrysanthemum Chaff 1', '09_k2': 'Chrysanthemum Chaff 2',
    '10_a': 'Maple & Deer', '10_t': 'Maple Blue Ribbon', '10_k1': 'Maple Chaff 1', '10_k2': 'Maple Chaff 2',
    '11_h': 'Willow & Rain Man', '11_a': 'Willow & Swallow', '11_t': 'Willow Ribbon', '11_k1': 'Willow Lightning',
    '12_h': 'Paulownia & Phoenix', '12_k1': 'Paulownia Chaff 1', '12_k2': 'Paulownia Chaff 2', '12_k3': 'Paulownia Chaff 3'
  };

  const MONTH_NAMES_EN = [
    '', 'Pine', 'Plum', 'Cherry', 'Wisteria', 'Iris', 'Peony',
    'Clover', 'Pampas', 'Chrysanthemum', 'Maple', 'Willow', 'Paulownia'
  ];

  function cardName(c) {
    return I18N.isEn() ? (CARD_NAMES_EN[c.id] || c.name) : c.name;
  }

  function monthLabel(m) {
    return I18N.isEn() ? `Month ${m} (${MONTH_NAMES_EN[m]})` : `${m}月(${MONTH_NAMES[m]})`;
  }

  function typeLabel(t) {
    if (!I18N.isEn()) return TYPE_LABELS[t];
    return { hikari: 'Bright', tane: 'Animal', tan: 'Ribbon', kasu: 'Chaff' }[t] || t;
  }

  function typeShortBadge(t) {
    if (!I18N.isEn()) return TYPE_LABELS[t];
    return { hikari: 'BR', tane: 'AN', tan: 'RB', kasu: 'CH' }[t] || t;
  }

  function ptsText(n) {
    return I18N.isEn() ? `${n} pts` : `${n}文`;
  }

  // =========================================================================
  // 1. 花札 48枚マスターデータ ＆ SVGイラスト生成
  // =========================================================================
  const MONTH_NAMES = [
    '', '松', '梅', '桜', '藤', '菖蒲', '牡丹',
    '萩', '芒', '菊', '紅葉', '柳', '桐'
  ];

  const TYPE_LABELS = {
    hikari: '光',
    tane: 'タネ',
    tan: '短',
    kasu: 'カス'
  };

  // 48枚定義（id, month, name, type, subTags）
  const DECK_MASTER = [
    // 1月: 松
    { id: '01_h', month: 1, name: '松に鶴',       type: 'hikari', tags: ['hikari', 'dry_hikari'] },
    { id: '01_t', month: 1, name: '松に赤短',     type: 'tan',    tags: ['tan', 'akatan'] },
    { id: '01_k1',month: 1, name: '松のカス①',   type: 'kasu',   tags: ['kasu'] },
    { id: '01_k2',month: 1, name: '松のカス②',   type: 'kasu',   tags: ['kasu'] },
    // 2月: 梅
    { id: '02_a', month: 2, name: '梅に鴬',       type: 'tane',   tags: ['tane'] },
    { id: '02_t', month: 2, name: '梅に赤短',     type: 'tan',    tags: ['tan', 'akatan'] },
    { id: '02_k1',month: 2, name: '梅のカス①',   type: 'kasu',   tags: ['kasu'] },
    { id: '02_k2',month: 2, name: '梅のカス②',   type: 'kasu',   tags: ['kasu'] },
    // 3月: 桜
    { id: '03_h', month: 3, name: '桜に幕',       type: 'hikari', tags: ['hikari', 'dry_hikari', 'sakura'] },
    { id: '03_t', month: 3, name: '桜に赤短',     type: 'tan',    tags: ['tan', 'akatan'] },
    { id: '03_k1',month: 3, name: '桜のカス①',   type: 'kasu',   tags: ['kasu'] },
    { id: '03_k2',month: 3, name: '桜のカス②',   type: 'kasu',   tags: ['kasu'] },
    // 4月: 藤
    { id: '04_a', month: 4, name: '藤に不如帰',   type: 'tane',   tags: ['tane'] },
    { id: '04_t', month: 4, name: '藤に短冊',     type: 'tan',    tags: ['tan'] },
    { id: '04_k1',month: 4, name: '藤のカス①',   type: 'kasu',   tags: ['kasu'] },
    { id: '04_k2',month: 4, name: '藤のカス②',   type: 'kasu',   tags: ['kasu'] },
    // 5月: 菖蒲
    { id: '05_a', month: 5, name: '菖蒲に八橋',   type: 'tane',   tags: ['tane'] },
    { id: '05_t', month: 5, name: '菖蒲に短冊',   type: 'tan',    tags: ['tan'] },
    { id: '05_k1',month: 5, name: '菖蒲のカス①', type: 'kasu',   tags: ['kasu'] },
    { id: '05_k2',month: 5, name: '菖蒲のカス②', type: 'kasu',   tags: ['kasu'] },
    // 6月: 牡丹
    { id: '06_a', month: 6, name: '牡丹に蝶',     type: 'tane',   tags: ['tane', 'inoshikacho'] },
    { id: '06_t', month: 6, name: '牡丹に青短',   type: 'tan',    tags: ['tan', 'aotan'] },
    { id: '06_k1',month: 6, name: '牡丹のカス①', type: 'kasu',   tags: ['kasu'] },
    { id: '06_k2',month: 6, name: '牡丹のカス②', type: 'kasu',   tags: ['kasu'] },
    // 7月: 萩
    { id: '07_a', month: 7, name: '萩に猪',       type: 'tane',   tags: ['tane', 'inoshikacho'] },
    { id: '07_t', month: 7, name: '萩に短冊',     type: 'tan',    tags: ['tan'] },
    { id: '07_k1',month: 7, name: '萩のカス①',   type: 'kasu',   tags: ['kasu'] },
    { id: '07_k2',month: 7, name: '萩のカス②',   type: 'kasu',   tags: ['kasu'] },
    // 8月: 芒
    { id: '08_h', month: 8, name: '芒に月',       type: 'hikari', tags: ['hikari', 'dry_hikari', 'tsuki'] },
    { id: '08_a', month: 8, name: '芒に雁',       type: 'tane',   tags: ['tane'] },
    { id: '08_k1',month: 8, name: '芒のカス①',   type: 'kasu',   tags: ['kasu'] },
    { id: '08_k2',month: 8, name: '芒のカス②',   type: 'kasu',   tags: ['kasu'] },
    // 9月: 菊
    { id: '09_a', month: 9, name: '菊に盃',       type: 'tane',   tags: ['tane', 'sake', 'kasu'] },
    { id: '09_t', month: 9, name: '菊に青短',     type: 'tan',    tags: ['tan', 'aotan'] },
    { id: '09_k1',month: 9, name: '菊のカス①',   type: 'kasu',   tags: ['kasu'] },
    { id: '09_k2',month: 9, name: '菊のカス②',   type: 'kasu',   tags: ['kasu'] },
    // 10月: 紅葉
    { id: '10_a', month: 10, name: '紅葉に鹿',     type: 'tane',   tags: ['tane', 'inoshikacho'] },
    { id: '10_t', month: 10, name: '紅葉に青短',   type: 'tan',    tags: ['tan', 'aotan'] },
    { id: '10_k1',month: 10, name: '紅葉のカス①', type: 'kasu',   tags: ['kasu'] },
    { id: '10_k2',month: 10, name: '紅葉のカス②', type: 'kasu',   tags: ['kasu'] },
    // 11月: 柳
    { id: '11_h', month: 11, name: '柳に小野道風', type: 'hikari', tags: ['hikari', 'rain'] },
    { id: '11_a', month: 11, name: '柳に燕',       type: 'tane',   tags: ['tane'] },
    { id: '11_t', month: 11, name: '柳に短冊',     type: 'tan',    tags: ['tan'] },
    { id: '11_k1',month: 11, name: '柳に雷(カス)', type: 'kasu',   tags: ['kasu'] },
    // 12月: 桐
    { id: '12_h', month: 12, name: '桐に鳳凰',     type: 'hikari', tags: ['hikari', 'dry_hikari'] },
    { id: '12_k1',month: 12, name: '桐のカス①',   type: 'kasu',   tags: ['kasu'] },
    { id: '12_k2',month: 12, name: '桐のカス②',   type: 'kasu',   tags: ['kasu'] },
    { id: '12_k3',month: 12, name: '桐のカス③',   type: 'kasu',   tags: ['kasu'] }
  ];

  const CARD_BY_ID = Object.fromEntries(DECK_MASTER.map(c => [c.id, c]));

  // 各札の昔ながらの伝統花札（早見表準拠・白地×漆黒×朱赤）SVGアートワークをキャッシュ生成
  const svgCache = {};

  // しなった伝統短冊（赤短・青短・無地赤短）
  function svgCurvedTanzaku(x, y, dir, kind) {
    const isBlue = kind === 'aotan';
    const isAkatan = kind === 'akatan';
    const fill = isBlue ? '#2e284e' : '#e02424';
    const curve = dir < 0
      ? 'M-13,-46 C-10,-14 -16,18 -24,44 L2,49 C10,20 15,-12 12,-46 Z'
      : 'M-12,-46 C-15,-12 -10,20 -2,49 L24,44 C16,18 10,-14 13,-46 Z';
    const innerCurve = dir < 0
      ? 'M-10,-43 C-7,-14 -13,17 -20,41 L0,45 C7,19 12,-12 9,-43 Z'
      : 'M-9,-43 C-12,-12 -7,19 0,45 L20,41 C13,17 7,-14 10,-43 Z';
    const tx = dir < 0 ? -5 : 5;
    const textMarkup = isAkatan
      ? `<g fill="#111111" stroke="#111111" stroke-width="0.35" font-family="serif" font-size="11.5" font-weight="900" text-anchor="middle">
           <text x="${tx * 0.2}" y="-22">あ</text>
           <text x="${tx * 0.5}" y="-7">か</text>
           <text x="${tx * 0.8}" y="8">よ</text>
           <text x="${tx * 1.15}" y="22">ろ</text>
           <text x="${tx * 1.5}" y="35">し</text>
         </g>`
      : isBlue
        ? `<path d="${dir < 0 ? 'M-8,-32 Q1,-29 8,-32 M-15,28 Q-6,32 2,30' : 'M-8,-32 Q-1,-29 8,-32 M-2,30 Q6,32 15,28'}" fill="none" stroke="#818cf8" stroke-width="1.3" opacity="0.5"/>`
        : '';
    return `
      <g transform="translate(${x},${y})">
        <path d="${curve}" fill="#f7f7f5" stroke="#111111" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="${innerCurve}" fill="${fill}"/>
        ${textMarkup}
      </g>
    `;
  }

  // 細かい墨点（伝統花札の砂子・霞点描）
  function svgSpeckles(seed) {
    let out = '';
    for (let i = 0; i < 24; i++) {
      const px = ((i * 37 + seed * 19) % 90) + 5;
      const py = ((i * 53 + seed * 29) % 146) + 7;
      out += `<circle cx="${px}" cy="${py}" r="0.9" fill="#111111" opacity="0.55"/>`;
    }
    return `<g>${out}</g>`;
  }

  // 1月：松の尖った真っ黒な松葉山（早見表のシルエット準拠）
  function svgBlackPineMound(cx, baseY, w, h) {
    const xL = cx - w / 2;
    const xR = cx + w / 2;
    const topY = baseY - h;
    return `
      <g>
        <path d="M${xL} ${baseY} C${xL + w * 0.08} ${baseY - h * 0.52} ${cx - w * 0.24} ${topY + h * 0.14} ${cx} ${topY} C${cx + w * 0.24} ${topY + h * 0.14} ${xR - w * 0.08} ${baseY - h * 0.52} ${xR} ${baseY} Z" fill="#0d0f0d"/>
        <path d="M${cx - w * 0.24} ${baseY - h * 0.25} L${cx - w * 0.14} ${topY + h * 0.34} M${cx} ${baseY - h * 0.16} L${cx} ${topY + h * 0.18} M${cx + w * 0.22} ${baseY - h * 0.25} L${cx + w * 0.14} ${topY + h * 0.34}" stroke="#1c2e1c" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
      </g>
    `;
  }

  // 2月：真っ赤な5弁梅花（白抜き芯）
  function svgPlumFlower(cx, cy, r = 9.5) {
    let petals = '';
    for (let i = 0; i < 5; i++) {
      const ang = (i * 72 - 90) * Math.PI / 180;
      const px = (cx + Math.cos(ang) * r * 0.62).toFixed(1);
      const py = (cy + Math.sin(ang) * r * 0.62).toFixed(1);
      petals += `<circle cx="${px}" cy="${py}" r="${(r * 0.54).toFixed(1)}" fill="#e02424" stroke="#111111" stroke-width="1.2"/>`;
    }
    return `<g>${petals}<circle cx="${cx}" cy="${cy}" r="${(r * 0.34).toFixed(1)}" fill="#f7f7f5" stroke="#111111" stroke-width="0.9"/><circle cx="${cx}" cy="${cy}" r="${(r * 0.16).toFixed(1)}" fill="#111111"/></g>`;
  }

  // 3月：真っ赤×白の桜花（早見表の鮮やかな赤白桜準拠）
  function svgSakuraFlower(cx, cy, r = 11.5) {
    let petals = '';
    for (let i = 0; i < 5; i++) {
      const deg = i * 72 - 90;
      petals += `<path d="M0 0 C-3.6 -5 -4.6 -10.4 -1.3 -11.4 L0 -8.6 L1.3 -11.4 C4.6 -10.4 3.6 -5 0 0 Z" transform="translate(${cx},${cy}) rotate(${deg}) scale(${(r / 11).toFixed(2)})" fill="#e02424" stroke="#111111" stroke-width="1"/>`;
      petals += `<path d="M0 -1 C-1.8 -4.2 -2.2 -7.4 -0.6 -8 L0 -6.4 L0.6 -8 C2.2 -7.4 1.8 -4.2 0 -1 Z" transform="translate(${cx},${cy}) rotate(${deg}) scale(${(r / 11).toFixed(2)})" fill="#f7f7f5"/>`;
    }
    return `<g>${petals}<circle cx="${cx}" cy="${cy}" r="${(r * 0.24).toFixed(1)}" fill="#e02424" stroke="#111111" stroke-width="0.8"/></g>`;
  }

  // 4月：真っ黒な藤の垂れ房（白抜きアクセント）
  function svgBlackWisteria(x, topY, count) {
    let drops = `<line x1="${x}" y1="${topY - 8}" x2="${x}" y2="${topY + count * 10.5}" stroke="#111111" stroke-width="1.8"/>`;
    for (let i = 0; i < count; i++) {
      const cy = topY + i * 10.2;
      const rx = Math.max(2.6, 5.4 - i * 0.35);
      drops += `<ellipse cx="${x - 3.6}" cy="${cy}" rx="${rx.toFixed(1)}" ry="3.8" fill="#111111"/>`;
      drops += `<ellipse cx="${x + 3.6}" cy="${cy + 2.2}" rx="${rx.toFixed(1)}" ry="3.8" fill="#111111"/>`;
      drops += `<circle cx="${x - 3.6}" cy="${cy}" r="1.1" fill="#f7f7f5"/>`;
      drops += `<circle cx="${x + 3.6}" cy="${cy + 2.2}" r="1" fill="#f7f7f5"/>`;
    }
    return `<g>${drops}</g>`;
  }

  // 5月：濃い紫（白筋入り）の菖蒲花
  function svgIrisFlower(cx, cy, scale = 1) {
    return `
      <g transform="translate(${cx},${cy}) scale(${scale})">
        <path d="M0 -4 C-18 -14 -22 8 -6 14 C-16 20 -6 30 0 18 C6 30 16 20 6 14 C22 8 18 -14 0 -4 Z" fill="#2e2359" stroke="#111111" stroke-width="1.6"/>
        <path d="M-8 4 L0 10 L8 4 M0 -10 L0 12" fill="none" stroke="#f7f7f5" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="0" cy="6" r="2.6" fill="#eab308"/>
      </g>
    `;
  }

  // 6月：真っ赤な大輪牡丹（黒輪郭・重なり花弁）
  function svgPeonyFlower(cx, cy, r = 22) {
    return `
      <g transform="translate(${cx},${cy})">
        <circle cx="0" cy="0" r="${r}" fill="#dc2626" stroke="#111111" stroke-width="2.2"/>
        <path d="M${-r*0.72} ${-r*0.2} Q${-r*0.2} ${-r*0.85} ${r*0.25} ${-r*0.45} Q${r*0.78} ${-r*0.65} ${r*0.65} ${r*0.1} Q${r*0.75} ${r*0.65} ${r*0.1} ${r*0.65} Q${-r*0.58} ${r*0.75} ${-r*0.72} ${r*0.18} Z" fill="#ef4444" stroke="#111111" stroke-width="1.5"/>
        <path d="M${-r*0.42} ${-r*0.1} Q0 ${-r*0.48} ${r*0.38} ${-r*0.08} Q${r*0.35} ${r*0.38} 0 ${r*0.38} Q${-r*0.42} ${r*0.35} ${-r*0.42} ${-r*0.1} Z" fill="#b91c1c" stroke="#111111" stroke-width="1.2"/>
        <circle cx="0" cy="1" r="${(r * 0.18).toFixed(1)}" fill="#eab308" stroke="#111111" stroke-width="0.9"/>
      </g>
    `;
  }

  // 9月：赤×黄の菊花（早見表の赤黄大輪菊準拠）
  function svgChrysanthemum(cx, cy, r, outerCol, innerCol) {
    let petals = '';
    for (let i = 0; i < 14; i++) {
      const deg = i * (360 / 14);
      petals += `<ellipse cx="0" cy="${(-r * 0.64).toFixed(1)}" rx="${(r * 0.19).toFixed(1)}" ry="${(r * 0.44).toFixed(1)}" transform="translate(${cx},${cy}) rotate(${deg.toFixed(1)})" fill="${outerCol}" stroke="#111111" stroke-width="1"/>`;
    }
    for (let i = 0; i < 10; i++) {
      const deg = i * 36 + 15;
      petals += `<ellipse cx="0" cy="${(-r * 0.36).toFixed(1)}" rx="${(r * 0.15).toFixed(1)}" ry="${(r * 0.28).toFixed(1)}" transform="translate(${cx},${cy}) rotate(${deg})" fill="${innerCol}" stroke="#111111" stroke-width="0.8"/>`;
    }
    return `<g>${petals}<circle cx="${cx}" cy="${cy}" r="${(r * 0.22).toFixed(1)}" fill="#e02424" stroke="#111111" stroke-width="1"/></g>`;
  }

  // 10月：楓の葉（赤・黒・黄緑）
  function svgMapleLeaf(cx, cy, s = 1, rot = 0, fill = '#dc2626') {
    return `
      <g transform="translate(${cx},${cy}) rotate(${rot}) scale(${s})">
        <path d="M0 11 L0 4 L-12 8 L-6 1 L-16 -3 L-6 -4 L-10 -13 L-2 -8 L0 -17 L2 -8 L10 -13 L6 -4 L16 -3 L6 1 L12 8 L0 4 Z" fill="${fill}" stroke="#111111" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M0 4 L0 -11 M0 1 L-10 -3 M0 1 L10 -3" stroke="#f7f7f5" stroke-width="0.8" opacity="0.55"/>
      </g>
    `;
  }

  function buildCardSvg(card) {
    if (svgCache[card.id]) return svgCache[card.id];
    const id = card.id;
    const m = card.month;

    // 早見表準拠：基本はパキッとした白地（#f7f7f5）
    // 例外：8月光(芒に月)のみ赤空、11月カスのみ黒嵐地
    let bg = '#f7f7f5';
    if (id === '08_h') bg = '#d91e18';
    if (id === '11_k1') bg = '#111111';

    let art = '';

    switch (m) {
      // ──────────────── 1月：松（白地＋漆黒のとんがり松葉山） ────────────────
      case 1: {
        if (id === '01_h') {
          // 松に鶴：右上に赤い太陽、左〜中央に白い丹頂鶴、下に漆黒の松
          art += `
            <circle cx="84" cy="18" r="28" fill="#e02424"/>
            ${svgBlackPineMound(12, 162, 34, 86)}
            ${svgBlackPineMound(86, 162, 40, 114)}
            ${svgBlackPineMound(48, 162, 30, 32)}
            <!-- 白い丹頂鶴 -->
            <path d="M40 116 L36 154 M52 116 L58 154" stroke="#111111" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M22 92 C28 70 58 68 72 86 C78 96 68 118 46 118 C30 118 18 106 22 92 Z" fill="#f7f7f5" stroke="#111111" stroke-width="2.2"/>
            <path d="M52 84 L78 94 L66 116 L46 108 Z" fill="#111111"/>
            <path d="M32 86 C26 68 20 50 28 36 C33 28 40 32 36 42 C32 52 38 68 42 82 Z" fill="#f7f7f5" stroke="#111111" stroke-width="2.2"/>
            <circle cx="31" cy="34" r="6.5" fill="#f7f7f5" stroke="#111111" stroke-width="1.8"/>
            <path d="M27 29 Q32 25 36 30 Z" fill="#e02424"/>
            <circle cx="29" cy="33.5" r="1.4" fill="#111111"/>
            <path d="M25 34 L10 38 L25 38 Z" fill="#111111"/>
          `;
        } else if (id === '01_t') {
          // 松に赤短：下に黒い松葉山、左寄りにしなった「あかよろし」赤短
          art += svgSpeckles(1);
          art += `
            ${svgBlackPineMound(20, 162, 54, 88)}
            ${svgBlackPineMound(76, 162, 58, 128)}
            ${svgBlackPineMound(48, 162, 46, 72)}
            ${svgCurvedTanzaku(38, 76, 1, 'akatan')}
          `;
        } else if (id === '01_k1') {
          // 松のカス①：左右に大きく尖った黒い松の山
          art += `
            ${svgBlackPineMound(14, 162, 48, 128)}
            ${svgBlackPineMound(52, 162, 50, 74)}
            ${svgBlackPineMound(88, 162, 44, 100)}
          `;
        } else {
          // 松のカス②：右が大きく尖った黒い松の山
          art += `
            ${svgBlackPineMound(16, 162, 44, 96)}
            ${svgBlackPineMound(50, 162, 46, 68)}
            ${svgBlackPineMound(82, 162, 52, 134)}
          `;
        }
        break;
      }

      // ──────────────── 2月：梅（白地＋黒枝＋真っ赤な梅花） ────────────────
      case 2: {
        if (id === '02_a') {
          // 梅に鴬：黒枝と赤い梅花の中央に左向きの鮮やかな黄緑ウグイス
          art += `
            <path d="M-4 144 Q42 114 96 132 M64 122 Q82 70 98 18 M-4 32 Q34 18 68 4" fill="none" stroke="#111111" stroke-width="6.5" stroke-linecap="round"/>
            ${svgPlumFlower(16, 18, 10)}
            ${svgPlumFlower(76, 22, 10.5)}
            ${svgPlumFlower(86, 56, 9.5)}
            ${svgPlumFlower(20, 132, 10)}
            ${svgPlumFlower(58, 136, 10.5)}
            ${svgPlumFlower(86, 122, 9.5)}
            <!-- 左向きの黄緑ウグイス -->
            <g transform="translate(50,78)">
              <path d="M12 10 L36 30 L20 26 L4 16 Z" fill="#3f6212" stroke="#111111" stroke-width="1.8"/>
              <ellipse cx="2" cy="4" rx="22" ry="13" transform="rotate(-16)" fill="#84cc16" stroke="#111111" stroke-width="2.2"/>
              <path d="M-12 10 Q4 18 18 8" fill="#fef08a" opacity="0.8"/>
              <path d="M-4 -4 Q10 -4 18 6" fill="none" stroke="#365314" stroke-width="2.4"/>
              <circle cx="-17" cy="-8" r="10.5" fill="#84cc16" stroke="#111111" stroke-width="2"/>
              <circle cx="-20" cy="-10" r="2.2" fill="#111111"/>
              <path d="M-27 -9 L-39 -5 L-27 -3 Z" fill="#d97706" stroke="#111111" stroke-width="1.3"/>
              <path d="M-2 16 L-8 32 M6 15 L10 30" stroke="#111111" stroke-width="2.4" stroke-linecap="round"/>
            </g>
          `;
        } else if (id === '02_t') {
          // 梅に赤短：枝と赤梅に囲まれた「あかよろし」赤短
          art += svgSpeckles(2);
          art += `
            <path d="M-4 150 Q48 110 104 140 M84 130 Q74 68 96 10 M12 4 Q32 42 18 98" fill="none" stroke="#111111" stroke-width="5.5" stroke-linecap="round"/>
            ${svgPlumFlower(22, 22, 10)}
            ${svgPlumFlower(78, 24, 10.5)}
            ${svgPlumFlower(86, 66, 10)}
            ${svgPlumFlower(18, 128, 10.5)}
            ${svgPlumFlower(76, 134, 10)}
            ${svgPlumFlower(48, 146, 9.5)}
            ${svgCurvedTanzaku(42, 74, 1, 'akatan')}
          `;
        } else {
          // 梅のカス①②：白地に縦横へ伸びる黒枝と真っ赤な梅花
          const flip = id === '02_k2';
          art += `
            <g transform="${flip ? 'translate(100,0) scale(-1,1)' : ''}">
              <path d="M10 162 C16 116 28 74 14 14 M18 122 Q54 114 96 132 M22 86 Q56 70 86 38" fill="none" stroke="#111111" stroke-width="6.5" stroke-linecap="round"/>
              ${svgPlumFlower(24, 96, 11)}
              ${svgPlumFlower(48, 122, 11.5)}
              ${svgPlumFlower(78, 118, 11)}
              ${svgPlumFlower(36, 144, 10.5)}
              ${svgPlumFlower(74, 62, 10.5)}
              ${svgPlumFlower(18, 52, 10)}
              ${svgPlumFlower(86, 142, 9.5)}
            </g>
          `;
        }
        break;
      }

      // ──────────────── 3月：桜（白地＋真っ赤×白の桜花＋陣幕） ────────────────
      case 3: {
        if (id === '03_h') {
          // 桜に幕：上半分いっぱいの赤白桜、下半分に伝統陣幕（白→太黒帯→白細帯→朱赤）
          art += `
            <path d="M-4 34 Q46 50 104 20 M24 38 L12 86 M76 32 L88 84" fill="none" stroke="#111111" stroke-width="5"/>
            ${svgSakuraFlower(18, 22, 13.5)}
            ${svgSakuraFlower(50, 18, 14)}
            ${svgSakuraFlower(82, 24, 13.5)}
            ${svgSakuraFlower(32, 48, 13.5)}
            ${svgSakuraFlower(68, 46, 13.5)}
            ${svgSakuraFlower(16, 70, 12)}
            ${svgSakuraFlower(50, 68, 13)}
            ${svgSakuraFlower(84, 70, 12)}
            <!-- 陣幕 -->
            <path d="M0 92 Q50 104 100 92 L100 160 L0 160 Z" fill="#18181b"/>
            <path d="M0 94 Q50 106 100 94 L100 102 Q50 114 0 102 Z" fill="#f7f7f5"/>
            <path d="M0 102 Q50 114 100 102 L100 124 Q50 136 0 124 Z" fill="#1e293b"/>
            <path d="M0 124 Q50 136 100 124 L100 132 Q50 144 0 132 Z" fill="#64748b"/>
            <path d="M0 132 Q50 144 100 132 L100 160 L0 160 Z" fill="#e02424"/>
            <path d="M0 90 Q25 98 50 92 Q75 98 100 90" fill="none" stroke="#e02424" stroke-width="3.2"/>
            <path d="M0 102 Q50 114 100 102 M0 124 Q50 136 100 124 M0 132 Q50 144 100 132" fill="none" stroke="#111111" stroke-width="2"/>
          `;
        } else if (id === '03_t') {
          art += svgSpeckles(3);
          art += `
            <path d="M-4 30 Q48 48 104 22 M76 34 Q82 94 72 162" fill="none" stroke="#111111" stroke-width="5.5"/>
            ${svgSakuraFlower(22, 22, 13)}
            ${svgSakuraFlower(74, 24, 13.5)}
            ${svgSakuraFlower(82, 66, 13)}
            ${svgSakuraFlower(18, 92, 12.5)}
            ${svgSakuraFlower(76, 118, 13.5)}
            ${svgSakuraFlower(26, 142, 13)}
            ${svgCurvedTanzaku(46, 78, -1, 'akatan')}
          `;
        } else {
          // 桜のカス①②：太い黒枝と真っ赤×白の桜花が散り咲く構図
          const flip = id === '03_k2';
          art += `
            <g transform="${flip ? 'translate(100,0) scale(-1,1)' : ''}">
              <path d="M84 164 C80 116 74 74 88 18 M78 102 Q44 92 8 110 M80 62 Q48 42 18 24" fill="none" stroke="#111111" stroke-width="7.5" stroke-linecap="round"/>
              ${svgSakuraFlower(22, 26, 14)}
              ${svgSakuraFlower(56, 36, 13.5)}
              ${svgSakuraFlower(82, 46, 12.5)}
              ${svgSakuraFlower(28, 72, 14)}
              ${svgSakuraFlower(62, 86, 13.5)}
              ${svgSakuraFlower(22, 118, 14)}
              ${svgSakuraFlower(58, 136, 14)}
              ${svgSakuraFlower(84, 144, 12)}
            </g>
          `;
        }
        break;
      }

      // ──────────────── 4月：藤（白地＋真っ黒な垂れ藤房） ────────────────
      case 4: {
        if (id === '04_a') {
          // 藤に不如帰：黒い藤房＋上部に大きく羽を広げる赤茶のホトトギス
          art += `
            ${svgBlackWisteria(14, 12, 10)}
            ${svgBlackWisteria(36, 12, 11)}
            ${svgBlackWisteria(66, 12, 11)}
            ${svgBlackWisteria(88, 12, 9)}
            <!-- 大きく羽を広げた赤茶のホトトギス -->
            <g transform="translate(50,54)">
              <path d="M-8 -4 L-38 -24 L-12 6 Z" fill="#b44a2a" stroke="#111111" stroke-width="2"/>
              <path d="M6 -4 L42 -26 L18 10 Z" fill="#b44a2a" stroke="#111111" stroke-width="2"/>
              <path d="M-12 10 L-36 30 L-4 18 Z" fill="#8f361c" stroke="#111111" stroke-width="1.8"/>
              <ellipse cx="0" cy="4" rx="18" ry="9" transform="rotate(-14)" fill="#c95b36" stroke="#111111" stroke-width="2"/>
              <path d="M-10 4 Q2 10 12 4" fill="#f7f7f5"/>
              <circle cx="-18" cy="-4" r="7" fill="#b44a2a" stroke="#111111" stroke-width="1.8"/>
              <circle cx="-20" cy="-5" r="1.6" fill="#111111"/>
              <path d="M-24 -5 L-35 -2 L-24 0 Z" fill="#111111"/>
            </g>
          `;
        } else if (id === '04_t') {
          art += svgSpeckles(4);
          art += `
            ${svgBlackWisteria(14, 10, 12)}
            ${svgBlackWisteria(36, 10, 10)}
            ${svgBlackWisteria(68, 10, 12)}
            ${svgBlackWisteria(88, 10, 10)}
            ${svgCurvedTanzaku(48, 78, 1, 'plain')}
          `;
        } else {
          // 藤のカス①②：白地に5〜6筋の真っ黒な藤の垂れ房
          const shift = id === '04_k2' ? 4 : 0;
          art += `
            <path d="M0 0 H100 V10 Q50 16 0 10 Z" fill="#111111"/>
            ${svgBlackWisteria(12 + shift, 16, 10)}
            ${svgBlackWisteria(30 + shift, 14, 12)}
            ${svgBlackWisteria(50, 16, 13)}
            ${svgBlackWisteria(70 - shift, 14, 11)}
            ${svgBlackWisteria(88 - shift, 16, 9)}
          `;
        }
        break;
      }

      // ──────────────── 5月：菖蒲（白地＋真っ黒な剣葉＋濃紫の菖蒲花） ────────────────
      case 5: {
        const blades = `
          <path d="M6 162 L2 52 L18 162 Z M18 162 L24 34 L34 162 Z M38 162 L48 48 L52 162 Z M62 162 L74 38 L78 162 Z M80 162 L96 58 L98 162 Z" fill="#111111"/>
          <path d="M12 162 L14 68 L22 162 Z M52 162 L62 62 L66 162 Z" fill="#1f3b26"/>
        `;
        if (id === '05_a') {
          // 菖蒲に八橋：下部に黄色いジグザグ八橋＋水色の水辺、上に黒剣葉と濃紫の菖蒲
          art += blades;
          art += `
            ${svgIrisFlower(36, 62, 1.05)}
            ${svgIrisFlower(74, 52, 0.95)}
            <!-- 水辺と黄色い八橋 -->
            <path d="M0 124 Q50 116 100 124 L100 160 L0 160 Z" fill="#38bdf8"/>
            <polygon points="0,126 66,104 74,118 0,142" fill="#eab308" stroke="#111111" stroke-width="2.2"/>
            <polygon points="44,118 100,136 100,152 38,132" fill="#facc15" stroke="#111111" stroke-width="2.2"/>
            <line x1="22" y1="135" x2="22" y2="160" stroke="#111111" stroke-width="3.4"/>
            <line x1="64" y1="122" x2="64" y2="160" stroke="#111111" stroke-width="3.4"/>
          `;
        } else if (id === '05_t') {
          art += blades;
          art += `
            ${svgIrisFlower(26, 98, 0.95)}
            ${svgIrisFlower(76, 78, 0.92)}
            ${svgCurvedTanzaku(48, 66, 1, 'plain')}
          `;
        } else {
          const flip = id === '05_k2';
          art += `
            <g transform="${flip ? 'translate(100,0) scale(-1,1)' : ''}">
              ${blades}
              ${svgIrisFlower(34, 82, 1.08)}
              ${svgIrisFlower(74, 68, 0.96)}
            </g>
          `;
        }
        break;
      }

      // ──────────────── 6月：牡丹（白地＋真っ赤な大輪牡丹＋黒葉＋下の蝶） ────────────────
      case 6: {
        const blackLeaves = `
          <path d="M0 44 L22 24 L36 46 L58 20 L78 44 L100 28 L100 94 L0 94 Z" fill="#111111"/>
          <path d="M0 106 L24 90 L44 108 L68 88 L100 104 L100 160 L0 160 Z" fill="#111111"/>
        `;
        if (id === '06_a') {
          // 牡丹に蝶：早見表準拠＝上〜中央に真っ赤な大輪牡丹、下部に黄×赤×黒の蝶2羽！
          art += `
            <path d="M0 16 L24 0 L48 18 L76 0 L100 18 L100 102 L0 102 Z" fill="#111111"/>
            ${svgPeonyFlower(64, 52, 26)}
            ${svgPeonyFlower(26, 30, 18)}
            <!-- 画面下部の蝶2羽 -->
            <g transform="translate(30,126) rotate(-14)">
              <ellipse cx="-11" cy="-4" rx="13" ry="8.5" fill="#eab308" stroke="#111111" stroke-width="1.8"/>
              <ellipse cx="11" cy="-4" rx="13" ry="8.5" fill="#eab308" stroke="#111111" stroke-width="1.8"/>
              <ellipse cx="-8" cy="7" rx="8.5" ry="6" fill="#dc2626" stroke="#111111" stroke-width="1.5"/>
              <ellipse cx="8" cy="7" rx="8.5" ry="6" fill="#dc2626" stroke="#111111" stroke-width="1.5"/>
              <rect x="-2" y="-10" width="4" height="20" rx="2" fill="#111111"/>
            </g>
            <g transform="translate(72,138) rotate(12) scale(0.84)">
              <ellipse cx="-11" cy="-4" rx="13" ry="8.5" fill="#facc15" stroke="#111111" stroke-width="1.8"/>
              <ellipse cx="11" cy="-4" rx="13" ry="8.5" fill="#facc15" stroke="#111111" stroke-width="1.8"/>
              <ellipse cx="-8" cy="7" rx="8.5" ry="6" fill="#dc2626" stroke="#111111" stroke-width="1.5"/>
              <ellipse cx="8" cy="7" rx="8.5" ry="6" fill="#dc2626" stroke="#111111" stroke-width="1.5"/>
              <rect x="-2" y="-10" width="4" height="20" rx="2" fill="#111111"/>
            </g>
          `;
        } else if (id === '06_t') {
          art += blackLeaves;
          art += `
            ${svgPeonyFlower(74, 34, 21)}
            ${svgPeonyFlower(28, 128, 22)}
            ${svgPeonyFlower(76, 130, 18)}
            ${svgCurvedTanzaku(48, 80, -1, 'aotan')}
          `;
        } else {
          const flip = id === '06_k2';
          art += `
            <g transform="${flip ? 'translate(100,0) scale(-1,1)' : ''}">
              <path d="M0 64 L22 40 L44 64 L68 38 L100 62 L100 160 L0 160 Z" fill="#111111"/>
              ${svgPeonyFlower(36, 48, 23)}
              ${svgPeonyFlower(68, 114, 27)}
              ${svgPeonyFlower(24, 124, 20)}
            </g>
          `;
        }
        break;
      }

      // ──────────────── 7月：萩（白地＋赤と黒の小葉が茂る萩） ────────────────
      case 7: {
        const hagiSpray = (seedOffset = 0) => {
          let s = `
            <path d="M-4 66 Q44 26 98 54 M6 106 Q54 44 104 86 M18 158 Q48 92 84 18" fill="none" stroke="#111111" stroke-width="2.6"/>
          `;
          const leaves = [
            [14,22,'#e02424'],[28,16,'#111111'],[44,24,'#e02424'],[60,18,'#111111'],[78,24,'#e02424'],[90,34,'#111111'],
            [16,44,'#111111'],[32,38,'#e02424'],[48,44,'#111111'],[66,38,'#e02424'],[84,48,'#111111'],
            [12,66,'#e02424'],[28,62,'#111111'],[46,66,'#e02424'],[64,60,'#111111'],[82,70,'#e02424'],
            [20,88,'#111111'],[38,84,'#e02424'],[58,86,'#111111'],[76,92,'#e02424'],[90,104,'#111111'],
            [16,114,'#e02424'],[36,118,'#111111'],[68,118,'#e02424'],[84,126,'#111111'],
            [26,142,'#111111'],[52,140,'#e02424'],[78,146,'#111111']
          ];
          leaves.forEach(([lx, ly, col], idx) => {
            const c = (idx + seedOffset) % 2 === 0 ? col : (col === '#111111' ? '#e02424' : '#111111');
            s += `<ellipse cx="${lx}" cy="${ly}" rx="6.2" ry="3.2" transform="rotate(${idx % 2 === 0 ? -28 : 24} ${lx} ${ly})" fill="${c}"/>`;
          });
          return s;
        };

        if (id === '07_a') {
          // 萩に猪：上部に赤黒の萩、下部に左向きの茶色い猪（黒縞毛並み）
          art += hagiSpray(0).replace(/114|118|126|142|140|146/g, '58');
          art += `
            <g transform="translate(52,118)">
              <path d="M-24 14 L-30 34 M-10 16 L-14 34 M12 16 L16 34 M24 12 L32 32" stroke="#111111" stroke-width="5.2" stroke-linecap="round"/>
              <ellipse cx="4" cy="4" rx="34" ry="19" fill="#c26532" stroke="#111111" stroke-width="2.4"/>
              <path d="M-16 -10 L18 -4 M-20 -2 L24 4 M-16 6 L20 12" stroke="#111111" stroke-width="2" opacity="0.65"/>
              <path d="M-22 -8 L-45 4 L-39 16 L-18 16 Z" fill="#a84e22" stroke="#111111" stroke-width="2.2"/>
              <path d="M-38 12 Q-46 6 -44 0" fill="none" stroke="#f7f7f5" stroke-width="3.2" stroke-linecap="round"/>
              <circle cx="-28" cy="1" r="2.2" fill="#f7f7f5"/><circle cx="-28.5" cy="1" r="1.1" fill="#111111"/>
              <path d="M-20 -10 L-16 -19 L-10 -11 Z" fill="#111111"/>
            </g>
          `;
        } else if (id === '07_t') {
          art += svgSpeckles(7);
          art += hagiSpray(1);
          art += svgCurvedTanzaku(42, 76, -1, 'plain');
        } else {
          const flip = id === '07_k2';
          art += `<g transform="${flip ? 'translate(100,0) scale(-1,1)' : ''}">${hagiSpray(flip ? 1 : 0)}</g>`;
        }
        break;
      }

      // ──────────────── 8月：芒（坊主） ※早見表準拠：光のみ赤空、種・カスは白地＋黒丸山！ ────────────────
      case 8: {
        if (id === '08_h') {
          // 芒に月：真っ赤な空＋くっきり黒縁の真っ白な満月＋黒い丸山
          art += `
            <path d="M-6 164 Q50 58 106 164 Z" fill="#0d0f0d"/>
            <circle cx="38" cy="44" r="25" fill="#f7f7f5" stroke="#111111" stroke-width="2"/>
          `;
        } else if (id === '08_a') {
          // 芒に雁：白地の上空を飛ぶ赤茶の3羽の雁＋黒い丸山
          art += `
            <path d="M-6 164 Q50 62 106 164 Z" fill="#0d0f0d"/>
            <g fill="#a84426" stroke="#111111" stroke-width="1.5" stroke-linejoin="round">
              <path d="M12 30 Q26 16 42 28 Q28 28 12 30 Z M24 22 L38 8 L33 25 Z"/>
              <path d="M44 48 Q60 32 78 44 Q62 45 44 48 Z M58 38 L74 22 L68 41 Z"/>
              <path d="M62 24 Q76 12 92 22 Q78 22 62 24 Z M74 16 L88 4 L83 19 Z"/>
            </g>
          `;
        } else if (id === '08_k1') {
          // 芒のカス①：白地＋左寄りに丸く盛り上がる黒い坊主山
          art += `
            <path d="M-8 164 Q42 54 108 164 Z" fill="#0d0f0d"/>
            <path d="M8 148 Q44 96 92 148" fill="none" stroke="#1d241d" stroke-width="2" opacity="0.65"/>
          `;
        } else {
          // 芒のカス②：白地＋右寄りに丸く盛り上がる黒い坊主山
          art += `
            <path d="M-8 164 Q58 58 108 164 Z" fill="#0d0f0d"/>
            <path d="M10 148 Q56 98 94 148" fill="none" stroke="#1d241d" stroke-width="2" opacity="0.65"/>
          `;
        }
        break;
      }

      // ──────────────── 9月：菊（白地＋赤×黄の大輪菊＋黒葉） ────────────────
      case 9: {
        const kikuLeaves = `
          <path d="M0 98 L20 80 L38 98 L62 78 L82 98 L100 84 L100 160 L0 160 Z" fill="#111111"/>
          <path d="M0 30 L26 18 L44 38 L74 16 L100 32 L100 66 L0 66 Z" fill="#111111" opacity="0.9"/>
        `;
        if (id === '09_a') {
          // 菊に盃：赤と黄の菊花＆黒葉＋中央〜右下の真っ赤な平盃（金の寿）
          art += `
            <path d="M0 44 L24 24 L52 46 L82 22 L100 44 L100 160 L0 160 Z" fill="#111111"/>
            ${svgChrysanthemum(28, 86, 22, '#eab308', '#e02424')}
            ${svgChrysanthemum(74, 34, 19, '#e02424', '#facc15')}
            ${svgChrysanthemum(28, 138, 18, '#e02424', '#facc15')}
            <!-- 真っ赤な平盃 -->
            <g transform="translate(64,104) rotate(12)">
              <ellipse cx="0" cy="0" rx="28" ry="17" fill="#e02424" stroke="#111111" stroke-width="2.2"/>
              <ellipse cx="0" cy="0" rx="21" ry="12" fill="#dc2626" stroke="#7f1d1d" stroke-width="1"/>
              <text x="0" y="6" text-anchor="middle" font-family="serif" font-size="18" font-weight="900" fill="#fde047">寿</text>
            </g>
          `;
        } else if (id === '09_t') {
          art += kikuLeaves;
          art += `
            ${svgChrysanthemum(24, 36, 18, '#e02424', '#facc15')}
            ${svgChrysanthemum(76, 44, 18, '#eab308', '#e02424')}
            ${svgChrysanthemum(74, 126, 20, '#e02424', '#facc15')}
            ${svgChrysanthemum(24, 134, 18, '#eab308', '#e02424')}
            ${svgCurvedTanzaku(48, 80, -1, 'aotan')}
          `;
        } else {
          const flip = id === '09_k2';
          art += `
            <g transform="${flip ? 'translate(100,0) scale(-1,1)' : ''}">
              <path d="M0 78 L22 58 L46 80 L72 56 L100 76 L100 160 L0 160 Z" fill="#111111"/>
              ${svgChrysanthemum(48, 30, 18, '#e02424', '#facc15')}
              ${svgChrysanthemum(34, 96, 24, '#eab308', '#e02424')}
              ${svgChrysanthemum(74, 118, 22, '#e02424', '#facc15')}
            </g>
          `;
        }
        break;
      }

      // ──────────────── 10月：紅葉（白地＋赤・黒・黄緑の楓葉） ────────────────
      case 10: {
        if (id === '10_a') {
          // 紅葉に鹿：上部に赤・黄の楓葉、下部に左頭で後ろを振り返る茶色の鹿
          art += `
            <path d="M-4 18 Q48 32 104 12" fill="none" stroke="#111111" stroke-width="4.5"/>
            ${svgMapleLeaf(22, 26, 1.15, -18, '#dc2626')}
            ${svgMapleLeaf(54, 20, 1.05, 12, '#eab308')}
            ${svgMapleLeaf(82, 34, 1.15, -8, '#dc2626')}
            ${svgMapleLeaf(76, 68, 1.0, 22, '#111111')}
            <!-- 茶色の鹿（振り返りポーズ・白斑点） -->
            <g transform="translate(46,118)">
              <path d="M-20 12 L-22 40 M-8 14 L-6 40 M14 14 L14 40 M24 12 L28 40" stroke="#92400e" stroke-width="4.4" stroke-linecap="round"/>
              <ellipse cx="4" cy="4" rx="28" ry="14" fill="#c27834" stroke="#111111" stroke-width="2.2"/>
              <circle cx="-6" cy="2" r="2.2" fill="#f7f7f5"/><circle cx="5" cy="0" r="2.2" fill="#f7f7f5"/>
              <circle cx="14" cy="5" r="2.2" fill="#f7f7f5"/><circle cx="0" cy="8" r="2" fill="#f7f7f5"/>
              <path d="M-18 -2 L-24 -28 L-10 -28 L-6 0 Z" fill="#c27834" stroke="#111111" stroke-width="2.2"/>
              <ellipse cx="-14" cy="-30" rx="11" ry="7.5" fill="#d97706" stroke="#111111" stroke-width="2"/>
              <circle cx="-18" cy="-31" r="1.6" fill="#111111"/>
              <path d="M-18 -36 L-24 -52 M-21 -44 L-30 -47 M-12 -36 L-8 -52 M-10 -44 L-1 -47" stroke="#111111" stroke-width="2.4" stroke-linecap="round"/>
            </g>
          `;
        } else if (id === '10_t') {
          art += svgSpeckles(10);
          art += `
            ${svgMapleLeaf(24, 24, 1.15, -16, '#dc2626')}
            ${svgMapleLeaf(78, 30, 1.1, 14, '#111111')}
            ${svgMapleLeaf(82, 82, 1.1, -20, '#dc2626')}
            ${svgMapleLeaf(22, 128, 1.15, 18, '#eab308')}
            ${svgMapleLeaf(74, 134, 1.15, -12, '#dc2626')}
            ${svgCurvedTanzaku(44, 78, 1, 'aotan')}
          `;
        } else {
          // 紅葉のカス①②：白地に赤・黒・黄緑の大きな楓葉が舞う構図
          const flip = id === '10_k2';
          art += `
            <g transform="${flip ? 'translate(100,0) scale(-1,1)' : ''}">
              ${svgMapleLeaf(22, 26, 1.25, -20, '#dc2626')}
              ${svgMapleLeaf(72, 24, 1.2, 18, '#111111')}
              ${svgMapleLeaf(32, 80, 1.25, 10, '#111111')}
              ${svgMapleLeaf(80, 76, 1.2, -16, '#dc2626')}
              ${svgMapleLeaf(26, 132, 1.25, -12, '#dc2626')}
              ${svgMapleLeaf(72, 128, 1.15, 22, '#84cc16')}
            </g>
          `;
        }
        break;
      }

      // ──────────────── 11月：柳（白地＋真っ黒な垂れ柳 / カスは黒渦×赤枠） ────────────────
      case 11: {
        if (id === '11_k1') {
          // 柳のカス（雷・鬼札）：早見表準拠＝真っ赤な枠柱（上下＋右寄り縦帯）に黒い渦巻き
          art += `
            <rect x="0" y="0" width="100" height="160" fill="#141414"/>
            <!-- 黒雲の渦模様 -->
            <path d="M12 36 Q34 20 52 40 T18 76 Q44 68 56 96 T16 132" fill="none" stroke="#2d2d2d" stroke-width="3"/>
            <circle cx="32" cy="78" r="20" fill="none" stroke="#2a2a2a" stroke-width="2.5"/>
            <circle cx="32" cy="78" r="10" fill="none" stroke="#2a2a2a" stroke-width="2"/>
            <!-- 太い赤い枠と右寄りの赤い柱（早見表の特徴的レイアウト） -->
            <path d="M0 0 H100 V24 Q74 28 62 24 V136 Q74 132 100 136 V160 H0 V138 Q30 144 52 136 V24 Q30 16 0 22 Z" fill="#b91c1c" stroke="#111111" stroke-width="2.2"/>
            <rect x="78" y="24" width="22" height="112" fill="#141414" stroke="#111111" stroke-width="2"/>
            <path d="M10 12 H90 M10 148 H90 M66 28 V132" stroke="#7f1d1d" stroke-width="2"/>
          `;
        } else {
          const blackWillow = `
            <path d="M0 0 H100 V16 Q50 4 0 16 Z" fill="#111111"/>
            <path d="M6 0 C4 48 16 96 28 158 L14 158 C4 102 -2 52 0 0 Z" fill="#111111"/>
            <path d="M94 0 C96 48 84 96 72 158 L86 158 C96 102 102 52 100 0 Z" fill="#111111"/>
            <path d="M22 4 Q16 42 26 84 M78 4 Q84 42 74 84" fill="none" stroke="#111111" stroke-width="3.2"/>
          `;
          if (id === '11_h') {
            // 柳に小野道風：黒柳＋中央に赤い衣装＆烏帽子の小野道風＋小川と蛙
            art += blackWillow;
            art += `
              <path d="M0 134 Q50 124 100 134 L100 160 L0 160 Z" fill="#1e3a8a"/>
              <!-- 蛙 -->
              <ellipse cx="24" cy="128" rx="8" ry="6" fill="#22c55e" stroke="#111111" stroke-width="1.6"/>
              <!-- 小野道風（烏帽子・白顔・赤い衣＆傘） -->
              <path d="M36 52 Q58 34 80 52 Z" fill="#111111"/>
              <circle cx="56" cy="64" r="8.5" fill="#f7f7f5" stroke="#111111" stroke-width="2"/>
              <path d="M38 128 L44 74 Q56 68 68 74 L74 128 Z" fill="#dc2626" stroke="#111111" stroke-width="2.2"/>
              <path d="M46 84 L66 84 L62 110 L50 110 Z" fill="#111111" opacity="0.25"/>
              <circle cx="56" cy="96" r="10" fill="#e02424" stroke="#111111" stroke-width="1.8"/>
            `;
          } else if (id === '11_a') {
            // 柳に燕：上から垂れる黒柳のアーチ＋赤＆緑アクセントの燕
            art += `
              <path d="M0 0 H100 V64 C82 28 66 20 50 18 C34 20 18 28 0 64 Z" fill="#111111"/>
              <path d="M6 20 C2 64 14 114 26 158 L12 158 C2 116 -2 66 0 20 Z" fill="#111111"/>
              <path d="M94 20 C98 64 86 114 74 158 L88 158 C98 116 102 66 100 20 Z" fill="#111111"/>
              <!-- 飛ぶ燕（赤＋緑の羽と二股尾） -->
              <g transform="translate(52,96) rotate(-18)">
                <path d="M-26 6 L28 24 L4 0 Z" fill="#e02424" stroke="#111111" stroke-width="1.6"/>
                <path d="M-22 -4 Q0 -18 28 -4 Q6 6 -16 10 Z" fill="#111111"/>
                <path d="M-6 -6 L-24 -26 L8 -8 Z" fill="#65a30d" stroke="#111111" stroke-width="1.6"/>
                <path d="M8 -4 Q20 -6 26 -1 Q16 5 8 2 Z" fill="#e02424"/>
                <path d="M-10 2 Q4 -2 12 4 Q2 8 -10 2 Z" fill="#f7f7f5"/>
              </g>
            `;
          } else {
            // 柳に短冊：黒柳＋中央にしなった無地赤短
            art += blackWillow;
            art += svgCurvedTanzaku(50, 78, 1, 'plain');
          }
        }
        break;
      }

      // ──────────────── 12月：桐（早見表準拠＝白地＋真っ黒な3枚桐葉＆3本花穂、カス①のみ下半分黄色！） ────────────────
      case 12: {
        if (id === '12_k1') {
          // 色桐：下半分が鮮やかな黄緑〜黄色（#d4d94b）
          art += `<rect x="0" y="96" width="100" height="64" fill="#d4d94b"/>`;
        }

        // 漆黒の3枚の大きな桐葉
        const kiriLeaves = `
          <path d="M4 114 C-4 92 14 74 34 88 C38 68 62 68 66 88 C86 74 104 92 96 114 C84 128 66 126 50 116 C34 126 16 128 4 114 Z" fill="#111111"/>
          <path d="M50 76 V116 M22 96 L50 112 M78 96 L50 112" stroke="#f7f7f5" stroke-width="1.4" opacity="0.45"/>
        `;

        if (id === '12_h') {
          // 桐に鳳凰：上部に赤×黒×白の華やかな鳳凰、下に真っ黒な桐葉
          art += `
            <rect x="0" y="0" width="100" height="84" fill="#1e293b"/>
            <path d="M0 10 Q46 -4 96 24 L82 64 Q44 48 0 68 Z" fill="#d91e18"/>
            <path d="M12 18 Q48 10 82 32 M8 34 Q44 26 78 46" fill="none" stroke="#111111" stroke-width="2.4"/>
            <!-- 鳳凰の白黒の胴体・首・翼 -->
            <g transform="translate(52,66)">
              <path d="M-28 10 Q-12 -14 14 -16 Q32 -14 34 6 Q12 16 -28 10 Z" fill="#f7f7f5" stroke="#111111" stroke-width="2.2"/>
              <path d="M-6 -10 Q8 -24 22 -14 L12 6 L-10 4 Z" fill="#111111"/>
              <circle cx="-12" cy="-14" r="8" fill="#f7f7f5" stroke="#111111" stroke-width="2"/>
              <path d="M-18 -16 L-28 -12 L-18 -10 Z" fill="#eab308" stroke="#111111" stroke-width="1"/>
              <path d="M-12 -22 L-6 -32 L-2 -20" fill="#e02424" stroke="#111111" stroke-width="1.2"/>
              <circle cx="-14" cy="-15" r="1.6" fill="#111111"/>
            </g>
            <g transform="translate(0,40)">${kiriLeaves}</g>
          `;
        } else {
          // 桐のカス①②③：真っ黒な3枚桐葉＋真っ黒な3本花穂（12_k1は下半分黄地）
          const yOff = id === '12_k1' ? 0 : 12;
          const stalks = [
            { x: 50, top: 18 + yOff, n: 5 },
            { x: 26, top: 38 + yOff, n: 4 },
            { x: 74, top: 38 + yOff, n: 4 }
          ];
          for (const st of stalks) {
            art += `<line x1="${st.x}" y1="${st.top}" x2="${st.x}" y2="${86 + yOff}" stroke="#111111" stroke-width="2.4"/>`;
            for (let i = 0; i < st.n; i++) {
              const cy = st.top + i * 10.5;
              art += `<circle cx="${st.x}" cy="${cy}" r="5.2" fill="#111111"/>`;
              art += `<circle cx="${st.x - 1}" cy="${cy - 1}" r="1.4" fill="#f7f7f5"/>`;
            }
          }
          art += `<g transform="translate(0,${yOff})">${kiriLeaves}</g>`;
        }
        break;
      }
    }

    const svg = `<svg viewBox="0 0 100 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="100" height="160" fill="${bg}"/>
      ${art}
    </svg>`;
    svgCache[card.id] = svg;
    return svg;
  }

  // =========================================================================
  // 2. 役判定 ＆ リーチ検出エンジン
  // =========================================================================
  function evaluateYaku(cards) {
    const hikari = cards.filter(c => c.type === 'hikari');
    const hasRain = hikari.some(c => c.id === '11_h');
    const dryHikari = hikari.filter(c => c.id !== '11_h');
    const tane = cards.filter(c => c.type === 'tane');
    const tan = cards.filter(c => c.type === 'tan');
    // 菊に盃(09_a)はタネ兼カス扱い
    const kasu = cards.filter(c => c.tags.includes('kasu'));

    const ids = new Set(cards.map(c => c.id));
    const yakus = [];

    // 光系（上位のみ採用）
    if (hikari.length === 5) {
      yakus.push({ key: 'goko', name: L('五光', 'Five Brights'), points: 10 });
    } else if (dryHikari.length === 4) {
      yakus.push({ key: 'shiko', name: L('四光', 'Four Brights'), points: 8 });
    } else if (hikari.length === 4 && hasRain) {
      yakus.push({ key: 'ameshiko', name: L('雨四光', 'Rainy Four Brights'), points: 7 });
    } else if (dryHikari.length === 3) {
      yakus.push({ key: 'sanko', name: L('三光', 'Three Brights'), points: 5 });
    }

    // 猪鹿蝶
    const hasInoShikaCho = ids.has('06_a') && ids.has('07_a') && ids.has('10_a');
    if (hasInoShikaCho) {
      const bonus = Math.max(0, tane.length - 3);
      const baseName = L('猪鹿蝶', 'Boar-Deer-Butterfly');
      yakus.push({ key: 'inoshikacho', name: bonus > 0 ? `${baseName} (+${bonus})` : baseName, points: 5 + bonus });
    }

    // 赤短・青短
    const hasAkatan = ids.has('01_t') && ids.has('02_t') && ids.has('03_t');
    const hasAotan  = ids.has('06_t') && ids.has('09_t') && ids.has('10_t');
    if (hasAkatan && hasAotan) {
      const bonus = Math.max(0, tan.length - 6);
      const baseName = L('赤短・青短', 'Red & Blue Ribbons');
      yakus.push({ key: 'akao', name: bonus > 0 ? `${baseName} (+${bonus})` : baseName, points: 10 + bonus });
    } else {
      if (hasAkatan) {
        const bonus = Math.max(0, tan.length - 3);
        const baseName = L('赤短', 'Red Ribbons');
        yakus.push({ key: 'akatan', name: bonus > 0 ? `${baseName} (+${bonus})` : baseName, points: 5 + bonus });
      }
      if (hasAotan) {
        const bonus = Math.max(0, tan.length - 3);
        const baseName = L('青短', 'Blue Ribbons');
        yakus.push({ key: 'aotan', name: bonus > 0 ? `${baseName} (+${bonus})` : baseName, points: 5 + bonus });
      }
    }

    // 花見で一杯・月見で一杯
    if (ids.has('03_h') && ids.has('09_a')) {
      yakus.push({ key: 'hanami', name: L('花見で一杯', 'Flower Viewing'), points: 5 });
    }
    if (ids.has('08_h') && ids.has('09_a')) {
      yakus.push({ key: 'tsukimi', name: L('月見で一杯', 'Moon Viewing'), points: 5 });
    }

    // タネ（5枚〜）
    if (tane.length >= 5) {
      const pts = tane.length - 4;
      yakus.push({ key: 'tane', name: L(`タネ (${tane.length}枚)`, `Animals (${tane.length})`), points: pts });
    }

    // タン（5枚〜）
    if (tan.length >= 5) {
      const pts = tan.length - 4;
      yakus.push({ key: 'tan', name: L(`タン (${tan.length}枚)`, `Ribbons (${tan.length})`), points: pts });
    }

    // カス（10枚〜）
    if (kasu.length >= 10) {
      const pts = kasu.length - 9;
      yakus.push({ key: 'kasu', name: L(`カス (${kasu.length}枚)`, `Chaff (${kasu.length})`), points: pts });
    }

    const totalPoints = yakus.reduce((sum, y) => sum + y.points, 0);
    return { yakus, totalPoints };
  }

  // あと1枚で成立するリーチ役を抽出（相手がすでに持っているキー札は除外）
  function detectReaches(cards, opponentCaptured) {
    const ownIds = new Set(cards.map(c => c.id));
    const oppIds = new Set((opponentCaptured || []).map(c => c.id));
    const reaches = [];

    const hikari = cards.filter(c => c.type === 'hikari');
    const dryHikari = hikari.filter(c => c.id !== '11_h');
    const taneCount = cards.filter(c => c.type === 'tane').length;
    const tanCount = cards.filter(c => c.type === 'tan').length;
    const kasuCount = cards.filter(c => c.tags.includes('kasu')).length;

    // 三光・四光リーチ
    const dryAll = ['01_h', '03_h', '08_h', '12_h'];
    const missingDry = dryAll.filter(id => !ownIds.has(id) && !oppIds.has(id));
    if (dryHikari.length === 2 && missingDry.length >= 1) {
      reaches.push({ name: L('三光', 'Three Brights'), points: 5, neededIds: missingDry, desc: L('残り光札1枚', 'Needs 1 more Bright') });
    } else if (dryHikari.length === 3 && missingDry.length >= 1) {
      reaches.push({ name: L('四光', 'Four Brights'), points: 8, neededIds: missingDry, desc: L('残り光札1枚', 'Needs 1 more Bright') });
    }

    // 猪鹿蝶
    const isc = ['06_a', '07_a', '10_a'];
    const iscMiss = isc.filter(id => !ownIds.has(id));
    if (iscMiss.length === 1 && !oppIds.has(iscMiss[0])) {
      const nm = cardName(CARD_BY_ID[iscMiss[0]]);
      reaches.push({ name: L('猪鹿蝶', 'Boar-Deer-Butterfly'), points: 5, neededIds: iscMiss, desc: L(`あと「${nm}」`, `Needs ${nm}`) });
    }

    // 赤短
    const aka = ['01_t', '02_t', '03_t'];
    const akaMiss = aka.filter(id => !ownIds.has(id));
    if (akaMiss.length === 1 && !oppIds.has(akaMiss[0])) {
      const nm = cardName(CARD_BY_ID[akaMiss[0]]);
      reaches.push({ name: L('赤短', 'Red Ribbons'), points: 5, neededIds: akaMiss, desc: L(`あと「${nm}」`, `Needs ${nm}`) });
    }

    // 青短
    const ao = ['06_t', '09_t', '10_t'];
    const aoMiss = ao.filter(id => !ownIds.has(id));
    if (aoMiss.length === 1 && !oppIds.has(aoMiss[0])) {
      const nm = cardName(CARD_BY_ID[aoMiss[0]]);
      reaches.push({ name: L('青短', 'Blue Ribbons'), points: 5, neededIds: aoMiss, desc: L(`あと「${nm}」`, `Needs ${nm}`) });
    }

    // 花見酒
    if (ownIds.has('03_h') && !ownIds.has('09_a') && !oppIds.has('09_a')) {
      reaches.push({ name: L('花見で一杯', 'Flower Viewing'), points: 5, neededIds: ['09_a'], desc: L('あと「菊に盃」', 'Needs Sake Cup') });
    } else if (ownIds.has('09_a') && !ownIds.has('03_h') && !oppIds.has('03_h')) {
      reaches.push({ name: L('花見で一杯', 'Flower Viewing'), points: 5, neededIds: ['03_h'], desc: L('あと「桜に幕」', 'Needs Cherry & Curtain') });
    }

    // 月見酒
    if (ownIds.has('08_h') && !ownIds.has('09_a') && !oppIds.has('09_a')) {
      reaches.push({ name: L('月見で一杯', 'Moon Viewing'), points: 5, neededIds: ['09_a'], desc: L('あと「菊に盃」', 'Needs Sake Cup') });
    } else if (ownIds.has('09_a') && !ownIds.has('08_h') && !oppIds.has('08_h')) {
      reaches.push({ name: L('月見で一杯', 'Moon Viewing'), points: 5, neededIds: ['08_h'], desc: L('あと「芒に月」', 'Needs Pampas & Moon') });
    }

    // タネ・タン・カスリーチ
    if (taneCount === 4) {
      reaches.push({ name: L('タネ', 'Animals'), points: 1, neededIds: [], neededType: 'tane', desc: L('タネ札あと1枚', 'Needs 1 more Animal') });
    }
    if (tanCount === 4) {
      reaches.push({ name: L('タン', 'Ribbons'), points: 1, neededIds: [], neededType: 'tan', desc: L('短冊あと1枚', 'Needs 1 more Ribbon') });
    }
    if (kasuCount === 9) {
      reaches.push({ name: L('カス', 'Chaff'), points: 1, neededIds: [], neededType: 'kasu', desc: L('カス札あと1枚', 'Needs 1 more Chaff') });
    }

    return reaches;
  }

  // 手役判定（手四・くっつき）
  function checkHandYaku(hand) {
    const counts = {};
    for (const c of hand) {
      counts[c.month] = (counts[c.month] || 0) + 1;
    }
    const vals = Object.values(counts);
    if (vals.includes(4)) {
      return { name: L('手四（同月4枚）', 'Teshi (Four of a Kind)'), points: 6 };
    }
    if (vals.length === 4 && vals.every(v => v === 2)) {
      return { name: L('くっつき（2枚×4組）', 'Kuttsuki (Four Pairs)'), points: 6 };
    }
    return null;
  }

  // =========================================================================
  // 3. 和風 Web Audio 効果音エンジン
  // =========================================================================
  class SoundFX {
    constructor() {
      this.controller =
        window.PAudioUI && typeof window.PAudioUI.createSoundManager === 'function'
          ? window.PAudioUI.createSoundManager({ gameId: 'hnfd' })
          : null;
      this._fallbackCtx = null;
      this._fallbackEnabled = true;
    }
    get enabled() {
      return this.controller ? this.controller.isEnabled() : this._fallbackEnabled;
    }
    set enabled(val) {
      const next = Boolean(val);
      if (this.controller) this.controller.setEnabled(next);
      else this._fallbackEnabled = next;
    }
    ensure() {
      if (this.controller) return this.controller.unlock();
      if (!this._fallbackEnabled) return null;
      try {
        if (!this._fallbackCtx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) this._fallbackCtx = new AC();
        }
        if (this._fallbackCtx && this._fallbackCtx.state === 'suspended') {
          this._fallbackCtx.resume().catch(() => {});
        }
        return this._fallbackCtx;
      } catch (_err) {
        return null;
      }
    }
    tone(freq, dur, type = 'triangle', vol = 0.08, endFreq = null, delay = 0) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }
    // 花札をパチッと打つ音
    cardSnap() {
      this.tone(420, 0.045, 'triangle', 0.09, 150);
      this.tone(920, 0.025, 'square', 0.035, 320, 0.006);
    }
    // 合わせ成功の心地よい打音
    cardMatch() {
      this.tone(520, 0.06, 'triangle', 0.09, 220);
      this.tone(784, 0.08, 'sine', 0.06, 880, 0.03);
    }
    // 役成立の和風チャイム（ヨナ抜き音階）
    yakuChime() {
      [523.25, 587.33, 783.99, 1046.5].forEach((f, i) => {
        this.tone(f, 0.22, 'triangle', 0.08, null, i * 0.075);
      });
    }
    koikoiCall() {
      this.tone(440, 0.12, 'sawtooth', 0.06, 660);
      this.tone(660, 0.16, 'triangle', 0.075, 880, 0.08);
    }
    winFanfare() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        this.tone(f, 0.24, 'triangle', 0.085, null, i * 0.08);
      });
    }
    loseTone() {
      [440, 392, 329.6, 261.6].forEach((f, i) => {
        this.tone(f, 0.2, 'sine', 0.065, null, i * 0.09);
      });
    }
  }

  const sfx = new SoundFX();

  // =========================================================================
  // 4. AI 評価 ＆ サポート解説エンジン
  // =========================================================================
  function getModeWeights(mode) {
    switch (mode) {
      case 'yaku':
        return { yakuNow: 1.5, highVal: 1.45, reach: 1.4, defense: 0.75, quick: 0.75 };
      case 'defense':
        return { yakuNow: 1.0, highVal: 0.9,  reach: 0.95, defense: 1.75, quick: 0.95 };
      case 'quick':
        return { yakuNow: 1.4, highVal: 0.85, reach: 1.35, defense: 0.9,  quick: 1.55 };
      default: // balanced
        return { yakuNow: 1.25, highVal: 1.15, reach: 1.2, defense: 1.15, quick: 1.05 };
    }
  }

  function cardBaseValue(card, weights) {
    let val = 1.5;
    if (card.type === 'hikari') val = 11.5 * weights.highVal;
    else if (card.id === '09_a') val = 11.0 * weights.highVal; // 菊に盃は最強クラス
    else if (card.tags.includes('inoshikacho')) val = 7.2 * weights.highVal;
    else if (card.tags.includes('akatan') || card.tags.includes('aotan')) val = 6.8 * weights.highVal;
    else if (card.type === 'tane') val = 4.6 * weights.quick;
    else if (card.type === 'tan')  val = 4.4 * weights.quick;
    else val = 1.8 * weights.quick;
    return val;
  }

  // ある札の集合を獲得した場合の戦術価値を評価
  function evaluateAcquisition(gainedCards, ownCaptured, oppCaptured, mode) {
    const w = getModeWeights(mode);
    const before = evaluateYaku(ownCaptured);
    const afterCards = ownCaptured.concat(gainedCards);
    const after = evaluateYaku(afterCards);
    const oppReaches = detectReaches(oppCaptured, ownCaptured);
    const ownReachesBefore = detectReaches(ownCaptured, oppCaptured);
    const ownReachesAfter = detectReaches(afterCards, oppCaptured);

    let score = 0;
    const reasons = [];
    const tags = [];

    // 1) 即座に役成立／点数アップ
    const ptsGain = after.totalPoints - before.totalPoints;
    if (ptsGain > 0) {
      score += (26 + ptsGain * 8) * w.yakuNow;
      const newNames = after.yakus
        .filter(y => !before.yakus.some(b => b.key === y.key && b.points === y.points))
        .map(y => y.name);
      reasons.push(L(
        `「${newNames.join('・')}」が成立し、+${ptsGain}文アップします`,
        `Completes ${newNames.join(', ')} for +${ptsGain} pts`
      ));
      tags.push({ text: L(`役成立 +${ptsGain}文`, `Yaku +${ptsGain} pts`), cls: 'good' });
    }

    // 2) 相手リーチ妨害（カット）
    for (const r of oppReaches) {
      const cuts = gainedCards.some(c =>
        (r.neededIds && r.neededIds.includes(c.id)) ||
        (r.neededType && (r.neededType === 'kasu' ? c.tags.includes('kasu') : c.type === r.neededType))
      );
      if (cuts) {
        const cutBonus = (r.points >= 5 ? 20 : 9) * w.defense;
        score += cutBonus;
        reasons.push(L(`相手の「${r.name}」リーチを阻止できます`, `Blocks opponent's ${r.name} threat`));
        tags.push({ text: L(`相手${r.name}カット`, `Block ${r.name}`), cls: 'warn' });
      }
    }

    // 3) 自分の新しいリーチ形成
    const newReaches = ownReachesAfter.filter(
      ra => !ownReachesBefore.some(rb => rb.name === ra.name)
    );
    if (newReaches.length > 0) {
      const topR = newReaches[0];
      score += (topR.points >= 5 ? 14 : 7) * w.reach;
      reasons.push(L(`「${topR.name}」のリーチ（${topR.desc}）がかかります`, `Sets up one-away for ${topR.name} (${topR.desc})`));
      tags.push({ text: L(`${topR.name}リーチ`, `${topR.name} 1-away`), cls: 'good' });
    }

    // 4) 札単体の基礎価値
    for (const c of gainedCards) {
      score += cardBaseValue(c, w);
    }

    // 高価値キー札のコメント補足
    if (reasons.length === 0) {
      const keyCard = gainedCards.slice().sort((a, b) => cardBaseValue(b, w) - cardBaseValue(a, w))[0];
      const kn = cardName(keyCard);
      if (keyCard.id === '09_a') {
        reasons.push(L('「菊に盃」は花見酒・月見酒・タネ・カス全てに絡む最重要札です', 'Sake Cup is the most versatile card — counts for Flower/Moon Viewing, Animals, and Chaff'));
        tags.push({ text: L('最重要キー札', 'Top Key Card'), cls: 'good' });
      } else if (keyCard.type === 'hikari') {
        reasons.push(L(`光札「${kn}」を確保して三光・四光・花見月見へ近づけます`, `Secures Bright card "${kn}" toward Three/Four Brights or Viewing Yaku`));
        tags.push({ text: L('光札確保', 'Bright Card'), cls: 'good' });
      } else if (keyCard.tags.includes('inoshikacho')) {
        reasons.push(L(`「${kn}」を確保して猪鹿蝶（5文）の芽を育てます`, `Captures "${kn}" toward Boar-Deer-Butterfly (5 pts)`));
        tags.push({ text: L('猪鹿蝶パーツ', 'Inoshikacho Piece'), cls: 'good' });
      } else if (keyCard.tags.includes('akatan') || keyCard.tags.includes('aotan')) {
        const kind = keyCard.tags.includes('akatan') ? L('赤短', 'Red Ribbons') : L('青短', 'Blue Ribbons');
        reasons.push(L(`「${kn}」を取って${kind}（5文）を狙います`, `Captures "${kn}" toward ${kind} (5 pts)`));
        tags.push({ text: L(`${kind}パーツ`, `${kind} Piece`), cls: 'good' });
      } else if (gainedCards.length === 4) {
        reasons.push(L('同月4枚すべてまとめて獲得できるビッグチャンスです', 'Huge sweep — captures all 4 cards of this month at once'));
        tags.push({ text: L('4枚総取り', '4-Card Sweep'), cls: 'good' });
      } else {
        reasons.push(L(`「${kn}」などを確実に獲得して手数を進めます`, `Solidly captures "${kn}" to build your card count`));
      }
    }

    return { score, reasons, tags };
  }

  // 捨てる（場に出す）手の安全性評価
  function evaluateDiscard(card, hand, field, ownCaptured, oppCaptured, mode) {
    const w = getModeWeights(mode);
    const oppReaches = detectReaches(oppCaptured, ownCaptured);
    let score = -cardBaseValue(card, w) * 1.15;
    const reasons = [];
    const tags = [];

    // 相手リーチに必要な札を捨てるのは大危険
    for (const r of oppReaches) {
      const dangerous =
        (r.neededIds && r.neededIds.includes(card.id)) ||
        (r.neededType && (r.neededType === 'kasu' ? card.tags.includes('kasu') : card.type === r.neededType));
      if (dangerous) {
        score -= (r.points >= 5 ? 28 : 10) * w.defense;
      }
    }

    // 同じ月の札がすでに場に何枚か見えている／獲得済みなら、相手が合わせにくく安全！
    const seenSameMonth =
      ownCaptured.filter(c => c.month === card.month).length +
      oppCaptured.filter(c => c.month === card.month).length +
      hand.filter(c => c.month === card.month && c.id !== card.id).length;

    if (seenSameMonth >= 2) {
      score += 9.5 * w.defense;
      reasons.push(L(
        `${card.month}月(${MONTH_NAMES[card.month]})は他に見えている札が多く、相手に取られにくい安全な捨て札です`,
        `Most ${monthLabel(card.month)} cards are already accounted for — very safe discard`
      ));
      tags.push({ text: L('安全牌', 'Safe Discard'), cls: 'good' });
    } else if (seenSameMonth === 1) {
      score += 3.5 * w.defense;
    } else {
      score -= 3.0 * w.defense;
    }

    // 手札に同月ペアがあるなら、場に出しても次手以降に自分で回収できる可能性
    const hasPairInHand = hand.some(c => c.id !== card.id && c.month === card.month);
    if (hasPairInHand && card.type === 'kasu') {
      score += 4.0;
    }

    if (reasons.length === 0) {
      const cn = cardName(card);
      if (card.type === 'kasu') {
        reasons.push(L(`場に合う札がないため、役への影響が少ないカス札「${cn}」を温存優先で切ります`, `No field match — discard low-impact Chaff "${cn}" to keep valuable cards`));
        tags.push({ text: L('カス切り', 'Chaff Discard'), cls: '' });
      } else {
        reasons.push(L(`場に合う札がないため、手札の中で最もリスクの低い「${cn}」を出します`, `No field match — "${cn}" is the lowest-risk discard`));
      }
    }

    return { score, reasons, tags };
  }

  // 全合法手（手札選択＋必要なら場札選択）を評価して最善手を返す
  function analyzeBestHandMove(hand, field, ownCaptured, oppCaptured, mode = 'balanced') {
    const candidates = [];

    for (const hCard of hand) {
      const matches = field.filter(f => f.month === hCard.month);
      if (matches.length === 0) {
        const ev = evaluateDiscard(hCard, hand, field, ownCaptured, oppCaptured, mode);
        candidates.push({
          handCard: hCard,
          targetFieldCard: null,
          matchCount: 0,
          score: ev.score,
          reasons: ev.reasons,
          tags: ev.tags
        });
      } else if (matches.length === 1) {
        const ev = evaluateAcquisition([hCard, matches[0]], ownCaptured, oppCaptured, mode);
        candidates.push({
          handCard: hCard,
          targetFieldCard: matches[0],
          matchCount: 1,
          score: ev.score,
          reasons: ev.reasons,
          tags: ev.tags
        });
      } else if (matches.length === 2) {
        for (const fCard of matches) {
          const ev = evaluateAcquisition([hCard, fCard], ownCaptured, oppCaptured, mode);
          candidates.push({
            handCard: hCard,
            targetFieldCard: fCard,
            matchCount: 2,
            score: ev.score,
            reasons: ev.reasons,
            tags: ev.tags
          });
        }
      } else {
        // 場に同月3枚 → 4枚総取り
        const ev = evaluateAcquisition([hCard, ...matches], ownCaptured, oppCaptured, mode);
        candidates.push({
          handCard: hCard,
          targetFieldCard: matches[0],
          matchCount: 3,
          score: ev.score + 8,
          reasons: ev.reasons,
          tags: ev.tags
        });
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    return {
      best: candidates[0] || null,
      all: candidates
    };
  }

  // 場札2枚択一の最適解を評価（山札めくり後にも使用）
  function analyzeBestFieldChoice(sourceCard, matches, ownCaptured, oppCaptured, mode = 'balanced') {
    const candidates = matches.map(fCard => {
      const ev = evaluateAcquisition([sourceCard, fCard], ownCaptured, oppCaptured, mode);
      return {
        fieldCard: fCard,
        score: ev.score,
        reasons: ev.reasons,
        tags: ev.tags
      };
    });
    candidates.sort((a, b) => b.score - a.score);
    return candidates[0];
  }

  // こいこい vs あがり AI判断エンジン
  function analyzeKoikoiDecision(ownHand, ownCaptured, oppCaptured, oppKoikoi, currentPoints, mode = 'balanced') {
    const ownReaches = detectReaches(ownCaptured, oppCaptured);
    const oppReaches = detectReaches(oppCaptured, ownCaptured);
    const highOppReaches = oppReaches.filter(r => r.points >= 5);
    const remainingTurns = ownHand.length;

    // 得点倍率込みの実効点数
    let effectivePts = currentPoints;
    if (currentPoints >= 7) effectivePts *= 2;
    if (oppKoikoi) effectivePts *= 2;

    // 相手がすでにこいこい中ならあがれば2倍確定 → 基本あがり推奨
    if (oppKoikoi) {
      return {
        decision: 'agari',
        headline: L('おすすめ：🏆 あがり（相手こいこい返し2倍！）', 'Recommended: 🏆 Stop & Win (×2 Counter Bonus!)'),
        reason: L(
          `相手がこいこい中のため、今あがると得点が2倍（${effectivePts}文）になります。ここで確実に勝ち切るのが最善です。`,
          `Opponent declared Koi-Koi, so stopping now doubles your payout to ${effectivePts} pts. Lock in the win!`
        )
      };
    }

    // すでに7文以上（2倍確定）ならあがりが極めて有力
    if (currentPoints >= 7) {
      return {
        decision: 'agari',
        headline: L(`おすすめ：🏆 あがり（高得点 ${effectivePts}文確定）`, `Recommended: 🏆 Stop & Win (${effectivePts} pts!)`),
        reason: L(
          `7文以上の2倍ボーナスがすでに発生しています（${effectivePts}文）。無理に続行して逆転されるリスクを避けるのが賢明です。`,
          `You already triggered the 7+ pts ×2 bonus (${effectivePts} pts). Securing this big lead is the smartest play.`
        )
      };
    }

    // 残り手札が少ない（1〜2枚）と流局リスクが高い
    if (remainingTurns <= 1) {
      return {
        decision: 'agari',
        headline: L('おすすめ：🏆 あがり（残り手札わずか）', 'Recommended: 🏆 Stop & Win (Last Card)'),
        reason: L(
          `残り手札が1枚しかなく、こいこいしても次の役追加が間に合わない可能性が高いため、${effectivePts}文を確実に確保しましょう。`,
          `Only 1 card left in hand — unlikely to score again. Take the guaranteed ${effectivePts} pts.`
        )
      };
    }

    // 相手に高得点リーチ（5文以上）がある場合
    if (highOppReaches.length > 0 && mode !== 'yaku') {
      return {
        decision: 'agari',
        headline: L('おすすめ：🏆 あがり（相手に危険リーチあり）', 'Recommended: 🏆 Stop & Win (Opponent Threat)'),
        reason: L(
          `相手が「${highOppReaches.map(r => r.name).join('・')}」のリーチ状態です。こいこいすると逆に2倍返しを受ける危険が高いため、あがりを推奨します。`,
          `CPU is 1 card away from ${highOppReaches.map(r => r.name).join(', ')}. Calling Koi-Koi risks a ×2 counter-loss.`
        )
      };
    }

    // 堅実モード
    if (mode === 'quick' && currentPoints >= 3) {
      return {
        decision: 'agari',
        headline: L('おすすめ：🏆 あがり（堅実方針）', 'Recommended: 🏆 Stop & Win (Safe Style)'),
        reason: L(
          `堅実・早あがり重視の方針では、${effectivePts}文を確保して親権を維持するのが安定します。`,
          `With Quick & Safe style, securing ${effectivePts} pts and keeping dealer priority is ideal.`
        )
      };
    }

    // 点数が低い（1〜3文）かつ残り手札が3枚以上あり、自分にも追加役の芽があるならこいこい推奨
    const highOwnReaches = ownReaches.filter(r => r.points >= 5);
    if (currentPoints <= 3 && remainingTurns >= 3 && (ownReaches.length > 0 || mode === 'yaku')) {
      const nextTarget = highOwnReaches.length > 0
        ? highOwnReaches.map(r => r.name).join(L('・', ', '))
        : ownReaches.length > 0
          ? ownReaches.map(r => r.name).join(L('・', ', '))
          : L('さらなる役', 'another Yaku');
      return {
        decision: 'koikoi',
        headline: L('おすすめ：🔥 こいこい（上乗せチャンス！）', 'Recommended: 🔥 Koi-Koi (Push for More!)'),
        reason: L(
          `現在は${currentPoints}文と低めですが、手札がまだ${remainingTurns}枚残っており「${nextTarget}」の追加が狙えます。相手の脅威も小さいため続行が有利です。`,
          `Current score is low (${currentPoints} pts) with ${remainingTurns} cards left, and you have a strong shot at ${nextTarget}. Continuing favors you.`
        )
      };
    }

    if (mode === 'yaku' && remainingTurns >= 2 && highOwnReaches.length > 0) {
      return {
        decision: 'koikoi',
        headline: L('おすすめ：🔥 こいこい（高得点狙い）', 'Recommended: 🔥 Koi-Koi (High-Score Push)'),
        reason: L(
          `あと1枚で「${highOwnReaches[0].name}」が完成します。高得点重視の方針では強気にこいこいで7文2倍を狙う価値があります。`,
          `Only 1 card away from ${highOwnReaches[0].name}! Worth pushing for the 7+ pts ×2 bonus.`
        )
      };
    }

    return {
      decision: 'agari',
      headline: L(`おすすめ：🏆 あがり（${effectivePts}文を確保）`, `Recommended: 🏆 Stop & Win (${effectivePts} pts)`),
      reason: L(
        `現在${effectivePts}文を獲得でき、次の局の親権も取れます。バランスの観点からもここで手堅く収めるのが無難です。`,
        `Takes ${effectivePts} pts cleanly and secures dealer priority for the next month.`
      )
    };
  }

  // =========================================================================
  // 5. DOM 参照
  // =========================================================================
  const playerTotalScoreEl = document.getElementById('playerTotalScore');
  const cpuTotalScoreEl = document.getElementById('cpuTotalScore');
  const playerOyaBadge = document.getElementById('playerOyaBadge');
  const cpuOyaBadge = document.getElementById('cpuOyaBadge');
  const playerKoikoiBadge = document.getElementById('playerKoikoiBadge');
  const cpuKoikoiBadge = document.getElementById('cpuKoikoiBadge');
  const cpuLevelLabel = document.getElementById('cpuLevelLabel');
  const roundLabel = document.getElementById('roundLabel');
  const turnBanner = document.getElementById('turnBanner');

  const cpuHandEl = document.getElementById('cpuHandEl');
  const cpuCapturedEl = document.getElementById('cpuCapturedEl');
  const cpuYakuSummary = document.getElementById('cpuYakuSummary');
  const playerCapturedEl = document.getElementById('playerCapturedEl');
  const playerYakuSummary = document.getElementById('playerYakuSummary');
  const playerHandEl = document.getElementById('playerHandEl');
  const fieldGrid = document.getElementById('fieldGrid');
  const deckStack = document.getElementById('deckStack');
  const deckCountEl = document.getElementById('deckCountEl');
  const drawnCardHolder = document.getElementById('drawnCardHolder');
  const actionToast = document.getElementById('actionToast');
  const animLayer = document.getElementById('animLayer');
  const choiceBanner = document.getElementById('choiceBanner');
  const choiceBannerText = document.getElementById('choiceBannerText');
  const cancelSelectBtn = document.getElementById('cancelSelectBtn');

  const aiSupportToggle = document.getElementById('aiSupportToggle');
  const supportModeSelect = document.getElementById('supportModeSelect');
  const aiHeadline = document.getElementById('aiHeadline');
  const aiReason = document.getElementById('aiReason');
  const aiSubTags = document.getElementById('aiSubTags');
  const aiAutoMoveBtn = document.getElementById('aiAutoMoveBtn');
  const aiRefreshBtn = document.getElementById('aiRefreshBtn');
  const yakuStatusList = document.getElementById('yakuStatusList');
  const reachCountBadge = document.getElementById('reachCountBadge');
  const logList = document.getElementById('logList');

  const aiLevelSelect = document.getElementById('aiLevelSelect');
  const roundsSelect = document.getElementById('roundsSelect');
  const guideBtn = document.getElementById('guideBtn');
  const soundBtn = document.getElementById('soundBtn');
  const newMatchBtn = document.getElementById('newMatchBtn');

  const koikoiModal = document.getElementById('koikoiModal');
  const koikoiModalTitle = document.getElementById('koikoiModalTitle');
  const koikoiModalSub = document.getElementById('koikoiModalSub');
  const koikoiYakuList = document.getElementById('koikoiYakuList');
  const koikoiAiBox = document.getElementById('koikoiAiBox');
  const koikoiAiTitle = document.getElementById('koikoiAiTitle');
  const koikoiAiDesc = document.getElementById('koikoiAiDesc');
  const btnAgari = document.getElementById('btnAgari');
  const btnKoikoi = document.getElementById('btnKoikoi');

  const resultModal = document.getElementById('resultModal');
  const resultModalBadge = document.getElementById('resultModalBadge');
  const resultModalTitle = document.getElementById('resultModalTitle');
  const resultModalDesc = document.getElementById('resultModalDesc');
  const resultYakuList = document.getElementById('resultYakuList');
  const resultNextBtn = document.getElementById('resultNextBtn');

  const guideModal = document.getElementById('guideModal');
  const closeGuideBtn = document.getElementById('closeGuideBtn');

  // =========================================================================
  // 6. ゲーム状態管理
  // =========================================================================
  const LEVEL_NAMES = {
    easy: () => L('入門', 'Easy'),
    normal: () => L('標準', 'Normal'),
    hard: () => L('達人', 'Hard')
  };
  function getLevelName(lv) {
    return LEVEL_NAMES[lv] ? LEVEL_NAMES[lv]() : L('標準', 'Normal');
  }

  const game = {
    roundsTotal: 3,
    roundNum: 1,
    dealer: 'player', // 'player' | 'cpu'
    turn: 'player',   // 'player' | 'cpu'
    phase: 'PLAYER_HAND', // PLAYER_HAND | PLAYER_CHOOSE_FIELD | PLAYER_CHOOSE_DRAW_FIELD | PLAYER_KOIKOI | CPU_TURN | ROUND_OVER | MATCH_OVER
    aiLevel: 'normal',
    aiSupportEnabled: true,
    supportMode: 'balanced',

    playerTotalScore: 0,
    cpuTotalScore: 0,

    deck: [],
    field: [],
    playerHand: [],
    cpuHand: [],
    playerCaptured: [],
    cpuCaptured: [],

    playerLastYakuPts: 0,
    cpuLastYakuPts: 0,
    playerKoikoiCount: 0,
    cpuKoikoiCount: 0,

    pendingHandCard: null,
    pendingDrawCard: null,
    pendingFieldMatches: [],
    pendingKoikoiAdvice: null,
    drawnPreviewCard: null,

    animToken: 0,
    hiddenCardIds: new Set(),
    newlyCapturedIds: new Set(),

    currentAdvice: null,
    turnNum: 0,
    aiSupportUsedCount: 0,
    matchStartTime: 0,
    logs: []
  };

  // =========================================================================
  // 6.5 リアルな札出し・山札フリップ・手元獲得アニメーションエンジン
  // =========================================================================
  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function cancelAnimations() {
    game.animToken++;
    animLayer.innerHTML = '';
    game.hiddenCardIds.clear();
    game.newlyCapturedIds.clear();
    game.drawnPreviewCard = null;
  }

  function isTokenValid(token) {
    return token === game.animToken;
  }

  function getSafeRect(el, fallbackEl = null) {
    const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
    if (r && r.width > 0 && r.height > 0) return r;
    if (fallbackEl && fallbackEl.getBoundingClientRect) {
      const fr = fallbackEl.getBoundingClientRect();
      if (fr.width > 0 && fr.height > 0) return fr;
    }
    return { left: window.innerWidth / 2 - 30, top: window.innerHeight / 2 - 48, width: 60, height: 96 };
  }

  function createFlyingCard(card, startRect, startFaceDown = false) {
    const wrap = document.createElement('div');
    wrap.className = 'flying-card-wrap';
    wrap.style.width = `${startRect.width}px`;
    wrap.style.height = `${startRect.height}px`;
    wrap.style.transform = `translate3d(${startRect.left}px, ${startRect.top}px, 0)`;

    const flip = document.createElement('div');
    flip.className = 'flying-card-flip';
    if (startFaceDown) {
      flip.style.transform = 'rotateY(180deg)';
    }

    const front = document.createElement('div');
    front.className = 'flying-face front';
    front.appendChild(createCardElement(card, { clickable: false }));

    const back = document.createElement('div');
    back.className = 'flying-face back';

    flip.appendChild(front);
    flip.appendChild(back);
    wrap.appendChild(flip);
    animLayer.appendChild(wrap);
    return { wrap, flip };
  }

  function animateFly(flying, fromRect, toRect, opts = {}) {
    const duration = opts.duration || 300;
    const flip = !!opts.flip;
    const liftY = opts.liftY !== undefined ? opts.liftY : -24;
    const tiltDeg = opts.tiltDeg !== undefined ? opts.tiltDeg : (toRect.left >= fromRect.left ? 6 : -6);
    const peakScale = opts.peakScale || 1.12;
    const delay = opts.delay || 0;

    const scaleX = toRect.width / Math.max(1, fromRect.width);
    const scaleY = toRect.height / Math.max(1, fromRect.height);

    const fromCx = fromRect.left + fromRect.width / 2;
    const fromCy = fromRect.top + fromRect.height / 2;
    const toCx = toRect.left + toRect.width / 2;
    const toCy = toRect.top + toRect.height / 2;

    // translate3d は左上基準なので、スケール変化分を中央揃え補正
    const endX = toCx - fromRect.width / 2;
    const endY = toCy - fromRect.height / 2;
    const midX = (fromRect.left + endX) / 2;
    const midY = (fromRect.top + endY) / 2 + liftY;
    const midScaleX = (1 + scaleX) / 2 * peakScale;
    const midScaleY = (1 + scaleY) / 2 * peakScale;

    if (typeof flying.wrap.animate !== 'function') {
      flying.wrap.style.transform = `translate3d(${endX}px, ${endY}px, 0) scale(${scaleX}, ${scaleY})`;
      if (flip) flying.flip.style.transform = 'rotateY(0deg)';
      return sleep(duration);
    }

    const moveAnim = flying.wrap.animate([
      {
        transform: `translate3d(${fromRect.left}px, ${fromRect.top}px, 0) rotate(0deg) scale(1, 1)`,
        offset: 0
      },
      {
        transform: `translate3d(${midX}px, ${midY}px, 0) rotate(${tiltDeg}deg) scale(${midScaleX.toFixed(3)}, ${midScaleY.toFixed(3)})`,
        offset: 0.52
      },
      {
        transform: `translate3d(${endX}px, ${endY}px, 0) rotate(${(tiltDeg * 0.15).toFixed(1)}deg) scale(${(scaleX * 1.04).toFixed(3)}, ${(scaleY * 1.04).toFixed(3)})`,
        offset: 0.88
      },
      {
        transform: `translate3d(${endX}px, ${endY}px, 0) rotate(0deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`,
        offset: 1
      }
    ], {
      duration,
      delay,
      easing: 'cubic-bezier(0.22, 0.85, 0.32, 1)',
      fill: 'forwards'
    });

    const promises = [moveAnim.finished.catch(() => {})];

    if (flip && typeof flying.flip.animate === 'function') {
      const flipAnim = flying.flip.animate([
        { transform: 'rotateY(180deg)', offset: 0 },
        { transform: 'rotateY(180deg)', offset: 0.12 },
        { transform: 'rotateY(0deg)',   offset: 0.68 },
        { transform: 'rotateY(0deg)',   offset: 1 }
      ], {
        duration,
        delay,
        easing: 'cubic-bezier(0.2, 0.8, 0.25, 1)',
        fill: 'forwards'
      });
      promises.push(flipAnim.finished.catch(() => {}));
    }

    return Promise.all(promises);
  }

  function spawnMatchBurst(rect) {
    const size = Math.max(rect.width, rect.height) * 0.9;
    const burst = document.createElement('div');
    burst.className = 'match-burst';
    burst.style.left = `${rect.left + rect.width / 2}px`;
    burst.style.top = `${rect.top + rect.height / 2}px`;
    burst.style.width = `${size}px`;
    burst.style.height = `${size}px`;
    animLayer.appendChild(burst);
    setTimeout(() => burst.remove(), 460);
  }

  function flashTray(actor) {
    const tray = actor === 'player' ? playerCapturedEl : cpuCapturedEl;
    tray.classList.remove('tray-flash');
    void tray.offsetWidth;
    tray.classList.add('tray-flash');
  }

  function pulseDeck() {
    deckStack.classList.remove('deck-draw-pulse');
    void deckStack.offsetWidth;
    deckStack.classList.add('deck-draw-pulse');
  }

  // 一致なし：手札または山札から場の新規位置へパシッと出す
  async function playCardToFieldAnimation(card, fromRect, startFaceDown, token) {
    game.field.push(card);
    const key = 'field:' + card.id;
    game.hiddenCardIds.add(key);
    renderAll();

    const targetEl = fieldGrid.querySelector(`[data-field-id="${card.id}"]`);
    const toRect = getSafeRect(targetEl, fieldGrid);
    const flying = createFlyingCard(card, fromRect, startFaceDown);

    await animateFly(flying, fromRect, toRect, {
      duration: startFaceDown ? 350 : 300,
      flip: startFaceDown,
      liftY: -26,
      peakScale: 1.13
    });

    flying.wrap.remove();
    if (!isTokenValid(token)) return false;

    game.hiddenCardIds.delete(key);
    sfx.cardSnap();
    renderAll();
    return true;
  }

  // 一致あり：①場札へ重ねてパチッと合わせる → ②揃って手元（獲得トレイの定位置）へ引き寄せる
  async function playCardMatchAndCaptureAnimation(actor, sourceCard, targetMatches, fromRect, startFaceDown, token) {
    // 1) 獲得対象となる場札の現在位置を先に記録
    const matchRects = targetMatches.map(m => {
      const el = fieldGrid.querySelector(`[data-field-id="${m.id}"]`);
      return { card: m, rect: getSafeRect(el, fieldGrid) };
    });

    const primaryRect = matchRects[0].rect;
    // 少しずらして重ねることで「札を合わせた」リアルな見栄えに
    const landRect = {
      left: primaryRect.left + 6,
      top: primaryRect.top - 6,
      width: primaryRect.width,
      height: primaryRect.height
    };

    // 2) 出した札（または山札）を場札の上へ飛ばす（手札/待機枠から抜けた状態を即反映）
    const sourceFlying = createFlyingCard(sourceCard, fromRect, startFaceDown);
    renderAll();
    await animateFly(sourceFlying, fromRect, landRect, {
      duration: startFaceDown ? 330 : 270,
      flip: startFaceDown,
      liftY: -30,
      peakScale: 1.15
    });

    if (!isTokenValid(token)) {
      sourceFlying.wrap.remove();
      return false;
    }

    // 合わせ成功の打音＋和風スパーク輪
    sfx.cardMatch();
    spawnMatchBurst(primaryRect);

    // 重なった札を目視できる小気味よいタメ
    await sleep(220);
    if (!isTokenValid(token)) {
      sourceFlying.wrap.remove();
      return false;
    }

    // 3) 獲得する全札（場札＋出した札）をフライング化して手元（獲得トレイ）へ引き寄せる
    const matchFlyings = matchRects.map(({ card, rect }) => ({
      card,
      rect,
      flying: createFlyingCard(card, rect, false)
    }));
    // sourceCard が最前面に来るよう付け替え
    animLayer.appendChild(sourceFlying.wrap);

    // データ更新：場から除き、獲得トレイへプレースホルダー配置して正確な着地位置を算出
    const removeIds = new Set(targetMatches.map(c => c.id));
    game.field = game.field.filter(c => !removeIds.has(c.id));
    const capArr = actor === 'player' ? game.playerCaptured : game.cpuCaptured;
    const gainedAll = [sourceCard, ...targetMatches];
    capArr.push(...gainedAll);
    for (const c of gainedAll) {
      game.hiddenCardIds.add('cap:' + c.id);
    }
    renderAll();

    const trayEl = actor === 'player' ? playerCapturedEl : cpuCapturedEl;
    const trayFallbackRect = getSafeRect(trayEl);
    const capTargetRect = (cardId) => {
      const el = trayEl.querySelector(`[data-cap-id="${cardId}"]`);
      return getSafeRect(el, trayEl);
    };

    // 手元へスッと引き寄せ（わずかな時間差で手捌き感を演出）
    const pullPromises = [
      animateFly(sourceFlying, landRect, capTargetRect(sourceCard.id), {
        duration: 340,
        liftY: actor === 'player' ? -18 : 18,
        tiltDeg: actor === 'player' ? -8 : 8,
        peakScale: 1.05,
        delay: 0
      })
    ];

    matchFlyings.forEach((item, idx) => {
      pullPromises.push(
        animateFly(item.flying, item.rect, capTargetRect(item.card.id), {
          duration: 340,
          liftY: actor === 'player' ? -14 : 14,
          tiltDeg: actor === 'player' ? 6 : -6,
          peakScale: 1.04,
          delay: 35 * (idx + 1)
        })
      );
    });

    await Promise.all(pullPromises);

    sourceFlying.wrap.remove();
    matchFlyings.forEach(item => item.flying.wrap.remove());

    if (!isTokenValid(token)) return false;

    // 手元に収まった瞬間のポップイン＆トレイ光彩
    game.newlyCapturedIds.clear();
    for (const c of gainedAll) {
      game.hiddenCardIds.delete('cap:' + c.id);
      game.newlyCapturedIds.add(c.id);
    }
    flashTray(actor);
    renderAll();

    setTimeout(() => {
      if (!isTokenValid(token)) return;
      game.newlyCapturedIds.clear();
    }, 420);

    return true;
  }

  // 山札からめくって2枚択一待機スロットへ3Dフリップ飛行
  async function animateDrawnToPreview(drawn, token) {
    pulseDeck();
    const fromRect = getSafeRect(deckStack);
    game.drawnPreviewCard = drawn;
    const key = 'drawn:' + drawn.id;
    game.hiddenCardIds.add(key);
    renderAll();

    const toRect = getSafeRect(drawnCardHolder, deckStack);
    const flying = createFlyingCard(drawn, fromRect, true);

    await animateFly(flying, fromRect, toRect, {
      duration: 310,
      flip: true,
      liftY: -22,
      peakScale: 1.15
    });

    flying.wrap.remove();
    if (!isTokenValid(token)) return false;

    game.hiddenCardIds.delete(key);
    sfx.cardSnap();
    renderAll();
    return true;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function addLog(text, type = '') {
    game.logs.unshift({ text, type });
    if (game.logs.length > 30) game.logs.pop();
    renderLogs();
  }

  function setToast(text) {
    actionToast.textContent = text;
  }

  // =========================================================================
  // 7. 対局・局ライフサイクル
  // =========================================================================
  function startNewMatch(source = 'init') {
    cancelAnimations();
    game.roundsTotal = parseInt(roundsSelect.value, 10) || 3;
    game.aiLevel = aiLevelSelect.value || 'normal';
    game.roundNum = 1;
    game.dealer = 'player';
    game.playerTotalScore = 0;
    game.cpuTotalScore = 0;
    game.aiSupportUsedCount = 0;
    game.matchStartTime = performance.now();
    game.logs = [];

    cpuLevelLabel.textContent = getLevelName(game.aiLevel);
    koikoiModal.classList.add('hidden');
    resultModal.classList.add('hidden');

    GaTracker.track('game_start', {
      trigger: source,
      rounds_total: game.roundsTotal,
      ai_level: game.aiLevel,
      ai_support_enabled: game.aiSupportEnabled,
      support_mode: game.supportMode
    });

    startRound();
  }

  function startRound() {
    cancelAnimations();
    koikoiModal.classList.add('hidden');
    resultModal.classList.add('hidden');

    // 場に同月4枚が出ないよう配り直しガード付きで配札
    let deck, pHand, cHand, field;
    for (let attempt = 0; attempt < 20; attempt++) {
      deck = shuffle(DECK_MASTER);
      pHand = deck.splice(0, 8);
      cHand = deck.splice(0, 8);
      field = deck.splice(0, 8);
      const fCounts = {};
      field.forEach(c => { fCounts[c.month] = (fCounts[c.month] || 0) + 1; });
      if (!Object.values(fCounts).includes(4)) break;
    }

    // 手札を月順に整列
    pHand.sort((a, b) => a.month - b.month || a.id.localeCompare(b.id));
    cHand.sort((a, b) => a.month - b.month || a.id.localeCompare(b.id));
    field.sort((a, b) => a.month - b.month || a.id.localeCompare(b.id));

    game.deck = deck;
    game.playerHand = pHand;
    game.cpuHand = cHand;
    game.field = field;
    game.playerCaptured = [];
    game.cpuCaptured = [];
    game.playerLastYakuPts = 0;
    game.cpuLastYakuPts = 0;
    game.playerKoikoiCount = 0;
    game.cpuKoikoiCount = 0;
    game.pendingHandCard = null;
    game.pendingDrawCard = null;
    game.pendingFieldMatches = [];
    game.pendingKoikoiAdvice = null;
    game.drawnPreviewCard = null;
    game.turnNum = 0;
    game.turn = game.dealer;

    addLog(L(
      `━━ 第${game.roundNum}月 開始（親: ${game.dealer === 'player' ? 'あなた' : 'CPU'}） ━━`,
      `━━ Month ${game.roundNum} Start (Dealer: ${game.dealer === 'player' ? 'You' : 'CPU'}) ━━`
    ), 'yaku');

    GaTracker.track('round_start', {
      round_num: game.roundNum,
      rounds_total: game.roundsTotal,
      dealer: game.dealer
    });

    // 手役チェック（親優先）
    const firstActor = game.dealer;
    const secondActor = firstActor === 'player' ? 'cpu' : 'player';
    const firstHandYaku = checkHandYaku(firstActor === 'player' ? game.playerHand : game.cpuHand);
    const secondHandYaku = checkHandYaku(secondActor === 'player' ? game.playerHand : game.cpuHand);

    if (firstHandYaku) {
      renderAll();
      finishRound(firstActor, firstHandYaku.points, [{ name: firstHandYaku.name, points: firstHandYaku.points }], false, L('手役が成立しました！', 'Lucky hand formed!'));
      return;
    }
    if (secondHandYaku) {
      renderAll();
      finishRound(secondActor, secondHandYaku.points, [{ name: secondHandYaku.name, points: secondHandYaku.points }], false, L('手役が成立しました！', 'Lucky hand formed!'));
      return;
    }

    if (game.turn === 'player') {
      beginPlayerTurn();
    } else {
      beginCpuTurn();
    }
  }

  function beginPlayerTurn() {
    game.turn = 'player';
    game.phase = 'PLAYER_HAND';
    game.pendingHandCard = null;
    game.pendingDrawCard = null;
    game.pendingFieldMatches = [];
    game.drawnPreviewCard = null;
    game.turnNum++;
    setToast(L('あなたの手番：手札から1枚選んでください', 'Your turn: choose a card from your hand'));
    updatePlayerAdvice();
    renderAll();
  }

  function beginCpuTurn() {
    game.turn = 'cpu';
    game.phase = 'CPU_TURN';
    game.pendingHandCard = null;
    game.pendingDrawCard = null;
    game.pendingFieldMatches = [];
    game.drawnPreviewCard = null;
    game.currentAdvice = null;
    setToast(L('CPUが思考中…', 'CPU is thinking…'));
    renderAll();

    const token = game.animToken;
    setTimeout(() => {
      if (!isTokenValid(token) || game.phase !== 'CPU_TURN') return;
      executeCpuTurn(token);
    }, 520);
  }

  // =========================================================================
  // 8. プレイヤーの打牌 ＆ 山札めくりフロー（リアルモーション付き）
  // =========================================================================
  function onPlayerHandCardClick(cardId) {
    if (game.phase !== 'PLAYER_HAND') return;
    const card = game.playerHand.find(c => c.id === cardId);
    if (!card) return;

    const matches = game.field.filter(f => f.month === card.month);
    if (matches.length === 2) {
      // 場に同月が2枚 → プレイヤーに場札を選ばせる
      game.pendingHandCard = card;
      game.pendingFieldMatches = matches;
      game.phase = 'PLAYER_CHOOSE_FIELD';
      setToast(L(`「${cardName(card)}」で取る場札を選んでください`, `Choose a field card to capture with "${cardName(card)}"`));
      updateFieldChoiceAdvice(card, matches);
      renderAll();
      return;
    }

    const handEl = playerHandEl.querySelector(`[data-hand-id="${card.id}"]`);
    const fromRect = getSafeRect(handEl, playerHandEl);
    resolvePlayerHandPlay(card, matches, fromRect);
  }

  function onPlayerFieldCardClick(fieldCardId) {
    if (game.phase === 'PLAYER_CHOOSE_FIELD') {
      const chosen = game.pendingFieldMatches.find(c => c.id === fieldCardId);
      if (!chosen || !game.pendingHandCard) return;
      const handCard = game.pendingHandCard;
      const handEl = playerHandEl.querySelector(`[data-hand-id="${handCard.id}"]`);
      const fromRect = getSafeRect(handEl, playerHandEl);
      game.pendingHandCard = null;
      game.pendingFieldMatches = [];
      resolvePlayerHandPlay(handCard, [chosen], fromRect);
    } else if (game.phase === 'PLAYER_CHOOSE_DRAW_FIELD') {
      const chosen = game.pendingFieldMatches.find(c => c.id === fieldCardId);
      if (!chosen || !game.pendingDrawCard) return;
      const drawCard = game.pendingDrawCard;
      const fromRect = getSafeRect(drawnCardHolder, deckStack);
      game.pendingDrawCard = null;
      game.pendingFieldMatches = [];
      game.drawnPreviewCard = null;
      finalizeDrawCapture('player', drawCard, [chosen], fromRect, false, game.animToken);
    }
  }

  async function resolvePlayerHandPlay(handCard, targetMatches, fromRect) {
    const token = game.animToken;
    game.phase = 'ANIMATING';
    game.playerHand = game.playerHand.filter(c => c.id !== handCard.id);

    let ok = false;
    const hName = cardName(handCard);
    if (targetMatches.length === 0) {
      addLog(L(`あなた：「${hName}」を場に出した`, `You discarded "${hName}"`), 'player');
      setToast(L(`「${hName}」を場に出しました → 山札をめくります`, `Discarded "${hName}" → Drawing from deck`));
      ok = await playCardToFieldAnimation(handCard, fromRect, false, token);
    } else {
      const gainedNames = targetMatches.map(c => cardName(c)).join(L('・', ', '));
      addLog(L(`あなた：「${hName}」で「${gainedNames}」を獲得`, `You played "${hName}" & captured "${gainedNames}"`), 'player');
      setToast(L(`「${gainedNames}」を獲得！ → 山札をめくります`, `Captured "${gainedNames}"! → Drawing from deck`));
      ok = await playCardMatchAndCaptureAnimation('player', handCard, targetMatches, fromRect, false, token);
    }

    if (!ok || !isTokenValid(token)) return;
    await sleep(160);
    if (!isTokenValid(token)) return;
    await performDeckDraw('player', token);
  }

  async function performDeckDraw(actor, token) {
    if (!isTokenValid(token)) return;
    if (game.deck.length === 0) {
      afterActorTurnCompleted(actor);
      return;
    }

    const deckRect = getSafeRect(deckStack);
    pulseDeck();
    const drawn = game.deck.shift();
    const matches = game.field.filter(f => f.month === drawn.month);

    if (actor === 'player' && matches.length === 2) {
      const dName = cardName(drawn);
      setToast(L(`山札から「${dName}」！取る場札を選んでください`, `Deck drew "${dName}"! Choose a field card`));
      addLog(L(`山札：「${dName}」が出た（場札を選択中）`, `Deck drew "${dName}" (choosing field card)`), 'player');
      const ok = await animateDrawnToPreview(drawn, token);
      if (!ok || !isTokenValid(token)) return;

      game.pendingDrawCard = drawn;
      game.pendingFieldMatches = matches;
      game.phase = 'PLAYER_CHOOSE_DRAW_FIELD';
      updateFieldChoiceAdvice(drawn, matches);
      renderAll();
      return;
    }

    if (actor === 'cpu' && matches.length === 2) {
      const best = analyzeBestFieldChoice(drawn, matches, game.cpuCaptured, game.playerCaptured, 'balanced');
      await finalizeDrawCapture('cpu', drawn, [best.fieldCard], deckRect, true, token);
      return;
    }

    await finalizeDrawCapture(actor, drawn, matches, deckRect, true, token);
  }

  async function finalizeDrawCapture(actor, drawn, targetMatches, fromRect, startFaceDown, token) {
    if (!isTokenValid(token)) return;
    game.phase = 'ANIMATING';
    const label = actor === 'player' ? L('あなた', 'Your ') : L('CPU', 'CPU ');
    const dName = cardName(drawn);

    let ok = false;
    if (targetMatches.length === 0) {
      addLog(L(`${label}山札：「${dName}」は場へ`, `${label}deck drew "${dName}" → field`), actor);
      setToast(L(`山札「${dName}」→ 場に出ました`, `Deck drew "${dName}" → to field`));
      ok = await playCardToFieldAnimation(drawn, fromRect, startFaceDown, token);
    } else {
      const names = targetMatches.map(c => cardName(c)).join(L('・', ', '));
      addLog(L(`${label}山札：「${dName}」で「${names}」を獲得`, `${label}deck drew "${dName}" & captured "${names}"`), actor);
      setToast(L(`山札「${dName}」→「${names}」を獲得！`, `Deck drew "${dName}" → captured "${names}"!`));
      ok = await playCardMatchAndCaptureAnimation(actor, drawn, targetMatches, fromRect, startFaceDown, token);
    }

    if (!ok || !isTokenValid(token)) return;
    await sleep(160);
    if (!isTokenValid(token)) return;
    afterActorTurnCompleted(actor);
  }

  function afterActorTurnCompleted(actor) {
    const ownCap = actor === 'player' ? game.playerCaptured : game.cpuCaptured;
    const oppCap = actor === 'player' ? game.cpuCaptured : game.playerCaptured;
    const ownHand = actor === 'player' ? game.playerHand : game.cpuHand;
    const prevPts = actor === 'player' ? game.playerLastYakuPts : game.cpuLastYakuPts;
    const oppKoikoi = actor === 'player' ? game.cpuKoikoiCount > 0 : game.playerKoikoiCount > 0;

    const evalRes = evaluateYaku(ownCap);

    // 新しい役成立または点数アップがあった場合
    if (evalRes.totalPoints > prevPts) {
      if (actor === 'player') {
        game.playerLastYakuPts = evalRes.totalPoints;
      } else {
        game.cpuLastYakuPts = evalRes.totalPoints;
      }

      sfx.yakuChime();
      const yakuNames = evalRes.yakus.map(y => y.name).join(L('・', ', '));
      addLog(L(
        `★ ${actor === 'player' ? 'あなた' : 'CPU'}に役成立：${yakuNames}（${evalRes.totalPoints}文）`,
        `★ ${actor === 'player' ? 'You' : 'CPU'} formed Yaku: ${yakuNames} (${evalRes.totalPoints} pts)`
      ), 'yaku');

      GaTracker.track('hanafuda_yaku_formed', {
        actor: actor,
        yaku_names: yakuNames,
        points: evalRes.totalPoints,
        round_num: game.roundNum
      });

      // 手札がもう0枚なら自動的に「あがり」
      if (ownHand.length === 0) {
        resolveAgari(actor, evalRes);
        return;
      }

      if (actor === 'player') {
        openKoikoiModal(evalRes);
        return;
      } else {
        // CPUのこいこい判断
        const cpuDecision = decideCpuKoikoi(evalRes.totalPoints, oppKoikoi);
        if (cpuDecision === 'koikoi') {
          game.cpuKoikoiCount++;
          sfx.koikoiCall();
          addLog(L('🔥 CPUが「こいこい！」を宣言しました', '🔥 CPU declared Koi-Koi!'), 'yaku');
          setToast(L('CPU「こいこい！」続行します', 'CPU declared Koi-Koi! Continuing'));
          renderAll();
          setTimeout(() => proceedNextTurn(actor), 700);
        } else {
          resolveAgari('cpu', evalRes);
        }
        return;
      }
    }

    // 両者手札が尽きたら流局
    if (game.playerHand.length === 0 && game.cpuHand.length === 0) {
      finishRound(null, 0, [], true, '手札が尽きたため流局（引き分け）となりました。');
      return;
    }

    proceedNextTurn(actor);
  }

  function proceedNextTurn(lastActor) {
    if (lastActor === 'player') {
      if (game.cpuHand.length > 0) beginCpuTurn();
      else if (game.playerHand.length > 0) beginPlayerTurn();
      else finishRound(null, 0, [], true, '手札が尽きたため流局となりました。');
    } else {
      if (game.playerHand.length > 0) beginPlayerTurn();
      else if (game.cpuHand.length > 0) beginCpuTurn();
      else finishRound(null, 0, [], true, '手札が尽きたため流局となりました。');
    }
  }

  // =========================================================================
  // 9. CPU の思考ロジック（初級・中級・上級・リアルモーション付き）
  // =========================================================================
  async function executeCpuTurn(token) {
    if (!isTokenValid(token)) return;
    if (game.cpuHand.length === 0) {
      proceedNextTurn('cpu');
      return;
    }

    const analysis = analyzeBestHandMove(
      game.cpuHand,
      game.field,
      game.cpuCaptured,
      game.playerCaptured,
      game.aiLevel === 'hard' ? 'balanced' : 'quick'
    );

    let chosenMove = analysis.best;
    if (game.aiLevel === 'easy' && analysis.all.length > 1) {
      // 初級：上位からランダム気味に選ぶ
      const pool = analysis.all.slice(0, Math.min(4, analysis.all.length));
      chosenMove = pool[Math.floor(Math.random() * pool.length)];
    } else if (game.aiLevel === 'normal' && analysis.all.length > 1 && Math.random() < 0.22) {
      // 中級：たまに2番手を選ぶ
      chosenMove = analysis.all[1];
    }

    const hCard = chosenMove.handCard;

    // CPUの伏せ札の現在位置（中央付近）を出発点として記録
    const cpuBacks = cpuHandEl.querySelectorAll('.card-back-mini');
    const sourceBackEl = cpuBacks.length > 0 ? cpuBacks[Math.floor(cpuBacks.length / 2)] : cpuHandEl;
    const fromRect = getSafeRect(sourceBackEl, cpuHandEl);

    game.cpuHand = game.cpuHand.filter(c => c.id !== hCard.id);
    game.phase = 'ANIMATING';

    const matches = game.field.filter(f => f.month === hCard.month);
    let targetMatches = [];
    if (matches.length === 1 || matches.length === 3) {
      targetMatches = matches;
    } else if (matches.length === 2) {
      targetMatches = [chosenMove.targetFieldCard || matches[0]];
    }

    let ok = false;
    const cName = cardName(hCard);
    if (targetMatches.length === 0) {
      addLog(L(`CPU：「${cName}」を場に出した`, `CPU discarded "${cName}"`), 'cpu');
      setToast(L(`CPUは「${cName}」を場に出しました`, `CPU discarded "${cName}"`));
      ok = await playCardToFieldAnimation(hCard, fromRect, true, token);
    } else {
      const names = targetMatches.map(c => cardName(c)).join(L('・', ', '));
      addLog(L(`CPU：「${cName}」で「${names}」を獲得`, `CPU played "${cName}" & captured "${names}"`), 'cpu');
      setToast(L(`CPUが「${names}」を獲得！`, `CPU captured "${names}"!`));
      ok = await playCardMatchAndCaptureAnimation('cpu', hCard, targetMatches, fromRect, true, token);
    }

    if (!ok || !isTokenValid(token)) return;
    await sleep(180);
    if (!isTokenValid(token)) return;
    await performDeckDraw('cpu', token);
  }

  function decideCpuKoikoi(points, playerKoikoi) {
    if (playerKoikoi || points >= 7 || game.cpuHand.length <= 1) return 'agari';
    const advice = analyzeKoikoiDecision(
      game.cpuHand,
      game.cpuCaptured,
      game.playerCaptured,
      playerKoikoi,
      points,
      game.aiLevel === 'hard' ? 'balanced' : 'yaku'
    );
    if (game.aiLevel === 'easy') {
      return points <= 2 && game.cpuHand.length >= 3 && Math.random() < 0.55 ? 'koikoi' : 'agari';
    }
    return advice.decision;
  }

  // =========================================================================
  // 10. こいこい判断・あがり・決着処理
  // =========================================================================
  function openKoikoiModal(evalRes) {
    game.phase = 'PLAYER_KOIKOI';
    const oppKoikoi = game.cpuKoikoiCount > 0;
    const advice = analyzeKoikoiDecision(
      game.playerHand,
      game.playerCaptured,
      game.cpuCaptured,
      oppKoikoi,
      evalRes.totalPoints,
      game.supportMode
    );
    game.pendingKoikoiAdvice = advice;

    let finalPts = evalRes.totalPoints;
    const multNotes = [];
    if (evalRes.totalPoints >= 7) { finalPts *= 2; multNotes.push(L('7文以上 2倍', '7+ pts ×2')); }
    if (oppKoikoi) { finalPts *= 2; multNotes.push(L('こいこい返し 2倍', 'Koi-Koi Counter ×2')); }

    koikoiModalTitle.textContent = L(`役成立！（計 ${finalPts}文）`, `Yaku Formed! (${finalPts} pts)`);
    koikoiModalSub.textContent = multNotes.length > 0
      ? L(`ボーナス適用（${multNotes.join(' × ')}）！ここで確定するか、さらに上を狙いますか？`, `Bonus active (${multNotes.join(' × ')})! Stop now or call Koi-Koi for more?`)
      : L('「あがり」で点数を確定するか、「こいこい」でさらに高得点を狙うか選べます。', 'Choose Stop & Win to bank points, or Koi-Koi to continue for higher score.');

    koikoiYakuList.innerHTML = evalRes.yakus.map(y => `
      <div class="yaku-row achieved">
        <span>🌸 ${y.name}</span>
        <span class="yaku-pts">${ptsText(y.points)}</span>
      </div>
    `).join('');

    if (game.aiSupportEnabled) {
      koikoiAiBox.style.display = 'block';
      koikoiAiTitle.textContent = `✨ ${advice.headline}`;
      koikoiAiDesc.textContent = advice.reason;
    } else {
      koikoiAiBox.style.display = 'none';
    }

    koikoiModal.classList.remove('hidden');
    renderAll();
  }

  function onPlayerKoikoiDecision(decision) {
    if (game.phase !== 'PLAYER_KOIKOI') return;
    koikoiModal.classList.add('hidden');
    const evalRes = evaluateYaku(game.playerCaptured);
    const rec = game.pendingKoikoiAdvice ? game.pendingKoikoiAdvice.decision : 'none';

    GaTracker.track('hanafuda_koikoi_decision', {
      decision: decision,
      points: evalRes.totalPoints,
      ai_recommendation: rec,
      followed_ai: decision === rec,
      round_num: game.roundNum
    });

    if (decision === 'koikoi') {
      game.playerKoikoiCount++;
      sfx.koikoiCall();
      addLog(L('🔥 あなたが「こいこい！」を宣言しました', '🔥 You declared Koi-Koi!'), 'yaku');
      setToast(L('こいこい宣言！さらに高得点を狙います', 'Koi-Koi declared! Pushing for more points'));
      renderAll();
      proceedNextTurn('player');
    } else {
      resolveAgari('player', evalRes);
    }
  }

  function resolveAgari(winner, evalRes) {
    const oppKoikoi = winner === 'player' ? game.cpuKoikoiCount > 0 : game.playerKoikoiCount > 0;
    let pts = evalRes.totalPoints;
    const notes = [];
    if (evalRes.totalPoints >= 7) {
      pts *= 2;
      notes.push(L('7文以上2倍', '7+ pts ×2'));
    }
    if (oppKoikoi) {
      pts *= 2;
      notes.push(L('相手こいこい返し2倍', 'Koi-Koi counter ×2'));
    }
    const extraDesc = notes.length > 0
      ? L(`ボーナス（${notes.join(' × ')}）込みで ${pts}文 を獲得！`, `Scored ${pts} pts with bonus (${notes.join(' × ')})!`)
      : L(`合計 ${pts}文 を獲得！`, `Scored ${pts} pts!`);
    finishRound(winner, pts, evalRes.yakus, false, extraDesc);
  }

  function finishRound(winner, points, yakus, isDraw, descText) {
    game.phase = 'ROUND_OVER';
    if (winner === 'player') {
      game.playerTotalScore += points;
      game.dealer = 'player';
      sfx.winFanfare();
      addLog(L(`🏆 第${game.roundNum}月：あなたの勝利（+${points}文）`, `🏆 Month ${game.roundNum}: You win (+${points} pts)`), 'yaku');
    } else if (winner === 'cpu') {
      game.cpuTotalScore += points;
      game.dealer = 'cpu';
      sfx.loseTone();
      addLog(L(`💥 第${game.roundNum}月：CPUの勝利（+${points}文）`, `💥 Month ${game.roundNum}: CPU wins (+${points} pts)`), 'cpu');
    } else {
      addLog(L(`🤝 第${game.roundNum}月：流局（引き分け）`, `🤝 Month ${game.roundNum}: Draw`), '');
    }

    GaTracker.track('round_end', {
      round_num: game.roundNum,
      winner: isDraw ? 'draw' : winner,
      points: points,
      yaku_names: yakus.map(y => y.name).join('・') || 'none',
      player_koikoi_count: game.playerKoikoiCount,
      cpu_koikoi_count: game.cpuKoikoiCount,
      is_draw: isDraw
    });

    const isFinalRound = game.roundNum >= game.roundsTotal;

    if (isFinalRound) {
      game.phase = 'MATCH_OVER';
      const matchWinner = game.playerTotalScore > game.cpuTotalScore
        ? 'player'
        : game.playerTotalScore < game.cpuTotalScore
          ? 'cpu'
          : 'draw';

      resultModalBadge.textContent = 'FINAL RESULT';
      resultModalTitle.textContent = matchWinner === 'player'
        ? L('🎉 対局勝利！おめでとうございます！', '🎉 Match Victory! Congratulations!')
        : matchWinner === 'cpu'
          ? L('🤖 対局終了（CPUの勝利）', '🤖 Match Complete (CPU Wins)')
          : L('🤝 対局終了（引き分け）', '🤝 Match Complete (Draw)');
      resultModalDesc.textContent = L(
        `最終スコア：あなた ${game.playerTotalScore}文 vs CPU ${game.cpuTotalScore}文（第${game.roundNum}月：${descText}）`,
        `Final Score: You ${game.playerTotalScore} pts vs CPU ${game.cpuTotalScore} pts (Month ${game.roundNum}: ${descText})`
      );
      resultNextBtn.textContent = L('🔄 もう一度対局する', '🔄 Play Again');

      const playTimeSec = Math.round((performance.now() - game.matchStartTime) / 1000);
      GaTracker.track('game_over', {
        winner: matchWinner,
        player_score: game.playerTotalScore,
        cpu_score: game.cpuTotalScore,
        rounds_total: game.roundsTotal,
        ai_level: game.aiLevel,
        ai_support_enabled: game.aiSupportEnabled,
        ai_support_used_count: game.aiSupportUsedCount,
        play_time_sec: playTimeSec
      });
      if (window.ScoreAPI) {
        window.ScoreAPI.recordAndNotify({
          gameId: 'hnfd',
          score: game.playerTotalScore,
          order: 'desc',
          meta: {
            result: matchWinner,
            cpuScore: game.cpuTotalScore,
            level: game.aiLevel
          }
        });
      }
    } else {
      resultModalBadge.textContent = `MONTH ${game.roundNum} / ${game.roundsTotal}`;
      resultModalTitle.textContent = winner === 'player'
        ? L(`🌸 第${game.roundNum}月 あなたの勝ち！（+${points}文）`, `🌸 Month ${game.roundNum}: You Win! (+${points} pts)`)
        : winner === 'cpu'
          ? L(`🤖 第${game.roundNum}月 CPUの勝ち（+${points}文）`, `🤖 Month ${game.roundNum}: CPU Wins (+${points} pts)`)
          : L(`🤝 第${game.roundNum}月 流局（引き分け）`, `🤝 Month ${game.roundNum}: Draw`);
      resultModalDesc.textContent = L(
        `${descText}（現在スコア：あなた ${game.playerTotalScore}文 / CPU ${game.cpuTotalScore}文）`,
        `${descText} (Score: You ${game.playerTotalScore} pts / CPU ${game.cpuTotalScore} pts)`
      );
      resultNextBtn.textContent = L(`第${game.roundNum + 1}月へ進む ▶`, `Continue to Month ${game.roundNum + 1} ▶`);
    }

    resultYakuList.innerHTML = yakus.length > 0
      ? yakus.map(y => `
          <div class="yaku-row achieved">
            <span>🎴 ${y.name}</span>
            <span class="yaku-pts">${ptsText(y.points)}</span>
          </div>
        `).join('')
      : `<div class="yaku-row"><span>${L('成立役なし', 'No Yaku')}</span><span class="yaku-pts">${ptsText(0)}</span></div>`;

    resultModal.classList.remove('hidden');
    renderAll();
  }

  // =========================================================================
  // 11. AI戦術サポート UI更新
  // =========================================================================
  function updatePlayerAdvice() {
    if (game.phase !== 'PLAYER_HAND' || game.playerHand.length === 0) {
      game.currentAdvice = null;
      return;
    }
    const res = analyzeBestHandMove(
      game.playerHand,
      game.field,
      game.playerCaptured,
      game.cpuCaptured,
      game.supportMode
    );
    game.currentAdvice = res.best ? { type: 'hand', ...res.best } : null;
  }

  function updateFieldChoiceAdvice(sourceCard, matches) {
    const best = analyzeBestFieldChoice(
      sourceCard,
      matches,
      game.playerCaptured,
      game.cpuCaptured,
      game.supportMode
    );
    game.currentAdvice = best ? { type: 'field', sourceCard, ...best } : null;
  }

  function renderAiAdvisor() {
    const canAuto =
      game.phase === 'PLAYER_HAND' ||
      game.phase === 'PLAYER_CHOOSE_FIELD' ||
      game.phase === 'PLAYER_CHOOSE_DRAW_FIELD';
    aiAutoMoveBtn.disabled = !canAuto;

    if (!game.aiSupportEnabled) {
      aiHeadline.textContent = L('AI推奨表示はOFFです', 'AI Hints are OFF');
      aiReason.textContent = L(
        '右上の「推奨表示」をONにすると、最善札のハイライトと戦術理由が表示されます。',
        'Turn on "Hints" above to highlight the best move and show tactical reasoning.'
      );
      aiSubTags.innerHTML = '';
      return;
    }

    if (game.phase === 'CPU_TURN' || game.phase === 'ANIMATING') {
      aiHeadline.textContent = L('🤖 相手の進行を見守っています…', '🤖 Watching opponent\'s turn…');
      aiReason.textContent = L(
        'あなたの手番になり次第、場札と手札から最善手を分析します。',
        'AI will analyze the best move as soon as it is your turn.'
      );
      aiSubTags.innerHTML = '';
      return;
    }

    if (!game.currentAdvice) {
      aiHeadline.textContent = L('✨ 局面の進行を待機中', '✨ Waiting for next decision');
      aiReason.textContent = L('次の手番でおすすめの一手を提案します。', 'Best move advice will appear on your next turn.');
      aiSubTags.innerHTML = '';
      return;
    }

    const adv = game.currentAdvice;
    if (adv.type === 'hand') {
      const hn = cardName(adv.handCard);
      if (adv.targetFieldCard) {
        const fn = cardName(adv.targetFieldCard);
        aiHeadline.textContent = adv.matchCount === 3
          ? L(`推奨：「${hn}」で同月4枚を総取り！`, `Best: Play "${hn}" to sweep all 4 cards!`)
          : L(`推奨：「${hn}」→ 場の「${fn}」を取る`, `Best: Play "${hn}" → Capture "${fn}"`);
      } else {
        aiHeadline.textContent = L(`推奨：「${hn}」を場に出す`, `Best: Discard "${hn}" to field`);
      }
      aiReason.textContent = adv.reasons.join(L('。', '. ')) + L('。', '.');
      aiSubTags.innerHTML = (adv.tags || []).map(t => `<span class="ai-tag ${t.cls}">${t.text}</span>`).join('');
    } else if (adv.type === 'field') {
      const fn = cardName(adv.fieldCard);
      aiHeadline.textContent = L(`推奨：場の「${fn}」を選択`, `Best: Pick "${fn}" from the field`);
      aiReason.textContent = adv.reasons.join(L('。', '. ')) + L('。', '.');
      aiSubTags.innerHTML = (adv.tags || []).map(t => `<span class="ai-tag ${t.cls}">${t.text}</span>`).join('');
    }
  }

  function executeAiAutoMove() {
    if (game.phase === 'PLAYER_HAND') {
      updatePlayerAdvice();
      if (!game.currentAdvice || !game.currentAdvice.handCard) return;
      const adv = game.currentAdvice;
      game.aiSupportUsedCount++;
      GaTracker.track('ai_auto_move', {
        round_num: game.roundNum,
        turn_num: game.turnNum,
        support_mode: game.supportMode
      });
      const matches = game.field.filter(f => f.month === adv.handCard.month);
      const handEl = playerHandEl.querySelector(`[data-hand-id="${adv.handCard.id}"]`);
      const fromRect = getSafeRect(handEl, playerHandEl);
      if (matches.length === 2 && adv.targetFieldCard) {
        resolvePlayerHandPlay(adv.handCard, [adv.targetFieldCard], fromRect);
      } else {
        resolvePlayerHandPlay(adv.handCard, matches, fromRect);
      }
    } else if (game.phase === 'PLAYER_CHOOSE_FIELD' || game.phase === 'PLAYER_CHOOSE_DRAW_FIELD') {
      if (!game.currentAdvice || !game.currentAdvice.fieldCard) return;
      game.aiSupportUsedCount++;
      GaTracker.track('ai_auto_move', {
        round_num: game.roundNum,
        turn_num: game.turnNum,
        support_mode: game.supportMode
      });
      onPlayerFieldCardClick(game.currentAdvice.fieldCard.id);
    }
  }

  // =========================================================================
  // 12. 描画処理（カード・獲得札・役状況・ログ）
  // =========================================================================
  function createCardElement(card, opts = {}) {
    const el = document.createElement(opts.clickable ? 'button' : 'div');
    if (opts.clickable) el.type = 'button';
    el.className = 'hf-card';
    if (card.type === 'hikari') el.classList.add('hikari-frame');
    if (opts.mini) el.classList.add('mini');
    if (opts.clickable) el.classList.add('playable');
    if (opts.matchable) el.classList.add('matchable');
    if (opts.selected) el.classList.add('selected-card');
    if (opts.selectableField) el.classList.add('selectable-field');
    if (opts.dimmed) el.classList.add('dimmed');
    if (opts.aiRecommended) el.classList.add('ai-recommended');
    if (opts.hidden) el.classList.add('anim-placeholder');
    if (opts.newlyCaptured) el.classList.add('newly-captured');
    if (opts.dataKey && opts.dataVal) el.setAttribute(opts.dataKey, opts.dataVal);

    const cn = cardName(card);
    const tl = typeLabel(card.type);
    el.title = L(`${card.month}月 ${cn}（${tl}）`, `Month ${card.month} — ${cn} (${tl})`);
    el.setAttribute('aria-label', el.title);

    const inner = document.createElement('div');
    inner.className = 'hf-card-inner';
    inner.innerHTML = buildCardSvg(card);

    const mBadge = document.createElement('span');
    mBadge.className = 'hf-month-badge';
    mBadge.textContent = String(card.month);
    inner.appendChild(mBadge);

    if (!opts.mini) {
      const tBadge = document.createElement('span');
      tBadge.className = `hf-type-badge ${card.type}`;
      tBadge.textContent = typeShortBadge(card.type);
      inner.appendChild(tBadge);
    }

    el.appendChild(inner);

    if (opts.aiRecommended && !opts.mini) {
      const rec = document.createElement('span');
      rec.className = 'ai-rec-tag';
      rec.textContent = L('★ AI推奨', '★ AI Pick');
      el.appendChild(rec);
    } else if (opts.matchCount > 0 && !opts.mini) {
      const dot = document.createElement('span');
      dot.className = 'match-dot';
      dot.textContent = opts.matchCount > 1 ? String(opts.matchCount) : '✓';
      el.appendChild(dot);
    }

    if (opts.onClick) {
      el.addEventListener('click', opts.onClick);
    }
    return el;
  }

  function renderCapturedTray(container, cards) {
    container.innerHTML = '';
    if (cards.length === 0) {
      container.innerHTML = `<span class="cap-empty">${L('獲得札はまだありません', 'No captured cards yet')}</span>`;
      return;
    }
    const groups = [
      { key: 'hikari', label: L('光', 'Bright '), list: cards.filter(c => c.type === 'hikari') },
      { key: 'tane',   label: L('タネ', 'Animal '), list: cards.filter(c => c.type === 'tane') },
      { key: 'tan',    label: L('短', 'Ribbon '), list: cards.filter(c => c.type === 'tan') },
      { key: 'kasu',   label: L('カス', 'Chaff '), list: cards.filter(c => c.type === 'kasu') }
    ];
    for (const g of groups) {
      if (g.list.length === 0) continue;
      const wrap = document.createElement('div');
      wrap.className = 'cap-group';
      const tag = document.createElement('span');
      tag.className = `cap-tag ${g.key}`;
      tag.textContent = `${g.label}${g.list.length}`;
      wrap.appendChild(tag);

      const miniRow = document.createElement('div');
      miniRow.className = 'cap-cards-mini';
      for (const c of g.list) {
        miniRow.appendChild(createCardElement(c, {
          mini: true,
          hidden: game.hiddenCardIds.has('cap:' + c.id),
          newlyCaptured: game.newlyCapturedIds.has(c.id),
          dataKey: 'data-cap-id',
          dataVal: c.id
        }));
      }
      wrap.appendChild(miniRow);
      container.appendChild(wrap);
    }
  }

  function renderYakuMonitor() {
    const pEval = evaluateYaku(game.playerCaptured);
    const cEval = evaluateYaku(game.cpuCaptured);
    const pReaches = detectReaches(game.playerCaptured, game.cpuCaptured);
    const cReaches = detectReaches(game.cpuCaptured, game.playerCaptured);

    playerYakuSummary.textContent = pEval.yakus.length > 0
      ? L(`成立役: ${pEval.yakus.map(y => y.name).join('・')} (${pEval.totalPoints}文)`, `Yaku: ${pEval.yakus.map(y => y.name).join(', ')} (${pEval.totalPoints} pts)`)
      : L('成立役: なし', 'Yaku: None');

    cpuYakuSummary.textContent = cEval.yakus.length > 0
      ? L(`成立役: ${cEval.yakus.map(y => y.name).join('・')} (${cEval.totalPoints}文)`, `Yaku: ${cEval.yakus.map(y => y.name).join(', ')} (${cEval.totalPoints} pts)`)
      : L('成立役: なし', 'Yaku: None');

    const rows = [];

    for (const y of pEval.yakus) {
      rows.push(`
        <div class="yaku-row achieved">
          <span>🌸 ${L('あなた成立：', 'Your Yaku: ')}<strong>${y.name}</strong></span>
          <span class="yaku-pts">${ptsText(y.points)}</span>
        </div>
      `);
    }

    for (const r of pReaches.slice(0, 4)) {
      rows.push(`
        <div class="yaku-row reach">
          <span>✨ ${L('リーチ：', '1-Away: ')}<strong>${r.name}</strong>（${r.desc}）</span>
          <span class="yaku-pts">${ptsText(r.points)}+</span>
        </div>
      `);
    }

    for (const r of cReaches.filter(x => x.points >= 5).slice(0, 3)) {
      rows.push(`
        <div class="yaku-row danger">
          <span>⚠️ ${L('CPU警戒：', 'CPU Threat: ')}<strong>${r.name}</strong>（${r.desc}）</span>
          <span class="yaku-pts" style="color:#fda4af;">${ptsText(r.points)}</span>
        </div>
      `);
    }

    if (rows.length === 0) {
      rows.push(`<div class="yaku-row"><span>${L('まだ成立役・リーチはありません。光札・菊に盃・猪鹿蝶・赤青短から狙いましょう。', 'No Yaku or 1-away threats yet. Aim for Brights, Sake Cup, Boar-Deer-Butterfly, or Ribbons!')}</span></div>`);
    }

    reachCountBadge.textContent = L(
      `あなたリーチ ${pReaches.length} / 警戒 ${cReaches.filter(x => x.points >= 5).length}`,
      `1-Away: ${pReaches.length} / Alerts: ${cReaches.filter(x => x.points >= 5).length}`
    );
    yakuStatusList.innerHTML = rows.join('');
  }

  function renderLogs() {
    logList.innerHTML = game.logs.map(item =>
      `<div class="log-item ${item.type}">${item.text}</div>`
    ).join('');
  }

  function renderAll() {
    // スコア・親・こいこい表示
    playerTotalScoreEl.textContent = String(game.playerTotalScore);
    cpuTotalScoreEl.textContent = String(game.cpuTotalScore);
    playerOyaBadge.style.display = game.dealer === 'player' ? 'inline-block' : 'none';
    cpuOyaBadge.style.display = game.dealer === 'cpu' ? 'inline-block' : 'none';
    playerKoikoiBadge.style.display = game.playerKoikoiCount > 0 ? 'inline-block' : 'none';
    cpuKoikoiBadge.style.display = game.cpuKoikoiCount > 0 ? 'inline-block' : 'none';

    roundLabel.textContent = L(`第${game.roundNum}月 / 全${game.roundsTotal}月`, `Month ${game.roundNum} / ${game.roundsTotal}`);
    turnBanner.textContent =
      game.phase === 'CPU_TURN' ? L('🤖 CPU思考中', '🤖 CPU Thinking') :
      game.phase === 'PLAYER_KOIKOI' ? L('🔥 こいこい判断', '🔥 Koi-Koi Decision') :
      game.phase === 'PLAYER_CHOOSE_FIELD' || game.phase === 'PLAYER_CHOOSE_DRAW_FIELD' ? L('🌿 場札を選択', '🌿 Choose Field Card') :
      game.phase === 'ROUND_OVER' || game.phase === 'MATCH_OVER' ? L('🏆 決着', '🏆 Finished') :
      L('🌸 あなたの番', '🌸 Your Turn');

    deckCountEl.textContent = String(game.deck.length);

    // めくった山札のプレビュー枠（2枚択一待機時）
    drawnCardHolder.innerHTML = '';
    if (game.drawnPreviewCard) {
      drawnCardHolder.classList.add('visible');
      drawnCardHolder.appendChild(createCardElement(game.drawnPreviewCard, {
        hidden: game.hiddenCardIds.has('drawn:' + game.drawnPreviewCard.id),
        dataKey: 'data-drawn-id',
        dataVal: game.drawnPreviewCard.id
      }));
    } else {
      drawnCardHolder.classList.remove('visible');
    }

    // 2枚選択バナー
    const isChoosingField = game.phase === 'PLAYER_CHOOSE_FIELD' || game.phase === 'PLAYER_CHOOSE_DRAW_FIELD';
    choiceBanner.classList.toggle('visible', isChoosingField);
    if (game.phase === 'PLAYER_CHOOSE_FIELD' && game.pendingHandCard) {
      const hn = cardName(game.pendingHandCard);
      choiceBannerText.textContent = L(`🌿 「${hn}」で取る場札をタップしてください`, `🌿 Tap which field card to capture with "${hn}"`);
      cancelSelectBtn.style.display = 'inline-flex';
    } else if (game.phase === 'PLAYER_CHOOSE_DRAW_FIELD' && game.pendingDrawCard) {
      const dn = cardName(game.pendingDrawCard);
      choiceBannerText.textContent = L(`🎴 山札「${dn}」で取る場札をタップしてください`, `🎴 Deck drew "${dn}" — tap which field card to capture`);
      cancelSelectBtn.style.display = 'none';
    }

    // 相手手札（伏せ札）
    cpuHandEl.innerHTML = '';
    for (let i = 0; i < game.cpuHand.length; i++) {
      const back = document.createElement('div');
      back.className = 'card-back-mini';
      cpuHandEl.appendChild(back);
    }

    // 獲得札
    renderCapturedTray(cpuCapturedEl, game.cpuCaptured);
    renderCapturedTray(playerCapturedEl, game.playerCaptured);

    // 場札
    const selectableIds = new Set(game.pendingFieldMatches.map(c => c.id));
    const aiRecFieldId =
      game.aiSupportEnabled && game.currentAdvice
        ? (game.currentAdvice.type === 'field'
            ? game.currentAdvice.fieldCard?.id
            : (game.currentAdvice.type === 'hand' && game.phase === 'PLAYER_HAND'
                ? game.currentAdvice.targetFieldCard?.id
                : null))
        : null;

    fieldGrid.innerHTML = '';
    for (const fCard of game.field) {
      const isSelectable = isChoosingField && selectableIds.has(fCard.id);
      const isRec = isChoosingField && aiRecFieldId === fCard.id;
      const cardEl = createCardElement(fCard, {
        clickable: isSelectable,
        selectableField: isSelectable,
        dimmed: isChoosingField && !isSelectable,
        aiRecommended: isRec,
        hidden: game.hiddenCardIds.has('field:' + fCard.id),
        dataKey: 'data-field-id',
        dataVal: fCard.id,
        onClick: isSelectable ? () => onPlayerFieldCardClick(fCard.id) : null
      });
      fieldGrid.appendChild(cardEl);
    }

    // あなたの手札
    const canPlayHand = game.phase === 'PLAYER_HAND';
    const aiRecHandId =
      game.aiSupportEnabled && canPlayHand && game.currentAdvice && game.currentAdvice.type === 'hand'
        ? game.currentAdvice.handCard?.id
        : null;

    playerHandEl.innerHTML = '';
    for (const hCard of game.playerHand) {
      const matchCount = game.field.filter(f => f.month === hCard.month).length;
      const isSelected = game.pendingHandCard && game.pendingHandCard.id === hCard.id;
      const isRec = aiRecHandId === hCard.id;
      const cardEl = createCardElement(hCard, {
        clickable: canPlayHand,
        matchable: canPlayHand && matchCount > 0,
        matchCount: canPlayHand ? matchCount : 0,
        selected: isSelected,
        dimmed: !canPlayHand && !isSelected,
        aiRecommended: isRec,
        dataKey: 'data-hand-id',
        dataVal: hCard.id,
        onClick: canPlayHand ? () => onPlayerHandCardClick(hCard.id) : null
      });
      playerHandEl.appendChild(cardEl);
    }

    renderAiAdvisor();
    renderYakuMonitor();
  }

  // =========================================================================
  // 13. イベントリスナー登録
  // =========================================================================
  cancelSelectBtn.addEventListener('click', () => {
    if (game.phase !== 'PLAYER_CHOOSE_FIELD') return;
    game.pendingHandCard = null;
    game.pendingFieldMatches = [];
    game.phase = 'PLAYER_HAND';
    setToast(L('手札を選び直してください', 'Choose another card from your hand'));
    updatePlayerAdvice();
    renderAll();
  });

  aiSupportToggle.addEventListener('change', () => {
    game.aiSupportEnabled = aiSupportToggle.checked;
    GaTracker.track('ai_support_toggle', {
      enabled: game.aiSupportEnabled
    });
    renderAll();
  });

  supportModeSelect.addEventListener('change', () => {
    game.supportMode = supportModeSelect.value;
    GaTracker.track('ai_support_mode_change', {
      mode: game.supportMode
    });
    if (game.phase === 'PLAYER_HAND') {
      updatePlayerAdvice();
    } else if (game.phase === 'PLAYER_CHOOSE_FIELD' && game.pendingHandCard) {
      updateFieldChoiceAdvice(game.pendingHandCard, game.pendingFieldMatches);
    } else if (game.phase === 'PLAYER_CHOOSE_DRAW_FIELD' && game.pendingDrawCard) {
      updateFieldChoiceAdvice(game.pendingDrawCard, game.pendingFieldMatches);
    }
    renderAll();
  });

  aiAutoMoveBtn.addEventListener('click', () => {
    sfx.ensure();
    executeAiAutoMove();
  });

  aiRefreshBtn.addEventListener('click', () => {
    if (game.phase === 'PLAYER_HAND') updatePlayerAdvice();
    renderAll();
  });

  function syncSoundBtnText() {
    soundBtn.classList.toggle('active', sfx.enabled);
    soundBtn.textContent = sfx.enabled ? L('🔊 音 ON', '🔊 SFX ON') : L('🔇 音 OFF', '🔇 SFX OFF');
  }

  aiLevelSelect.addEventListener('change', () => {
    game.aiLevel = aiLevelSelect.value;
    cpuLevelLabel.textContent = getLevelName(game.aiLevel);
    GaTracker.track('ai_level_change', {
      ai_level: game.aiLevel
    });
  });

  roundsSelect.addEventListener('change', () => {
    startNewMatch('rounds_change');
  });

  const bindHnfdAction =
    window.PAudioUI && typeof window.PAudioUI.bindAction === 'function'
      ? window.PAudioUI.bindAction
      : (el, fn) => el && el.addEventListener('click', fn);

  bindHnfdAction(newMatchBtn, () => {
    sfx.ensure();
    startNewMatch('new_match_btn');
  });

  bindHnfdAction(soundBtn, () => {
    sfx.enabled = !sfx.enabled;
    syncSoundBtnText();
  }, { cooldownMs: 180 });
  if (window.PAudioUI && typeof window.PAudioUI.bindPortalBackLinks === 'function') {
    window.PAudioUI.bindPortalBackLinks('hanafuda');
  }

  guideBtn.addEventListener('click', () => {
    guideModal.classList.remove('hidden');
    GaTracker.track('rules_opened', {
      round_num: game.roundNum
    });
  });

  closeGuideBtn.addEventListener('click', () => {
    guideModal.classList.add('hidden');
  });

  guideModal.addEventListener('click', (e) => {
    if (e.target === guideModal) guideModal.classList.add('hidden');
  });

  btnAgari.addEventListener('click', () => onPlayerKoikoiDecision('agari'));
  btnKoikoi.addEventListener('click', () => onPlayerKoikoiDecision('koikoi'));

  resultNextBtn.addEventListener('click', () => {
    sfx.ensure();
    resultModal.classList.add('hidden');
    if (game.phase === 'MATCH_OVER') {
      startNewMatch('rematch_btn');
    } else {
      game.roundNum++;
      startRound();
    }
  });

  // 初期起動後に言語切替トグル配置 ＆ 言語変更時の即時再描画を登録（空手札の先行描画を防止）
  I18N.mountToggle('#topActions', { compact: true });
  I18N.applyDom(HNFD_DICT);
  syncSoundBtnText();
  cpuLevelLabel.textContent = getLevelName(game.aiLevel);
  startNewMatch('page_load');

  I18N.onChange(() => {
    I18N.applyDom(HNFD_DICT);
    syncSoundBtnText();
    cpuLevelLabel.textContent = getLevelName(game.aiLevel);
    if (game.phase === 'PLAYER_HAND') {
      updatePlayerAdvice();
      setToast(L('あなたの手番：手札から1枚選んでください', 'Your turn: choose a card from your hand'));
    } else if (game.phase === 'PLAYER_CHOOSE_FIELD' && game.pendingHandCard) {
      updateFieldChoiceAdvice(game.pendingHandCard, game.pendingFieldMatches);
    } else if (game.phase === 'PLAYER_CHOOSE_DRAW_FIELD' && game.pendingDrawCard) {
      updateFieldChoiceAdvice(game.pendingDrawCard, game.pendingFieldMatches);
    } else if (game.phase === 'PLAYER_KOIKOI') {
      openKoikoiModal(evaluateYaku(game.playerCaptured));
      return;
    }
    renderAll();
  }, false);
})();
