(() => {
  'use strict';

  const MAX_AUTHOR_LEN = 20;
  const MAX_BODY_LEN = 400;
  const MAX_REPLY_LEN = 500;
  const PAGE_LIMIT = 15;
  const REQUEST_TIMEOUT_MS = 8000;

  const CATEGORIES = [
    { id: 'impression', icon: '💬', ja: '感想', en: 'Feedback' },
    { id: 'request', icon: '💡', ja: '要望', en: 'Request' },
    { id: 'bug', icon: '🐛', ja: 'バグ報告', en: 'Bug Report' },
    { id: 'other', icon: '🎮', ja: 'その他', en: 'Other' }
  ];

  const TEXT = {
    ja: {
      heading: '💬 ひとこと掲示板',
      subtitle: 'ログイン不要・名前任意で、遊んだ感想や「こんなゲームが欲しい！」などの要望を気軽にどうぞ。',
      adminBadge: '🛡️ 管理者モード',
      countUnit: '件',
      categoryLabel: 'カテゴリ',
      gameLabel: '対象ゲーム（任意）',
      gameAll: 'サイト全体 / 指定なし',
      namePlaceholder: 'ニックネーム（任意・空欄で名無し）',
      bodyPlaceholder: '「〇〇が面白かった！」「△△のゲームを作ってほしい」など一言から気軽にどうぞ…',
      submitBtn: '書き込む',
      submittingBtn: '送信中…',
      filterAll: 'すべて',
      refreshBtn: '↻ 更新',
      guestName: '名無し',
      registeredBadge: '会員',
      likeBtn: 'いいね',
      adminReplyTitle: '🛡️ 管理者からの返信',
      replyBtn: '↩ 返信',
      editReplyBtn: '✏️ 返信を編集',
      deleteBtn: '🗑 削除',
      replyPlaceholder: '管理者返信を入力（空欄で保存すると返信を削除します）',
      replySaveBtn: '返信を保存',
      replyCancelBtn: 'キャンセル',
      confirmDelete: 'この投稿を削除しますか？（元に戻せません）',
      loadMoreBtn: 'もっと見る',
      loading: '読み込み中…',
      empty: 'まだ書き込みがありません。最初の一言をどうぞ！',
      offlineNotice: '現在掲示板サーバーに接続できません。時間をおいて再度お試しください。',
      errEmptyBody: 'メッセージを入力してください。',
      errRateLimit: '連続投稿は少し時間をあけてからお試しください（残り {sec} 秒）。',
      errGeneric: '処理に失敗しました。時間をおいて再度お試しください。',
      okPosted: '書き込みを投稿しました！ありがとうございます。',
      okReplied: '管理者返信を更新しました。',
      okDeleted: '投稿を削除しました。'
    },
    en: {
      heading: '💬 Guestbook & Feedback Board',
      subtitle: 'No sign-up needed — feel free to drop a quick comment, game request, or bug report!',
      adminBadge: '🛡️ Admin Mode',
      countUnit: '',
      categoryLabel: 'Category',
      gameLabel: 'Game (Optional)',
      gameAll: 'Whole Site / General',
      namePlaceholder: 'Nickname (optional, defaults to Guest)',
      bodyPlaceholder: 'Share a quick note, favorite game, or idea you want to see next…',
      submitBtn: 'Post',
      submittingBtn: 'Posting…',
      filterAll: 'All',
      refreshBtn: '↻ Refresh',
      guestName: 'Guest',
      registeredBadge: 'Member',
      likeBtn: 'Like',
      adminReplyTitle: '🛡️ Admin Reply',
      replyBtn: '↩ Reply',
      editReplyBtn: '✏️ Edit Reply',
      deleteBtn: '🗑 Delete',
      replyPlaceholder: 'Write an admin reply (save empty to remove reply)',
      replySaveBtn: 'Save Reply',
      replyCancelBtn: 'Cancel',
      confirmDelete: 'Delete this post permanently?',
      loadMoreBtn: 'Load More',
      loading: 'Loading…',
      empty: 'No posts yet. Be the first to say hi!',
      offlineNotice: 'Unable to reach the board server right now. Please try again later.',
      errEmptyBody: 'Please enter a message.',
      errRateLimit: 'Please wait {sec}s before posting again.',
      errGeneric: 'Something went wrong. Please try again.',
      okPosted: 'Posted! Thank you for your message.',
      okReplied: 'Admin reply updated.',
      okDeleted: 'Post deleted.'
    }
  };

  const state = {
    selectedCategory: 'impression',
    selectedGameId: '',
    filterCategory: 'all',
    posts: [],
    total: 0,
    hasMore: false,
    isAdmin: false,
    loading: false,
    submitting: false,
    offline: false,
    openReplyPostId: null,
    statusMsg: '',
    statusType: '' // 'ok' | 'error' | ''
  };

  const host = document.getElementById('bbsSection');
  if (!host) return;

  function langKey() {
    if (window.I18N && typeof window.I18N.getLang === 'function') {
      return window.I18N.getLang() === 'en' ? 'en' : 'ja';
    }
    return 'ja';
  }

  function t(key) {
    const l = langKey();
    return (TEXT[l] && TEXT[l][key]) || key;
  }

  function getCategoryMeta(catId) {
    for (let i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].id === catId) return CATEGORIES[i];
    }
    return CATEGORIES[0];
  }

  function getStoredAuthToken() {
    try {
      if (window.PStorage && typeof window.PStorage.namespace === 'function') {
        const s = window.PStorage.namespace('score_api');
        if (s && typeof s.getJson === 'function') {
          const saved = s.getJson('auth_session', null);
          if (saved && typeof saved.token === 'string' && saved.token) {
            return saved.token;
          }
        }
      }
      if (window.localStorage) {
        const raw = window.localStorage.getItem('v1:score_api:auth_session');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed.token === 'string' && parsed.token) {
            return parsed.token;
          }
        }
      }
    } catch (_err) {
      // Ignore storage access errors
    }
    return '';
  }

  async function getApiBaseUrl() {
    if (window.ScoreAPI && typeof window.ScoreAPI.resolveApiBaseUrl === 'function') {
      return await window.ScoreAPI.resolveApiBaseUrl();
    }
    return '';
  }

  async function apiRequest(path, options) {
    const baseUrl = await getApiBaseUrl();
    if (!baseUrl) {
      return { ok: false, status: 0, error: 'API URL not configured', offline: true };
    }

    const opts = options || {};
    const headers = Object.assign({ Accept: 'application/json' }, opts.headers || {});
    if (opts.body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    const token = getStoredAuthToken();
    if (token) {
      headers.Authorization = 'Bearer ' + token;
    }

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller
      ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
      : null;

    try {
      const res = await window.fetch(baseUrl + path, {
        method: opts.method || 'GET',
        headers: headers,
        body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
        signal: controller ? controller.signal : undefined
      });
      let data = null;
      try {
        data = await res.json();
      } catch (_err) {
        data = null;
      }
      return {
        ok: res.ok && Boolean(data && data.ok),
        status: res.status,
        data: data,
        error: (data && data.error) || '',
        retryAfter: (data && data.retryAfter) || 0,
        offline: false
      };
    } catch (_err) {
      return { ok: false, status: 0, error: 'Network error', offline: true };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function getCatalogGames() {
    const catalog = window.PGamesCatalog;
    if (!catalog || !Array.isArray(catalog.ITEMS)) return [];
    const l = langKey();
    return catalog.ITEMS.filter((item) => item.status === 'live').map((item) => ({
      id: item.id === 'planet-merge' ? 'planet_merge' : item.id,
      icon: item.icon || '🎮',
      title: (item[l] && (item[l].shortTitle || item[l].title)) || item.id
    }));
  }

  function getGameLabel(gameId) {
    if (!gameId) return '';
    const canonical = gameId === 'planet-merge' ? 'planet_merge' : gameId;
    const catalog = window.PGamesCatalog;
    if (catalog && Array.isArray(catalog.ITEMS)) {
      const l = langKey();
      for (let i = 0; i < catalog.ITEMS.length; i++) {
        const item = catalog.ITEMS[i];
        const normId = item.id === 'planet-merge' ? 'planet_merge' : item.id;
        if (normId === canonical) {
          return `${item.icon || '🎮'} ${(item[l] && (item[l].shortTitle || item[l].title)) || item.id}`;
        }
      }
    }
    return `🎮 ${gameId}`;
  }

  function formatDateTime(sqliteUtc) {
    if (!sqliteUtc || typeof sqliteUtc !== 'string') return '';
    const iso = sqliteUtc.includes('T') ? sqliteUtc : sqliteUtc.replace(' ', 'T') + 'Z';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return sqliteUtc;
    try {
      return d.toLocaleString(langKey() === 'en' ? 'en-US' : 'ja-JP', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (_err) {
      return sqliteUtc.slice(0, 16);
    }
  }

  function setStatus(msg, type) {
    state.statusMsg = msg || '';
    state.statusType = type || '';
    const el = host.querySelector('#bbsStatusMsg');
    if (!el) return;
    el.textContent = state.statusMsg;
    el.className = 'bbs-status-msg' + (state.statusType ? ' is-' + state.statusType : '');
    el.hidden = !state.statusMsg;
  }

  async function fetchPosts(append) {
    if (state.loading) return;
    state.loading = true;
    renderPostList();

    const offset = append ? state.posts.length : 0;
    const q = `/api/bbs?category=${encodeURIComponent(state.filterCategory)}&limit=${PAGE_LIMIT}&offset=${offset}`;
    const res = await apiRequest(q, { method: 'GET' });
    state.loading = false;

    if (!res.ok || !res.data) {
      state.offline = Boolean(res.offline);
      renderShellHeader();
      renderPostList();
      return;
    }

    state.offline = false;
    state.isAdmin = Boolean(res.data.isAdmin);
    state.total = Number(res.data.total) || 0;
    state.hasMore = Boolean(res.data.hasMore);
    const incoming = Array.isArray(res.data.posts) ? res.data.posts : [];
    state.posts = append ? state.posts.concat(incoming) : incoming;

    renderShellHeader();
    renderPostList();
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    if (state.submitting) return;

    const nameInput = host.querySelector('#bbsAuthorInput');
    const bodyInput = host.querySelector('#bbsBodyInput');
    const gameSelect = host.querySelector('#bbsGameSelect');
    const submitBtn = host.querySelector('#bbsSubmitBtn');
    const bodyVal = bodyInput ? bodyInput.value.trim() : '';

    if (!bodyVal) {
      setStatus(t('errEmptyBody'), 'error');
      if (bodyInput) bodyInput.focus();
      return;
    }

    state.submitting = true;
    setStatus('', '');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = t('submittingBtn');
    }

    const res = await apiRequest('/api/bbs', {
      method: 'POST',
      body: {
        authorName: nameInput ? nameInput.value.trim() : '',
        category: state.selectedCategory,
        gameId: gameSelect ? gameSelect.value : '',
        body: bodyVal
      }
    });

    state.submitting = false;
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = t('submitBtn');
    }

    if (!res.ok) {
      if (res.status === 429 && res.retryAfter) {
        setStatus(t('errRateLimit').replace('{sec}', String(res.retryAfter)), 'error');
      } else {
        setStatus(res.error || t('errGeneric'), 'error');
      }
      return;
    }

    if (bodyInput) {
      bodyInput.value = '';
      updateCharCount();
    }
    setStatus(t('okPosted'), 'ok');

    if (window.GaTracker && typeof window.GaTracker.track === 'function') {
      window.GaTracker.track('bbs_post', {
        category: state.selectedCategory,
        game_id: (gameSelect && gameSelect.value) || 'portal',
        language: langKey()
      });
    }

    // フィルタが一致していれば先頭に即時反映、違えばすべてに戻して再取得
    if (state.filterCategory !== 'all' && state.filterCategory !== state.selectedCategory) {
      state.filterCategory = 'all';
      renderFilterTabs();
    }
    await fetchPosts(false);
  }

  async function handleLike(postId, btnEl) {
    if (btnEl) btnEl.disabled = true;
    const res = await apiRequest(`/api/bbs/${postId}/like`, { method: 'POST' });
    if (btnEl) btnEl.disabled = false;
    if (!res.ok || !res.data) return;

    for (let i = 0; i < state.posts.length; i++) {
      if (state.posts[i].id === postId) {
        state.posts[i].likedByMe = Boolean(res.data.liked);
        state.posts[i].likesCount = Number(res.data.likesCount) || 0;
        break;
      }
    }
    if (window.GaTracker && typeof window.GaTracker.track === 'function') {
      window.GaTracker.track('bbs_like', {
        post_id: String(postId),
        liked: Boolean(res.data.liked)
      });
    }
    renderPostList();
  }

  async function handleSaveReply(postId, replyText, saveBtn) {
    if (saveBtn) saveBtn.disabled = true;
    const res = await apiRequest(`/api/bbs/${postId}/reply`, {
      method: 'PUT',
      body: { reply: replyText }
    });
    if (saveBtn) saveBtn.disabled = false;

    if (!res.ok || !res.data) {
      setStatus(res.error || t('errGeneric'), 'error');
      return;
    }

    if (res.data.post) {
      for (let i = 0; i < state.posts.length; i++) {
        if (state.posts[i].id === postId) {
          state.posts[i].adminReply = res.data.post.adminReply || '';
          state.posts[i].adminReplyBy = res.data.post.adminReplyBy || '';
          state.posts[i].adminRepliedAt = res.data.post.adminRepliedAt || null;
          break;
        }
      }
    }
    state.openReplyPostId = null;
    setStatus(t('okReplied'), 'ok');
    renderPostList();
  }

  async function handleDeletePost(postId, delBtn) {
    if (!window.confirm(t('confirmDelete'))) return;
    if (delBtn) delBtn.disabled = true;
    const res = await apiRequest(`/api/bbs/${postId}`, { method: 'DELETE' });
    if (delBtn) delBtn.disabled = false;

    if (!res.ok) {
      setStatus(res.error || t('errGeneric'), 'error');
      return;
    }

    state.posts = state.posts.filter((p) => p.id !== postId);
    state.total = Math.max(0, state.total - 1);
    if (state.openReplyPostId === postId) state.openReplyPostId = null;
    setStatus(t('okDeleted'), 'ok');
    renderShellHeader();
    renderPostList();
  }

  function updateCharCount() {
    const bodyInput = host.querySelector('#bbsBodyInput');
    const counter = host.querySelector('#bbsCharCount');
    if (!bodyInput || !counter) return;
    counter.textContent = `${bodyInput.value.length} / ${MAX_BODY_LEN}`;
  }

  function renderShellHeader() {
    const countEl = host.querySelector('#bbsTotalCount');
    const adminEl = host.querySelector('#bbsAdminBadge');
    if (countEl) {
      const unit = t('countUnit');
      countEl.textContent = unit ? `${state.total}${unit}` : String(state.total);
    }
    if (adminEl) {
      adminEl.hidden = !state.isAdmin;
      adminEl.textContent = t('adminBadge');
    }
  }

  function renderFilterTabs() {
    const tabHost = host.querySelector('#bbsFilterTabs');
    if (!tabHost) return;
    const l = langKey();
    tabHost.textContent = '';

    const items = [{ id: 'all', icon: '📋', label: t('filterAll') }].concat(
      CATEGORIES.map((c) => ({ id: c.id, icon: c.icon, label: c[l] }))
    );

    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bbs-filter-tab' + (state.filterCategory === item.id ? ' is-active' : '');
      btn.textContent = `${item.icon} ${item.label}`;
      btn.addEventListener('click', () => {
        if (state.filterCategory === item.id) return;
        state.filterCategory = item.id;
        renderFilterTabs();
        fetchPosts(false);
      });
      tabHost.appendChild(btn);
    });
  }

  function renderPostList() {
    const listHost = host.querySelector('#bbsPostList');
    const moreHost = host.querySelector('#bbsLoadMoreHost');
    if (!listHost) return;

    const l = langKey();
    listHost.textContent = '';
    if (moreHost) moreHost.textContent = '';

    if (state.offline) {
      const box = document.createElement('div');
      box.className = 'bbs-empty';
      box.textContent = t('offlineNotice');
      listHost.appendChild(box);
      return;
    }

    if (state.loading && state.posts.length === 0) {
      const box = document.createElement('div');
      box.className = 'bbs-empty';
      box.textContent = t('loading');
      listHost.appendChild(box);
      return;
    }

    if (state.posts.length === 0) {
      const box = document.createElement('div');
      box.className = 'bbs-empty';
      box.textContent = t('empty');
      listHost.appendChild(box);
      return;
    }

    state.posts.forEach((post) => {
      const card = document.createElement('article');
      card.className = 'bbs-post-card';

      // メタ行
      const meta = document.createElement('div');
      meta.className = 'bbs-post-meta';

      const metaLeft = document.createElement('div');
      metaLeft.className = 'bbs-post-meta-left';

      const catMeta = getCategoryMeta(post.category);
      const catBadge = document.createElement('span');
      catBadge.className = `bbs-cat-badge cat-${catMeta.id}`;
      catBadge.textContent = `${catMeta.icon} ${catMeta[l]}`;
      metaLeft.appendChild(catBadge);

      if (post.gameId) {
        const gameBadge = document.createElement('span');
        gameBadge.className = 'bbs-game-badge';
        gameBadge.textContent = getGameLabel(post.gameId);
        metaLeft.appendChild(gameBadge);
      }

      const authorSpan = document.createElement('span');
      authorSpan.className = 'bbs-post-author';
      authorSpan.textContent = post.authorName || t('guestName');
      metaLeft.appendChild(authorSpan);

      if (post.isRegistered) {
        const regBadge = document.createElement('span');
        regBadge.className = 'bbs-reg-badge';
        regBadge.textContent = t('registeredBadge');
        metaLeft.appendChild(regBadge);
      }

      const dateSpan = document.createElement('time');
      dateSpan.className = 'bbs-post-date';
      dateSpan.textContent = formatDateTime(post.createdAt);

      meta.appendChild(metaLeft);
      meta.appendChild(dateSpan);
      card.appendChild(meta);

      // 本文
      const bodyEl = document.createElement('p');
      bodyEl.className = 'bbs-post-body';
      bodyEl.textContent = post.body;
      card.appendChild(bodyEl);

      // 管理者返信（存在する場合）
      if (post.adminReply) {
        const replyBox = document.createElement('div');
        replyBox.className = 'bbs-admin-reply';

        const replyHead = document.createElement('div');
        replyHead.className = 'bbs-admin-reply-head';

        const replyTitle = document.createElement('span');
        replyTitle.className = 'bbs-admin-reply-title';
        replyTitle.textContent = post.adminReplyBy
          ? `${t('adminReplyTitle')} (${post.adminReplyBy})`
          : t('adminReplyTitle');
        replyHead.appendChild(replyTitle);

        if (post.adminRepliedAt) {
          const replyDate = document.createElement('time');
          replyDate.className = 'bbs-post-date';
          replyDate.textContent = formatDateTime(post.adminRepliedAt);
          replyHead.appendChild(replyDate);
        }

        const replyBody = document.createElement('p');
        replyBody.className = 'bbs-admin-reply-body';
        replyBody.textContent = post.adminReply;

        replyBox.appendChild(replyHead);
        replyBox.appendChild(replyBody);
        card.appendChild(replyBox);
      }

      // フッター操作行（いいね ＋ 管理者ボタン）
      const actions = document.createElement('div');
      actions.className = 'bbs-post-actions';

      const likeBtn = document.createElement('button');
      likeBtn.type = 'button';
      likeBtn.className = 'bbs-like-btn' + (post.likedByMe ? ' is-liked' : '');
      likeBtn.setAttribute('aria-pressed', post.likedByMe ? 'true' : 'false');
      likeBtn.textContent = `👍 ${t('likeBtn')} ${post.likesCount > 0 ? post.likesCount : ''}`.trim();
      likeBtn.addEventListener('click', () => handleLike(post.id, likeBtn));
      actions.appendChild(likeBtn);

      if (state.isAdmin) {
        const adminBtns = document.createElement('div');
        adminBtns.className = 'bbs-admin-actions';

        const replyToggleBtn = document.createElement('button');
        replyToggleBtn.type = 'button';
        replyToggleBtn.className = 'bbs-admin-btn';
        replyToggleBtn.textContent = post.adminReply ? t('editReplyBtn') : t('replyBtn');
        replyToggleBtn.addEventListener('click', () => {
          state.openReplyPostId = state.openReplyPostId === post.id ? null : post.id;
          renderPostList();
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'bbs-admin-btn is-danger';
        delBtn.textContent = t('deleteBtn');
        delBtn.addEventListener('click', () => handleDeletePost(post.id, delBtn));

        adminBtns.appendChild(replyToggleBtn);
        adminBtns.appendChild(delBtn);
        actions.appendChild(adminBtns);
      }

      card.appendChild(actions);

      // 管理者返信インラインフォーム
      if (state.isAdmin && state.openReplyPostId === post.id) {
        const replyForm = document.createElement('form');
        replyForm.className = 'bbs-reply-editor';

        const ta = document.createElement('textarea');
        ta.className = 'bbs-textarea bbs-reply-textarea';
        ta.rows = 2;
        ta.maxLength = MAX_REPLY_LEN;
        ta.placeholder = t('replyPlaceholder');
        ta.value = post.adminReply || '';

        const btnRow = document.createElement('div');
        btnRow.className = 'bbs-reply-editor-actions';

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'bbs-admin-btn';
        cancelBtn.textContent = t('replyCancelBtn');
        cancelBtn.addEventListener('click', () => {
          state.openReplyPostId = null;
          renderPostList();
        });

        const saveBtn = document.createElement('button');
        saveBtn.type = 'submit';
        saveBtn.className = 'bbs-submit-btn bbs-reply-save-btn';
        saveBtn.textContent = t('replySaveBtn');

        replyForm.addEventListener('submit', (ev) => {
          ev.preventDefault();
          handleSaveReply(post.id, ta.value.trim(), saveBtn);
        });

        btnRow.appendChild(cancelBtn);
        btnRow.appendChild(saveBtn);
        replyForm.appendChild(ta);
        replyForm.appendChild(btnRow);
        card.appendChild(replyForm);
      }

      listHost.appendChild(card);
    });

    if (moreHost && state.hasMore) {
      const moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'bbs-load-more-btn';
      moreBtn.disabled = state.loading;
      moreBtn.textContent = state.loading ? t('loading') : t('loadMoreBtn');
      moreBtn.addEventListener('click', () => fetchPosts(true));
      moreHost.appendChild(moreBtn);
    }
  }

  function buildShell() {
    const l = langKey();
    const prevName = host.querySelector('#bbsAuthorInput')
      ? host.querySelector('#bbsAuthorInput').value
      : '';
    const prevBody = host.querySelector('#bbsBodyInput')
      ? host.querySelector('#bbsBodyInput').value
      : '';
    const authUser =
      window.ScoreAPI && typeof window.ScoreAPI.getAuthUser === 'function'
        ? window.ScoreAPI.getAuthUser()
        : null;

    host.textContent = '';

    // ヘッダー
    const header = document.createElement('div');
    header.className = 'bbs-header';

    const titleRow = document.createElement('div');
    titleRow.className = 'bbs-title-row';

    const h2 = document.createElement('h2');
    h2.id = 'bbsHeading';
    h2.className = 'bbs-title';
    h2.textContent = t('heading');

    const badges = document.createElement('div');
    badges.className = 'bbs-title-badges';

    const countPill = document.createElement('span');
    countPill.id = 'bbsTotalCount';
    countPill.className = 'category-count-pill';

    const adminBadge = document.createElement('span');
    adminBadge.id = 'bbsAdminBadge';
    adminBadge.className = 'bbs-admin-badge';
    adminBadge.hidden = !state.isAdmin;

    badges.appendChild(countPill);
    badges.appendChild(adminBadge);
    titleRow.appendChild(h2);
    titleRow.appendChild(badges);

    const sub = document.createElement('p');
    sub.className = 'bbs-subtitle';
    sub.textContent = t('subtitle');

    header.appendChild(titleRow);
    header.appendChild(sub);
    host.appendChild(header);

    // 投稿フォーム
    const form = document.createElement('form');
    form.className = 'bbs-form';
    form.addEventListener('submit', handleSubmit);

    // 1行目: カテゴリピル + 対象ゲーム
    const topRow = document.createElement('div');
    topRow.className = 'bbs-form-top-row';

    const catPills = document.createElement('div');
    catPills.className = 'bbs-cat-selector';
    catPills.setAttribute('role', 'radiogroup');
    catPills.setAttribute('aria-label', t('categoryLabel'));

    CATEGORIES.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'bbs-cat-pill' + (state.selectedCategory === c.id ? ' is-selected' : '');
      btn.setAttribute('aria-pressed', state.selectedCategory === c.id ? 'true' : 'false');
      btn.textContent = `${c.icon} ${c[l]}`;
      btn.addEventListener('click', () => {
        state.selectedCategory = c.id;
        catPills.querySelectorAll('.bbs-cat-pill').forEach((el, idx) => {
          const active = CATEGORIES[idx].id === c.id;
          el.classList.toggle('is-selected', active);
          el.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      });
      catPills.appendChild(btn);
    });

    const gameSelect = document.createElement('select');
    gameSelect.id = 'bbsGameSelect';
    gameSelect.className = 'bbs-select';
    gameSelect.setAttribute('aria-label', t('gameLabel'));

    const allOpt = document.createElement('option');
    allOpt.value = '';
    allOpt.textContent = t('gameAll');
    gameSelect.appendChild(allOpt);

    getCatalogGames().forEach((g) => {
      const opt = document.createElement('option');
      opt.value = g.id;
      opt.textContent = `${g.icon} ${g.title}`;
      if (state.selectedGameId === g.id) opt.selected = true;
      gameSelect.appendChild(opt);
    });
    gameSelect.addEventListener('change', () => {
      state.selectedGameId = gameSelect.value;
    });

    topRow.appendChild(catPills);
    topRow.appendChild(gameSelect);
    form.appendChild(topRow);

    // 2行目: 本文
    const bodyTa = document.createElement('textarea');
    bodyTa.id = 'bbsBodyInput';
    bodyTa.className = 'bbs-textarea';
    bodyTa.rows = 3;
    bodyTa.maxLength = MAX_BODY_LEN;
    bodyTa.placeholder = t('bodyPlaceholder');
    bodyTa.value = prevBody;
    bodyTa.addEventListener('input', updateCharCount);
    form.appendChild(bodyTa);

    // 3行目: ニックネーム + 文字数 + 送信ボタン
    const bottomRow = document.createElement('div');
    bottomRow.className = 'bbs-form-bottom-row';

    const nameInput = document.createElement('input');
    nameInput.id = 'bbsAuthorInput';
    nameInput.type = 'text';
    nameInput.className = 'bbs-input';
    nameInput.maxLength = MAX_AUTHOR_LEN;
    nameInput.placeholder = t('namePlaceholder');
    nameInput.value = prevName || (authUser && authUser.displayName) || '';

    const submitGroup = document.createElement('div');
    submitGroup.className = 'bbs-submit-group';

    const charCount = document.createElement('span');
    charCount.id = 'bbsCharCount';
    charCount.className = 'bbs-char-count';

    const submitBtn = document.createElement('button');
    submitBtn.id = 'bbsSubmitBtn';
    submitBtn.type = 'submit';
    submitBtn.className = 'bbs-submit-btn';
    submitBtn.textContent = t('submitBtn');

    submitGroup.appendChild(charCount);
    submitGroup.appendChild(submitBtn);
    bottomRow.appendChild(nameInput);
    bottomRow.appendChild(submitGroup);
    form.appendChild(bottomRow);

    const statusMsg = document.createElement('div');
    statusMsg.id = 'bbsStatusMsg';
    statusMsg.className = 'bbs-status-msg';
    statusMsg.setAttribute('role', 'status');
    statusMsg.hidden = !state.statusMsg;
    if (state.statusMsg) {
      statusMsg.textContent = state.statusMsg;
      if (state.statusType) statusMsg.classList.add('is-' + state.statusType);
    }
    form.appendChild(statusMsg);

    host.appendChild(form);

    // フィルタバー
    const filterBar = document.createElement('div');
    filterBar.className = 'bbs-filter-bar';

    const filterTabs = document.createElement('div');
    filterTabs.id = 'bbsFilterTabs';
    filterTabs.className = 'bbs-filter-tabs';

    const refreshBtn = document.createElement('button');
    refreshBtn.type = 'button';
    refreshBtn.className = 'bbs-refresh-btn';
    refreshBtn.textContent = t('refreshBtn');
    refreshBtn.addEventListener('click', () => fetchPosts(false));

    filterBar.appendChild(filterTabs);
    filterBar.appendChild(refreshBtn);
    host.appendChild(filterBar);

    // 投稿リスト＋もっと見る
    const listHost = document.createElement('div');
    listHost.id = 'bbsPostList';
    listHost.className = 'bbs-post-list';
    listHost.setAttribute('aria-live', 'polite');
    host.appendChild(listHost);

    const moreHost = document.createElement('div');
    moreHost.id = 'bbsLoadMoreHost';
    moreHost.className = 'bbs-load-more-host';
    host.appendChild(moreHost);

    updateCharCount();
    renderShellHeader();
    renderFilterTabs();
    renderPostList();
  }

  function syncAuthorFromAuth(user) {
    const nameInput = host.querySelector('#bbsAuthorInput');
    if (nameInput && user && user.displayName && !nameInput.value.trim()) {
      nameInput.value = user.displayName;
    }
  }

  buildShell();
  fetchPosts(false);

  if (window.I18N && typeof window.I18N.onChange === 'function') {
    window.I18N.onChange(() => buildShell(), false);
  }

  if (window.ScoreAPI && typeof window.ScoreAPI.onAuthChange === 'function') {
    window.ScoreAPI.onAuthChange((user) => {
      syncAuthorFromAuth(user);
      fetchPosts(false);
    }, false);
  }
})();
