(() => {
  const toggle = document.querySelector('.menu-toggle');
  const links = document.querySelector('.nav-links');
  const close = document.querySelector('.menu-close');
  const setMenu = open => {
    if (!toggle || !links) return;
    toggle.setAttribute('aria-expanded', String(open));
    links.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    toggle.querySelector('i').textContent = open ? '×' : '+';
  };
  if (toggle && links) {
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    if (close) close.addEventListener('click', () => setMenu(false));
    links.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });
  }

  // A tiny table-tennis ball follows the pointer; clicks create a clean hit pulse and rally arc.
  const rally = document.querySelector('.rally-cursor');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (rally && finePointer && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.body.classList.add('rally-ready');
    window.addEventListener('pointermove', event => {
      rally.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0)';
    }, { passive: true });
    window.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
        rally.classList.remove('strike');
      void rally.offsetWidth;
      rally.classList.add('strike');
      window.setTimeout(() => rally.classList.remove('strike'), 620);
    });
  }

  const progress = document.querySelector('.scroll-progress span');
  if (progress) {
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach(item => observer.observe(item));
  } else {
    items.forEach(item => item.classList.add('visible'));
  }
})();