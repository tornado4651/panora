(() => {
  const html = document.documentElement;
  const saved = localStorage.getItem('panora_lang');
  const defaultLang = saved || ((navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en');
  const darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  const THEMES = {
    alabaster: {
      light: { bg: '#F7F6F2', card: '#FFFFFF', ink: '#161925', muted: '#5D6578', accentBg: '#3548C9', accentInk: '#FFFFFF' },
      dark: { bg: '#0C0E15', card: '#171A25', ink: '#F3F4F8', muted: '#A7AFC4', accentBg: '#4155DA', accentInk: '#FFFFFF' },
      zh: {
        badge: '默认主配色 · 晴釉与星夜',
        title: '温润瓷白钴靛 ⇄ 午夜黑曜石',
        body: 'Panora 默认标志配色：白天如温润瓷白画廊般明净克制，夜晚自动沉入深邃星夜黑曜石，让长篇 Markdown 写作与阅读始终专注。',
        caption: '实机预览 · 晴釉与星夜（Alabaster & Obsidian）',
      },
      en: {
        badge: 'Primary Theme · Alabaster & Obsidian',
        title: 'Warm porcelain sapphire ⇄ midnight obsidian',
        body: "Panora's signature default palette: crisp alabaster daylight clarity paired with deep midnight obsidian for effortless late-night reading.",
        caption: 'Live Capture · Alabaster & Obsidian',
      },
    },
    forest: {
      light: { bg: '#DDE7DF', card: '#F4F8F5', ink: '#161B18', muted: '#3E634F', accentBg: '#236344', accentInk: '#FFFFFF' },
      dark: { bg: '#080808', card: '#141517', ink: '#DADADB', muted: '#A4A5A8', accentBg: '#267349', accentInk: '#FFFFFF' },
      zh: {
        badge: '辅助配色 · 森雾与夜',
        title: '护眼雾绿森林，静谧沉浸阅读',
        body: '柔和的浅雾绿与深黑翡翠组合，适合午后放松阅读或连续审阅超长技术文档，缓解视觉疲劳。',
        caption: '实机预览 · 森雾与夜（Forest & Obsidian）',
      },
      en: {
        badge: 'Auxiliary · Forest & Obsidian',
        title: 'Calming forest mist for long-form focus',
        body: 'Soft mist green and emerald-on-obsidian accents crafted to keep long technical reading sessions calm and comfortable.',
        caption: 'Live Capture · Forest & Obsidian',
      },
    },
    glacier: {
      light: { bg: '#F0F1F6', card: '#FFFFFF', ink: '#1A1E26', muted: '#596170', accentBg: '#9E5800', accentInk: '#FFFFFF' },
      dark: { bg: '#263844', card: '#2F4351', ink: '#EEF2F5', muted: '#B6C2CC', accentBg: '#B84714', accentInk: '#FFFFFF' },
      zh: {
        badge: '辅助配色 · 冰川与暮光',
        title: '冷调冰川灰蓝配深海暖橙',
        body: '冷冽清透的灰蓝基底搭配克制的暮光暖橙，为高信息密度的表格、代码与目录结构带来清爽秩序感。',
        caption: '实机预览 · 冰川与暮光（Glacier & Dusk）',
      },
      en: {
        badge: 'Auxiliary · Glacier & Dusk',
        title: 'Cool glacial grey-blue with warm dusk amber',
        body: 'Crisp cool surfaces paired with restrained amber highlights built for structured tables, code, and outlines.',
        caption: 'Live Capture · Glacier & Dusk',
      },
    },
    swiss: {
      light: { bg: '#EBECEE', card: '#FFFFFF', ink: '#16171A', muted: '#5A5B61', accentBg: '#B90D15', accentInk: '#FFFFFF' },
      dark: { bg: '#0F0F0F', card: '#1C1C1D', ink: '#F5F5F5', muted: '#A8A8AD', accentBg: '#3D4700', accentInk: '#F5F5F5' },
      zh: {
        badge: '辅助配色 · 霜绯与荧夜',
        title: '瑞士画廊朱红配炭黑高对比',
        body: '致敬瑞士网格排版的锐利与高对比视觉语言，让标题层级、重点标记与任务清单一眼清晰。',
        caption: '实机预览 · 霜绯与荧夜（Swiss & Volt）',
      },
      en: {
        badge: 'Auxiliary · Swiss & Volt',
        title: 'Swiss gallery crimson and high-contrast charcoal',
        body: 'Inspired by Swiss editorial typography—crisp contrast that makes headings, tables, and checklists pop.',
        caption: 'Live Capture · Swiss & Volt',
      },
    },
  };

  let currentLang = defaultLang;
  let currentTheme = 'alabaster';

  function currentScheme() {
    return darkQuery && darkQuery.matches ? 'dark' : 'light';
  }

  function updateAdaptiveShots() {
    const scheme = currentScheme();
    document.querySelectorAll('img[data-shot]').forEach((img) => {
      const shot = img.dataset.shot;
      const targetSrc = `./assets/${currentLang}-${scheme}-${shot}.jpg`;
      if (img.getAttribute('src') !== targetSrc) {
        img.setAttribute('src', targetSrc);
      }
      const targetAlt = currentLang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
      if (targetAlt) img.setAttribute('alt', targetAlt);
    });
  }

  function renderThemePreview() {
    const card = document.getElementById('theme-preview-card');
    const scheme = currentScheme();
    const t = THEMES[currentTheme];
    const p = scheme === 'dark' ? t.dark : t.light;
    const copy = currentLang === 'zh' ? t.zh : t.en;

    if (card) {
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

    // Switch the real right-side app screenshot to match selected theme + scheme + language
    const themeShot = document.getElementById('theme-preview-shot');
    const themeCaption = document.getElementById('theme-preview-caption');
    if (themeShot) {
      const nextSrc = `./assets/${currentLang}-${scheme}-theme-${currentTheme}.jpg`;
      if (themeShot.getAttribute('src') !== nextSrc) {
        themeShot.style.opacity = '0.65';
        themeShot.onload = () => { themeShot.style.opacity = '1'; };
        themeShot.setAttribute('src', nextSrc);
      }
      themeShot.setAttribute('alt', copy.caption);
    }
    if (themeCaption) {
      themeCaption.textContent = copy.caption;
    }
  }

  function applyLang(lang) {
    currentLang = lang;
    html.setAttribute('data-lang', lang);
    html.setAttribute('lang', lang === 'zh' ? 'zh-Hans' : 'en');
    localStorage.setItem('panora_lang', lang);

    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.langBtn === lang));
    });

    updateAdaptiveShots();
    renderThemePreview();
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

  if (darkQuery) {
    darkQuery.addEventListener('change', () => {
      updateAdaptiveShots();
      renderThemePreview();
    });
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
