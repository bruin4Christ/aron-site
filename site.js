// arontranslate.com: the few things the pages do with script. Everything reads without it.
(() => {
  const nav = document.getElementById('nav');
  if (nav) {
    const edge = () => nav.classList.toggle('scrolled', scrollY > 8);
    addEventListener('scroll', edge, {passive: true});
    edge();
  }

  // Fade sections in as they scroll into view.
  const rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), {threshold: .12});
    rv.forEach(el => io.observe(el));
  } else {
    rv.forEach(el => el.classList.add('in'));
  }

  // The operator screenshots: one tab per language pair, turning by themselves until one is picked.
  const tabs = [...document.querySelectorAll('.langtabs [role="tab"]')];
  const shots = [...document.querySelectorAll('.shots img')];
  if (tabs.length && shots.length === tabs.length) {
    let cur = 0, auto = 0;
    const show = (i, focus) => {
      cur = i;
      shots.forEach((im, k) => im.classList.toggle('on', k === i));
      tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      if (focus) tabs[i].focus();
    };
    const pick = (i, focus) => { clearInterval(auto); show((i + tabs.length) % tabs.length, focus); };
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      auto = setInterval(() => show((cur + 1) % tabs.length), 4500);
    }
    tabs.forEach((b, k) => {
      b.addEventListener('click', () => pick(k));
      b.addEventListener('keydown', e => {
        const step = {ArrowRight: 1, ArrowLeft: -1}[e.key];
        if (step) { e.preventDefault(); pick(cur + step, true); }
      });
    });
    show(0);
  }

  // Find a language in the long tables.
  document.querySelectorAll('.lang-find').forEach(f => f.addEventListener('input', () => {
    const q = f.value.trim().toLowerCase();
    f.nextElementSibling.querySelectorAll('tbody tr').forEach(tr =>
      tr.hidden = !!q && !tr.firstElementChild.textContent.toLowerCase().includes(q));
  }));

  // The version line follows the latest release, and the download buttons give its files. Those are
  // named for their version (aron-3.2.0.exe), so a button says how its file's name ends. The HTML
  // holds the fallback: the last version known, and the release's own page.
  const tag = document.querySelectorAll('[data-rel="tag"]'), date = document.querySelectorAll('[data-rel="date"]');
  const gets = document.querySelectorAll('a[data-get]');
  if (tag.length || date.length || gets.length) {
    fetch('https://api.github.com/repos/seekeroftruth27/aron-translate/releases/latest', {headers: {Accept: 'application/vnd.github+json'}})
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(rel => {
        gets.forEach(a => {
          const file = (rel.assets || []).find(f => f.name.endsWith(a.dataset.get));
          if (file) a.href = file.browser_download_url;
        });
        if (!rel.tag_name || !rel.published_at) return;
        tag.forEach(el => el.textContent = rel.tag_name.replace(/^v/, ''));
        const d = new Date(rel.published_at);
        date.forEach(el => {
          el.dateTime = rel.published_at.slice(0, 10);
          el.textContent = d.toLocaleDateString('en-US', {year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'});
        });
      })
      .catch(() => {});
  }

  // The pre-release row follows the newest pre-release; hidden when there is none.
  const pre = document.getElementById('pre-row');
  if (pre) {
    fetch('https://api.github.com/repos/seekeroftruth27/aron-translate/releases?per_page=10', {headers: {Accept: 'application/vnd.github+json'}})
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(list => {
        const p = Array.isArray(list) && list.find(r => r.prerelease && !r.draft);
        if (!p) { pre.hidden = true; return; }
        pre.querySelectorAll('[data-rel="pre"]').forEach(el => { el.textContent = p.tag_name.replace(/^v/, ''); el.href = p.html_url; });
        const d = new Date(p.published_at);
        pre.querySelectorAll('[data-rel="pre-date"]').forEach(el => {
          el.dateTime = p.published_at.slice(0, 10);
          el.textContent = d.toLocaleDateString('en-US', {year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'});
        });
      })
      .catch(() => {});
  }
})();
