(function(){
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(pointer: coarse)').matches;

  /* ---------- NAV: transparent -> solid on scroll ---------- */
  const nav = document.querySelector('.site-nav');
  if(nav){
    const onScroll = () => nav.classList.toggle('solid', window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive:true });
    onScroll();
  }

  /* ---------- SCROLL REVEAL ---------- */
  const revealEls = document.querySelectorAll('.reveal, .reveal-img');
  if('IntersectionObserver' in window && revealEls.length){
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if(en.isIntersecting){ en.target.classList.add('in-view'); io.unobserve(en.target); } });
    }, { threshold:0.15 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  /* ---------- CUSTOM CURSOR ---------- */
  if(!reduceMotion && !isTouch){
    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    document.body.appendChild(dot);
    document.addEventListener('mousemove', (e) => {
      dot.style.left = e.clientX + 'px';
      dot.style.top = e.clientY + 'px';
    });
    document.querySelectorAll('[data-cursor-expand]').forEach(el => {
      el.addEventListener('mouseenter', () => dot.classList.add('expand'));
      el.addEventListener('mouseleave', () => dot.classList.remove('expand'));
    });
  }

  if(reduceMotion || isTouch) return;

  /* ---------- DEPTH-LAYER PARALLAX (signature hero effect) ----------
     Each element with [data-depth] shifts by (pointer offset * depth).
     Foreground (foliage) has the largest depth value -> moves fastest.
     Background (room photo) has a small depth value -> moves slowest. */
  document.querySelectorAll('[data-parallax-scope]').forEach(scope => {
    const layers = Array.from(scope.querySelectorAll('[data-depth]'));
    if(!layers.length) return;
    let targetX = 0.5, targetY = 0.5, curX = 0.5, curY = 0.5;

    scope.addEventListener('mousemove', (e) => {
      const r = scope.getBoundingClientRect();
      targetX = (e.clientX - r.left) / r.width;
      targetY = (e.clientY - r.top) / r.height;
    });
    scope.addEventListener('mouseleave', () => { targetX = 0.5; targetY = 0.5; });

    const tiltEl = scope.querySelector('[data-tilt-scene]');
    const glowEl = scope.querySelector('[data-glow]');

    function tick(){
      curX += (targetX - curX) * 0.06;
      curY += (targetY - curY) * 0.06;
      const nx = curX - 0.5, ny = curY - 0.5;

      layers.forEach(layer => {
        const depth = parseFloat(layer.dataset.depth || '0');
        const maxPx = parseFloat(layer.dataset.depthRange || '60');
        const x = nx * depth * maxPx;
        const y = ny * depth * maxPx * 0.7;
        layer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });

      // true 3D: rotate the whole depth-scene so near/far planes swing
      // by physically correct different amounts (perspective does the work)
      if(tiltEl){
        const maxDeg = parseFloat(tiltEl.dataset.tiltMax || '9');
        tiltEl.style.transform = `rotateY(${nx * maxDeg}deg) rotateX(${-ny * maxDeg}deg)`;
      }
      if(glowEl){
        glowEl.style.setProperty('--gx', (curX*100) + '%');
        glowEl.style.setProperty('--gy', (curY*100) + '%');
      }

      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });

  /* ---------- 3D CARD TILT ---------- */
  document.querySelectorAll('.p-card').forEach(card => {
    const inner = card.querySelector('.p-card-inner');
    if(!inner) return;
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      inner.style.transform = `rotateY(${px * 8}deg) rotateX(${-py * 8}deg) scale(1.01)`;
    });
    card.addEventListener('mouseleave', () => { inner.style.transform = 'rotateY(0) rotateX(0) scale(1)'; });
  });

  /* ---------- MAGNETIC BUTTONS ---------- */
  document.querySelectorAll('[data-magnetic]').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      const mx = (e.clientX - r.left - r.width/2) * 0.25;
      const my = (e.clientY - r.top - r.height/2) * 0.25;
      btn.style.transform = `translate(${mx}px, ${my}px)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = 'translate(0,0)'; });
  });
})();
