/**
 * Browser Game Collection — 階層化ゲームカタログ一元定義 (games-catalog.js)
 *
 * 物理ディレクトリ（./reversi/, ./chess/, ./gdb/ 等）は既存パス・相対参照互換のため維持し、
 * ポータル上の「大カテゴリ → 中カテゴリ → 個別タイトル」階層およびメタ情報をここで一元管理する。
 *
 * - status: 'live'（実装済み・稼働中） | 'planned'（未実装・企画中アイデア）
 * - kind:   'game'（ゲーム） | 'tool'（非ゲームユーティリティツール）
 */
(function (global) {
  'use strict';

  const QUICK_LAUNCH_TIERS = [
    {
      id: 'learning',
      icon: '📚',
      ja: { label: '学習コンテンツ' },
      en: { label: 'Learning' },
      groups: [
        {
          id: 'learning',
          icon: '',
          ja: { label: '' },
          en: { label: '' }
        }
      ]
    },
    {
      id: 'games',
      icon: '🎮',
      ja: { label: 'ゲーム' },
      en: { label: 'Games' },
      groups: [
        {
          id: 'board_logic',
          icon: '🧠',
          ja: { label: 'ボード＆論理思考' },
          en: { label: 'Board & Logic' }
        },
        {
          id: 'card_table',
          icon: '🃏',
          ja: { label: 'カード＆テーブル' },
          en: { label: 'Card & Table' }
        },
        {
          id: 'puzzle_action',
          icon: '⚡',
          ja: { label: 'パズル＆アクション' },
          en: { label: 'Puzzle & Action' }
        }
      ]
    },
    {
      id: 'other',
      icon: '🛠️',
      ja: { label: 'その他' },
      en: { label: 'Others' },
      groups: [
        {
          id: 'other',
          icon: '',
          ja: { label: '' },
          en: { label: '' }
        }
      ]
    }
  ];

  const CATEGORIES = [
    {
      id: 'strategy_board_card',
      icon: '🧠',
      accent: '#f87171',
      kind: 'game',
      ja: {
        name: '思考・ボード＆カード',
        shortName: 'ボード＆カード',
        description: 'AI最善手サポートや戦術解説とともに、読み合いと確率判断をじっくり味わうテーブルゲーム群。'
      },
      en: {
        name: 'Strategy, Board & Card',
        shortName: 'Board & Card',
        description: 'Classic board and card games featuring real-time AI tactical guidance, move explanations, and deep decision making.'
      }
    },
    {
      id: 'puzzle_physics',
      icon: '🧩',
      accent: '#a78bfa',
      kind: 'game',
      ja: {
        name: 'パズル＆物理マージ',
        shortName: 'パズル＆物理',
        description: '論理推論で解くAI解説パズルから、落ちもの空間パズル、爽快な物理マージ・インフレ崩しまで。'
      },
      en: {
        name: 'Puzzle & Physics',
        shortName: 'Puzzle & Physics',
        description: 'From logic-verified AI deduction puzzles to falling-block mastery, physics merging, and overdrive brick breaking.'
      }
    },
    {
      id: 'action_shooting',
      icon: '⚡',
      accent: '#34d399',
      kind: 'game',
      ja: {
        name: 'アクション＆シューティング',
        shortName: 'アクション＆STG',
        description: '直感操作で飛び跳ねる物理アクション、高速ラン、本格和風弾幕ボスラッシュなど反射神経系タイトル。'
      },
      en: {
        name: 'Action & Shooting',
        shortName: 'Action & STG',
        description: 'Reflex-driven arcade games spanning elastic physics jumps, high-speed bike runs, and Japanese bullet-hell boss rushes.'
      }
    },
    {
      id: 'utilities',
      icon: '🛠️',
      accent: '#38bdf8',
      kind: 'tool',
      ja: {
        name: 'ツール・実験アプリ',
        shortName: 'ツール',
        description: 'ゲームとは独立した実用Webアプリ・検証ツール枠（ローカル完結でブラウザからすぐ利用可能）。'
      },
      en: {
        name: 'Utilities & Tools',
        shortName: 'Utilities',
        description: 'Non-game standalone web utilities and experimental tools that run locally right in your browser.'
      }
    }
  ];

  const SUBCATEGORIES = [
    // 1. 思考・ボード＆カード
    {
      id: 'turn_board',
      categoryId: 'strategy_board_card',
      ja: { name: 'ターン制ボード戦略', trait: 'じっくり思考・AI戦術解説' },
      en: { name: 'Turn-Based Board Strategy', trait: 'Deep Tactics • AI Advisor' }
    },
    {
      id: 'traditional_card',
      categoryId: 'strategy_board_card',
      ja: { name: 'カード・トラディショナル', trait: '役作り・手積み物理・AIナビ' },
      en: { name: 'Card & Traditional', trait: 'Hand Reading • Card Physics • AI Nav' }
    },
    {
      id: 'deck_tactics',
      categoryId: 'strategy_board_card',
      ja: { name: 'デッキ構築・ミニ戦略', trait: '企画枠・ローグライト思考' },
      en: { name: 'Deckbuilding & Mini Tactics', trait: 'Concept • Roguelite Strategy' }
    },

    // 2. パズル＆物理マージ
    {
      id: 'ai_logic_puzzle',
      categoryId: 'puzzle_physics',
      ja: { name: 'AI論理推論パズル', trait: '運ゲー排除・根拠図解' },
      en: { name: 'AI Logic Deduction Puzzles', trait: 'No-Guess • Step Explanations' }
    },
    {
      id: 'falling_spatial',
      categoryId: 'puzzle_physics',
      ja: { name: '落ちもの・空間パズル', trait: 'リアルタイム・精密操作' },
      en: { name: 'Falling-Block & Spatial', trait: 'Real-Time • Precision Control' }
    },
    {
      id: 'physics_merge_breaker',
      categoryId: 'puzzle_physics',
      ja: { name: '物理マージ＆ブロック崩し', trait: '物理演算・大連鎖・爽快インフレ' },
      en: { name: 'Physics Merge & Brick Breaker', trait: 'Physics Chains • Overdrive' }
    },
    {
      id: 'kids_learning',
      categoryId: 'puzzle_physics',
      ja: { name: '学習・キッズクイズ', trait: '4さい〜小3・ごほうびシール帳' },
      en: { name: 'Kids Learning & Quiz', trait: 'Ages 4–9 • Reward Sticker Book' }
    },

    // 3. アクション＆シューティング
    {
      id: 'physics_runner',
      categoryId: 'action_shooting',
      ja: { name: '物理・ランアクション', trait: '直感操作・記録アタック' },
      en: { name: 'Physics & Runner Action', trait: 'Intuitive Controls • Score Attack' }
    },
    {
      id: 'danmaku_stg',
      categoryId: 'action_shooting',
      ja: { name: '弾幕シューティング', trait: '極小当たり判定・ボスラッシュ' },
      en: { name: 'Bullet Hell STG', trait: 'Micro Hitbox • Boss Rush' }
    },
    {
      id: 'reflex_survival',
      categoryId: 'action_shooting',
      ja: { name: '瞬間反射・サバイバル', trait: '企画枠・短時間アクション' },
      en: { name: 'Reflex & Survival', trait: 'Concept • Bite-Sized Action' }
    },

    // 4. ツール・実験アプリ
    {
      id: 'map_utility',
      categoryId: 'utilities',
      ja: { name: '位置情報・マップツール', trait: '非ゲーム・ローカル記録' },
      en: { name: 'Location & Map Utility', trait: 'Non-Game • Local Storage' }
    },
    {
      id: 'text_utility',
      categoryId: 'utilities',
      ja: { name: 'メモ・ドキュメントツール', trait: 'Markdown・自動保存・クラウド同期' },
      en: { name: 'Memo & Document Utility', trait: 'Markdown • Auto-Save • Cloud Sync' }
    }
  ];

  const ITEMS = [
    // =========================================================================
    // 1. 思考・ボード＆カード
    // =========================================================================
    {
      id: 'reversi',
      trackGame: 'reversi',
      href: './reversi/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'board_logic',
      categoryId: 'strategy_board_card',
      subcategoryId: 'turn_board',
      icon: '⚫⚪',
      accent: '#fca5a5',
      ctaClass: 'reversi',
      aiAssist: true,
      tempo: 'think',
      isNew: false,
      ja: {
        title: 'オセロ（リバーシ）',
        shortTitle: 'オセロ',
        pill: 'AI戦略ボードゲーム',
        desc: '10,000局の自己対戦学習済みAIと「相手をパスさせる」「角確保」「低開放度」など4つの戦略サポートモード・戦術理由解説を搭載しています。',
        ctaLabel: '⚫⚪ オセロ',
        linkLabel: '▶ オセロをプレイする',
        tags: ['AI最善手解説', '1万局学習AI', 'じっくり思考']
      },
      en: {
        title: 'Othello (Reversi)',
        shortTitle: 'Othello',
        pill: 'AI Strategy Board',
        desc: 'Trained through 10,000 self-play games with 4 tactical AI advisor modes (Force Pass, Corner Control, Low Mobility, Balanced) and real-time explanations.',
        ctaLabel: '⚫⚪ Othello',
        linkLabel: '▶ Play Othello',
        tags: ['AI Move Advisor', '10k Self-Play AI', 'Turn-Based']
      }
    },
    {
      id: 'chess',
      trackGame: 'chess',
      href: './chess/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'board_logic',
      categoryId: 'strategy_board_card',
      subcategoryId: 'turn_board',
      icon: '♔♕',
      accent: '#38bdf8',
      ctaClass: 'chess',
      aiAssist: true,
      tempo: 'think',
      isNew: false,
      ja: {
        title: 'チェス（Chess）',
        shortTitle: 'チェス',
        pill: '戦略ボードゲーム',
        desc: 'AIヒント解説・千日手防止機能を備えた本格ブラウザチェス。PCのワイド画面でもスマホの縦画面でも快適に読み合いを楽しめます。',
        ctaLabel: '♔ チェス',
        linkLabel: '▶ チェスをプレイする',
        tags: ['AIヒント解説', '千日手防止', 'じっくり思考']
      },
      en: {
        title: 'Chess (AI Master)',
        shortTitle: 'Chess',
        pill: 'Strategy Board',
        desc: 'Classic chess with AI tactical hints, repetition guards, move explanations, and full responsive layout for desktop and mobile play.',
        ctaLabel: '♔ Chess',
        linkLabel: '▶ Play Chess',
        tags: ['AI Tactical Hints', 'Anti-Repetition', 'Turn-Based']
      }
    },
    {
      id: 'mnkr',
      trackGame: 'mancala',
      href: './mnkr/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'board_logic',
      categoryId: 'strategy_board_card',
      subcategoryId: 'turn_board',
      icon: '🪵🪨',
      accent: '#f2be54',
      ctaClass: 'mnkr',
      aiAssist: true,
      tempo: 'think',
      isNew: true,
      ja: {
        title: 'マンカラ（Mancala / Kalah）',
        shortTitle: 'マンカラ',
        pill: '古典戦略ボードゲーム',
        desc: '石を反時計回りにまいてゴールへ集める世界最古級の戦略ボードゲーム。追加ターン・横取り・初期石数切替、AIおすすめ手解説、CPU対戦＆2人対戦に対応。',
        ctaLabel: '🪵 マンカラ',
        linkLabel: '▶ マンカラをプレイする',
        tags: ['AIおすすめ手解説', '追加ターン＆横取り', 'CPU / 2P対戦']
      },
      en: {
        title: 'Mancala (Kalah)',
        shortTitle: 'Mancala',
        pill: 'Classic Strategy Board',
        desc: 'Ancient stone-sowing strategy board game featuring Extra Turns, Captures, configurable stone counts, AI move advisor explanations, CPU levels, and 2P local play.',
        ctaLabel: '🪵 Mancala',
        linkLabel: '▶ Play Mancala',
        tags: ['AI Move Guide', 'Extra Turn & Capture', '1P CPU / 2P']
      }
    },
    {
      id: 'hnfd',
      trackGame: 'hanafuda',
      href: './hnfd/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'card_table',
      categoryId: 'strategy_board_card',
      subcategoryId: 'traditional_card',
      icon: '🎴🌸',
      accent: '#fda4af',
      ctaClass: 'hnfd',
      aiAssist: true,
      tempo: 'medium',
      isNew: false,
      ja: {
        title: '花札（こいこい）',
        shortTitle: '花札',
        pill: 'AI戦術カードゲーム',
        desc: '昔ながらの48枚札で楽しむ本格「こいこい」！リアルタイムAI最善手ハイライト・4つの戦術方針・こいこい/あがり判断解説・リーチ警戒モニターを搭載。',
        ctaLabel: '🎴 花札',
        linkLabel: '▶ 花札をプレイする',
        tags: ['AIこいこい判断', 'リーチ警戒', '48枚和札']
      },
      en: {
        title: 'Hanafuda (Koi-Koi)',
        shortTitle: 'Hanafuda',
        pill: 'AI Card Game',
        desc: 'Traditional 48-card Japanese Hanafuda Koi-Koi with realistic card animations, real-time AI move & Koi-Koi decision support, and Yaku radar.',
        ctaLabel: '🎴 Hanafuda',
        linkLabel: '▶ Play Hanafuda',
        tags: ['AI Koi-Koi Guide', 'Yaku Radar', '48-Card Classic']
      }
    },
    {
      id: 'sltr',
      trackGame: 'solitaire',
      href: './sltr/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'card_table',
      categoryId: 'strategy_board_card',
      subcategoryId: 'traditional_card',
      icon: '🃏♠️',
      accent: '#6ee7b7',
      ctaClass: 'sltr',
      aiAssist: true,
      tempo: 'relaxed',
      isNew: false,
      ja: {
        title: 'モダン・ソリティア（クロンダイク）',
        shortTitle: 'ソリティア',
        pill: 'トランプ・パズル',
        desc: 'リアルな手積み未整列感×放物線3Dフリップ×慣性ドラッグ物理！クリア保証配牌・AI最善手ナビ・手詰まり巻き戻し・3テーマ切替＆勝利の滝演出を搭載。',
        ctaLabel: '🃏 ソリティア',
        linkLabel: '▶ モダン・ソリティアをプレイする',
        tags: ['クリア保証配牌', 'AI最善手ナビ', 'カード物理演出']
      },
      en: {
        title: 'Modern Solitaire (Klondike)',
        shortTitle: 'Solitaire',
        pill: 'Card Puzzle',
        desc: 'Tactile organic card stacking × parabolic 3D flips × inertia drag physics! Includes guaranteed solvable deals, AI best-move advisor, 3 themes & classic victory cascade.',
        ctaLabel: '🃏 Solitaire',
        linkLabel: '▶ Play Modern Solitaire',
        tags: ['Solvable Deals', 'AI Move Nav', '3D Card Physics']
      }
    },
    {
      id: 'uno',
      trackGame: 'uno',
      href: './uno/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'card_table',
      categoryId: 'strategy_board_card',
      subcategoryId: 'traditional_card',
      icon: '🟥🟨',
      accent: '#f87171',
      ctaClass: 'uno',
      aiAssist: true,
      tempo: 'medium',
      isNew: false,
      ja: {
        title: 'UNO（ウノ）',
        shortTitle: 'UNO',
        pill: 'AIガイド付きカードゲーム',
        desc: '1人プレイ（vs CPU）に特化した本格UNO！+2/+4ドロー重ね掛け・自動リシャッフル・初級/中級/上級CPU・AIおすすめの一手＆理由解説を搭載。',
        ctaLabel: '🟥 UNO',
        linkLabel: '▶ UNOをプレイする',
        tags: ['AIおすすめ手ガイド', '+2/+4重ね掛け', '1P vs CPU']
      },
      en: {
        title: 'UNO (vs CPU)',
        shortTitle: 'UNO',
        pill: 'AI-Guided Card Game',
        desc: 'Fast-paced 1P vs CPU UNO with +2/+4 draw stacking, automatic deck reshuffling, Easy/Normal/Hard AI opponents, and real-time AI move explanations.',
        ctaLabel: '🟥 UNO',
        linkLabel: '▶ Play UNO',
        tags: ['AI Move Guide', '+2/+4 Stacking', '1P vs CPU']
      }
    },
    {
      id: 'mahjong',
      trackGame: 'mahjong',
      href: './mahjong/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'card_table',
      categoryId: 'strategy_board_card',
      subcategoryId: 'traditional_card',
      icon: '🀄🀅',
      accent: '#10b981',
      ctaClass: 'mahjong',
      aiAssist: true,
      tempo: 'think',
      isNew: true,
      ja: {
        title: '麻雀（Mahjong）',
        shortTitle: '麻雀',
        pill: 'AI打牌サポート＆4人卓',
        desc: '河の捨て牌・ドラ・残り枚数・危険度と手牌を総合評価して最大打点の捨て牌を提案するAIサポート付き4人打ち麻雀！リアルなツモ・打牌アニメーションとCPU速度調整に対応。',
        ctaLabel: '🀄 麻雀',
        linkLabel: '▶ 麻雀をプレイする',
        tags: ['AI最大打点サポート', 'リアル打牌演出', 'CPU速度調整']
      },
      en: {
        title: 'Mahjong (Riichi)',
        shortTitle: 'Mahjong',
        pill: 'AI Discard Advisor & 4P Table',
        desc: '4-player Riichi Mahjong featuring a real-time river+hand AI discard advisor for maximum expected points, realistic draw/discard animations, and adjustable CPU thinking speed.',
        ctaLabel: '🀄 Mahjong',
        linkLabel: '▶ Play Mahjong',
        tags: ['AI Max-EV Advisor', 'Tile Animations', 'CPU Speed Control']
      }
    },
    {
      id: 'idea_mini_deckbuilder',
      trackGame: null,
      href: null,
      status: 'planned',
      kind: 'game',
      categoryId: 'strategy_board_card',
      subcategoryId: 'deck_tactics',
      icon: '🗂️⚔️',
      accent: '#c084fc',
      ctaClass: '',
      aiAssist: false,
      tempo: 'think',
      isNew: false,
      ja: {
        title: 'ミニデッキ構築（企画中）',
        shortTitle: 'ミニデッキ構築',
        pill: '企画中アイデア',
        desc: '1プレイ数分で完結するコンパクトなローグライト・デッキ構築バトル案。カードシナジーと手札圧縮の快感をブラウザ向けに凝縮する構想です。',
        ctaLabel: '',
        linkLabel: '企画中 / Coming Soon',
        tags: ['未実装アイデア', 'ローグライト', 'カード構築']
      },
      en: {
        title: 'Mini Deckbuilder (Concept)',
        shortTitle: 'Mini Deckbuilder',
        pill: 'Planned Concept',
        desc: 'A bite-sized roguelite deckbuilding card battler concept designed for 5-minute browser runs focused on tight card synergies.',
        ctaLabel: '',
        linkLabel: 'Coming Soon / In Planning',
        tags: ['Concept', 'Roguelite', 'Deckbuilding']
      }
    },

    // =========================================================================
    // 2. パズル＆物理マージ
    // =========================================================================
    {
      id: 'sudoku',
      trackGame: 'sudoku',
      href: './sudoku/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'board_logic',
      categoryId: 'puzzle_physics',
      subcategoryId: 'ai_logic_puzzle',
      icon: '🔢🧠',
      accent: '#93c5fd',
      ctaClass: 'sudoku',
      aiAssist: true,
      tempo: 'think',
      isNew: false,
      ja: {
        title: 'AI解説つき数独（ナンプレ）',
        shortTitle: '数独',
        pill: 'AI論理パズル',
        desc: '一意解保証の4段階難易度×なぜその数字が入るのかを消去根拠と盤面ハイライトで解説するAIステップ解説搭載！候補メモ自動整理・3テーマ切替に対応。',
        ctaLabel: '🔢 AI解説 数独',
        linkLabel: '▶ AI解説つき数独をプレイする',
        tags: ['AIステップ解説', '一意解保証', '候補メモ支援']
      },
      en: {
        title: 'AI Step-Explained Sudoku',
        shortTitle: 'Sudoku',
        pill: 'AI Logic Puzzle',
        desc: 'Unique-solution boards across 4 difficulty tiers × step-by-step AI deduction advisor with visual cell highlights, smart candidate memo tools & 3 themes.',
        ctaLabel: '🔢 AI Sudoku',
        linkLabel: '▶ Play AI Step Sudoku',
        tags: ['AI Step Guide', 'Unique Solution', 'Smart Memos']
      }
    },
    {
      id: 'mns',
      trackGame: 'minesweeper',
      href: './mns/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'board_logic',
      categoryId: 'puzzle_physics',
      subcategoryId: 'ai_logic_puzzle',
      icon: '💣🧠',
      accent: '#fde68a',
      ctaClass: 'mns',
      aiAssist: true,
      tempo: 'think',
      isNew: false,
      ja: {
        title: 'AI論理ナビ付きマインスイーパー',
        shortTitle: 'マインスイーパー',
        pill: 'AI論理パズル',
        desc: '運ゲーを排除した論理検証済み盤面生成×推理根拠を文章とガイドラインで可視化するAI論理ナビ搭載！コード一括開放・日英切替・Web Audio効果音に対応。',
        ctaLabel: '💣 マインスイーパー',
        linkLabel: '▶ 論理マインスイーパーをプレイする',
        tags: ['論理検証済み盤面', 'AI推理ナビ', 'コード開放']
      },
      en: {
        title: 'AI Logic Minesweeper',
        shortTitle: 'Minesweeper',
        pill: 'AI Logic Puzzle',
        desc: 'No-guess logic-verified board generation × visual AI deduction advisor with SVG proof lines & bilingual explanations! Supports chording, long-press flags & Web Audio.',
        ctaLabel: '💣 Minesweeper',
        linkLabel: '▶ Play Logic Minesweeper',
        tags: ['No-Guess Boards', 'SVG Proof Lines', 'Chording']
      }
    },
    {
      id: 'ttls',
      trackGame: 'tetris',
      href: './ttls/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'puzzle_action',
      categoryId: 'puzzle_physics',
      subcategoryId: 'falling_spatial',
      icon: '🧱✨',
      accent: '#d8b4fe',
      ctaClass: 'ttls',
      aiAssist: false,
      tempo: 'fast',
      isNew: false,
      ja: {
        title: 'テトリス（TETRIS NEO）',
        shortTitle: 'テトリス',
        pill: '落ちものパズル',
        desc: 'SRS回転・ゴースト・ホールド・T-Spin＆コンボ対応の本格テトリス！PCキーボードはもちろん、スマホ盤面の直接スワイプ・フリック操作にも対応しています。',
        ctaLabel: '🧱 テトリス',
        linkLabel: '▶ テトリスをプレイする',
        tags: ['SRS＆T-Spin', '直接スワイプ対応', 'リアルタイム']
      },
      en: {
        title: 'Tetris (TETRIS NEO)',
        shortTitle: 'Tetris NEO',
        pill: 'Falling-Block Puzzle',
        desc: 'Authentic SRS rotation, Ghost, Hold, T-Spin & Combo scoring with keyboard controls and direct board swipe/flick gestures.',
        ctaLabel: '🧱 Tetris NEO',
        linkLabel: '▶ Play Tetris NEO',
        tags: ['SRS & T-Spin', 'Swipe Controls', 'Real-Time']
      }
    },
    {
      id: 'planet_merge',
      trackGame: 'planet_merge',
      href: './planet-merge/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'puzzle_action',
      categoryId: 'puzzle_physics',
      subcategoryId: 'physics_merge_breaker',
      icon: '🪐🕳️',
      accent: '#c4b5fd',
      ctaClass: 'planet-merge',
      aiAssist: false,
      tempo: 'relaxed',
      isNew: true,
      ja: {
        title: '惑星マージパズル',
        shortTitle: '惑星マージ',
        pill: 'NEW! 物理マージパズル',
        desc: '隕石から太陽まで10段階の天体を合体させる物理パズル！太陽同士の合体でブラックホール吸引が発生し、Gravityシェイクで盤面を揺さぶって大連鎖を狙えます（時間制限なし）。',
        ctaLabel: '🪐 惑星マージ',
        linkLabel: '▶ 惑星マージパズルをプレイする',
        tags: ['ブラックホール吸引', 'Gravityシェイク', '時間制限なし']
      },
      en: {
        title: 'Planet Merge Puzzle',
        shortTitle: 'Planet Merge',
        pill: 'NEW! Physics Merge',
        desc: 'Relaxed 10-stage physics merge puzzle with no time limit! Merge two Suns to unleash Black Hole suction and trigger Gravity Shake to spark massive chains.',
        ctaLabel: '🪐 Planet Merge',
        linkLabel: '▶ Play Planet Merge',
        tags: ['Black Hole Suction', 'Gravity Shake', 'No Time Limit']
      }
    },
    {
      id: 'nbk',
      trackGame: 'neon_chaos_breaker',
      href: './nbk/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'puzzle_action',
      categoryId: 'puzzle_physics',
      subcategoryId: 'physics_merge_breaker',
      icon: '⚡💥',
      accent: '#67e8f9',
      ctaClass: 'nbk',
      aiAssist: true,
      tempo: 'fast',
      isNew: false,
      ja: {
        title: 'NEON CHAOS BREAKER',
        shortTitle: 'ネオン崩し',
        pill: 'インフレ崩し',
        desc: '王道パドル操作×クリア毎の自動OVERDRIVE強化×賢いAUTO追尾AI！120球マルチボール・貫通ブレイズ・ツインレーザー・残り3個ホーミング搭載。',
        ctaLabel: '⚡ ネオン崩し',
        linkLabel: '▶ ネオン・カオス崩しをプレイする',
        tags: ['AUTO追尾AI', '自動OVERDRIVE', '120球マルチボール']
      },
      en: {
        title: 'NEON CHAOS BREAKER',
        shortTitle: 'Neon Breaker',
        pill: 'Overdrive Breaker',
        desc: 'Classic paddle arcade × Auto OVERDRIVE upgrades × Smart AUTO-track AI! Unleash 120 balls, blaze pierce fireballs, twin paddle lasers & finish homing.',
        ctaLabel: '⚡ Neon Breaker',
        linkLabel: '▶ Play Neon Chaos Breaker',
        tags: ['Smart AUTO AI', 'Auto Overdrive', '120-Ball Chaos']
      }
    },

    // =========================================================================
    // 3. アクション＆シューティング
    // =========================================================================
    {
      id: 'gdb',
      trackGame: 'gomu_de_byon',
      href: './gdb/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'puzzle_action',
      categoryId: 'action_shooting',
      subcategoryId: 'physics_runner',
      icon: '🟢✨',
      accent: '#6ee7b7',
      ctaClass: 'gdb',
      aiAssist: false,
      tempo: 'fast',
      isNew: false,
      ja: {
        title: 'ゴムdeびょーん',
        shortTitle: 'ゴムdeびょーん',
        pill: '物理アクション',
        desc: 'ゴムの弾力と反発を活かしてびょーんと飛び跳ねる爽快レトロアクション！PCのマウス操作でもスマホのタッチ操作でも直感的に楽しめます。',
        ctaLabel: '🟢 ゴムdeびょーん',
        linkLabel: '▶ ゴムdeびょーんをプレイする',
        tags: ['弾性物理跳躍', '直感ドラッグ操作', 'ハイスコア挑戦']
      },
      en: {
        title: 'Gomu de Byon (Elastic Bounce)',
        shortTitle: 'Elastic Bounce',
        pill: 'Physics Action',
        desc: 'Draw elastic rubber bands to bounce and launch your character higher! Intuitive mouse and touch controls for quick arcade sessions.',
        ctaLabel: '🟢 Elastic Bounce',
        linkLabel: '▶ Play Elastic Bounce',
        tags: ['Elastic Physics', 'Touch & Mouse', 'Score Attack']
      }
    },
    {
      id: 'crs',
      trackGame: 'chari_so',
      href: './crs/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'puzzle_action',
      categoryId: 'action_shooting',
      subcategoryId: 'physics_runner',
      icon: '🚲💨',
      accent: '#fcd34d',
      ctaClass: 'crs',
      aiAssist: false,
      tempo: 'fast',
      isNew: false,
      ja: {
        title: 'チャリ走（チャリ走DX）',
        shortTitle: 'チャリ走',
        pill: 'ランアクション',
        desc: '自転車で疾走しながらタイミングよくジャンプして障害物や谷を飛び越える爽快ランアクション！どこまで走り抜けられるか記録に挑戦しよう。',
        ctaLabel: '🚲 チャリ走',
        linkLabel: '▶ チャリ走をプレイする',
        tags: ['二段ジャンプ', '高速エンドレスラン', '距離アタック']
      },
      en: {
        title: 'Chari-So DX (Bike Runner)',
        shortTitle: 'Chari-So DX',
        pill: 'Endless Runner',
        desc: 'Dash at full speed on your bike, time your double jumps over gaps and obstacles, and aim for a new distance record!',
        ctaLabel: '🚲 Chari-So DX',
        linkLabel: '▶ Play Chari-So DX',
        tags: ['Double Jump', 'High-Speed Run', 'Distance Record']
      }
    },
    {
      id: 'stg',
      trackGame: 'stg_danmaku',
      href: './stg/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'puzzle_action',
      categoryId: 'action_shooting',
      subcategoryId: 'danmaku_stg',
      icon: '🌸🌕',
      accent: '#f9a8d4',
      ctaClass: 'stg',
      aiAssist: false,
      tempo: 'fast',
      isNew: false,
      ja: {
        title: '幻想弾幕・花月夜',
        shortTitle: '花月夜STG',
        pill: '和風弾幕STG',
        desc: '5人の和風ちびキャラから選んで挑むエンドレス・ボスラッシュ型縦型弾幕STG！極小当たり判定・低速集中・グレイズ・喰らいボム・Wave間の3択霊力強化に対応。',
        ctaLabel: '🌸 花月夜STG',
        linkLabel: '▶ 幻想弾幕・花月夜をプレイする',
        tags: ['ボスラッシュ', '極小当たり判定', '3択霊力強化']
      },
      en: {
        title: 'Kagetsuya Danmaku',
        shortTitle: 'Danmaku STG',
        pill: 'Bullet Hell STG',
        desc: 'Endless Touhou-style Japanese boss rush with 5 chibi heroines! Features micro hitbox, Focus shots, Graze-to-Bomb loop, Deathbomb saves & 3-choice upgrades.',
        ctaLabel: '🌸 Danmaku STG',
        linkLabel: '▶ Play Kagetsuya Danmaku',
        tags: ['Boss Rush', 'Micro Hitbox', '3-Choice Upgrades']
      }
    },
    {
      id: 'idea_iaigiri',
      trackGame: null,
      href: null,
      status: 'planned',
      kind: 'game',
      categoryId: 'action_shooting',
      subcategoryId: 'reflex_survival',
      icon: '⚔️⚡',
      accent: '#fb7185',
      ctaClass: '',
      aiAssist: false,
      tempo: 'fast',
      isNew: false,
      ja: {
        title: '居合い斬り（企画中）',
        shortTitle: '居合い斬り',
        pill: '企画中アイデア',
        desc: '合図の瞬間に一閃するミリ秒単位の反射神経勝負！お手つきリスクと極限の集中力を味わうワンボタン和風アクション構想です。',
        ctaLabel: '',
        linkLabel: '企画中 / Coming Soon',
        tags: ['未実装アイデア', '瞬間反射', 'ワンボタン']
      },
      en: {
        title: 'Iai Slash (Concept)',
        shortTitle: 'Iai Slash',
        pill: 'Planned Concept',
        desc: 'A millisecond-timing Japanese quick-draw duel concept testing pure reflex and nerve with one-button controls.',
        ctaLabel: '',
        linkLabel: 'Coming Soon / In Planning',
        tags: ['Concept', 'Instant Reflex', 'One-Button']
      }
    },
    {
      id: 'idea_itotoshi',
      trackGame: null,
      href: null,
      status: 'planned',
      kind: 'game',
      categoryId: 'action_shooting',
      subcategoryId: 'reflex_survival',
      icon: '🪡✨',
      accent: '#fbbf24',
      ctaClass: '',
      aiAssist: false,
      tempo: 'fast',
      isNew: false,
      ja: {
        title: '糸通し（企画中）',
        shortTitle: '糸通し',
        pill: '企画中アイデア',
        desc: '繊細な上下コントロールで針穴を連続通過させるレトロ集中アクション構想。スマホのタップホールドでも気持ちよく遊べる設計案です。',
        ctaLabel: '',
        linkLabel: '企画中 / Coming Soon',
        tags: ['未実装アイデア', '精密操作', 'ワンタップ']
      },
      en: {
        title: 'Thread the Needle (Concept)',
        shortTitle: 'Thread Needle',
        pill: 'Planned Concept',
        desc: 'A retro precision-control arcade concept where players guide a thread cleanly through a stream of moving needle eyes.',
        ctaLabel: '',
        linkLabel: 'Coming Soon / In Planning',
        tags: ['Concept', 'Precision Control', 'One-Tap']
      }
    },
    {
      id: 'idea_3min_survival',
      trackGame: null,
      href: null,
      status: 'planned',
      kind: 'game',
      categoryId: 'action_shooting',
      subcategoryId: 'reflex_survival',
      icon: '⏱️🔥',
      accent: '#fb923c',
      ctaClass: '',
      aiAssist: false,
      tempo: 'fast',
      isNew: false,
      ja: {
        title: '3分間サバイバル（企画中）',
        shortTitle: '3分間サバイバル',
        pill: '企画中アイデア',
        desc: '3分間の制限時間内で迫りくる敵を捌きながらビルドを急成長させる見下ろし型サバイバルアクション構想です。',
        ctaLabel: '',
        linkLabel: '企画中 / Coming Soon',
        tags: ['未実装アイデア', '3分完結', 'ビルド成長']
      },
      en: {
        title: '3-Minute Survival (Concept)',
        shortTitle: '3-Min Survival',
        pill: 'Planned Concept',
        desc: 'A compact 3-minute top-down arena survival concept focused on rapid weapon evolutions and horde clearing.',
        ctaLabel: '',
        linkLabel: 'Coming Soon / In Planning',
        tags: ['Concept', '3-Min Runs', 'Build Growth']
      }
    },

    // =========================================================================
    // 4. ツール・実験アプリ（非ゲーム）
    // =========================================================================
    {
      id: 'geo',
      trackGame: 'location_memo_map',
      href: './geo/index.html',
      status: 'live',
      kind: 'tool',
      quickLaunchGroup: 'other',
      categoryId: 'utilities',
      subcategoryId: 'map_utility',
      icon: '📍🗺️',
      accent: '#7dd3fc',
      ctaClass: 'geo',
      aiAssist: false,
      tempo: 'utility',
      isNew: false,
      ja: {
        title: '現在地メモ記録マップ',
        shortTitle: '現在地メモマップ',
        pill: 'マップツール（非ゲーム）',
        desc: 'OpenStreetMap＆国土地理院タイル対応の自前マップ！現在地マーカーをタップするだけでその瞬間の日時・座標・メモをローカル保存＆ピン表示できます。',
        ctaLabel: '📍 現在地メモマップ',
        linkLabel: '▶ 現在地メモマップを開く',
        tags: ['非ゲームツール', '国土地理院対応', 'ローカル保存']
      },
      en: {
        title: 'Location Memo Map',
        shortTitle: 'Memo Map',
        pill: 'Map Utility (Non-Game)',
        desc: 'Interactive Leaflet map with OpenStreetMap & GSI Japan tiles! Tap your live GPS marker to record timestamped location memos with pins, local persistence & JSON export.',
        ctaLabel: '📍 Memo Map',
        linkLabel: '▶ Open Location Memo Map',
        tags: ['Utility Tool', 'OSM & GSI Tiles', 'Local Persistence']
      }
    },
    {
      id: 'memo',
      trackGame: 'memo',
      href: './memo/index.html',
      status: 'live',
      kind: 'tool',
      quickLaunchGroup: 'other',
      categoryId: 'utilities',
      subcategoryId: 'text_utility',
      icon: '📝✨',
      accent: '#38bdf8',
      ctaClass: 'memo',
      aiAssist: false,
      tempo: 'utility',
      isNew: true,
      ja: {
        title: 'Markdown Webメモ',
        shortTitle: 'Markdownメモ',
        pill: 'メモツール（非ゲーム）',
        desc: 'GFM対応のリアルタイムプレビュー、自動保存、.md書き出しに対応したスプリットビュー型メモアプリ。ログイン時はD1クラウドへ自動同期できます。',
        ctaLabel: '📝 Markdownメモ',
        linkLabel: '▶ Markdownメモを開く',
        tags: ['非ゲームツール', 'GFMプレビュー', 'クラウド同期対応']
      },
      en: {
        title: 'Markdown Web Memo',
        shortTitle: 'Markdown Memo',
        pill: 'Memo Utility (Non-Game)',
        desc: 'Split-view Markdown editor with real-time sanitized GFM preview, auto-save, UTF-8 .md export, theme switch, and optional D1 cloud sync.',
        ctaLabel: '📝 Markdown Memo',
        linkLabel: '▶ Open Markdown Memo',
        tags: ['Utility Tool', 'GFM Preview', 'Cloud Sync']
      }
    },
    {
      id: 'kids-quiz',
      trackGame: 'kids-quiz',
      href: './kids-quiz/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'learning',
      categoryId: 'puzzle_physics',
      subcategoryId: 'kids_learning',
      icon: '🌈✏️',
      accent: '#ff7a59',
      ctaClass: 'kids-quiz',
      aiAssist: false,
      tempo: 'casual',
      isNew: true,
      ja: {
        title: 'わくわく！さんすう・こくごクイズ＆ごほうびシールちょう',
        shortTitle: 'キッズクイズ',
        pill: '学習クイズ（4さい〜小3）',
        desc: '4さい〜小学3年生まで年齢に合わせて算数・国語の4たくクイズに挑戦！読み上げ対応・5問クリアごとにごほうびシールが貯まる学習ゲームです。',
        ctaLabel: '🌈 キッズクイズ',
        linkLabel: '▶ クイズで あそぶ',
        tags: ['4さい〜小3向け', '読み上げ対応', 'ごほうびシール帳']
      },
      en: {
        title: 'Kids Math & Japanese Quiz + Sticker Book',
        shortTitle: 'Kids Quiz',
        pill: 'Learning Quiz (Ages 4–9)',
        desc: 'Age-tailored 5-question Math & Japanese quizzes for preschoolers through 3rd graders with speech read-aloud, sound effects, and a collectible sticker book.',
        ctaLabel: '🌈 Kids Quiz',
        linkLabel: '▶ Play Kids Quiz',
        tags: ['Ages 4–9', 'Read-Aloud', 'Sticker Collection']
      }
    },
    {
      id: 'map-puzzle',
      trackGame: 'map_puzzle',
      href: './map-puzzle/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'learning',
      categoryId: 'puzzle_physics',
      subcategoryId: 'falling_spatial',
      icon: '🗺️',
      accent: '#38bdf8',
      ctaClass: 'map-puzzle',
      aiAssist: false,
      tempo: 'casual',
      isNew: true,
      ja: {
        title: '地図パズル（日本版／海外版）',
        shortTitle: '地図パズル',
        pill: '地理パズル＆4択クイズ',
        desc: '47都道府県と世界5地域をドラッグ＆マグネットスナップで完成させる日英対応の地図パズル。上級モードは白地図＋県庁所在地・首都4択クイズ付き。',
        ctaLabel: '🗺️ 地図パズル',
        linkLabel: '▶ 地図パズルで遊ぶ',
        tags: ['47都道府県・世界5地域', '上級4択クイズ', '日英対応']
      },
      en: {
        title: 'Map Puzzle (Japan / World)',
        shortTitle: 'Map Puzzle',
        pill: 'Geography Puzzle & Quiz',
        desc: 'Drag-and-snap 47 Japanese prefectures and 5 world regions. Expert mode challenges you with a blank map and 4-choice capital quizzes.',
        ctaLabel: '🗺️ Map Puzzle',
        linkLabel: '▶ Play Map Puzzle',
        tags: ['Japan & World', 'Expert Capital Quiz', 'JA / EN']
      }
    },
    {
      id: 'vocab',
      trackGame: 'vocab_quiz',
      href: './vocab/index.html',
      status: 'live',
      kind: 'game',
      quickLaunchGroup: 'learning',
      categoryId: 'puzzle_physics',
      subcategoryId: 'kids_learning',
      icon: '📚',
      accent: '#2563eb',
      ctaClass: 'vocab',
      aiAssist: false,
      tempo: 'casual',
      isNew: true,
      ja: {
        title: '英単語クイズ 10問4択（5段階レベル）',
        shortTitle: '英単語クイズ',
        pill: '英語学習クイズ（幼稚園〜一般教養）',
        desc: '英語母語圏の学年基準に沿った5段階レベル対応の1回10問・4択英単語クイズ。幼稚園レベルはイラスト同時表示、発音読み上げ・レベル別解説・復習リスト付き。',
        ctaLabel: '📚 英単語クイズ',
        linkLabel: '▶ 英単語クイズに挑戦',
        tags: ['5段階レベル', '発音読み上げ', '解説＆復習リスト']
      },
      en: {
        title: 'English Vocabulary 4-Choice Quiz (5 Levels)',
        shortTitle: 'Vocab Quiz',
        pill: 'English Learning Quiz (K–General)',
        desc: '10-question 4-choice English vocabulary quiz across 5 native grade levels from Kindergarten (with instant illustrations) to General Education, with pronunciation and review list.',
        ctaLabel: '📚 Vocab Quiz',
        linkLabel: '▶ Play Vocab Quiz',
        tags: ['5 Levels', 'Speech Read-Aloud', 'Review List']
      }
    }
  ];

  function getStats() {
    let liveGames = 0;
    let liveTools = 0;
    let planned = 0;
    let aiSupported = 0;
    for (let i = 0; i < ITEMS.length; i++) {
      const item = ITEMS[i];
      if (item.status === 'live') {
        if (item.kind === 'tool') liveTools += 1;
        else liveGames += 1;
        if (item.aiAssist) aiSupported += 1;
      } else {
        planned += 1;
      }
    }
    return {
      liveGames: liveGames,
      liveTools: liveTools,
      liveTotal: liveGames + liveTools,
      planned: planned,
      aiSupported: aiSupported,
      total: ITEMS.length
    };
  }

  function buildHierarchy(options) {
    const opts = options || {};
    const categoryFilter = opts.categoryId || 'all';
    const includePlanned = Boolean(opts.includePlanned);
    const onlyAi = Boolean(opts.onlyAi);

    const groups = [];
    for (let c = 0; c < CATEGORIES.length; c++) {
      const cat = CATEGORIES[c];
      if (categoryFilter !== 'all' && cat.id !== categoryFilter) continue;

      const subGroups = [];
      let catCount = 0;

      for (let s = 0; s < SUBCATEGORIES.length; s++) {
        const sub = SUBCATEGORIES[s];
        if (sub.categoryId !== cat.id) continue;

        const matchedItems = ITEMS.filter(function (item) {
          if (item.categoryId !== cat.id || item.subcategoryId !== sub.id) return false;
          if (!includePlanned && item.status !== 'live') return false;
          if (onlyAi && !item.aiAssist) return false;
          return true;
        });

        if (matchedItems.length > 0) {
          subGroups.push({
            subcategory: sub,
            items: matchedItems
          });
          catCount += matchedItems.length;
        }
      }

      if (catCount > 0) {
        groups.push({
          category: cat,
          count: catCount,
          subGroups: subGroups
        });
      }
    }

    return groups;
  }

  global.PGamesCatalog = {
    QUICK_LAUNCH_TIERS: QUICK_LAUNCH_TIERS,
    CATEGORIES: CATEGORIES,
    SUBCATEGORIES: SUBCATEGORIES,
    ITEMS: ITEMS,
    getStats: getStats,
    buildHierarchy: buildHierarchy
  };
})(window);
