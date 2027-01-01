(() => {
  const root = document.documentElement;
  const $ = selector => document.querySelector(selector);
  const all = selector => document.querySelectorAll(selector);
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const gallery = $('#gallery');
  const viewer = $('#viewer');
  const models = { iphone: 'iPhone', ipad: 'iPad', duo: 'iPhone Duo', duoopen: 'iPhone Duo' };
  const displays = { duo: ['折叠外屏', 'Cover screen'], duoopen: ['展开内屏', 'Inner display'] };
  const scenes = {
    article: ['Markdown 预览', 'Markdown preview'],
    guide: ['长文大纲', 'Document outline'],
    grid: ['空间网格', 'Folder grid'],
    list: ['列表视图', 'List view'],
    tree: ['目录树', 'File tree'],
    home: ['全部空间', 'Spaces'],
    settings: ['外观与字号', 'Appearance and text size'],
  };
  const captions = { ...scenes, source: ['Markdown 源码', 'Markdown source'] };

  function preference(key, value) {
    try {
      if (value) localStorage.setItem(key, value);
      return localStorage.getItem(key);
    } catch { return null; }
  }

  const saved = preference('panora_lang');
  let lang = ['zh', 'en'].includes(saved) ? saved : (navigator.language.startsWith('zh') ? 'zh' : 'en');
  let scheme = preference('panora_scheme');
  let model = 'iphone';
  const local = pair => pair[lang === 'zh' ? 0 : 1];

  function render() {
    const appearance = ['light', 'dark'].includes(scheme) ? scheme : dark.matches ? 'dark' : 'light';
    root.dataset.scheme = appearance;
    root.dataset.lang = lang;
    root.lang = local(['zh-Hans', 'en']);
    if (gallery) document.title = local(['Panora — iPhone 与 iPad 上的 Markdown 项目文档编辑器', 'Panora — Markdown editor for iPhone and iPad']);
    $('.brand source').srcset = './assets/icon-' + appearance + '.png';
    $('.brand source').media = 'all';
    all('[data-lang-btn]').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.langBtn === lang));
    all('[data-shot]').forEach(img => {
      const mode = img.dataset.fixed || appearance;
      const [device, scene] = img.dataset.shot.split('-');
      const src = './assets/' + [lang, mode, device, scene].join('-') + '.webp';
      if (img.getAttribute('src') !== src) img.src = src;
      const title = (displays[device] ? local(displays[device]) + ' · ' : '') + local(captions[scene]);
      img.alt = [models[device], title, mode === 'light' ? local(['浅色','Light']) : local(['深色','Dark'])].join(' · ');
      const caption = img.parentElement.nextElementSibling;
      if (caption?.tagName === 'FIGCAPTION') caption.textContent = title;
    });
  }

  all('[data-lang-btn]').forEach(btn => btn.onclick = () => {
    lang = btn.dataset.langBtn;
    preference('panora_lang', lang);
    render();
  });
  $('#appearance').onclick = () => {
    scheme = root.dataset.scheme === 'light' ? 'dark' : 'light';
    preference('panora_scheme', scheme);
    render();
  };
  dark.addEventListener('change', render);

  if (!gallery) return render();
  $('.preview-mode').onclick = () => $('#appearance').click();
  all('[data-example]').forEach(btn => btn.onclick = () => {
    $('.demo img').dataset.shot = 'iphone-' + btn.dataset.example;
    all('[data-example]').forEach(b => b.setAttribute('aria-pressed', b === btn));
    render();
  });
  function buildGallery() {
    const devices = model === 'duo' ? ['duoopen', 'duo'] : [model];
    gallery.dataset.model = model;
    gallery.replaceChildren();
    for (const scene in scenes) {
      for (const device of devices) {
        const figure = document.createElement('figure');
        figure.dataset.display = device;
        figure.dataset.scene = scene;
        figure.innerHTML = '<button class="shot"><img loading="lazy" alt=""></button><figcaption></figcaption>';
        figure.querySelector('img').dataset.shot = device + '-' + scene;
        gallery.append(figure);
      }
    }
  }
  buildGallery();

  function syncProgress() {
    const limit = gallery.scrollWidth - gallery.clientWidth;
    const offset = Math.max(0, Math.min(gallery.scrollLeft, limit));
    $('.track div').style.width = (offset + gallery.clientWidth) / gallery.scrollWidth * 100 + '%';
    $('#prev').disabled = offset < 2;
    $('#next').disabled = limit - offset < 2;
  }
  // Duo screens have different widths. Navigate by actual snap positions.
  const position = figure => figure.offsetLeft - gallery.firstElementChild.offsetLeft;
  function move(direction) {
    const items = [...gallery.children];
    if (direction < 0) items.reverse();
    const target = items.find(item => (position(item) - gallery.scrollLeft) * direction > 2);
    if (target) gallery.scrollTo({ left: position(target) });
  }
  $('#prev').onclick = () => move(-1);
  $('#next').onclick = () => move(1);
  gallery.addEventListener('scroll', syncProgress);
  new ResizeObserver(syncProgress).observe(gallery);
  all('[data-device]').forEach(btn => btn.onclick = () => {
    if (model === btn.dataset.device) return;
    const current = [...gallery.children].findLast(item => position(item) <= gallery.scrollLeft + 2);
    model = btn.dataset.device;
    all('[data-device]').forEach(b => b.setAttribute('aria-pressed', b === btn));
    buildGallery();
    render();
    const target = gallery.querySelector('[data-scene="' + current.dataset.scene + '"]');
    gallery.scrollTo({ left: position(target), behavior: 'instant' });
    syncProgress();
  });
  document.addEventListener('click', event => {
    const btn = event.target.closest('.shot');
    if (!btn) return;
    const img = btn.querySelector('img');
    $('#full-size').href = $('#viewer img').src = img.src;
    $('#viewer img').alt = $('#caption').textContent = img.alt;
    viewer.showModal();
  });
  viewer.onclick = event => {
    if (event.target === viewer || event.target.closest('button')) viewer.close();
  };
  render();
})();
