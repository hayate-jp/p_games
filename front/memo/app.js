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
    '- [x] `/` または `・` 入力で Markdown コマンド候補を素早く挿入',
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
  const slashMenuEl = document.getElementById('slash-menu');
  const slashMenuListEl = document.getElementById('slash-menu-list');

  if (!editorEl || !previewEl || !saveStatusEl || !downloadBtn || !clearBtn) {
    return;
  }

  const SLASH_COMMANDS = [
    {
      id: 'h1',
      icon: 'H1',
      label: '見出し 1',
      desc: '大見出しを挿入',
      syntax: '# ',
      keywords: ['h1', 'heading1', 'title', '見出し1', 'みだし1', '大見出し'],
      insert: '# '
    },
    {
      id: 'h2',
      icon: 'H2',
      label: '見出し 2',
      desc: '中見出しを挿入',
      syntax: '## ',
      keywords: ['h2', 'heading2', 'subtitle', '見出し2', 'みだし2', '中見出し'],
      insert: '## '
    },
    {
      id: 'h3',
      icon: 'H3',
      label: '見出し 3',
      desc: '小見出しを挿入',
      syntax: '### ',
      keywords: ['h3', 'heading3', '見出し3', 'みだし3', '小見出し'],
      insert: '### '
    },
    {
      id: 'bullet',
      icon: '•',
      label: '箇条書きリスト',
      desc: 'シンプルなリスト項目',
      syntax: '- ',
      keywords: ['ul', 'bullet', 'list', 'リスト', '箇条書き', 'かじょうがき'],
      insert: '- '
    },
    {
      id: 'ordered',
      icon: '1.',
      label: '番号付きリスト',
      desc: '連番のリスト項目',
      syntax: '1. ',
      keywords: ['ol', 'ordered', 'number', '番号', 'ばんごう', 'リスト'],
      insert: '1. '
    },
    {
      id: 'todo',
      icon: '☑',
      label: 'タスクリスト',
      desc: 'チェックボックス付き項目',
      syntax: '- [ ] ',
      keywords: ['todo', 'task', 'check', 'checkbox', 'タスク', 'チェック'],
      insert: '- [ ] '
    },
    {
      id: 'quote',
      icon: '❝',
      label: '引用',
      desc: '引用ブロックを挿入',
      syntax: '> ',
      keywords: ['quote', 'blockquote', '引用', 'いんよう'],
      insert: '> '
    },
    {
      id: 'code',
      icon: '</>',
      label: 'コードブロック',
      desc: '複数行のコードブロック',
      syntax: '```',
      keywords: ['code', 'codeblock', 'fence', 'pre', 'コード', 'プログラム'],
      insert: '```\n\n```',
      cursorOffset: 4,
      ensureBlock: true
    },
    {
      id: 'inline_code',
      icon: '`c`',
      label: 'インラインコード',
      desc: '文中のコード装飾',
      syntax: '`code`',
      keywords: ['inline', 'backtick', 'code', 'インライン', 'コード'],
      insert: '``',
      cursorOffset: 1
    },
    {
      id: 'table',
      icon: '⊞',
      label: 'テーブル（表）',
      desc: '2列のMarkdownテーブル',
      syntax: '| A | B |',
      keywords: ['table', 'grid', '表', 'テーブル'],
      insert: '| 見出し1 | 見出し2 |\n| --- | --- |\n| 内容1 | 内容2 |',
      cursorOffset: 2,
      selectLength: 4,
      ensureBlock: true
    },
    {
      id: 'link',
      icon: '🔗',
      label: 'リンク',
      desc: 'URLリンクを挿入',
      syntax: '[text](url)',
      keywords: ['link', 'url', 'href', 'リンク'],
      insert: '[テキスト](https://)',
      cursorOffset: 1,
      selectLength: 4
    },
    {
      id: 'hr',
      icon: '―',
      label: '区切り線',
      desc: '水平線（---）を挿入',
      syntax: '---',
      keywords: ['hr', 'divider', 'line', 'rule', '区切り', '水平線'],
      insert: '---\n',
      ensureBlock: true
    },
    {
      id: 'bold',
      icon: 'B',
      label: '太字',
      desc: 'テキストを太字で強調',
      syntax: '**text**',
      keywords: ['bold', 'strong', '太字', 'ふとじ', '強調'],
      insert: '****',
      cursorOffset: 2
    },
    {
      id: 'strike',
      icon: 'S̶',
      label: '打ち消し線',
      desc: '取り消し線テキスト',
      syntax: '~~text~~',
      keywords: ['strike', 'del', 'strikethrough', '打ち消し', '取り消し'],
      insert: '~~~~',
      cursorOffset: 2
    },
    {
      id: 'callout',
      icon: '💡',
      label: '注記（コールアウト）',
      desc: '強調メモ用の引用ブロック',
      syntax: '> **Note:**',
      keywords: ['callout', 'note', 'info', 'tip', '注記', 'メモ'],
      insert: '> **Note:** '
    }
  ];

  let saveTimerId = null;
  let storageAvailable = true;
  let saveRequestSeq = 0;
  let isComposing = false;
  let caretMirrorEl = null;

  const slashState = {
    open: false,
    triggerStart: -1,
    triggerEnd: -1,
    query: '',
    items: [],
    activeIndex: 0
  };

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

    closeSlashMenu();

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

  function detectSlashTrigger() {
    if (editorEl.selectionStart !== editorEl.selectionEnd) {
      return null;
    }
    const cursorPos = editorEl.selectionStart;
    const textBefore = editorEl.value.slice(0, cursorPos);
    const lineStart = textBefore.lastIndexOf('\n') + 1;
    const lineBefore = textBefore.slice(lineStart);

    const match = lineBefore.match(/(?:^|[\s\u3000])[/・／]([^\s\u3000/・／]*)$/);
    if (!match) {
      return null;
    }

    const query = match[1];
    const slashIndex = cursorPos - query.length - 1;
    return {
      start: slashIndex,
      end: cursorPos,
      query: query
    };
  }

  function filterSlashCommands(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) {
      return SLASH_COMMANDS.slice();
    }
    return SLASH_COMMANDS.filter(function (cmd) {
      if (cmd.id.toLowerCase().indexOf(q) !== -1) return true;
      if (cmd.label.toLowerCase().indexOf(q) !== -1) return true;
      if (cmd.desc.toLowerCase().indexOf(q) !== -1) return true;
      for (let i = 0; i < cmd.keywords.length; i++) {
        if (cmd.keywords[i].toLowerCase().indexOf(q) !== -1) {
          return true;
        }
      }
      return false;
    });
  }

  function getCaretViewportRect(textarea, position) {
    if (!caretMirrorEl) {
      caretMirrorEl = document.createElement('div');
      caretMirrorEl.setAttribute('aria-hidden', 'true');
      caretMirrorEl.style.position = 'fixed';
      caretMirrorEl.style.top = '-9999px';
      caretMirrorEl.style.left = '-9999px';
      caretMirrorEl.style.visibility = 'hidden';
      caretMirrorEl.style.pointerEvents = 'none';
      caretMirrorEl.style.whiteSpace = 'pre-wrap';
      caretMirrorEl.style.wordWrap = 'break-word';
      caretMirrorEl.style.overflowWrap = 'break-word';
      document.body.appendChild(caretMirrorEl);
    }

    const style = window.getComputedStyle(textarea);
    const copyProps = [
      'boxSizing',
      'fontFamily',
      'fontSize',
      'fontWeight',
      'fontStyle',
      'letterSpacing',
      'lineHeight',
      'textTransform',
      'textIndent',
      'paddingTop',
      'paddingRight',
      'paddingBottom',
      'paddingLeft',
      'borderTopWidth',
      'borderRightWidth',
      'borderBottomWidth',
      'borderLeftWidth',
      'tabSize'
    ];

    for (let i = 0; i < copyProps.length; i++) {
      const prop = copyProps[i];
      caretMirrorEl.style[prop] = style[prop];
    }
    caretMirrorEl.style.width = textarea.clientWidth + 'px';

    caretMirrorEl.textContent = textarea.value.slice(0, position);
    const marker = document.createElement('span');
    marker.textContent = '\u200b';
    caretMirrorEl.appendChild(marker);

    const textareaRect = textarea.getBoundingClientRect();
    const parsedLineHeight = parseFloat(style.lineHeight);
    const parsedFontSize = parseFloat(style.fontSize) || 15;
    const lineHeight = Number.isFinite(parsedLineHeight) ? parsedLineHeight : parsedFontSize * 1.7;

    const top = textareaRect.top + marker.offsetTop - textarea.scrollTop;
    const left = textareaRect.left + marker.offsetLeft - textarea.scrollLeft;

    return {
      top: top,
      left: left,
      lineHeight: lineHeight,
      textareaRect: textareaRect
    };
  }

  function positionSlashMenu() {
    if (!slashMenuEl || !slashState.open) return;

    const caret = getCaretViewportRect(editorEl, slashState.triggerEnd);
    const rect = caret.textareaRect;

    // キャレットがエディタ表示領域外へスクロールアウトした場合は閉じる
    if (caret.top < rect.top - caret.lineHeight || caret.top > rect.bottom + 8) {
      closeSlashMenu();
      return;
    }

    const margin = 8;
    const menuWidth = slashMenuEl.offsetWidth || 310;
    const menuHeight = slashMenuEl.offsetHeight || 260;

    let left = caret.left;
    if (left + menuWidth > window.innerWidth - margin) {
      left = window.innerWidth - menuWidth - margin;
    }
    if (left < margin) {
      left = margin;
    }

    let top = caret.top + caret.lineHeight + 6;
    if (top + menuHeight > window.innerHeight - margin) {
      const flippedTop = caret.top - menuHeight - 6;
      if (flippedTop >= margin) {
        top = flippedTop;
      } else {
        top = Math.max(margin, window.innerHeight - menuHeight - margin);
      }
    }

    slashMenuEl.style.left = Math.round(left) + 'px';
    slashMenuEl.style.top = Math.round(top) + 'px';
  }

  function closeSlashMenu() {
    if (!slashState.open) return;
    slashState.open = false;
    slashState.triggerStart = -1;
    slashState.triggerEnd = -1;
    slashState.query = '';
    slashState.items = [];
    slashState.activeIndex = 0;

    if (slashMenuEl) {
      slashMenuEl.hidden = true;
    }
    editorEl.setAttribute('aria-expanded', 'false');
    editorEl.removeAttribute('aria-activedescendant');
  }

  function renderSlashMenuItems() {
    if (!slashMenuListEl) return;
    slashMenuListEl.textContent = '';

    if (slashState.items.length === 0) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'slash-menu-empty';
      emptyLi.textContent = '一致するコマンドがありません';
      slashMenuListEl.appendChild(emptyLi);
      editorEl.removeAttribute('aria-activedescendant');
      return;
    }

    for (let i = 0; i < slashState.items.length; i++) {
      const cmd = slashState.items[i];
      const li = document.createElement('li');
      const optionId = 'slash-option-' + cmd.id;
      li.id = optionId;
      li.className = 'slash-menu-item' + (i === slashState.activeIndex ? ' is-active' : '');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === slashState.activeIndex));
      li.dataset.index = String(i);

      const iconEl = document.createElement('span');
      iconEl.className = 'slash-item-icon';
      iconEl.setAttribute('aria-hidden', 'true');
      iconEl.textContent = cmd.icon;

      const bodyEl = document.createElement('span');
      bodyEl.className = 'slash-item-body';

      const labelEl = document.createElement('span');
      labelEl.className = 'slash-item-label';
      labelEl.textContent = cmd.label;

      const descEl = document.createElement('span');
      descEl.className = 'slash-item-desc';
      descEl.textContent = cmd.desc;

      bodyEl.appendChild(labelEl);
      bodyEl.appendChild(descEl);

      const syntaxEl = document.createElement('span');
      syntaxEl.className = 'slash-item-syntax';
      syntaxEl.textContent = cmd.syntax;

      li.appendChild(iconEl);
      li.appendChild(bodyEl);
      li.appendChild(syntaxEl);
      slashMenuListEl.appendChild(li);
    }

    const activeCmd = slashState.items[slashState.activeIndex];
    if (activeCmd) {
      editorEl.setAttribute('aria-activedescendant', 'slash-option-' + activeCmd.id);
    }

    const activeEl = slashMenuListEl.querySelector('.slash-menu-item.is-active');
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }

  function updateSlashMenu() {
    if (!slashMenuEl || !slashMenuListEl) return;

    const trigger = detectSlashTrigger();
    if (!trigger) {
      closeSlashMenu();
      return;
    }

    const items = filterSlashCommands(trigger.query);
    slashState.open = true;
    slashState.triggerStart = trigger.start;
    slashState.triggerEnd = trigger.end;
    slashState.query = trigger.query;
    slashState.items = items;
    if (slashState.activeIndex >= items.length) {
      slashState.activeIndex = 0;
    }

    renderSlashMenuItems();
    slashMenuEl.hidden = false;
    editorEl.setAttribute('aria-expanded', 'true');
    positionSlashMenu();
  }

  function applySlashCommand(cmd) {
    if (!cmd || !slashState.open) return;

    const value = editorEl.value;
    const before = value.slice(0, slashState.triggerStart);
    const after = value.slice(slashState.triggerEnd);

    const needsLeadingNewline =
      Boolean(cmd.ensureBlock) && before.length > 0 && !before.endsWith('\n');
    const prefix = needsLeadingNewline ? '\n' : '';
    const insertText = prefix + cmd.insert;

    editorEl.value = before + insertText + after;

    const baseOffset = before.length + prefix.length;
    const cursorStart =
      typeof cmd.cursorOffset === 'number'
        ? baseOffset + cmd.cursorOffset
        : before.length + insertText.length;
    const cursorEnd =
      typeof cmd.selectLength === 'number'
        ? cursorStart + cmd.selectLength
        : cursorStart;

    closeSlashMenu();
    editorEl.focus();
    editorEl.setSelectionRange(cursorStart, cursorEnd);

    renderPreview(editorEl.value);
    scheduleAutoSave();
    trackEvent('memo_slash_insert', { command: cmd.id });
  }

  function handleEditorKeydown(event) {
    if (!slashState.open || isComposing || event.isComposing) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      closeSlashMenu();
      return;
    }

    if (slashState.items.length === 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      slashState.activeIndex = (slashState.activeIndex + 1) % slashState.items.length;
      renderSlashMenuItems();
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      slashState.activeIndex =
        (slashState.activeIndex - 1 + slashState.items.length) % slashState.items.length;
      renderSlashMenuItems();
      return;
    }

    if (event.key === 'Enter' || event.key === 'Tab') {
      event.preventDefault();
      applySlashCommand(slashState.items[slashState.activeIndex]);
    }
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
      updateSlashMenu();
    });

    editorEl.addEventListener('keydown', handleEditorKeydown);
    editorEl.addEventListener('compositionstart', function () {
      isComposing = true;
    });
    editorEl.addEventListener('compositionend', function () {
      isComposing = false;
      updateSlashMenu();
    });
    editorEl.addEventListener('click', function () {
      if (slashState.open) {
        updateSlashMenu();
      }
    });
    editorEl.addEventListener('keyup', function (event) {
      if (
        slashState.open &&
        (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End')
      ) {
        updateSlashMenu();
      }
    });
    editorEl.addEventListener('scroll', function () {
      if (slashState.open) {
        positionSlashMenu();
      }
    });

    if (slashMenuListEl) {
      slashMenuListEl.addEventListener('mousedown', function (event) {
        event.preventDefault();
        const itemEl = event.target.closest('.slash-menu-item');
        if (!itemEl) return;
        const idx = Number(itemEl.dataset.index);
        if (Number.isInteger(idx) && slashState.items[idx]) {
          applySlashCommand(slashState.items[idx]);
        }
      });

      slashMenuListEl.addEventListener('mousemove', function (event) {
        const itemEl = event.target.closest('.slash-menu-item');
        if (!itemEl) return;
        const idx = Number(itemEl.dataset.index);
        if (Number.isInteger(idx) && idx !== slashState.activeIndex && slashState.items[idx]) {
          slashState.activeIndex = idx;
          renderSlashMenuItems();
        }
      });
    }

    document.addEventListener('mousedown', function (event) {
      if (!slashState.open) return;
      if (event.target === editorEl) return;
      if (slashMenuEl && slashMenuEl.contains(event.target)) return;
      closeSlashMenu();
    });

    window.addEventListener('resize', function () {
      if (slashState.open) {
        positionSlashMenu();
      }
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
