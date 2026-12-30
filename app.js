(() => {
  const html = document.documentElement;
  const saved = localStorage.getItem('panora_lang');
  const defaultLang = saved || ((navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en');

  const THEMES = {
    forest: {
      light: { bg: '#DDE7DF', card: '#F4F8F5', ink: '#161B18', muted: '#3E634F', accentBg: '#236344', accentInk: '#FFFFFF' },
      dark: { bg: '#080808', card: '#141517', ink: '#DADADB', muted: '#9B9C9F', accentBg: '#267349', accentInk: '#FFFFFF' },
      zh: { badge: '默认 · 森雾与夜', title: '护眼雾绿森林，长文沉浸阅读', body: '正文保持独立中性阅读墨色，不随界面主题偏色，让长达数千字的 AI 工程架构文档始终清晰舒适。' },
      en: { badge: 'Default · Forest & Obsidian', title: 'Calming forest mist for long-form focus', body: 'Body prose uses an independent neutral reading ink so multi-thousand-word Markdown specs stay effortless on the eyes.' },
    },
    alabaster: {
      light: { bg: '#F7F6F2', card: '#FFFFFF', ink: '#161925', muted: '#5D6578', accentBg: '#3649C2', accentInk: '#FFFFFF' },
      dark: { bg: '#0C0E15', card: '#171A25', ink: '#F3F4F8', muted: '#98A0B5', accentBg: '#4155DA', accentInk: '#FFFFFF' },
      zh: { badge: '经典 · 晴釉与星夜', title: '温润瓷白钴靛，经典创作画廊', body: '柔和瓷白画布搭配深邃午夜黑曜石，兼顾白天日光与夜晚低光环境的阅读层次感。' },
      en: { badge: 'Classic · Alabaster & Obsidian', title: 'Warm porcelain glaze and midnight obsidian', body: 'Soft alabaster surfaces paired with deep sapphire accents for crisp daylight clarity and calm night reading.' },
    },
    glacier: {
      light: { bg: '#F0F1F6', card: '#FFFFFF', ink: '#1A1E26', muted: '#596170', accentBg: '#9E5800', accentInk: '#FFFFFF' },
      dark: { bg: '#263844', card: '#2F4351', ink: '#EEF2F5', muted: '#B6C2CC', accentBg: '#B84714', accentInk: '#FFFFFF' },
      zh: { badge: '冷暖 · 冰川与暮光', title: '冷调冰川灰蓝配深海暖橙', body: '冷冽清透的灰蓝基底配以克制的琥珀点缀，适合高信息密度的技术文档审阅与整理。' },
      en: { badge: 'Balanced · Glacier & Dusk', title: 'Cool glacial grey-blue with warm dusk amber', body: 'Crisp cool surfaces paired with restrained amber highlights built for structured technical documentation.' },
    },
    swiss: {
      light: { bg: '#EBECEE', card: '#FFFFFF', ink: '#16171A', muted: '#5A5B61', accentBg: '#B90D15', accentInk: '#FFFFFF' },
      dark: { bg: '#0F0F0F', card: '#1C1C1D', ink: '#F5F5F5', muted: '#A8A8AD', accentBg: '#3D4700', accentInk: '#F5F5F5' },
      zh: { badge: '锐利 · 霜绯与荧夜', title: '瑞士画廊朱红配炭黑高对比', body: '致敬瑞士网格排版的克制与高对比度视觉语言，让标题层级、表格与代码块一目了然。' },
      en: { badge: 'Editorial · Swiss & Volt', title: 'Swiss gallery crimson and high-contrast charcoal', body: 'Inspired by Swiss editorial typography—crisp contrast that makes headings, tables, and code blocks pop.' },
    },
  };

  let currentLang = defaultLang;
  let currentTheme = 'forest';

  function applyLang(lang) {
    currentLang = lang;
    html.setAttribute('data-lang', lang);
    html.setAttribute('lang', lang === 'zh' ? 'zh-Hans' : 'en');
    localStorage.setItem('panora_lang', lang);

    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.langBtn === lang));
    });

    document.querySelectorAll('img[data-src-zh][data-src-en]').forEach((img) => {
      const targetSrc = lang === 'zh' ? img.dataset.srcZh : img.dataset.srcEn;
      if (img.getAttribute('src') !== targetSrc) img.setAttribute('src', targetSrc);
      const targetAlt = lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
      if (targetAlt) img.setAttribute('alt', targetAlt);
    });

    renderThemePreview();
  }

  function renderThemePreview() {
    const card = document.getElementById('theme-preview-card');
    if (!card) return;
    const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const t = THEMES[currentTheme];
    const p = isDark ? t.dark : t.light;
    const copy = currentLang === 'zh' ? t.zh : t.en;

    card.style.backgroundColor = p.bg;
    card.style.color = p.ink;
    const inner = card.querySelector('.theme-preview-inner');
    if (inner) {
      inner.style.backgroundColor = p.card;
      inner.style.padding = '20px';
      inner.style.borderRadius = '14px';
    }
    const badge = card.querySelector('.theme-preview-badge');
    if (badge) {
      badge.textContent = copy.badge;
      badge.style.backgroundColor = p.accentBg;
      badge.style.color = p.accentInk;
    }
    const title = card.querySelector('h4');
    if (title) title.textContent = copy.title;
    const body = card.querySelector('p');
    if (body) {
      body.textContent = copy.body;
      body.style.color = p.muted;
    }
  }

  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.addEventListener('click', () => applyLang(btn.dataset.langBtn));
  });

  // Device segmented control
  const deviceTabs = document.querySelectorAll('[data-device-tab]');
  const devicePanels = document.querySelectorAll('[data-device-panel]');
  deviceTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.deviceTab;
      deviceTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      devicePanels.forEach((p) => {
        p.hidden = p.dataset.devicePanel !== target;
      });
    });
  });

  // Theme selector
  const themeButtons = document.querySelectorAll('[data-theme-pick]');
  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentTheme = btn.dataset.themePick;
      themeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderThemePreview();
    });
  });

  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', renderThemePreview);
  }

  // Lightbox for real screenshots
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');
  if (lightbox && lightboxImg && lightboxClose) {
    document.querySelectorAll('.screen-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const img = btn.querySelector('img');
        if (!img) return;
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightbox.hidden = false;
        lightboxClose.focus();
      });
    });
    const close = () => { lightbox.hidden = true; };
    lightboxClose.addEventListener('click', close);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !lightbox.hidden) close();
    });
  }

  applyLang(defaultLang);
})();
