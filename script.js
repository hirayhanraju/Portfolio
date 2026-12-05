(function () {
  const root = document.documentElement;

  /* Theme */
  const setTheme = dark => { root.classList.toggle('rr-dark', dark); try { localStorage.setItem('rr-theme', dark ? 'dark' : 'light'); } catch (e) {} };
  document.querySelectorAll('[data-theme-toggle]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault(); setTheme(!root.classList.contains('rr-dark'));
  }));

  /* Toast */
  const toast = document.createElement('div');
  toast.className = 'toast'; document.body.appendChild(toast);
  let tt;
  const say = msg => { toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 1800); };

  /* Copy mail */
  document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const v = b.dataset.copy;
    try { await navigator.clipboard.writeText(v); say('Email copied'); } catch (e) { say(v); }
  }));

  /* Entrance */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 });
  document.querySelectorAll('.rise').forEach((el, i) => { el.style.transitionDelay = Math.min(i, 4) * 60 + 'ms'; io.observe(el); });

  /* "See project" cursor */
  const see = document.querySelector('.see');
  if (see) {
    let x = 0, y = 0, cx = 0, cy = 0, raf;
    const loop = () => { cx += (x - cx) * .25; cy += (y - cy) * .25; see.style.left = cx + 'px'; see.style.top = cy + 'px'; raf = requestAnimationFrame(loop); };
    document.querySelectorAll('.project .shot').forEach(s => {
      s.addEventListener('mouseenter', e => { x = cx = e.clientX; y = cy = e.clientY; see.classList.add('show'); cancelAnimationFrame(raf); loop(); });
      s.addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; });
      s.addEventListener('mouseleave', () => { see.classList.remove('show'); cancelAnimationFrame(raf); });
    });
  }

  /* Kind words */
  const data = window.KIND_WORDS;
  const card = document.querySelector('.kind');
  if (data && card) {
    let cur = 0;
    const avs = [...card.querySelectorAll('.av')];
    const q = card.querySelector('blockquote'), nm = card.querySelector('.cap b'), rl = card.querySelector('.cap span'), fig = card.querySelector('.fig');
    const ov = document.querySelector('.overlay');
    const mTxt = ov.querySelector('.txt'), mAv = ov.querySelector('.who .av'), mNm = ov.querySelector('.who b'), mRl = ov.querySelector('.who span'), mCt = ov.querySelector('.count');
    const avHTML = d => d.img ? `<img src="${d.img}" alt="" onerror="this.parentNode.textContent='${d.initials}'">` : d.initials;
    const show = i => {
      cur = (i + data.length) % data.length; const d = data[cur];
      avs.forEach((a, k) => a.classList.toggle('on', k === cur));
      q.textContent = '“' + d.short + '”'; nm.textContent = d.name; rl.textContent = d.role;
      fig.classList.remove('fade'); void fig.offsetWidth; fig.classList.add('fade');
      mTxt.innerHTML = d.full.map(p => `<p>${p}</p>`).join('');
      mAv.innerHTML = avHTML(d); mNm.textContent = d.name; mRl.textContent = d.role;
      mCt.textContent = String(cur + 1).padStart(2, '0') + ' / ' + String(data.length).padStart(2, '0');
    };
    avs.forEach((a, k) => { a.innerHTML = avHTML(data[k]); a.addEventListener('click', () => show(k)); });
    const open = () => { ov.classList.add('open'); ov.setAttribute('aria-hidden', 'false'); ov.querySelector('[data-next]').focus({ preventScroll: true }); };
    const close = () => { ov.classList.remove('open'); ov.setAttribute('aria-hidden', 'true'); };
    card.querySelector('.readfull').addEventListener('click', open);
    ov.querySelector('[data-prev]').addEventListener('click', () => show(cur - 1));
    ov.querySelector('[data-next]').addEventListener('click', () => show(cur + 1));
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    addEventListener('keydown', e => {
      if (!ov.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(cur + 1);
      if (e.key === 'ArrowLeft') show(cur - 1);
    });
    show(0);

    /* Auto-rotate every 7s. Pauses only while a mouse hovers the card (desktop) or the popup is open. */
    const DUR = 7000, bar = card.querySelector('.prog i');
    const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
    let timer, hovering = false;
    const runBar = () => { if (!bar) return; bar.classList.remove('run'); void bar.offsetWidth; bar.style.setProperty('--dur', DUR + 'ms'); bar.classList.add('run'); };
    const stop = () => { clearInterval(timer); if (bar) bar.classList.remove('run'); };
    const start = () => {
      stop(); if (hovering || ov.classList.contains('open') || document.hidden) return;
      runBar(); timer = setInterval(() => { show(cur + 1); runBar(); }, DUR);
    };
    if (canHover) {
      card.addEventListener('mouseenter', () => { hovering = true; stop(); });
      card.addEventListener('mouseleave', () => { hovering = false; start(); });
    }
    avs.forEach(a => a.addEventListener('click', start));
    new MutationObserver(start).observe(ov, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', start);
    start();
  }
})();

/* Case study TOC scrollspy */
(function () {
  const links = [...document.querySelectorAll('.toc a')];
  if (!links.length) return;
  const secs = links.map(a => document.querySelector(a.getAttribute('href')));
  const set = id => links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
  const spy = () => {
    let cur = secs[0].id;
    secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .3) cur = s.id; });
    if (innerHeight + scrollY >= document.body.scrollHeight - 4) cur = secs[secs.length - 1].id;
    set(cur);
  };
  links.forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    document.querySelector(a.getAttribute('href')).scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  addEventListener('scroll', spy, { passive: true }); spy();
})();


/* Case study image lightbox: click any case image to view it large */
(function () {
  const imgs = [...document.querySelectorAll('.cs-page img.pan')];
  if (!imgs.length) return;
  const ic = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const lb = document.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-hidden', 'true');
  lb.setAttribute('aria-label', 'Image viewer');
  lb.innerHTML = `<button class="lb-btn lb-x" type="button" aria-label="Close">${ic('M6 6l12 12M18 6L6 18')}</button>
<button class="lb-btn lb-prev" type="button" aria-label="Previous image">${ic('M15 6l-6 6 6 6')}</button>
<figure class="lb-fig"><img alt=""><figcaption></figcaption></figure>
<button class="lb-btn lb-next" type="button" aria-label="Next image">${ic('M9 6l6 6-6 6')}</button>
<span class="lb-count"></span>`;
  document.body.appendChild(lb);
  const big = lb.querySelector('img'), cap = lb.querySelector('figcaption'), count = lb.querySelector('.lb-count');
  let cur = 0, last = null;

  const show = i => {
    cur = (i + imgs.length) % imgs.length;
    const im = imgs[cur];
    big.src = im.currentSrc || im.src;
    big.alt = im.alt || '';
    const fc = im.closest('figure') && im.closest('figure').querySelector('figcaption');
    cap.textContent = fc ? fc.textContent : '';
    cap.hidden = !fc;
    count.textContent = (cur + 1) + ' / ' + imgs.length;
  };
  const open = i => {
    last = document.activeElement;
    show(i);
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('lb-lock');
    lb.querySelector('.lb-x').focus({ preventScroll: true });
  };
  const close = () => {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('lb-lock');
    if (last) last.focus({ preventScroll: true });
  };

  imgs.forEach((im, i) => {
    im.tabIndex = 0;
    im.setAttribute('role', 'button');
    im.setAttribute('aria-label', 'View larger: ' + (im.alt || 'image'));
    im.addEventListener('click', () => open(i));
    im.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
  });
  lb.querySelector('.lb-x').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', () => show(cur - 1));
  lb.querySelector('.lb-next').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-fig')) close(); });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(cur + 1);
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'Tab') { // keep focus inside the viewer
      const f = [...lb.querySelectorAll('button')];
      const i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
  });
})();
