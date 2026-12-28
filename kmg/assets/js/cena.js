/* KMG Polpas · cena do açaí ao rolar (GSAP + ScrollTrigger) */
(function () {
  var d = document.documentElement;
  if (!d.classList.contains('js-anim')) return;
  if (!window.gsap || !window.ScrollTrigger) { d.classList.remove('js-anim'); return; }
  window.__kmgOk = true;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  var cena = document.getElementById('cena');
  var box = cena.querySelector('.cena-img');
  var cesta = box.querySelector('.cesta');
  var pac = box.querySelector('.pacote');
  var sp = box.querySelector('.splash');
  var frutos = gsap.utils.toArray(box.querySelectorAll('.fruto'));
  var q = function (s) { return cena.querySelector(s); };
  var mobile = window.matchMedia('(max-width: 899px)').matches;
  var R = 36; // inclinação final da cesta (graus)
  var G = {};

  // pequenas variações fixas (não aleatórias a cada recarga) para a cascata parecer natural
  var jit = frutos.map(function (_, i) {
    var a = Math.sin(i * 12.9898) * 43758.5453; a = a - Math.floor(a);
    var b = Math.sin(i * 78.233) * 12345.678; b = b - Math.floor(b);
    return { s: a - 0.5, e: b - 0.5, r: (a * 2 - 1) * 220, k: 0.8 + b * 0.45 };
  });

  function geo() {
    var w = cesta.offsetWidth, h = cesta.offsetHeight;
    var cx = cesta.offsetLeft + w / 2, cy = cesta.offsetTop + h / 2;
    // boca da cesta: borda direita de cima, depois de inclinar R graus
    var px = 0.42 * w, py = -0.40 * h, rad = R * Math.PI / 180;
    var lx = cx + px * Math.cos(rad) - py * Math.sin(rad);
    var ly = cy + px * Math.sin(rad) + py * Math.cos(rad);
    var fw = frutos[0].offsetWidth;
    G = {
      bw: box.offsetWidth, bh: box.offsetHeight, fw: fw,
      sx: lx - fw / 2, sy: ly - fw / 2,
      ex: sp.offsetLeft - fw / 2, // splash está centrado com xPercent -50
      ey: sp.offsetTop + sp.offsetHeight * 0.30 - fw / 2
    };
  }
  geo();
  ScrollTrigger.addEventListener('refreshInit', geo);

  gsap.set([pac, sp], { xPercent: -50, x: 0, left: '50%' });
  gsap.set(cesta, { transformOrigin: '50% 50%' });
  gsap.set(frutos, { autoAlpha: 0 });

  var tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: cena,
      start: 'top top',
      end: mobile ? '+=950' : '+=1400',
      pin: true,
      scrub: mobile ? 0.5 : 0.8,
      anticipatePin: 1,
      invalidateOnRefresh: true
    }
  });

  // 1. abertura sai, cesta inclina
  tl.to(q('.dica'), { autoAlpha: 0, duration: 0.4 }, 0)
    .to(q('.intro'), { autoAlpha: 0, y: -24, duration: 0.8 }, 0.25)
    .to(cesta, { rotation: R, x: function () { return G.bw * 0.03; }, duration: 1.6, ease: 'power2.inOut' }, 0)
    .fromTo(q('.l1'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 1.0)
    .to(q('.l1'), { autoAlpha: 0, y: -24, duration: 0.5 }, 3.0);

  // 2. frutos caem um a um
  var t0 = 1.35, step = 0.17, fall = 1.3;
  frutos.forEach(function (f, i) {
    var j = jit[i], t = t0 + i * step;
    tl.set(f, {
      x: function () { return G.sx + j.s * G.bw * 0.05 + G.bw * 0.03; },
      y: function () { return G.sy; }, scale: j.k, rotation: 0
    }, t - 0.01)
      .to(f, { autoAlpha: 1, duration: 0.08 }, t)
      .to(f, { y: function () { return G.ey + j.e * G.fw * 0.6; }, duration: fall, ease: 'power2.in' }, t)
      .to(f, { x: function () { return G.ex + j.e * G.bw * 0.16; }, rotation: j.r, duration: fall, ease: 'power1.out' }, t)
      .to(f, { autoAlpha: 0, scale: j.k * 0.45, duration: 0.14 }, t + fall - 0.06);
  });

  // 3. ao chegar embaixo vira polpa
  var land = t0 + fall;
  tl.fromTo(sp, { autoAlpha: 0, scaleY: 0.15, scaleX: 0.55, transformOrigin: '50% 100%' },
    { autoAlpha: 1, scaleY: 1, scaleX: 1, duration: 1.3, ease: 'back.out(1.7)' }, land - 0.1)
    .to(sp, { scaleY: 1.06, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: 1 }, land + 1.4)
    .fromTo(q('.l2'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 3.4)
    .to(q('.l2'), { autoAlpha: 0, y: -24, duration: 0.5 }, 5.5);

  // 4. pacote KMG surge na frente, cesta sai de cena
  var tp = t0 + (frutos.length - 1) * step + fall - 0.4; // depois do último fruto
  tl.fromTo(pac, { autoAlpha: 0, y: function () { return G.bh * 0.35; }, scale: 0.8, rotation: -6 },
    { autoAlpha: 1, y: 0, scale: 1, rotation: 0, duration: 1.6, ease: 'power3.out' }, Math.min(tp, 5.6))
    .to(cesta, { y: function () { return -G.bh * 0.06; }, x: function () { return -G.bw * 0.75; }, rotation: R - 20, autoAlpha: 0, duration: 1.4, ease: 'power2.in' }, Math.min(tp, 5.6) + 0.2)
    .fromTo(q('.l3'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 6.6)
    .to(q('.l3'), { autoAlpha: 0, y: -24, duration: 0.45 }, 7.9)
    .fromTo(q('.fim'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 8.45)
    .to({}, { duration: 0.9 }); // segura o fim um pouquinho

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
