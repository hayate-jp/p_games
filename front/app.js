(() => {
  'use strict';

  const catalog = window.PGamesCatalog;
  const portalStore =
    window.PStorage && typeof window.PStorage.namespace === 'function'
      ? window.PStorage.namespace('portal')
      : null;

  GaTracker.init({
    gameName: 'portal',
    defaultParams: {
      language: I18N.getLang()
    }
  });

  // ゲーム選択クリックをイベント委譲でGA4カスタムイベントとして記録
  document.addEventListener('click', (e) => {
    const link = e.target && e.target.closest ? e.target.closest('a[data-track-game]') : null;
    if (!link) return;
    const params = {
      game_name: link.getAttribute('data-track-game'),
      source_area: link.getAttribute('data-track-area') || 'unknown',
      language: I18N.getLang()
    };
    const catId = link.getAttribute('data-track-category');
    const subId = link.getAttribute('data-track-subcategory');
    if (catId) params.category_id = catId;
    if (subId) params.subcategory_id = subId;
    GaTracker.track('select_game', params);
  });

  const DICT = {
    ja: {
      _pageTitle: 'ブラウザゲームコレクション | ジャンル別カタログ（思考ボード・AI論理パズル・物理マージ・アクション・STG）',
      _metaDesc: '思考ボード＆カード、AI論理パズル、物理マージ＆ブロック崩し、アクション＆弾幕STG、マップツールまでジャンル別に探せるPC・スマホ対応ブラウザゲーム集。',
      logo_title: '🎮 ブラウザゲームコレクション',
      logo_badge: '無料・インストール不要',
      hero_tag: '思考ボード × AI論理パズル × 物理マージ × アクション＆STG',
      hero_h1: '思考と反射で楽しむ、<br />PC・スマホ対応ブラウザゲーム集',
      hero_desc: '最善手・推理根拠を解説するAIサポート付きゲームから、物理マージ・ブロック崩し・弾幕STG・実用マップツールまで、遊び方のジャンル別にすぐ無料でプレイできます。',
      sub_note: '登録不要・無料・PC / スマートフォン完全対応',
      filter_all: 'すべて',
      filter_ai_only: '🤖 AIアシスト対応のみ',
      filter_show_planned: '💡 企画中を表示',
      stat_live_games: '公開中ゲーム',
      stat_ai_games: 'AIアシスト搭載',
      stat_tools: '実用ツール',
      stat_planned: '企画アイデア',
      unit_titles: '本',
      badge_ai: '🤖 AIアシスト',
      badge_planned: '企画中 / Coming Soon',
      badge_tool: '非ゲーム・ツール',
      ranking_btn: '🏆 ランキング',
      account_login_btn: '🔑 ログイン / 登録',
      account_my_scores: '📊 マイスコア',
      nav_bbs: '💬 掲示板',
      best_prefix: '自己ベスト',
      empty_msg: '選択中のフィルタ条件に一致するタイトルがありません。',
      empty_reset: 'フィルタをリセット',
      footer_ga: '当サイトではアクセス状況の把握とサービス改善のため Google Analytics を利用しています（個人を特定する情報は収集しません）。'
    },
    en: {
      _pageTitle: 'Browser Game Collection | Categorized Catalog (Board, AI Puzzles, Physics, Action & STG)',
      _metaDesc: 'Browse free PC & mobile browser games by genre: Strategy Board & Card, AI Logic Puzzles, Physics Merge & Brick Breaker, Action & Danmaku STG, plus Map Utility.',
      logo_title: '🎮 Browser Game Collection',
      logo_badge: 'Free • Instant Play',
      hero_tag: 'Board & Card × AI Logic Puzzles × Physics Merge × Action & STG',
      hero_h1: 'Strategy & Reflex Browser Games<br />for PC and Mobile',
      hero_desc: 'Explore by genre — from AI-guided board, card & logic puzzles to physics merge, overdrive brick breaker, bullet-hell STG, and a standalone GPS memo map.',
      sub_note: 'No sign-up required • Free • Optimized for PC & Mobile',
      filter_all: 'All',
      filter_ai_only: '🤖 AI Assist Only',
      filter_show_planned: '💡 Show Planned',
      stat_live_games: 'Live Games',
      stat_ai_games: 'AI-Assisted',
      stat_tools: 'Utilities',
      stat_planned: 'Planned Ideas',
      unit_titles: '',
      badge_ai: '🤖 AI Assist',
      badge_planned: 'Coming Soon',
      badge_tool: 'Non-Game Utility',
      ranking_btn: '🏆 Ranking',
      account_login_btn: '🔑 Login / Sign Up',
      account_my_scores: '📊 My Scores',
      nav_bbs: '💬 Board',
      best_prefix: 'Best',
      empty_msg: 'No titles match the current filter combination.',
      empty_reset: 'Reset Filters',
      footer_ga: 'This site uses Google Analytics to understand traffic and improve the experience (no personally identifiable information is collected).'
    }
  };

  function initVersionBar() {
    const revEl = document.getElementById('versionRev');
    const commitEl = document.getElementById('versionCommit');
    const updatedEl = document.getElementById('versionUpdated');
    if (!revEl || !commitEl || !updatedEl) return;

    const info = window.PGamesVersion || {};
    const revLabel = typeof info.rev === 'number' ? 'Ver. r' + info.rev : 'Ver. dev';
    const repo = info.repo || '';
    const branch = info.branch || 'main';

    const applyView = (commitShort, commitFull, updatedAt, sourceLabel) => {
      revEl.textContent = revLabel;
      if (commitShort) {
        commitEl.textContent = 'git:' + commitShort;
        commitEl.hidden = false;
        if (repo && commitFull && commitFull !== 'initial') {
          commitEl.href = 'https://github.com/' + repo + '/commit/' + commitFull;
        } else if (repo) {
          commitEl.href = 'https://github.com/' + repo + '/commits/' + branch;
        } else {
          commitEl.removeAttribute('href');
        }
        commitEl.title = (commitFull ? 'Commit: ' + commitFull : 'Commit: ' + commitShort) +
          (sourceLabel ? ' (' + sourceLabel + ')' : '');
      }
      updatedEl.textContent = updatedAt ? 'Updated ' + updatedAt : '';
    };

    // 1. version.js の静的情報で即座に初期表示
    applyView(info.commit || '', info.commit || '', info.updatedAt || '', 'local');

    // 2. 公開リポジトリの最新GitコミットをGitHub APIから非同期取得（10分キャッシュ）
    if (!repo || typeof window.fetch !== 'function') return;

    const CACHE_KEY = 'pgames_git_rev_cache_v1';
    const CACHE_TTL_MS = 10 * 60 * 1000;

    try {
      const cachedRaw = window.sessionStorage && window.sessionStorage.getItem(CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && cached.repo === repo && cached.branch === branch && (Date.now() - cached.ts) < CACHE_TTL_MS) {
          applyView(cached.shortSha, cached.fullSha, cached.date || info.updatedAt || '', 'GitHub');
          return;
        }
      }
    } catch (_err) {
      // sessionStorage 不可環境は無視
    }

    const apiUrl = 'https://api.github.com/repos/' + repo + '/commits/' + encodeURIComponent(branch);
    window.fetch(apiUrl, { headers: { Accept: 'application/vnd.github+json' } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !data.sha) return;
        const fullSha = String(data.sha);
        const shortSha = fullSha.slice(0, 7);
        const rawDate = data.commit && data.commit.committer && data.commit.committer.date
          ? String(data.commit.committer.date).slice(0, 10)
          : (info.updatedAt || '');
        applyView(shortSha, fullSha, rawDate, 'GitHub latest');
        try {
          if (window.sessionStorage) {
            window.sessionStorage.setItem(CACHE_KEY, JSON.stringify({
              repo,
              branch,
              shortSha,
              fullSha,
              date: rawDate,
              ts: Date.now()
            }));
          }
        } catch (_err) {
          // 保存失敗は無視
        }
      })
      .catch(() => {
        // オフライン・API制限時は version.js の静的フォールバック表示を維持
      });
  }

  initVersionBar();

  if (!catalog) {
    I18N.mountToggle('#langToggleHost');
    I18N.onChange(() => I18N.applyDom(DICT), true);
    return;
  }

  const validCategoryIds = ['all'].concat(catalog.CATEGORIES.map((c) => c.id));
  const state = {
    categoryId: portalStore
      ? portalStore.getEnum('filter_category', validCategoryIds, 'all')
      : 'all',
    onlyAi: portalStore ? portalStore.getBoolean('filter_ai_only', false) : false,
    showPlanned: portalStore ? portalStore.getBoolean('filter_show_planned', false) : false
  };

  const dom = {
    headerCategoryNav: document.getElementById('headerCategoryNav'),
    accountNavHost: document.getElementById('accountNavHost'),
    heroStats: document.getElementById('heroStats'),
    heroQuickLaunch: document.getElementById('heroQuickLaunch'),
    categoryTabs: document.getElementById('categoryTabs'),
    toggleAiOnly: document.getElementById('toggleAiOnly'),
    toggleShowPlanned: document.getElementById('toggleShowPlanned'),
    togglePlannedLabel: document.getElementById('togglePlannedLabel'),
    catalogHierarchy: document.getElementById('catalogHierarchy')
  };

  function langKey() {
    return I18N.getLang() === 'en' ? 'en' : 'ja';
  }

  function dictVal(key) {
    const l = langKey();
    return (DICT[l] && DICT[l][key]) || key;
  }

  function formatCount(n) {
    const unit = dictVal('unit_titles');
    return unit ? `${n}${unit}` : String(n);
  }

  function persistState() {
    if (!portalStore) return;
    portalStore.setString('filter_category', state.categoryId);
    portalStore.setBoolean('filter_ai_only', state.onlyAi);
    portalStore.setBoolean('filter_show_planned', state.showPlanned);
  }

  function trackFilter(action, value) {
    GaTracker.track('portal_filter_change', {
      filter_action: action,
      filter_value: String(value),
      category_id: state.categoryId,
      only_ai: state.onlyAi,
      show_planned: state.showPlanned,
      language: I18N.getLang()
    });
  }

  function countForCategory(catId) {
    return catalog.ITEMS.filter((item) => {
      if (catId !== 'all' && item.categoryId !== catId) return false;
      if (!state.showPlanned && item.status !== 'live') return false;
      if (state.onlyAi && !item.aiAssist) return false;
      return true;
    }).length;
  }

  function renderHeaderNav() {
    if (!dom.headerCategoryNav) return;
    const l = langKey();
    dom.headerCategoryNav.textContent = '';

    catalog.CATEGORIES.forEach((cat) => {
      const a = document.createElement('a');
      a.className = 'header-cat-link';
      a.href = `#cat-${cat.id}`;
      a.textContent = `${cat.icon} ${cat[l].shortName}`;
      a.addEventListener('click', (ev) => {
        if (state.categoryId !== 'all' && state.categoryId !== cat.id) {
          ev.preventDefault();
          state.categoryId = cat.id;
          persistState();
          renderAll();
          const target = document.getElementById(`cat-${cat.id}`);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
      dom.headerCategoryNav.appendChild(a);
    });

    const bbsLink = document.createElement('a');
    bbsLink.className = 'header-cat-link header-bbs-link';
    bbsLink.href = '#bbsSection';
    bbsLink.textContent = dictVal('nav_bbs');
    dom.headerCategoryNav.appendChild(bbsLink);
  }

  function renderHeroStats() {
    if (!dom.heroStats) return;
    const stats = catalog.getStats();
    dom.heroStats.textContent = '';

    const chips = [
      { icon: '🕹️', label: dictVal('stat_live_games'), val: formatCount(stats.liveGames) },
      { icon: '🤖', label: dictVal('stat_ai_games'), val: formatCount(stats.aiSupported) },
      { icon: '🛠️', label: dictVal('stat_tools'), val: formatCount(stats.liveTools) },
      { icon: '💡', label: dictVal('stat_planned'), val: formatCount(stats.planned) }
    ];

    chips.forEach((c) => {
      const span = document.createElement('span');
      span.className = 'stat-chip';
      const iconText = document.createTextNode(`${c.icon} ${c.label}: `);
      const strong = document.createElement('strong');
      strong.textContent = c.val;
      span.appendChild(iconText);
      span.appendChild(strong);
      dom.heroStats.appendChild(span);
    });
  }

  function createQuickLaunchButton(item, l) {
    const a = document.createElement('a');
    a.href = item.href;
    a.className = `cta-btn ${item.ctaClass || ''}`.trim();
    a.setAttribute('data-track-game', item.trackGame || item.id);
    a.setAttribute('data-track-area', 'hero');
    a.setAttribute('data-track-category', item.categoryId);
    a.setAttribute('data-track-subcategory', item.subcategoryId);

    const labelSpan = document.createElement('span');
    labelSpan.textContent = item[l].ctaLabel || item[l].shortTitle;
    const arrowSpan = document.createElement('span');
    arrowSpan.textContent = '▶';
    arrowSpan.setAttribute('aria-hidden', 'true');

    a.appendChild(labelSpan);
    a.appendChild(arrowSpan);
    return a;
  }

  function renderHeroQuickLaunch() {
    if (!dom.heroQuickLaunch) return;
    const l = langKey();
    dom.heroQuickLaunch.textContent = '';

    const liveItems = catalog.ITEMS.filter((item) => item.status === 'live' && item.href);
    const tiers = Array.isArray(catalog.QUICK_LAUNCH_TIERS) ? catalog.QUICK_LAUNCH_TIERS : [];

    if (tiers.length === 0) {
      const row = document.createElement('div');
      row.className = 'cta-row';
      liveItems.forEach((item) => row.appendChild(createQuickLaunchButton(item, l)));
      dom.heroQuickLaunch.appendChild(row);
      return;
    }

    const assignedIds = new Set();

    tiers.forEach((tier) => {
      const groupNodes = [];

      tier.groups.forEach((group) => {
        const matched = liveItems.filter((item) => {
          const itemGroup = item.quickLaunchGroup || (item.kind === 'tool' ? 'other' : 'puzzle_action');
          return itemGroup === group.id;
        });
        if (matched.length === 0) return;

        matched.forEach((item) => assignedIds.add(item.id));

        const subWrap = document.createElement('div');
        subWrap.className = 'cta-subgroup';
        subWrap.setAttribute('data-cta-group', group.id);

        const groupLabel = group[l] && group[l].label;
        if (groupLabel) {
          const subLabel = document.createElement('div');
          subLabel.className = 'cta-subgroup-label';
          subLabel.textContent = `${group.icon ? group.icon + ' ' : ''}${groupLabel}`;
          subWrap.appendChild(subLabel);
        }

        const row = document.createElement('div');
        row.className = 'cta-row';
        matched.forEach((item) => row.appendChild(createQuickLaunchButton(item, l)));
        subWrap.appendChild(row);

        groupNodes.push(subWrap);
      });

      if (groupNodes.length === 0) return;

      const tierEl = document.createElement('div');
      tierEl.className = `cta-tier cta-tier--${tier.id}`;
      tierEl.setAttribute('data-cta-tier', tier.id);

      const tierHeader = document.createElement('div');
      tierHeader.className = 'cta-tier-label';
      tierHeader.textContent = `${tier.icon ? tier.icon + ' ' : ''}${tier[l].label}`;
      tierEl.appendChild(tierHeader);

      const body = document.createElement('div');
      body.className = 'cta-tier-body';
      groupNodes.forEach((node) => body.appendChild(node));
      tierEl.appendChild(body);

      dom.heroQuickLaunch.appendChild(tierEl);
    });

    // 未分類の稼働中アイテムがあればフォールバックで末尾に追加
    const unassigned = liveItems.filter((item) => !assignedIds.has(item.id));
    if (unassigned.length > 0) {
      const row = document.createElement('div');
      row.className = 'cta-row';
      unassigned.forEach((item) => row.appendChild(createQuickLaunchButton(item, l)));
      dom.heroQuickLaunch.appendChild(row);
    }
  }

  function renderCategoryTabs() {
    if (!dom.categoryTabs) return;
    const l = langKey();
    dom.categoryTabs.textContent = '';

    const tabs = [{ id: 'all', icon: '📚', label: dictVal('filter_all') }].concat(
      catalog.CATEGORIES.map((c) => ({
        id: c.id,
        icon: c.icon,
        label: c[l].shortName
      }))
    );

    tabs.forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-tab' + (state.categoryId === t.id ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', state.categoryId === t.id ? 'true' : 'false');

      const nameSpan = document.createElement('span');
      nameSpan.textContent = `${t.icon} ${t.label}`;
      const countSpan = document.createElement('span');
      countSpan.className = 'cat-tab-count';
      countSpan.textContent = String(countForCategory(t.id));

      btn.appendChild(nameSpan);
      btn.appendChild(countSpan);

      btn.addEventListener('click', () => {
        if (state.categoryId === t.id) return;
        state.categoryId = t.id;
        persistState();
        trackFilter('category', t.id);
        renderTabsAndHierarchy();
      });

      dom.categoryTabs.appendChild(btn);
    });
  }

  function syncToggleButtons() {
    const stats = catalog.getStats();
    if (dom.toggleAiOnly) {
      dom.toggleAiOnly.classList.toggle('is-active', state.onlyAi);
      dom.toggleAiOnly.setAttribute('aria-pressed', state.onlyAi ? 'true' : 'false');
    }
    if (dom.toggleShowPlanned) {
      dom.toggleShowPlanned.classList.toggle('is-active', state.showPlanned);
      dom.toggleShowPlanned.setAttribute('aria-pressed', state.showPlanned ? 'true' : 'false');
    }
    if (dom.togglePlannedLabel) {
      dom.togglePlannedLabel.textContent = `${dictVal('filter_show_planned')} (${stats.planned})`;
    }
  }

  function createCardElement(item, l, cardIndex) {
    const loc = item[l];
    const isPlanned = item.status !== 'live';

    const article = document.createElement('article');
    article.className = 'card reveal-item' + (isPlanned ? ' is-planned' : '');
    article.style.setProperty('--item-accent', item.accent || '#FF4D79');
    if (typeof cardIndex === 'number') {
      article.style.setProperty('--reveal-delay', `${Math.min(cardIndex, 5) * 45}ms`);
    }

    const cardTop = document.createElement('div');
    cardTop.className = 'card-top';

    const headerRow = document.createElement('div');
    headerRow.className = 'card-header-row';

    const iconSpan = document.createElement('span');
    iconSpan.className = 'card-icon';
    iconSpan.textContent = item.icon;
    headerRow.appendChild(iconSpan);

    const badges = document.createElement('div');
    badges.className = 'card-badges';

    if (isPlanned) {
      const plannedBadge = document.createElement('span');
      plannedBadge.className = 'genre-pill planned';
      plannedBadge.textContent = dictVal('badge_planned');
      badges.appendChild(plannedBadge);
    } else {
      if (item.kind === 'tool') {
        const toolBadge = document.createElement('span');
        toolBadge.className = 'genre-pill tool';
        toolBadge.textContent = dictVal('badge_tool');
        badges.appendChild(toolBadge);
      } else {
        const pill = document.createElement('span');
        pill.className = 'genre-pill' + (item.isNew ? ' new' : '');
        pill.textContent = loc.pill;
        badges.appendChild(pill);
      }
      if (item.aiAssist) {
        const aiBadge = document.createElement('span');
        aiBadge.className = 'genre-pill ai';
        aiBadge.textContent = dictVal('badge_ai');
        badges.appendChild(aiBadge);
      }
    }

    headerRow.appendChild(badges);
    cardTop.appendChild(headerRow);

    const h3 = document.createElement('h3');
    h3.textContent = loc.title;
    cardTop.appendChild(h3);

    const p = document.createElement('p');
    p.textContent = loc.desc;
    cardTop.appendChild(p);

    if (Array.isArray(loc.tags) && loc.tags.length > 0) {
      const tagRow = document.createElement('div');
      tagRow.className = 'card-tags';
      loc.tags.forEach((tagText) => {
        const t = document.createElement('span');
        t.className = 'card-tag';
        t.textContent = tagText;
        tagRow.appendChild(t);
      });
      cardTop.appendChild(tagRow);
    }

    if (!isPlanned && item.kind === 'game' && window.ScoreAPI) {
      const localBest = window.ScoreAPI.getLocalBest(item.id);
      if (localBest !== null) {
        const bestRow = document.createElement('div');
        bestRow.className = 'card-best-pill';
        bestRow.textContent = `🏅 ${dictVal('best_prefix')}: ${window.ScoreAPI.formatScore(item.id, localBest)}`;
        cardTop.appendChild(bestRow);
      }
    }

    article.appendChild(cardTop);

    if (!isPlanned && item.href) {
      const actions = document.createElement('div');
      actions.className = 'card-actions';

      const a = document.createElement('a');
      a.href = item.href;
      a.className = 'card-link';
      a.setAttribute('data-track-game', item.trackGame || item.id);
      a.setAttribute('data-track-area', 'card');
      a.setAttribute('data-track-category', item.categoryId);
      a.setAttribute('data-track-subcategory', item.subcategoryId);
      a.textContent = loc.linkLabel;
      actions.appendChild(a);

      if (item.kind === 'game' && window.ScoreAPI) {
        const rankBtn = document.createElement('button');
        rankBtn.type = 'button';
        rankBtn.className = 'card-rank-btn';
        rankBtn.textContent = dictVal('ranking_btn');
        rankBtn.addEventListener('click', () => {
          window.ScoreAPI.openRankingModal(item.id, { title: loc.title });
        });
        actions.appendChild(rankBtn);
      }

      article.appendChild(actions);
    } else {
      const span = document.createElement('span');
      span.className = 'card-link is-planned';
      span.setAttribute('aria-disabled', 'true');
      span.textContent = `⏳ ${loc.linkLabel}`;
      article.appendChild(span);
    }

    return article;
  }

  function renderHierarchy() {
    if (!dom.catalogHierarchy) return;
    const l = langKey();
    dom.catalogHierarchy.textContent = '';

    const groups = catalog.buildHierarchy({
      categoryId: state.categoryId,
      includePlanned: state.showPlanned,
      onlyAi: state.onlyAi
    });

    if (groups.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      const msg = document.createElement('p');
      msg.textContent = dictVal('empty_msg');
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.textContent = dictVal('empty_reset');
      resetBtn.addEventListener('click', () => {
        state.categoryId = 'all';
        state.onlyAi = false;
        persistState();
        trackFilter('reset', 'all');
        renderTabsAndHierarchy();
      });
      empty.appendChild(msg);
      empty.appendChild(resetBtn);
      dom.catalogHierarchy.appendChild(empty);
      return;
    }

    groups.forEach((group) => {
      const cat = group.category;
      const section = document.createElement('section');
      section.className = 'category-section';
      section.id = `cat-${cat.id}`;
      section.style.setProperty('--cat-accent', cat.accent);

      const catHeader = document.createElement('div');
      catHeader.className = 'category-header';

      const titleRow = document.createElement('div');
      titleRow.className = 'category-title-row';

      const h2 = document.createElement('h2');
      h2.className = 'category-title';
      h2.textContent = `${cat.icon} ${cat[l].name}`;

      const countPill = document.createElement('span');
      countPill.className = 'category-count-pill';
      countPill.textContent = formatCount(group.count);

      titleRow.appendChild(h2);
      titleRow.appendChild(countPill);

      const desc = document.createElement('p');
      desc.className = 'category-desc';
      desc.textContent = cat[l].description;

      catHeader.appendChild(titleRow);
      catHeader.appendChild(desc);
      section.appendChild(catHeader);

      const subList = document.createElement('div');
      subList.className = 'subcategory-list';

      group.subGroups.forEach((sg) => {
        const subBlock = document.createElement('div');
        subBlock.className = 'subcategory-block';

        const subHeader = document.createElement('div');
        subHeader.className = 'subcategory-header';

        const subH3 = document.createElement('h3');
        subH3.className = 'subcategory-title';
        subH3.textContent = sg.subcategory[l].name;

        const subTrait = document.createElement('span');
        subTrait.className = 'subcategory-trait';
        subTrait.textContent = sg.subcategory[l].trait;

        subHeader.appendChild(subH3);
        subHeader.appendChild(subTrait);
        subBlock.appendChild(subHeader);

        const grid = document.createElement('div');
        grid.className = 'features';
        sg.items.forEach((item, idx) => {
          grid.appendChild(createCardElement(item, l, idx));
        });
        subBlock.appendChild(grid);
        subList.appendChild(subBlock);
      });

      section.appendChild(subList);
      dom.catalogHierarchy.appendChild(section);
    });

    observeRevealItems(dom.catalogHierarchy);
  }

  // スクロール連動のポップイン出現（IntersectionObserver / 視差効果低減にも対応）
  let revealObserver = null;
  function getRevealObserver() {
    if (revealObserver) return revealObserver;
    if (typeof window.IntersectionObserver !== 'function') return null;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return null;
    }
    revealObserver = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.02, rootMargin: '0px 0px 40px 0px' }
    );
    return revealObserver;
  }

  function observeRevealItems(rootEl) {
    const scope = rootEl || document;
    const targets = scope.querySelectorAll('.reveal-item:not(.is-visible)');
    if (!targets.length) return;
    const obs = getRevealObserver();
    if (!obs) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    targets.forEach((el) => obs.observe(el));
  }

  function renderTabsAndHierarchy() {
    syncToggleButtons();
    renderCategoryTabs();
    renderHierarchy();
  }

  function renderAccountNav() {
    if (!dom.accountNavHost || !window.ScoreAPI) return;
    dom.accountNavHost.textContent = '';
    const user = window.ScoreAPI.getAuthUser ? window.ScoreAPI.getAuthUser() : null;

    if (user) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'header-account-btn logged-in';
      btn.textContent = `${dictVal('account_my_scores')} (${user.displayName})`;
      btn.addEventListener('click', () => {
        window.ScoreAPI.openMyScoresModal();
      });
      dom.accountNavHost.appendChild(btn);
    } else {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'header-account-btn';
      btn.textContent = dictVal('account_login_btn');
      btn.addEventListener('click', () => {
        window.ScoreAPI.openAuthModal('login');
      });
      dom.accountNavHost.appendChild(btn);
    }
  }

  function renderAll() {
    I18N.applyDom(DICT);
    renderHeaderNav();
    renderAccountNav();
    renderHeroStats();
    renderHeroQuickLaunch();
    renderTabsAndHierarchy();
  }

  if (dom.toggleAiOnly) {
    dom.toggleAiOnly.addEventListener('click', () => {
      state.onlyAi = !state.onlyAi;
      persistState();
      trackFilter('ai_only', state.onlyAi);
      renderTabsAndHierarchy();
    });
  }

  if (dom.toggleShowPlanned) {
    dom.toggleShowPlanned.addEventListener('click', () => {
      state.showPlanned = !state.showPlanned;
      persistState();
      trackFilter('show_planned', state.showPlanned);
      renderTabsAndHierarchy();
    });
  }

  I18N.mountToggle('#langToggleHost');
  I18N.onChange(() => renderAll(), true);
  if (window.ScoreAPI && typeof window.ScoreAPI.onAuthChange === 'function') {
    window.ScoreAPI.onAuthChange(() => renderAccountNav(), true);
  }

  // 掲示板セクション等もスクロール出現対象に登録
  const bbsEl = document.getElementById('bbsSection');
  if (bbsEl) {
    bbsEl.classList.add('reveal-item');
    observeRevealItems(document);
  }
})();
