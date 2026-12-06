(() => {
  const toggle = document.querySelector('.menu-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      links.classList.toggle('open', !expanded);
    });
    links.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  const items = document.querySelectorAll('.reveal');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (finePointer && dot && ring && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.body.classList.add('cursor-ready');
    let x = -100, y = -100, rx = -100, ry = -100;
    window.addEventListener('pointermove', event => {
      x = event.clientX; y = event.clientY;
      dot.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%)';
    }, { passive: true });
    const follow = () => {
      rx += (x - rx) * .18; ry += (y - ry) * .18;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
      requestAnimationFrame(follow);
    };
    requestAnimationFrame(follow);
    document.querySelectorAll('a,button,[data-cursor]').forEach(target => {
      target.addEventListener('pointerenter', () => document.body.classList.add('cursor-hover'));
      target.addEventListener('pointerleave', () => document.body.classList.remove('cursor-hover'));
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