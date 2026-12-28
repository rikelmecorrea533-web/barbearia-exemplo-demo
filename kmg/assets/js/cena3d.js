/* KMG Polpas · cena 3D: sequência de quadros renderizados (Blender) num canvas que avança com a rolagem.
   GSAP + ScrollTrigger: seção presa (pin) + scrub. Quadros carregam do grosso pro fino (1 a cada 16, 8, 4, 2, 1),
   então a rolagem já funciona com poucos quadros e vai ficando mais suave. */
(function () {
  var d = document.documentElement;
  var N = 96, BASE = 'assets/seq3d/q', EXT = '.webp';
  var cena = document.getElementById('cena');
  if (!cena) return;
  var box = cena.querySelector('.cena3d');
  var cv = box.querySelector('canvas');
  var ctx = cv.getContext('2d', { alpha: false });
  var bar = cena.querySelector('.carga i'), carga = cena.querySelector('.carga');
  var imgs = new Array(N), ok = new Array(N), loaded = 0, errors = 0;
  var want = 0, shown = -1;
  window.__kmg3d = { total: N, loaded: 0, errors: 0 };

  function nearest(i) {
    if (ok[i]) return i;
    for (var k = 1; k < N; k++) {
      if (i - k >= 0 && ok[i - k]) return i - k;
      if (i + k < N && ok[i + k]) return i + k;
    }
    return -1;
  }
  function draw() {
    var j = nearest(want);
    if (j < 0 || j === shown) return;
    ctx.drawImage(imgs[j], 0, 0, cv.width, cv.height);
    shown = j;
    if (!box.classList.contains('pronto')) box.classList.add('pronto');
  }
  var raf = 0;
  function pedir(f) {
    want = Math.max(0, Math.min(N - 1, Math.round(f)));
    if (!raf) raf = requestAnimationFrame(function () { raf = 0; draw(); });
  }

  // ordem de carga: grosso -> fino
  var ordem = [], vis = {};
  [16, 8, 4, 2, 1].forEach(function (st) {
    for (var i = 0; i < N; i += st) if (!vis[i]) { vis[i] = 1; ordem.push(i); }
  });
  if (!vis[N - 1]) ordem.splice(1, 0, N - 1);
  var pos = 0, ativos = 0, MAX = 4;
  function pad(i) { return (i < 10 ? '00' : i < 100 ? '0' : '') + i; }
  function proximo() {
    while (ativos < MAX && pos < ordem.length) {
      (function (i) {
        ativos++;
        var im = new Image();
        im.decoding = 'async';
        im.onload = function () {
          var fim = function () {
            imgs[i] = im; ok[i] = true; loaded++; ativos--;
            window.__kmg3d.loaded = loaded;
            if (bar) bar.style.width = (100 * loaded / N) + '%';
            if (loaded + errors >= N && carga) carga.classList.add('ok');
            if (Math.abs(i - want) <= Math.abs(nearest(want) - want) || shown < 0) { shown = -1; draw(); }
            proximo();
          };
          if (im.decode) im.decode().then(fim, fim); else fim();
        };
        im.onerror = function () { errors++; ativos--; window.__kmg3d.errors = errors; proximo(); };
        im.src = BASE + pad(i) + EXT;
      })(ordem[pos++]);
    }
  }
  // espera o pôster/primeira pintura antes de puxar o resto (não briga com o LCP)
  if (document.readyState === 'complete') proximo(); else window.addEventListener('load', proximo);

  if (!d.classList.contains('js-anim')) return;
  if (!window.gsap || !window.ScrollTrigger) { d.classList.remove('js-anim'); return; }
  window.__kmgOk = true;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  var q = function (s) { return cena.querySelector(s); };
  var mobile = window.matchMedia('(max-width: 899px)').matches;
  var rec = /[?&]rec=1/.test(location.search);  // gravação quadro a quadro: sem suavização
  var seq = { f: 0 };

  var tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: cena, start: 'top top',
      end: function () { return '+=' + Math.round(window.innerHeight * (mobile ? 2.8 : 2.4)); },
      pin: true, scrub: rec ? true : 0.5, anticipatePin: 1, invalidateOnRefresh: true
    }
  });
  // quadros 0..95 ao longo de 0,5..9 (abertura parada um instante; fim segura no pacote)
  tl.to(seq, { f: N - 1, duration: 8.5, onUpdate: function () { pedir(seq.f); } }, 0.5)
    .to(q('.dica'), { autoAlpha: 0, duration: 0.4 }, 0)
    .to(q('.intro'), { autoAlpha: 0, y: -20, duration: 0.6 }, 0.7)
    .fromTo(q('.l1'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 1.5)
    .to(q('.l1'), { autoAlpha: 0, y: -20, duration: 0.5 }, 3.4)
    .fromTo(q('.l2'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 4.3)
    .to(q('.l2'), { autoAlpha: 0, y: -20, duration: 0.5 }, 5.6)
    .fromTo(q('.l3'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 6.7)
    .to(q('.l3'), { autoAlpha: 0, y: -20, duration: 0.4 }, 7.95)
    .to(box, { y: function () { return mobile ? -Math.round(window.innerHeight * 0.08) : 0; }, duration: 0.8, ease: 'power1.inOut' }, 8.0)
    .to(q('.veu-b'), { autoAlpha: 1, duration: 0.6 }, 8.2)
    .fromTo(q('.fim-baixo'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 8.4)
    .to({}, { duration: 1.0 });
  pedir(0);
  // o botão flutuante do WhatsApp some enquanto a cena está na tela (ela já tem o próprio botão)
  document.body.classList.add('na-cena');
  ScrollTrigger.create({ trigger: cena, start: 'top top', end: 'bottom top',
    onToggle: function (st) { document.body.classList.toggle('na-cena', st.isActive); } });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
