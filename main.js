// Play gallery videos only while they are on screen (saves data on phones).
{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vids = document.querySelectorAll('.p-media video[muted], .gallery video[muted]');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        const v = e.target;
        if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); }
        else v.pause();
      }
    }, { threshold: 0.4 });
    vids.forEach(v => io.observe(v));
  }
  if (reduce) document.querySelectorAll('video[autoplay]').forEach(v => { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
}

// Hero slideshow: one slide every 6 s, pauses on hover; dots to jump.
{
  const box = document.getElementById('show');
  if (box) {
    const slides = [...box.querySelectorAll('.slide')], dots = [...box.querySelectorAll('.dots button')];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cur = 0, timer = null, hover = false;
    const show = i => {
      slides[cur].classList.remove('on'); dots[cur].removeAttribute('aria-current');
      const old = slides[cur].querySelector('video'); if (old) old.pause();
      cur = (i + slides.length) % slides.length;
      slides[cur].classList.add('on'); dots[cur].setAttribute('aria-current', 'true');
      const v = slides[cur].querySelector('video');
      if (v) { v.preload = 'auto'; v.currentTime = 0; if (!reduce) v.play().catch(() => {}); }
      // warm up the next video so it is ready
      const nv = slides[(cur + 1) % slides.length].querySelector('video'); if (nv) nv.preload = 'auto';
    };
    const start = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => { if (!hover && !document.hidden) show(cur + 1); }, 6000); };
    dots.forEach((d, i) => d.addEventListener('click', () => { show(i); start(); }));
    box.addEventListener('mouseenter', () => hover = true);
    box.addEventListener('mouseleave', () => hover = false);
    show(0); start();
  }
}
