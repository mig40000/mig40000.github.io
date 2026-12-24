document.addEventListener('DOMContentLoaded', () => {

  /* ── Footer year ──────────────────────────────────────────── */
  const yEl = document.getElementById('year');
  if (yEl) yEl.textContent = String(new Date().getFullYear());

  /* ── Theme toggle (light / dark) — initial theme is set inline in <head> ── */
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');

  const syncToggleLabel = () => {
    const isDark = root.getAttribute('data-theme') === 'dark';
    const label = themeToggle?.querySelector('.theme-label');
    if (label) label.textContent = isDark ? 'Light mode' : 'Dark mode';
    themeToggle?.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  };
  syncToggleLabel();

  themeToggle?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('site-theme', next); } catch {}
    syncToggleLabel();
  });

  /* ── Section routing — show one section at a time ─────────── */
  const navLinks = Array.from(document.querySelectorAll('.section-nav a'));
  const sections = Array.from(document.querySelectorAll('.content .section'));
  const mainEl = document.querySelector('.content');

  if (navLinks.length && sections.length) {
    const show = (id, { push = true, scroll = true } = {}) => {
      // id may name a section or something inside one (e.g. #pubs-2024)
      const el = document.getElementById(id);
      const target = el?.closest('.content .section') || sections[0];
      const inner = el && el !== target && target.contains(el) ? el : null;
      const activeId = target.id;
      const wasHidden = target.hidden;

      sections.forEach(s => { s.hidden = s.id !== activeId; });
      navLinks.forEach(a => {
        const isActive = a.getAttribute('href') === '#' + activeId;
        a.classList.toggle('active', isActive);
        if (isActive) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });

      if (inner) {
        if (wasHidden) inner.scrollIntoView();
        return;
      }

      // retrigger the entrance animation each time a section is shown
      target.classList.remove('section--enter');
      void target.offsetWidth;
      target.classList.add('section--enter');

      if (push) history.pushState({ id: activeId }, '', '#' + activeId);
      if (scroll) {
        if (window.innerWidth <= 900) mainEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.scrollTo({ top: 0 });
      }
    };

    navLinks.forEach(a => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href').slice(1);
      if (document.getElementById(id)) { e.preventDefault(); show(id); }
    }));

    window.addEventListener('popstate', () => {
      show(location.hash.slice(1) || sections[0].id, { push: false });
    });

    const startId = location.hash.slice(1);
    show(document.getElementById(startId) ? startId : sections[0].id, { push: false, scroll: false });
  }

  /* ── News: show more / less ───────────────────────────────── */
  const newsList = document.querySelector('.news-list');
  const newsToggle = document.getElementById('news-toggle');
  if (newsList && newsToggle) {
    const items = Array.from(newsList.querySelectorAll('li'));
    const collapsedCount = 5;
    const extra = items.slice(collapsedCount);
    if (extra.length) {
      const setExpanded = (expanded) => {
        extra.forEach(li => { li.hidden = !expanded; });
        newsToggle.setAttribute('aria-expanded', String(expanded));
        newsToggle.textContent = expanded ? 'Show less' : `Show ${extra.length} more`;
      };
      setExpanded(false);
      newsToggle.hidden = false;
      newsToggle.addEventListener('click', () => {
        setExpanded(newsToggle.getAttribute('aria-expanded') !== 'true');
      });
    }
  }

  /* ── Back to top ──────────────────────────────────────────── */
  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      backToTop.hidden = window.scrollY < 500;
    }, { passive: true });
    backToTop.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
});
