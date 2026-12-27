'use strict';

(function () {
  const STORAGE_KEY_CONTENT = 'portal_v1_memo_content';
  const STORAGE_KEY_THEME = 'portal_v1_memo_theme';
  const SAVE_DEBOUNCE_LOCAL_MS = 400;
  const SAVE_DEBOUNCE_CLOUD_MS = 800;
  const TRACK_NAME = 'memo';

  const SAMPLE_MARKDOWN = [
    '# Markdown メモ',
    '',
    '左側のエディタに入力すると、右側のプレビューがリアルタイムで更新されます。',
    '',
    '## 主な機能',
    '- [x] リアルタイムプレビュー（GFM・改行反映対応）',
    '- [x] 入力から自動保存（ローカル保存／ログイン時はD1クラウド同期）',
    '- [x] `.md` ファイルとして UTF-8 書き出し',
    '- [ ] 自由にメモを書き始める',
    '',
    '### コードブロックと引用',
    '> すべてのプレビューHTMLは `DOMPurify` でサニタイズされます。',
    '',
    '```js',
    'const message = "Hello, Markdown!";',
    'console.log(message);',
    '```',
    '',
    '| 操作 | 説明 |',
    '| --- | --- |',
    '| `.md保存` | 現在のメモをUTF-8ファイルで保存 |',
    '| `クリア` | 確認後にメモ内容を消去 |'
  ].join('\n');

  const editorEl = document.getElementById('editor');
  const previewEl = document.getElementById('preview');
  const saveStatusEl = document.getElementById('save-status');
  const downloadBtn = document.getElementById('download-btn');
  const clearBtn = document.getElementById('clear-btn');
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const editorMetaEl = document.getElementById('editor-meta');
  const backLinkEl = document.getElementById('back-link');
  const accountBtn = document.getElementById('account-btn');
  const logoutBtn = document.getElementById('logout-btn');
  const storageModeBadgeEl = document.getElementById('storage-mode-badge');

  if (!editorEl || !previewEl || !saveStatusEl || !downloadBtn || !clearBtn) {
    return;
  }

  let saveTimerId = null;
  let storageAvailable = true;
  let saveRequestSeq = 0;

  function initAnalytics() {
    try {
      if (window.GaTracker && typeof window.GaTracker.init === 'function') {
        window.GaTracker.init({ gameName: TRACK_NAME });
      }
    } catch (_err) {
      // Ignore analytics initialization errors
    }
  }

  function trackEvent(eventName, params) {
    try {
      const payload = Object.assign({ game_name: TRACK_NAME }, params || {});
      if (window.GaTracker && typeof window.GaTracker.track === 'function') {
        window.GaTracker.track(eventName, payload);
      } else if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, payload);
      }
    } catch (_err) {
      // Ignore analytics tracking errors
    }
  }

  function isCloudMode() {
    return Boolean(
      window.ScoreAPI &&
      typeof window.ScoreAPI.isLoggedIn === 'function' &&
      window.ScoreAPI.isLoggedIn() &&
      typeof window.ScoreAPI.fetchMdMemo === 'function' &&
      typeof window.ScoreAPI.saveMdMemo === 'function'
    );
  }

  function getAuthUser() {
    if (window.ScoreAPI && typeof window.ScoreAPI.getAuthUser === 'function') {
      return window.ScoreAPI.getAuthUser();
    }
    return null;
  }

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_err) {
      storageAvailable = false;
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
      storageAvailable = true;
      return true;
    } catch (_err) {
      storageAvailable = false;
      return false;
    }
  }

  function pad2(num) {
    return String(num).padStart(2, '0');
  }

  function formatTime(date) {
    return pad2(date.getHours()) + ':' + pad2(date.getMinutes()) + ':' + pad2(date.getSeconds());
  }

  function formatFilenameTimestamp(date) {
    return (
      String(date.getFullYear()) +
      pad2(date.getMonth() + 1) +
      pad2(date.getDate()) +
      '-' +
      pad2(date.getHours()) +
      pad2(date.getMinutes()) +
      pad2(date.getSeconds())
    );
  }

  function setSaveStatus(text, state) {
    saveStatusEl.textContent = text;
    if (state) {
      saveStatusEl.dataset.state = state;
    } else {
      delete saveStatusEl.dataset.state;
    }
  }

  function updateAccountUi() {
    const cloud = isCloudMode();
    const user = getAuthUser();

    if (storageModeBadgeEl) {
      storageModeBadgeEl.dataset.mode = cloud ? 'cloud' : 'local';
      storageModeBadgeEl.textContent = cloud ? '☁️ クラウド' : '💾 ローカル';
    }

    if (accountBtn) {
      if (!window.ScoreAPI || typeof window.ScoreAPI.openAuthModal !== 'function') {
        accountBtn.hidden = true;
      } else {
        accountBtn.hidden = false;
        if (cloud && user) {
          const name = user.displayName || user.loginId || 'Account';
          accountBtn.textContent = '👤 ' + name;
        } else {
          accountBtn.textContent = '🔑 ログイン';
        }
      }
    }

    if (logoutBtn) {
      logoutBtn.hidden = !cloud;
    }
  }

  function updateEditorMeta(content) {
    if (!editorMetaEl) return;
    const chars = content.length;
    const lines = content.length === 0 ? 1 : content.split(/\r?\n/).length;
    editorMetaEl.textContent = chars + '文字 / ' + lines + '行';
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function convertMarkdownToSafeHtml(markdownText) {
    let rawHtml = '';

    if (window.marked && typeof window.marked.parse === 'function') {
      rawHtml = window.marked.parse(markdownText, {
        gfm: true,
        breaks: true
      });
    } else {
      rawHtml = '<pre><code>' + escapeHtml(markdownText) + '</code></pre>';
    }

    if (window.DOMPurify && typeof window.DOMPurify.sanitize === 'function') {
      return window.DOMPurify.sanitize(rawHtml);
    }

    return '<pre><code>' + escapeHtml(markdownText) + '</code></pre>';
  }

  function hardenPreviewLinks() {
    const links = previewEl.querySelectorAll('a[href]');
    for (let i = 0; i < links.length; i++) {
      links[i].setAttribute('target', '_blank');
      links[i].setAttribute('rel', 'noopener noreferrer');
    }
  }

  function renderPreview(content) {
    updateEditorMeta(content);

    if (!content.trim()) {
      previewEl.innerHTML = '<p class="preview-empty">プレビューはここに表示されます。</p>';
      return;
    }

    const safeHtml = convertMarkdownToSafeHtml(content);
    previewEl.innerHTML = safeHtml;
    hardenPreviewLinks();
  }

  async function saveContentNow(content) {
    const localOk = writeStorage(STORAGE_KEY_CONTENT, content);

    if (!isCloudMode()) {
      if (localOk) {
        setSaveStatus('保存済み ' + formatTime(new Date()), 'saved');
      } else {
        setSaveStatus('ローカル保存不可（メモリのみ）', 'warn');
      }
      return;
    }

    const seq = ++saveRequestSeq;
    setSaveStatus('クラウド同期中...', 'editing');

    const res = await window.ScoreAPI.saveMdMemo(content);
    if (seq !== saveRequestSeq) return;

    if (res && res.ok) {
      setSaveStatus('クラウド保存済み ' + formatTime(new Date()), 'saved');
    } else if (res && res.code === 'UNAUTHORIZED') {
      updateAccountUi();
      setSaveStatus(localOk ? 'ローカル保存済み（要再ログイン）' : '保存失敗（要再ログイン）', 'warn');
    } else {
      setSaveStatus(localOk ? 'ローカル保存済み（クラウド同期失敗）' : '保存に失敗しました', 'warn');
    }
  }

  function scheduleAutoSave() {
    if (saveTimerId !== null) {
      window.clearTimeout(saveTimerId);
    }

    setSaveStatus('編集中...', 'editing');
    const delay = isCloudMode() ? SAVE_DEBOUNCE_CLOUD_MS : SAVE_DEBOUNCE_LOCAL_MS;
    saveTimerId = window.setTimeout(function () {
      saveTimerId = null;
      saveContentNow(editorEl.value);
    }, delay);
  }

  async function syncFromCloud() {
    if (!isCloudMode()) return;

    setSaveStatus('クラウドから読込中...', 'editing');
    const res = await window.ScoreAPI.fetchMdMemo();

    if (!res || !res.ok) {
      if (res && res.code === 'UNAUTHORIZED') {
        updateAccountUi();
        setSaveStatus('ローカルモード（要再ログイン）', 'warn');
      } else {
        setSaveStatus('クラウド読込失敗（ローカル表示中）', 'warn');
      }
      return;
    }

    const memo = res.memo || { exists: false, content: '' };
    if (memo.exists) {
      editorEl.value = memo.content;
      writeStorage(STORAGE_KEY_CONTENT, memo.content);
      renderPreview(memo.content);
      setSaveStatus('クラウドから復元済み', 'saved');
      return;
    }

    // クラウドに未保存の場合、ローカルに既存メモがあれば初回同期する
    const localSaved = readStorage(STORAGE_KEY_CONTENT);
    if (localSaved !== null) {
      editorEl.value = localSaved;
      renderPreview(localSaved);
      await saveContentNow(localSaved);
    } else {
      editorEl.value = SAMPLE_MARKDOWN;
      renderPreview(SAMPLE_MARKDOWN);
      setSaveStatus('未保存（サンプル表示中）', '');
    }
  }

  function loadFromLocal() {
    const savedContent = readStorage(STORAGE_KEY_CONTENT);
    if (savedContent !== null) {
      editorEl.value = savedContent;
      renderPreview(savedContent);
      setSaveStatus('復元済み', 'saved');
      return true;
    }

    editorEl.value = SAMPLE_MARKDOWN;
    renderPreview(SAMPLE_MARKDOWN);
    if (storageAvailable) {
      setSaveStatus('未保存（サンプル表示中）', '');
    } else {
      setSaveStatus('ローカル保存不可（メモリのみ）', 'warn');
    }
    return false;
  }

  function applyTheme(theme) {
    const normalized = theme === 'light' ? 'light' : 'dark';
    document.body.dataset.theme = normalized;

    if (themeToggleBtn) {
      const isLight = normalized === 'light';
      themeToggleBtn.setAttribute('aria-pressed', String(isLight));
      const iconEl = themeToggleBtn.querySelector('.theme-icon');
      const labelEl = themeToggleBtn.querySelector('.btn-label');
      if (iconEl) iconEl.textContent = isLight ? '🌙' : '☀️';
      if (labelEl) labelEl.textContent = isLight ? 'ダーク' : 'ライト';
    }
  }

  function handleThemeToggle() {
    const current = document.body.dataset.theme === 'light' ? 'light' : 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    applyTheme(next);
    writeStorage(STORAGE_KEY_THEME, next);
    trackEvent('memo_theme_toggle', { theme: next });
  }

  function handleDownload() {
    const content = editorEl.value;
    const filename = 'memo-' + formatFilenameTimestamp(new Date()) + '.md';

    try {
      const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
      trackEvent('memo_download', { char_count: content.length });
    } catch (_err) {
      setSaveStatus('書き出しに失敗しました', 'warn');
    }
  }

  function handleClear() {
    const confirmed = window.confirm('メモの内容をすべてクリアしますか？');
    if (!confirmed) return;

    if (saveTimerId !== null) {
      window.clearTimeout(saveTimerId);
      saveTimerId = null;
    }

    editorEl.value = '';
    renderPreview('');
    saveContentNow('');
    editorEl.focus();
    trackEvent('memo_clear', {});
  }

  function handleAccountClick() {
    if (!window.ScoreAPI) return;
    if (isCloudMode() && typeof window.ScoreAPI.openMyScoresModal === 'function') {
      window.ScoreAPI.openMyScoresModal();
    } else if (typeof window.ScoreAPI.openAuthModal === 'function') {
      window.ScoreAPI.openAuthModal('login');
    }
  }

  async function handleLogoutClick() {
    if (!window.ScoreAPI || typeof window.ScoreAPI.logout !== 'function') return;
    await window.ScoreAPI.logout();
  }

  function init() {
    initAnalytics();

    const savedTheme = readStorage(STORAGE_KEY_THEME);
    applyTheme(savedTheme || 'dark');

    const restoredLocal = loadFromLocal();
    updateAccountUi();

    if (window.ScoreAPI && typeof window.ScoreAPI.onAuthChange === 'function') {
      let lastCloudState = isCloudMode();
      if (lastCloudState) {
        syncFromCloud();
      }
      window.ScoreAPI.onAuthChange(function () {
        const nextCloudState = isCloudMode();
        updateAccountUi();
        if (nextCloudState && !lastCloudState) {
          syncFromCloud();
        } else if (!nextCloudState && lastCloudState) {
          loadFromLocal();
        }
        lastCloudState = nextCloudState;
      }, false);
    }

    editorEl.addEventListener('input', function () {
      renderPreview(editorEl.value);
      scheduleAutoSave();
    });

    downloadBtn.addEventListener('click', handleDownload);
    clearBtn.addEventListener('click', handleClear);

    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', handleThemeToggle);
    }

    if (accountBtn) {
      accountBtn.addEventListener('click', handleAccountClick);
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', handleLogoutClick);
    }

    if (backLinkEl) {
      backLinkEl.addEventListener('click', function () {
        trackEvent('portal_back', { from_game: TRACK_NAME });
      });
    }

    trackEvent('memo_open', {
      restored: restoredLocal,
      cloud_mode: isCloudMode()
    });
  }

  init();
})();
