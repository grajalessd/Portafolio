/* =========================================================
   GRAJA · v6 — interacciones
   1. WhatsApp   2. Pantalla de carga   3. Desplazamiento (Lenis + escenas)
   4. Cursores satelitales (GPS)   5. Texto que se descifra   6. Gota + imán
   7. Cursor flecha + GRAJA 3D   8. Globo de palabras   9. Detalle de proyectos, pestañas, pliegos, menú, armador
   ========================================================= */
(function () {
  'use strict';

  var html = document.documentElement;
  var quieto = html.classList.contains('quieto');
  var mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var movil = matchMedia('(max-width: 900px)');
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function limitar(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function tramo(v, a, b) { return limitar((v - a) / (b - a), 0, 1); }
  function curva(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function sale(t) { return 1 - Math.pow(1 - t, 3); }

  /* ---------- 1. WhatsApp con mensaje ya escrito ---------- */
  var USUARIO = 'grajalessd'; // usuario de WhatsApp (no muestra el número)
  var MENSAJE_BASE = 'Hola Jerónimo, vi tu portafolio y quiero contarte una idea.';
  function enlaceWa(texto) { return 'https://wa.me/' + USUARIO + '?text=' + encodeURIComponent(texto || MENSAJE_BASE); }
  $$('.js-wa').forEach(function (a) { a.href = enlaceWa(a.getAttribute('data-mensaje')); });
  var anio = $('#anio'); if (anio) anio.textContent = new Date().getFullYear();

  /* ---------- 2. Pantalla de carga "Corvus" (la constelación del cuervo): un cometa enciende sus estrellas,
       las estrellas se vuelven polvo que viaja al contorno del GRAJA de la portada y ese MISMO GRAJA se arma
       (primero los contornos lima, luego la cara crema). El destello nace detrás de GRAJA: todo cambia menos él.
       El cielo vive dentro de la portada (.heroe__espacio), debajo de GRAJA. ---------- */
  var heroe = $('.heroe');
  function liberar() {
    html.classList.add('libre');
    if ('scrollRestoration' in history) history.scrollRestoration = 'auto';
    heroe.classList.add('forma', 'enfocada');
    setTimeout(function () { heroe.classList.add('asentada'); }, 2800);
  }
  if (html.classList.contains('con-carga')) {
    var conteo = $('.carga__conteo'), frase = $('.carga__frase'), barra = $('.carga__barra'), espacio = $('.heroe__espacio');
    var FRASES = ['Mirando al cielo', 'Corvus, la constelación del cuervo', 'Dando forma a tu idea', 'Todo listo'];
    var fraseActual = 0;
    var ponerFrase = function (i) {
      if (i === fraseActual) return; fraseActual = i;
      frase.classList.add('cambia');
      setTimeout(function () { frase.textContent = FRASES[i]; frase.classList.remove('cambia'); }, 350);
    };
    var arrancado = false;
    var arrancar = function () {
      if (arrancado) return; arrancado = true;
      var cielo = null;
      try { cielo = crearCielo($('.heroe__cielo')); } catch (e) { cielo = null; }
      var LLEGA = 2.9, FORMA = 2.35, DESTELLO = 3.05;   // segundos
      if (!cielo) { FORMA = .3; DESTELLO = 1.4; LLEGA = 1.3; }
      var inicio = performance.now(), formado = false, destellado = false;
      (function paso(ahora) {
        var t = Math.max(0, (ahora - inicio) / 1000) * 2.1;   // 2.1 = la carga dura ~1,45 s (regla: 1–1,5 s); antes 1.45 (~2,1 s)
        var p = curva(limitar(t / LLEGA, 0, 1));
        conteo.textContent = String(Math.round(p * 100)).padStart(3, '0');
        barra.style.setProperty('--p', p.toFixed(3));
        ponerFrase(t < .9 ? 0 : t < 1.9 ? 1 : t < 2.8 ? 2 : 3);
        if (cielo) cielo.dibujar(t);
        if (t > FORMA && !formado) { formado = true; heroe.classList.add('forma'); }
        if (t > DESTELLO && !destellado) {
          destellado = true;
          var r = $('.capa--frente').getBoundingClientRect();
          espacio.style.setProperty('--fy', (r.top + r.height / 2) + 'px');
          espacio.classList.add('destello');
          liberar();
        }
        if (t < DESTELLO + 1.2) return requestAnimationFrame(paso);
        if (cielo) cielo.soltar();
      })(inicio);
    };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { requestAnimationFrame(arrancar); });
    setTimeout(arrancar, 1600);
  } else {
    requestAnimationFrame(liberar);
  }

  // Puntos del contorno del GRAJA real de la portada: se dibuja cada letra en su lugar exacto y se toman sus bordes
  function puntosDeGraja(n) {
    var letrasG = $$('.capa--frente span'); if (!letrasG.length) return [];
    var cs = getComputedStyle($('.heroe__gigante')), tam = parseFloat(cs.fontSize);
    var E = .5, W = innerWidth, H = innerHeight;
    var c = document.createElement('canvas'); c.width = Math.ceil(W * E); c.height = Math.ceil(H * E);
    var x = c.getContext('2d', { willReadFrequently: true });
    x.scale(E, E);
    x.font = '900 ' + tam + 'px ' + cs.fontFamily;
    try { x.fontStretch = 'expanded'; } catch (e) {}
    var m = x.measureText('GRAJA'), asc = m.fontBoundingBoxAscent || tam * .9, desc = m.fontBoundingBoxDescent || tam * .22;
    x.fillStyle = '#fff';
    letrasG.forEach(function (s) {
      var r = s.getBoundingClientRect(), arriba = r.top - r.height * .3;   // las letras aún están corridas 30 % hacia abajo
      x.fillText(s.textContent, r.left, arriba + (r.height - (asc + desc)) / 2 + asc);
    });
    var d = x.getImageData(0, 0, c.width, c.height).data, cw = c.width, bordes = [];
    for (var yy = 1; yy < c.height - 1; yy++) for (var xx = 1; xx < cw - 1; xx++) {
      var i = (yy * cw + xx) * 4 + 3; if (d[i] < 128) continue;
      if (d[i - 4] < 128 || d[i + 4] < 128 || d[i - cw * 4] < 128 || d[i + cw * 4] < 128) bordes.push(xx / E, yy / E);
    }
    var total = bordes.length / 2, fuera = [];
    for (var k = 0; k < n && total; k++) { var j = Math.min(total - 1, Math.floor((k + Math.random()) * total / n)); fuera.push({ x: bordes[j * 2], y: bordes[j * 2 + 1] }); }
    return fuera;
  }

  // El cielo: estrellas de fondo que se mueven un poco con el mouse, el cometa y la constelación Corvus
  function crearCielo(lienzo) {
    var ctx = lienzo && lienzo.getContext && lienzo.getContext('2d');
    if (!ctx) return null;
    var cel = movil.matches, dpr = Math.min(devicePixelRatio || 1, cel ? 1.5 : 2);
    var W = lienzo.clientWidth || innerWidth, H = lienzo.clientHeight || innerHeight;
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
    var semilla = 5; function azar() { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; }
    var mx = 0, my = 0, ox = 0, oy = 0;
    function alMover(ev) { mx = ev.clientX / W - .5; my = ev.clientY / H - .5; }
    addEventListener('pointermove', alMover);
    var fondo = [];
    for (var i = 0; i < (cel ? 150 : 280); i++) fondo.push({ x: azar() * W, y: azar() * H, z: .15 + azar() * .85, r: .5 + azar() * 1.2, f: azar() * 6.3 });
    // Corvus con sus posiciones reales (ascensión recta y declinación, en grados desde el centro):
    // δ Algorab, γ Gienah, ε Minkar, α Alchiba, β Kraz
    var CORVUS = [[-2.13, -4.08], [1.17, -3.06], [2.54, 2.02], [3.0, 4.13], [-3.19, 2.8]];
    var esc = Math.min(W, H) * (cel ? .075 : .052), cx = W * .5, cy = H * (cel ? .28 : .3);
    var estrellas = CORVUS.map(function (c) { return { x: cx + c[0] * esc, y: cy + c[1] * esc, luz: 0 }; });
    var ruta = [{ x: -W * .08, y: H * .04 }, estrellas[0], estrellas[1], estrellas[2], estrellas[3], { x: W * 1.08, y: H * .62 }];
    function camino(t) {
      var n = ruta.length - 1, s = Math.min(t * n, n - 1e-4), k = Math.floor(s), u = s - k;
      var a = ruta[Math.max(0, k - 1)], b = ruta[k], c = ruta[k + 1], d = ruta[Math.min(n, k + 2)];
      function cr(p0, p1, p2, p3) { return .5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u); }
      return { x: cr(a.x, b.x, c.x, d.x), y: cr(a.y, b.y, c.y, d.y) };
    }
    var LINEAS = [[0, 1], [1, 2], [2, 3], [0, 4], [4, 2]];
    var C0 = .25, C1 = 1.7, D0 = 1.85, F0 = 2.65;   // cometa · se sueltan las estrellas · se apaga el contorno
    var estela = [], polvo = [], viajeros = null, puntos = puntosDeGraja(cel ? 420 : 780), antes = 0;
    function progresoLinea(j, k, t) {
      if (j < 3) return tramo(k, (j + 1) / 5, (j + 2) / 5);
      return sale(tramo(t, C1 - .25, C1 + .3));
    }
    return {
      dibujar: function (t) {
        var dt = Math.min(.05, Math.max(0, t - antes)); antes = t;
        ox += (mx - ox) * .05; oy += (my - oy) * .05;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        var aparece = tramo(t, 0, .7), sueltan = tramo(t, D0, D0 + .45);
        // Fondo de estrellas (titilan y se mueven según su profundidad)
        ctx.fillStyle = '#F3EEE4';
        fondo.forEach(function (s) {
          ctx.globalAlpha = aparece * s.z * (.35 + .45 * (.5 + .5 * Math.sin(t * 1.8 + s.f)));
          ctx.fillRect(s.x - ox * s.z * 28, s.y - oy * s.z * 18, s.r, s.r);
        });
        var px = -ox * 14, py = -oy * 9;   // la constelación va un poco más cerca
        var u = tramo(t, C0, C1), k = (1 - Math.cos(Math.PI * u)) / 2;
        estrellas.forEach(function (e, j) {
          var llega = j < 4 ? k >= (j + 1) / 5 - .01 : t > C1 + .1;
          e.luz += ((llega ? 1 : 0) - e.luz) * .12;
        });
        // Líneas de Corvus (el cometa traza tres; las dos hacia β Kraz se cierran solas)
        if (sueltan < 1) {
          ctx.globalAlpha = .6 * (1 - sueltan); ctx.strokeStyle = '#D4F75A'; ctx.lineWidth = 1;
          ctx.beginPath();
          LINEAS.forEach(function (l, j) {
            var a = estrellas[l[0]], b = estrellas[l[1]], q = progresoLinea(j, k, t);
            if (j >= 3) { a = estrellas[l[1] === 4 ? l[0] : l[1]]; b = estrellas[4]; }
            if (q <= 0) return;
            ctx.moveTo(a.x + px, a.y + py); ctx.lineTo(a.x + px + (b.x - a.x) * q, a.y + py + (b.y - a.y) * q);
          });
          ctx.stroke();
          // Estrellas: punto crema con un destello en cruz lima
          estrellas.forEach(function (e) {
            if (e.luz < .02) return;
            var a = e.luz * (1 - sueltan), x = e.x + px, y = e.y + py, l = 4 + 9 * e.luz;
            ctx.globalAlpha = a * .7; ctx.strokeStyle = '#D4F75A'; ctx.lineWidth = .8;
            ctx.beginPath(); ctx.moveTo(x - l, y); ctx.lineTo(x + l, y); ctx.moveTo(x, y - l); ctx.lineTo(x, y + l); ctx.stroke();
            ctx.globalAlpha = a; ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.arc(x, y, 1.4 + e.luz * 1.6, 0, 6.2832); ctx.fill();
          });
        }
        // El cometa: cabeza blanca, estela lima y un remolino de polvo
        if (u > 0 && u < 1) {
          var h = camino(k); h.x += px; h.y += py;
          estela.unshift(h); if (estela.length > 26) estela.pop();
          for (var n = 0; n < 3; n++) polvo.push({ cx: h.x, cy: h.y, a: azar() * 6.3, r: 0, w: (azar() - .5) * 7, v: 8 + azar() * 26, vida: 1, lima: azar() < .5 });
        } else if (estela.length) estela.pop();
        for (var s = 1; s < estela.length; s++) {
          ctx.globalAlpha = (1 - s / estela.length) * .9; ctx.strokeStyle = '#D4F75A'; ctx.lineWidth = 2.6 * (1 - s / estela.length) + .3;
          ctx.beginPath(); ctx.moveTo(estela[s - 1].x, estela[s - 1].y); ctx.lineTo(estela[s].x, estela[s].y); ctx.stroke();
        }
        polvo = polvo.filter(function (d) {
          d.vida -= dt * .9; d.a += d.w * dt; d.r += d.v * dt;
          if (d.vida <= 0) return false;
          ctx.globalAlpha = d.vida * .8; ctx.fillStyle = d.lima ? '#D4F75A' : '#F3EEE4';
          ctx.fillRect(d.cx + Math.cos(d.a) * d.r, d.cy + Math.sin(d.a) * d.r, 1.3, 1.3);
          return true;
        });
        if (estela.length && u > 0 && u < 1) {
          var c0 = estela[0];
          var halo = ctx.createRadialGradient(c0.x, c0.y, 0, c0.x, c0.y, 16);
          halo.addColorStop(0, 'rgba(255, 255, 255, .9)'); halo.addColorStop(.25, 'rgba(212, 247, 90, .45)'); halo.addColorStop(1, 'rgba(212, 247, 90, 0)');
          ctx.globalAlpha = 1; ctx.fillStyle = halo; ctx.fillRect(c0.x - 16, c0.y - 16, 32, 32);
        }
        // Las estrellas se sueltan: cada partícula sale de un punto de Corvus y viaja al contorno de GRAJA
        if (t >= D0 && puntos.length) {
          if (!viajeros) {
            viajeros = puntos.map(function (pt) {
              var l = LINEAS[Math.floor(azar() * LINEAS.length)], a = estrellas[l[0]], b = estrellas[l[1]], q = azar();
              var sx = a.x + (b.x - a.x) * q + px, sy = a.y + (b.y - a.y) * q + py;
              var mxp = (sx + pt.x) / 2, myp = (sy + pt.y) / 2, dx = pt.x - sx, dy = pt.y - sy, dl = Math.hypot(dx, dy) || 1, curvaL = (azar() - .5) * dl * .7;
              return { sx: sx, sy: sy, tx: pt.x, ty: pt.y, qx: mxp - dy / dl * curvaL, qy: myp + dx / dl * curvaL, ret: (pt.x / W) * .26 + azar() * .1, dur: .55 + azar() * .25 };
            });
          }
          var apaga = 1 - tramo(t, F0, F0 + .6), vuelan = [], llegaron = [];
          viajeros.forEach(function (v) {
            var q = tramo(t, D0 + v.ret, D0 + v.ret + v.dur); if (q <= 0) return;
            var e = sale(q), a1 = 1 - e;
            var x = a1 * a1 * v.sx + 2 * a1 * e * v.qx + e * e * v.tx, y = a1 * a1 * v.sy + 2 * a1 * e * v.qy + e * e * v.ty;
            (q < 1 ? vuelan : llegaron).push(x, y);
          });
          ctx.globalAlpha = .9 * apaga; ctx.fillStyle = '#D4F75A';
          for (var f = 0; f < vuelan.length; f += 2) ctx.fillRect(vuelan[f] - .8, vuelan[f + 1] - .8, 1.6, 1.6);
          ctx.globalAlpha = apaga; ctx.fillStyle = '#F3EEE4';
          for (f = 0; f < llegaron.length; f += 2) ctx.fillRect(llegaron[f] - .9, llegaron[f + 1] - .9, 1.8, 1.8);
        }
        ctx.globalAlpha = 1;
      },
      soltar: function () { removeEventListener('pointermove', alMover); lienzo.width = lienzo.height = 0; }
    };
  }

  /* ---------- 3. Desplazamiento suave + escenas ---------- */
  var lenis = null;
  if (!quieto && mouse && window.Lenis) {
    lenis = new Lenis({ lerp: .1, wheelMultiplier: 1 });
    html.classList.add('lenis');
  }
  if (lenis && html.classList.contains('con-carga')) lenis.stop();
  var vigilaLibre = setInterval(function () { if (html.classList.contains('libre')) { clearInterval(vigilaLibre); if (lenis) lenis.start(); } }, 100);

  function progresoFijo(el) {
    var r = el.getBoundingClientRect();
    return { p: tramo(-r.top, 0, r.height - innerHeight), visible: r.bottom > 0 && r.top < innerHeight };
  }

  // Portada: el disco sube, cubre todo y aparece el manifiesto (el único eclipse de la página)
  var fijoHeroe = $('.heroe__fijo'), disco = $('.eclipse__disco'), manifiesto = $('.manifiesto');
  var palabras = [];
  (function partirManifiesto() {
    var nodos = Array.prototype.slice.call(manifiesto.childNodes);
    var leido = document.createElement('span');   // texto completo para lectores de pantalla (aria-label no vale en un <p>)
    leido.className = 'visualmente-oculto'; leido.textContent = manifiesto.textContent.trim();
    manifiesto.textContent = '';
    manifiesto.appendChild(leido);
    nodos.forEach(function (n) {
      var destino = manifiesto, texto = n.textContent;
      if (n.nodeType === 1) { destino = document.createElement('b'); manifiesto.appendChild(destino); }
      texto.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { destino.appendChild(document.createTextNode(' ')); return; }
        var s = document.createElement('span'); s.textContent = w; s.setAttribute('aria-hidden', 'true');
        s.style.opacity = quieto ? 1 : .12; s.style.transition = 'opacity .5s';
        destino.appendChild(s); palabras.push(s);
      });
    });
  })();
  var heroeActivo = true;
  function escenaHeroe() {
    var e = progresoFijo(heroe);
    heroeActivo = e.visible && e.p < .32;
    if (!e.visible) return;
    var p = e.p;
    var sube = curva(tramo(p, 0, .36));
    var w = innerWidth, h = innerHeight, d = .46 * Math.min(w, h);
    var crece = 1 + curva(tramo(p, .34, .6)) * (Math.hypot(w, h) / d * 1.08 - 1);
    fijoHeroe.style.setProperty('--e', sube.toFixed(4));
    disco.style.setProperty('--sube', sube.toFixed(4));
    disco.style.setProperty('--crece', crece.toFixed(4));
    manifiesto.style.setProperty('--m', tramo(p, .56, .66).toFixed(3));
    var q = tramo(p, .6, .92);
    palabras.forEach(function (s, i) {
      var encendida = q > i / palabras.length;
      if (encendida && !s._lista) { s._lista = true; s.style.opacity = 1; cifrar(s, 480); }
      else if (!encendida && s._lista) { s._lista = false; s.style.opacity = .12; }
    });
  }

  // Proyectos: el título y la frase suben al verlos; cada proyecto ya está grande y solo sube suave
  // (y su captura se descubre) apenas asoma en pantalla. Nunca se deshace al subir.
  var seccionProyectos = $('.proyectos'), obras = $$('.obra');
  if ('IntersectionObserver' in window && !quieto) {
    var vistaCabeza = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting && en[0].boundingClientRect.top > 0) return;
      vistaCabeza.disconnect(); seccionProyectos.classList.add('visible');
    }, { threshold: .25 });
    vistaCabeza.observe($('.proyectos__cabeza'));
    var vistaObras = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('vista'); vistaObras.unobserve(e.target); }
      });
    }, { threshold: .12 });
    obras.forEach(function (o) { vistaObras.observe(o); });
  } else { seccionProyectos.classList.add('visible'); obras.forEach(function (o) { o.classList.add('vista'); }); }
  // Arco lima (como el de Lusion): sale por la izquierda detrás del título, se curva y baja vertical
  // hasta aterrizar en el borde de arriba de la primera tarjeta. Se dibuja al ritmo del scroll.
  var arco = $('.proyectos__arco'), arcoTrazo = arco && $('path', arco), arcoFin = 0;
  function medirArco() {
    if (!arco) return;
    // offsetTop/offsetLeft ignoran las transformaciones de entrada (las tarjetas suben 48px al aparecer)
    function pos(el) { var x = 0, y = 0; while (el && el !== seccionProyectos) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return { x: x, y: y }; }
    var t = $('.proyectos__titulo'), m = $('.obra__marco', obras[0]), pt = pos(t), pm = pos(m);
    var W = seccionProyectos.offsetWidth, sx = -W * .04, sy = pt.y + t.offsetHeight * .08;
    var ex = pm.x + m.offsetWidth * .6, ey = pm.y + 3;
    if (movil.matches) {
      // En el celular baja por la sangría de la frase (sin pasar por encima del texto)
      sy = pos($('.proyectos__intro')).y - W * .1; sx = -W * .1; ex = W * .09;
    }
    arcoTrazo.setAttribute('d', 'M' + sx.toFixed(1) + ' ' + sy.toFixed(1) +
      ' C' + (ex * .62).toFixed(1) + ' ' + (sy - (ey - sy) * .02).toFixed(1) + ' ' + ex.toFixed(1) + ' ' + (sy + (ey - sy) * .32).toFixed(1) +
      ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1));
    arco.style.setProperty('--arco-alto', ey + 'px');
    arcoFin = ey;
    forzar = true;
  }
  function escenaArco() {
    if (!arco) return;
    if (quieto) { arco.style.setProperty('--arco', 0); return; }
    var top = seccionProyectos.getBoundingClientRect().top, vh = innerHeight;
    // empieza cuando la sección asoma y termina justo cuando la primera tarjeta entra por abajo
    var p = tramo(vh * .9 - top, 0, Math.max(arcoFin - vh * .05, 1));
    arco.style.setProperty('--arco', (1 - curva(p)).toFixed(4));
  }
  medirArco();
  addEventListener('resize', medirArco);
  addEventListener('load', medirArco);
  if (document.fonts) document.fonts.ready.then(medirArco);

  // El próximo: en pantallas táctiles las letras en trazo se llenan solas al verla
  var proximo = $('.caso--proximo');
  if (proximo && !mouse && 'IntersectionObserver' in window) {
    var vistaProximo = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { setTimeout(function () { proximo.classList.add('lleno'); }, 500); vistaProximo.disconnect(); }
    }, { threshold: .6 });
    vistaProximo.observe(proximo);
  }

  // Proceso: un celular que muestra cada etapa
  var proceso = $('.proceso'), fijoProceso = $('.proceso__fijo'), fases = $$('.fase'), faseActual = 0;
  fijoProceso.setAttribute('data-fase', '0');
  function escenaProceso() {
    var e = progresoFijo(proceso); if (!e.visible) return;
    fijoProceso.style.setProperty('--x', curva(tramo(e.p, .02, .9)).toFixed(4));
    var i = e.p < .24 ? 0 : e.p < .5 ? 1 : e.p < .76 ? 2 : 3;
    if (i !== faseActual) {
      fases[faseActual].classList.remove('es-actual'); fases[i].classList.add('es-actual');
      faseActual = i; fijoProceso.setAttribute('data-fase', String(i));
      cifrar($('h3', fases[i]), 520);
    }
  }

  // Sobre mí: el texto aparece mientras llega la foto. Al seguir bajando, la foto se agarra, se arruga
  // rápido hasta quedar hecha una bolita y se bota lejos (WebGL). Va por tiempo, no por scroll: el gesto
  // siempre tiene la misma fuerza. Si se vuelve a subir, se desarruga.
  var sobre = $('.sobre'), fijoSobre = $('.sobre__fijo'), papel = $('.papel'), fotoPapel = $('.papel__foto');
  var arrugar = crearPapel($('.papel__lienzo'), fotoPapel);
  var gesto = 0, metaGesto = 0, gestoPintado = -1, antes = 0;
  var DURA = 1.35;   // segundos del gesto completo (arrugar + botar)
  function escenaSobre() {
    var r = sobre.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    fijoSobre.style.setProperty('--v', sale(tramo(innerHeight - r.top, innerHeight * .45, innerHeight * .95)).toFixed(3));
    var p = tramo(-r.top, 0, r.height - innerHeight);
    // En el celular arranca apenas se lee el texto (antes llegaba tarde y la sección se acababa a mitad del gesto)
    metaGesto = p > (movil.matches ? .1 : .36) ? 1 : 0;
    if (gestoPintado < 0) { gesto = metaGesto; }   // si se llega desde abajo, ya está botado
  }
  function animarSobre(ahora) {
    var dt = antes ? Math.min(.05, (ahora - antes) / 1000) : 0; antes = ahora;
    if (gesto !== metaGesto) {
      var dura = movil.matches ? DURA * 1.2 : DURA;   // en el celular un poco más pausado para que se aprecie
      var paso = dt / (metaGesto ? dura : dura * .8);
      gesto = metaGesto ? Math.min(1, gesto + paso) : Math.max(0, gesto - paso);
    }
    if (gesto === gestoPintado) return;
    gestoPintado = gesto;
    var g = gesto;
    var k = curva(tramo(g, 0, .5));            // arrugar: rápido y apretado
    var t = tramo(g, .5, 1);                   // botar: impulso y vuelo lejos
    fijoSobre.style.setProperty('--q', tramo(g, 0, .14).toFixed(3));
    fijoSobre.style.setProperty('--o', curva(tramo(g, .3, .9)).toFixed(4));
    var usar3d = g > 0 && arrugar && arrugar.dibujar(k, t);
    papel.classList.toggle('en-3d', !!usar3d);
    if (!usar3d) {
      // Sin WebGL: la foto se encoge, gira y sale (más sencillo, mismo sentido)
      var z = sale(t);
      fotoPapel.style.transform = g > 0 ? 'translate(' + (z * 60) + 'vw, ' + (-z * 80) + 'vh) rotate(' + (k * 25 + z * 400) + 'deg) scale(' + ((1 - k * .82) * (1 - z * .8)) + ')' : '';
      fotoPapel.style.borderRadius = (k * 50) + '%';
      fotoPapel.style.opacity = 1 - tramo(t, .8, 1);
    } else { fotoPapel.style.transform = ''; fotoPapel.style.opacity = ''; }
  }

  function crearPapel(lienzo, foto) {
    if (quieto || !lienzo) return null;
    var gl = null;
    try { gl = lienzo.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }); } catch (e) {}
    if (!gl) return null;
    var VS = [
      'attribute vec2 aUv;',
      'uniform float uK, uT, uAsp; uniform vec4 uTex;',
      'varying vec2 vTex; varying float vLuz;',
      'float tri(float x){ return abs(fract(x) - .5); }',
      // Pliegues rectos en muchas direcciones: así se ve el papel arrugado
      'float pliegues(vec2 s){',
      '  float w = tri(dot(s, vec2(.83,.55))*3.1+.2) + .8*tri(dot(s, vec2(-.42,.91))*4.3+.7) + .6*tri(dot(s, vec2(.97,-.24))*5.7+.1)',
      '    + .45*tri(dot(s, vec2(-.71,-.70))*7.9+.5) + .3*tri(dot(s, vec2(.25,.97))*11.3+.3) + .22*tri(dot(s, vec2(.6,-.8))*15.1);',
      '  return (w - .839) * 2.0;',
      '}',
      'vec3 rotar(vec3 p, vec3 eje, float a){ float c = cos(a), s = sin(a); return p*c + cross(eje, p)*s + eje*dot(eje, p)*(1.-c); }',
      'vec3 pos(vec2 uv){',
      '  vec2 s = (uv - .5) * vec2(uAsp, -1.);',
      '  float rho = length(s / (vec2(uAsp, 1.) * .5)) * .7071;',
      '  float w = pliegues(s), w2 = pliegues(s * 2.6 + vec2(1.7, -.9)), w3 = pliegues(s * 6.1 + vec2(-.4, 2.3));',
      // Las manos aprietan desde los bordes: llegan antes al centro que el medio de la hoja
      '  float e = clamp(uK * 1.6 - (1. - rho) * .6, 0., 1.); e = e*e*(3.-2.*e);',
      '  float arruga = smoothstep(0., .3, uK);',
      '  vec3 plano = vec3(s * (1. - .18 * uK), (w * .08 + w2 * .04) * arruga);',
      // La bolita: toda la hoja envuelta en una esfera pequeña, con pliegues cada vez más finos
      '  float R = .115, phi = atan(s.y, s.x), th = rho * 3.1416;',
      '  vec3 dir = vec3(sin(th)*cos(phi), sin(th)*sin(phi), cos(th));',
      '  vec3 bola = dir * R * (1. + .1 * w + .16 * w2 + .12 * w3);',
      '  vec3 p = mix(plano, bola, e);',
      // A mitad de camino la hoja se encoge en pliegues fuertes (el apretón)
      '  float apreton = sin(e * 3.1416);',
      '  p += vec3(normalize(s + 1e-4) * w2 * .05, w * .16 + w3 * .05) * apreton;',
      '  p = rotar(p, normalize(vec3(.3, 1., .2)), uK * 1.1);',
      // El lanzamiento: toma impulso hacia atrás y sale girando en arco hacia el fondo
      '  float t = uT, imp = sin(min(t / .18, 1.) * 3.1416) * (1. - step(.18, t));',
      '  float v = clamp((t - .12) / .88, 0., 1.); v = 1. - pow(1. - v, 2.2);',
      '  p = rotar(p, normalize(vec3(.2, .4, 1.)), t * 13.);',
      '  p += vec3(-.05 * imp + v * 3.2 * uAsp, -.07 * imp + 4.4 * v - 1.9 * v * v, .25 * imp - 15. * v);',
      '  return p;',
      '}',
      'void main(){',
      '  vec3 p = pos(aUv);',
      '  vec3 n = normalize(cross(pos(aUv + vec2(.003, 0.)) - p, pos(aUv + vec2(0., .003)) - p));',
      '  float luz = .42 + .66 * abs(dot(n, normalize(vec3(-.45, .55, .7))));',
      '  vLuz = mix(1., luz, smoothstep(0., .1, uK));',
      '  vTex = uTex.zw + aUv * uTex.xy;',
      '  float f = 2.4 / (2.4 - p.z);',
      '  gl_Position = vec4(p.x * f / (uAsp * .5), p.y * f / .5, -p.z * .05, 1.);',
      '}'
    ].join('\n');
    var FS = [
      'precision mediump float;',
      'uniform sampler2D uImg; uniform float uA;',
      'varying vec2 vTex; varying float vLuz;',
      'void main(){',
      // El reverso de la foto es papel crema
      '  vec3 c = gl_FrontFacing ? vec3(.95, .93, .89) : texture2D(uImg, vTex).rgb;',
      '  gl_FragColor = vec4(c * vLuz * uA, uA);',
      '}'
    ].join('\n');
    function sombreador(tipo, src) {
      var sh = gl.createShader(tipo); gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(sh)); return null; }
      return sh;
    }
    var vs = sombreador(gl.VERTEX_SHADER, VS), fs = sombreador(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return null;
    var prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);

    // Malla de la hoja (menos puntos en el celular)
    var N = movil.matches ? 72 : 110, uv = [], idx = [];
    for (var j = 0; j <= N; j++) for (var i = 0; i <= N; i++) uv.push(i / N, j / N);
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var a = j * (N + 1) + i; idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
    var bUv = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bUv); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);
    var lUv = gl.getAttribLocation(prog, 'aUv'); gl.enableVertexAttribArray(lUv); gl.vertexAttribPointer(lUv, 2, gl.FLOAT, false, 0, 0);
    var bIdx = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIdx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    var U = {}; ['uK', 'uT', 'uAsp', 'uTex', 'uImg', 'uA'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
    gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);

    var tex = null, ancho = 0, alto = 0, perdido = false;
    lienzo.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); perdido = true; });
    function cargarTextura() {
      if (tex || !foto.complete || !foto.naturalWidth) return !!tex;
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, foto); } catch (e) { tex = null; return false; }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(U.uImg, 0);
      return true;
    }
    function medir() {
      var dpr = Math.min(devicePixelRatio || 1, movil.matches ? 1.5 : 2);
      var w = lienzo.clientWidth, h = lienzo.clientHeight;
      if (!w || !h) return false;
      if (w !== ancho || h !== alto) {
        ancho = w; alto = h;
        lienzo.width = Math.round(w * dpr); lienzo.height = Math.round(h * dpr);
        gl.viewport(0, 0, lienzo.width, lienzo.height);
        // Encaje "cover" con el mismo encuadre que la foto (38 % 32 %)
        var asp = w / h, aspImg = foto.naturalWidth / foto.naturalHeight, sx = 1, sy = 1;
        if (asp > aspImg) sy = aspImg / asp; else sx = asp / aspImg;
        gl.uniform1f(U.uAsp, asp);
        gl.uniform4f(U.uTex, sx, sy, (1 - sx) * .38, (1 - sy) * .32);
      }
      return true;
    }
    return {
      dibujar: function (k, t) {
        if (perdido || !cargarTextura()) return false;
        papel.classList.add('en-3d');
        if (!medir()) return false;
        gl.uniform1f(U.uK, k); gl.uniform1f(U.uT, t);
        gl.uniform1f(U.uA, 1 - tramo(t, .82, 1));   // a lo lejos se pierde
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        if (t < 1) gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
        return true;
      }
    };
  }

  var waFlotante = $('.wa-flotante');
  function escenaFlotante() {
    if (!waFlotante) return;
    var c = $('#contacto').getBoundingClientRect();
    // También se esconde donde estorba: en Servicios (cada uno ya trae su botón a WhatsApp y el flotante tapaba el "+")
    // y desde que la foto de Sobre mí se arruga (tapaba "¿Empezamos?").
    var sv = $('#servicios').getBoundingClientRect(), so = $('#sobre-mi').getBoundingClientRect();
    var estorba = (sv.top < innerHeight * .6 && sv.bottom > innerHeight * .4) || so.top < -innerHeight * .15;
    waFlotante.classList.toggle('escondido', scrollY < innerHeight * .5 || c.top < innerHeight || estorba);
  }

  var ultimoY = -1, forzar = true;
  function escenas() {
    var cambio = scrollY !== ultimoY || forzar;
    if (!cambio) return;
    ultimoY = scrollY; forzar = false;
    if (!quieto) { escenaHeroe(); escenaProceso(); escenaSobre(); }
    escenaFlotante();
    escenaArco();
  }
  addEventListener('resize', function () { forzar = true; });
  function cuadro(t) {
    if (lenis) lenis.raf(t);
    escenas();
    if (!quieto) animarSobre(t);
    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);

  // Enlaces internos (con ajuste para las secciones fijas)
  function destinoDe(hash) {
    var el = document.querySelector(hash); if (!el) return null;
    var y = el.getBoundingClientRect().top + scrollY;
    if (hash === '#proyectos') y -= innerHeight * .08;
    if (hash === '#sobre-mi' && !quieto) y += innerHeight * .1;
    if (hash === '#contacto' && !quieto) y -= innerHeight * .45;
    if (hash === '#inicio') y = 0;
    return Math.max(0, y);
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      var hash = a.getAttribute('href'); if (hash.length < 2) return;
      var y = destinoDe(hash); if (y === null) return;
      ev.preventDefault();
      cerrarMenu();
      if (lenis) lenis.scrollTo(y, { duration: 1.6 });
      else scrollTo({ top: y, behavior: quieto ? 'auto' : 'smooth' });
      history.replaceState(null, '', hash);
    });
  });

  /* ---------- 4. Cursores satelitales: cada uno viaja solo a un punto, llega y marca la ubicación ---------- */
  (function satelites() {
    var lienzo = $('.bandada'); if (!lienzo || quieto) return;
    var ctx = lienzo.getContext('2d');
    var n = movil.matches ? 7 : 12, cursores = [], pings = [], ancho = 0, alto = 0, dpr = 1;
    function medir() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      ancho = lienzo.clientWidth; alto = lienzo.clientHeight;
      lienzo.width = ancho * dpr; lienzo.height = alto * dpr;
    }
    medir(); addEventListener('resize', medir);
    function azar(a, b) { return a + Math.random() * (b - a); }
    function coordenada(x, y) {
      var lat = (4 + (1 - y / alto) * 2.2).toFixed(4), lon = (74.6 + (x / ancho) * 2.1).toFixed(4);
      return lat + '°N  ' + lon + '°W';
    }
    function nuevoDestino(c, x, y) {
      c.ox = c.x; c.oy = c.y;
      c.dx = x != null ? x : azar(ancho * .08, ancho * .92);
      c.dy = y != null ? y : azar(alto * .14, alto * .72);
      // punto de control: rutas curvas, como un satélite que corrige su órbita
      var mx = (c.ox + c.dx) / 2, my = (c.oy + c.dy) / 2, nx = -(c.dy - c.oy), ny = c.dx - c.ox, l = Math.hypot(nx, ny) || 1, k = azar(-.35, .35) * l;
      c.cx = mx + nx / l * k; c.cy = my + ny / l * k;
      c.t = 0; c.dur = azar(1.6, 3.2) * (x != null ? .6 : 1); c.espera = 0;
    }
    for (var i = 0; i < n; i++) {
      var c = { x: azar(0, ancho), y: azar(0, alto), lima: i < 2 };
      nuevoDestino(c); c.t = azar(0, .9);
      cursores.push(c);
    }
    // Clic o toque en la portada: el cursor más cercano va hasta allá
    fijoHeroe.addEventListener('pointerdown', function (ev) {
      if (ev.target.closest('a, button')) return;
      var r = lienzo.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, mejor = null, dmin = Infinity;
      cursores.forEach(function (c) { var d = Math.hypot(c.x - x, c.y - y); if (d < dmin) { dmin = d; mejor = c; } });
      if (mejor) { nuevoDestino(mejor, x, y); mejor.lima = true; }
    });
    var flecha = new Path2D('M0 0 L0 15 L4 11.2 L7 17.4 L9.4 16.3 L6.5 10.3 L11.6 10.3 Z');
    var antes = performance.now();
    function cuadroSat(ahora) {
      requestAnimationFrame(cuadroSat);
      if (!heroeActivo || document.hidden) { antes = ahora; return; }
      var dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, ancho, alto);
      ctx.font = '600 10px Archivo, sans-serif';
      // Señales de llegada: anillo que se expande + coordenadas
      for (var j = pings.length - 1; j >= 0; j--) {
        var p = pings[j]; p.v += dt;
        var a = 1 - p.v / 2.2; if (a <= 0) { pings.splice(j, 1); continue; }
        var rad = 6 + sale(Math.min(1, p.v / 1.1)) * 34;
        ctx.strokeStyle = 'rgba(212,247,90,' + (a * .8).toFixed(3) + ')'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, 6.283); ctx.stroke();
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, 6.283); ctx.fillStyle = 'rgba(212,247,90,' + a.toFixed(3) + ')'; ctx.fill();
        ctx.fillStyle = 'rgba(243,238,228,' + (a * .85).toFixed(3) + ')';
        ctx.fillText(p.txt, p.x + 16, p.y + 30);
      }
      cursores.forEach(function (c) {
        if (c.espera > 0) { c.espera -= dt; if (c.espera <= 0) nuevoDestino(c); }
        else {
          c.t = Math.min(1, c.t + dt / c.dur);
          var u = curva(c.t), w = 1 - u;
          c.x = w * w * c.ox + 2 * w * u * c.cx + u * u * c.dx;
          c.y = w * w * c.oy + 2 * w * u * c.cy + u * u * c.dy;
          // ruta punteada y mira del destino
          ctx.setLineDash([3, 6]); ctx.lineWidth = 1;
          ctx.strokeStyle = 'rgba(243,238,228,' + (.22 * (1 - u * .6)).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.quadraticCurveTo(c.cx + (c.dx - c.cx) * u, c.cy + (c.dy - c.cy) * u, c.dx, c.dy); ctx.stroke();
          ctx.setLineDash([]);
          ctx.strokeStyle = 'rgba(212,247,90,.55)';
          ctx.beginPath(); ctx.moveTo(c.dx - 6, c.dy); ctx.lineTo(c.dx + 6, c.dy); ctx.moveTo(c.dx, c.dy - 6); ctx.lineTo(c.dx, c.dy + 6); ctx.stroke();
          if (c.t >= 1) { pings.push({ x: c.dx, y: c.dy, v: 0, txt: coordenada(c.dx, c.dy) }); c.espera = azar(.4, 1.4); }
        }
        // El cursor siempre derecho, como el de una persona real
        ctx.setTransform(dpr, 0, 0, dpr, c.x * dpr, c.y * dpr);
        ctx.fillStyle = c.lima ? '#D4F75A' : '#F3EEE4';
        ctx.strokeStyle = '#0F0F0E'; ctx.lineWidth = 1.2;
        ctx.fill(flecha); ctx.stroke(flecha);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      });
    }
    requestAnimationFrame(cuadroSat);
  })();

  /* ---------- 5. Texto que se descifra (efecto de película de hackers) ---------- */
  var SIGNOS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=/<>?!0123456789';
  function cifrar(el, dur) {
    if (!el || quieto) return;
    if (el._original == null) el._original = el.textContent;
    var texto = el._original, inicio = performance.now(), d = dur || 900;
    if (el.tagName !== 'SPAN' && !el.hasAttribute('aria-label')) el.setAttribute('aria-label', texto);
    cancelAnimationFrame(el._cifra);
    (function paso(ahora) {
      var x = (ahora - inicio) / d, salida = '';
      for (var i = 0; i < texto.length; i++) {
        var c = texto[i];
        if (c === ' ' || x > (i / texto.length) * .7 + .3) salida += c;
        else salida += SIGNOS[(Math.random() * SIGNOS.length) | 0];
      }
      el.textContent = salida;
      if (x < 1) el._cifra = requestAnimationFrame(paso); else el.textContent = texto;
    })(inicio);
  }
  if ('IntersectionObserver' in window) {
    var vistaCifra = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) { if (en.isIntersecting) { cifrar(en.target); vistaCifra.unobserve(en.target); } });
    }, { threshold: .6 });
    $$('main [data-cifra]').forEach(function (el) { vistaCifra.observe(el); });
  }
  $$('.menu [data-cifra]').forEach(function (a) { a.addEventListener('mouseenter', function () { cifrar(a, 420); }); });

  /* ---------- 6. Gota: al acercarse, una gota de color entra por donde llega el mouse ---------- */
  $$('.gota').forEach(function (el) {
    var tinta = document.createElement('span'); tinta.className = 'gota__tinta'; tinta.setAttribute('aria-hidden', 'true');
    el.insertBefore(tinta, el.firstChild);
    function punto(ev) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--gx', (ev.clientX - r.left) + 'px');
      el.style.setProperty('--gy', (ev.clientY - r.top) + 'px');
      el.style.setProperty('--gd', (Math.hypot(r.width, r.height) * 2.1) + 'px');
    }
    el.addEventListener('pointerenter', function (ev) { if (ev.pointerType !== 'mouse') return; punto(ev); el.classList.add('llena'); });
    el.addEventListener('pointerleave', function (ev) { if (ev.pointerType !== 'mouse') return; punto(ev); el.classList.remove('llena'); el.style.translate = ''; });
    el.addEventListener('pointerdown', function (ev) {
      if (ev.pointerType === 'mouse') return;
      punto(ev); el.classList.add('llena');
      setTimeout(function () { el.classList.remove('llena'); }, 650);
    });
    if (mouse && !quieto && (el.classList.contains('boton') || el.classList.contains('icono-boton') || el.classList.contains('pie__boton'))) {
      el.addEventListener('pointermove', function (ev) {
        var r = el.getBoundingClientRect();
        var dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
        el.style.translate = (dx * .22).toFixed(1) + 'px ' + (dy * .3).toFixed(1) + 'px';
      });
      el.style.transition += ', translate .5s cubic-bezier(.22,.9,.25,1)';
    }
  });

  /* ---------- 7. Cursor propio: una flecha (como los cursores de la portada) con etiqueta de lo que hace cada cosa ---------- */
  (function cursor() {
    var c = $('.cursor'); if (!c || !mouse) return;
    var flecha = $('.cursor__flecha', c), etiqueta = $('.cursor__etiqueta', c);
    var x = innerWidth / 2, y = innerHeight / 2, gx = 0, ultimo = x, ultimoY = y;
    function textoPara(el) {
      if (!el || !el.closest) return '';
      var d = el.closest('[data-cursor]'); if (d) return d.getAttribute('data-cursor');
      if (el.closest('.obra__abrir')) return 'Ver proyecto';
      if (el.closest('.detalle__cerrar')) return 'Cerrar';
      if (el.closest('.globo')) return 'Arrastrar';
      if (el.closest('.js-wa, .js-enviar')) return 'Escribirme';
      if (el.closest('.pliego__boton')) return 'Ver más';
      if (el.closest('.pestana')) return 'Cambiar pantalla';
      if (el.closest('a[target="_blank"]')) return 'Abrir';
      if (el.closest('label, input')) return 'Elegir';
      if (el.closest('a, button')) return 'Ir';
      return '';
    }
    addEventListener('pointermove', function (ev) {
      x = ev.clientX; y = ev.clientY; c.classList.remove('oculto');
      var txt = textoPara(ev.target);
      c.classList.toggle('sobre-algo', !!txt);
      if (txt && etiqueta.textContent !== txt) etiqueta.textContent = txt;
    });
    document.addEventListener('pointerleave', function () { c.classList.add('oculto'); });
    (function mover() {
      requestAnimationFrame(mover);
      if (x === ultimo && y === ultimoY && Math.abs(gx) < .05) return;
      ultimoY = y;
      gx += ((x - ultimo) * .8 - gx) * .15; ultimo = x;
      c.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + limitar(gx, -14, 14).toFixed(1) + 'deg)';
    })();
  })();

  /* ---------- 7b. GRAJA 3D de la portada: se inclina hacia el mouse (en el celular se mece sola) ---------- */
  (function inclinarGraja() {
    var g = $('.heroe__gigante'); if (!g || quieto) return;
    var mx = .5, my = .5, vivo = 0, rx = 0, ry = 0;
    fijoHeroe.addEventListener('pointermove', function (ev) { if (ev.pointerType !== 'mouse') return; mx = ev.clientX / innerWidth; my = ev.clientY / innerHeight; vivo = performance.now(); });
    (function mover(ahora) {
      requestAnimationFrame(mover);
      if (!heroeActivo || document.hidden) return;
      var t = ahora / 1000, conMouse = ahora - vivo < 3000;
      var ox = conMouse ? (mx - .5) * 18 : Math.sin(t * .55) * 9;
      var oy = conMouse ? -(my - .5) * 12 : Math.cos(t * .4) * 5;
      rx += (ox - rx) * .06; ry += (oy - ry) * .06;
      g.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      g.style.setProperty('--ry', ry.toFixed(2) + 'deg');
    })(performance.now());
  })();

  /* ---------- 8. Globo 3D de palabras: gira solo, se arrastra con inercia y tiene su red de meridianos ---------- */
  (function globo() {
    var caja = $('.globo'); if (!caja) return;
    var lienzo = $('.globo__lienzo', caja), ctx = lienzo.getContext('2d');
    var QUE = ['Páginas web', 'Identidad de marca', 'Rebranding', 'Diseño gráfico', 'Automatizaciones', 'Soluciones con IA', 'Estrategia digital'];
    var QUIEN = ['Negocios', 'Emprendedores', 'Marcas personales', 'Profesionales', 'Empresas', 'Tiendas en línea'];
    var palabras = QUE.map(function (p) { return { t: p.toUpperCase(), lima: true }; }).concat(QUIEN.map(function (p) { return { t: p.toUpperCase(), lima: false }; }));
    // Repartidas parejo sobre la esfera (espiral de Fibonacci), alternando qué hago / para quién
    var orden = [];
    for (var a = 0, b = 7; a < 7 || b < palabras.length; a++, b++) { if (a < 7) orden.push(palabras[a]); if (b < palabras.length) orden.push(palabras[b]); }
    var N = orden.length, oro = Math.PI * (3 - Math.sqrt(5));
    orden.forEach(function (w, i) { var y = 1 - (i + .5) / N * 2, r = Math.sqrt(1 - y * y), th = oro * i; w.x = Math.cos(th) * r; w.y = y * .92; w.z = Math.sin(th) * r; });
    var ancho = 0, alto = 0, dpr = 1, R = 100;
    function medir() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      ancho = lienzo.clientWidth; alto = lienzo.clientHeight;
      lienzo.width = ancho * dpr; lienzo.height = alto * dpr;
      R = Math.min(ancho, alto) * .36;
    }
    medir(); addEventListener('resize', medir);
    var giro = 0, inclina = -.32, velGiro = 0, arrastrando = false, ux = 0, uy = 0, inclinaMeta = -.32;
    function rotar(x, y, z) {
      var c = Math.cos(giro), s = Math.sin(giro);
      var x1 = x * c + z * s, z1 = -x * s + z * c;
      var ci = Math.cos(inclina), si = Math.sin(inclina);
      return { x: x1, y: y * ci - z1 * si, z: y * si + z1 * ci };
    }
    function proyectar(p) { var F = 3.2, k = F / (F - p.z); return { x: ancho / 2 + p.x * R * k, y: alto / 2 - p.y * R * k, k: k, z: p.z }; }
    // Red: meridianos y paralelos (se calculan una vez)
    var red = [];
    for (var m = 0; m < 8; m++) { var f = m * Math.PI / 8, linea = []; for (var q = 0; q <= 48; q++) { var th2 = q / 48 * Math.PI * 2; linea.push([Math.cos(th2) * Math.cos(f), Math.sin(th2), Math.cos(th2) * Math.sin(f)]); } red.push(linea); }
    [-60, -30, 0, 30, 60].forEach(function (lat) { var L = lat * Math.PI / 180, linea = []; for (var q = 0; q <= 48; q++) { var th3 = q / 48 * Math.PI * 2; linea.push([Math.cos(L) * Math.cos(th3), Math.sin(L), Math.cos(L) * Math.sin(th3)]); } red.push(linea); });
    function pintar() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, ancho, alto);
      ctx.lineWidth = 1;
      red.forEach(function (linea, li) {
        var ant = null;
        linea.forEach(function (pt) {
          var p = proyectar(rotar(pt[0], pt[1], pt[2]));
          if (ant) {
            var frente = (p.z + ant.z) / 2;
            ctx.strokeStyle = li === 10 ? 'rgba(212,247,90,' + (.08 + .3 * Math.max(0, frente)).toFixed(3) + ')' : 'rgba(243,238,228,' + (.03 + .1 * (frente + 1) / 2).toFixed(3) + ')';
            ctx.beginPath(); ctx.moveTo(ant.x, ant.y); ctx.lineTo(p.x, p.y); ctx.stroke();
          }
          ant = p;
        });
      });
      var base = limitar(R * .11, 12, 25);
      var vistos = orden.map(function (w) { var p = proyectar(rotar(w.x, w.y, w.z)); p.w = w; return p; }).sort(function (a, b) { return a.z - b.z; });
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      vistos.forEach(function (p) {
        var frente = (p.z + 1) / 2, tam = base * (.55 + .6 * frente);
        ctx.font = '800 ' + tam.toFixed(1) + 'px Archivo, sans-serif';
        ctx.globalAlpha = .12 + .88 * Math.pow(frente, 1.8);
        ctx.fillStyle = p.w.lima ? '#D4F75A' : '#F3EEE4';
        // Que ninguna palabra se corte en el borde (en el celular el globo casi toca los lados)
        var medio = ctx.measureText(p.w.t).width / 2 + 6;
        p.x = medio * 2 >= ancho ? ancho / 2 : limitar(p.x, medio, ancho - medio);
        ctx.fillText(p.w.t, p.x, p.y);
        if (frente > .55) { ctx.beginPath(); ctx.arc(p.x, p.y - tam * .85, 2, 0, 6.283); ctx.fill(); }
      });
      ctx.globalAlpha = 1;
    }
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(pintar);
    pintar();
    if (quieto) return;
    caja.addEventListener('pointerdown', function (ev) { arrastrando = true; ux = ev.clientX; uy = ev.clientY; caja.setPointerCapture(ev.pointerId); });
    caja.addEventListener('pointermove', function (ev) {
      if (!arrastrando) return;
      velGiro = (ev.clientX - ux) * .006; giro += velGiro; ux = ev.clientX;
      inclinaMeta = limitar(inclinaMeta - (ev.clientY - uy) * .004, -.9, .5); uy = ev.clientY;
    });
    ['pointerup', 'pointercancel'].forEach(function (t) { caja.addEventListener(t, function () { arrastrando = false; }); });
    var visible = false, antes = 0, yAntes = scrollY;
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(caja);
    (function cuadroGlobo(ahora) {
      requestAnimationFrame(cuadroGlobo);
      var dt = Math.min(.05, (ahora - (antes || ahora)) / 1000); antes = ahora;
      var dy = scrollY - yAntes; yAntes = scrollY;
      if (!visible || document.hidden) return;
      if (!arrastrando) {
        velGiro *= .95;
        giro += .28 * dt + velGiro + dy * .0009;
        inclinaMeta += (-.32 - inclinaMeta) * .01;
      }
      inclina += (inclinaMeta - inclina) * .08;
      pintar();
    })(performance.now());
  })();

  /* ---------- 9a. Detalle de cada proyecto: "lente líquido" ----------
     Al tocar un proyecto, su captura sale de la tarjeta y viaja hasta llenar la pantalla como si pasara
     por un lente (el centro se agranda, el contorno ondula, los colores se separan en los bordes).
     Luego el color de la marca sube desde abajo como líquido, con una orilla de su acento, y ahí
     aparece el detalle. Al cerrar, lo mismo al revés y la captura vuelve a su tarjeta.
     Sin WebGL o con "reducir movimiento": la tarjeta crece con un recorte (clip-path). */
  var lente = (function () {
    if (quieto) return null;
    var cv = document.createElement('canvas'), gl = null;
    try { gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); } catch (e) {}
    if (!gl) return null;
    cv.className = 'lente'; cv.setAttribute('aria-hidden', 'true');
    var fs = [
      'precision highp float;',
      'uniform sampler2D uTex; uniform vec2 uRes; uniform vec4 uCaja;',
      'uniform float uE, uM, uT, uImg, uRadio, uZoom; uniform vec3 uFondo, uAcento;',
      'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
      'float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
      ' return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}',
      'float fbm(vec2 p){return .55*ruido(p)+.3*ruido(p*2.1+3.7)+.15*ruido(p*4.3+1.3);}',
      'void main(){',
      ' vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);',
      ' vec4 caja=mix(uCaja,vec4(0.,0.,uRes),uE);',
      ' vec2 mitad=caja.zw*.5, q=(px-caja.xy-mitad)/mitad;',
      ' float k=sin(3.14159*uE);',
      // contorno líquido: ondula mientras viaja
      ' vec2 qb=q*(1.+k*(sin(q.y*3.2+uT*5.)*.035+sin(q.x*2.7-uT*4.)*.03));',
      ' float r=uRadio*(1.-uE); vec2 dd=abs(qb)*mitad-(mitad-r);',
      ' float dist=length(max(dd,0.))+min(max(dd.x,dd.y),0.)-r;',
      ' float dentro=1.-smoothstep(-1.,1.,dist);',
      // lente: el centro se agranda y los bordes se curvan
      ' vec2 qs=q*mix(1.,.72+.28*dot(q,q),k*.9);',
      ' vec2 s=(qs*.5+.5-.5)/mix(uZoom,1.,uE)+.5;',
      ' float ra=caja.z/caja.w; vec2 uv=s;',
      ' if(uImg>ra){uv.x=.5+(s.x-.5)*ra/uImg;}else{uv.y=s.y*uImg/ra;}',
      ' vec2 desv=q*k*.012;',
      ' vec3 img=vec3(texture2D(uTex,uv+desv).r,texture2D(uTex,uv).g,texture2D(uTex,uv-desv).b);',
      // derretido: la marca sube desde abajo con orilla de su acento
      ' vec2 pan=px/uRes;',
      ' float v=.5*fbm(pan*vec2(3.,2.)+vec2(0.,uT*.6))+.5*(1.-pan.y);',
      ' float u=uM*1.25-.12;',
      ' float lleno=smoothstep(v-.006,v+.006,u);',
      ' float orilla=smoothstep(v-.05,v-.01,u)*(1.-lleno);',
      ' vec3 col=mix(mix(img,uAcento,orilla),uFondo,lleno);',
      ' float a=max(dentro,lleno*step(.001,uM));',
      ' float sa=.55*uE;',
      ' gl_FragColor=vec4(col*a,a)+vec4(vec3(.059,.059,.055)*sa,sa)*(1.-a);',
      '}'
    ].join('\n');
    function sombreador(tipo, src) { var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var prog = gl.createProgram();
    gl.attachShader(prog, sombreador(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(prog, sombreador(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var lp = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
      .forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    var u = {};
    ['uTex', 'uRes', 'uCaja', 'uE', 'uM', 'uT', 'uImg', 'uRadio', 'uZoom', 'uFondo', 'uAcento'].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });
    function rgb(css) {
      var m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec((css || '').trim());
      return m ? [parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255] : [.06, .06, .055];
    }
    var anim = 0;
    // o: { boton, abre, dur, alFinal }. Devuelve false si no se puede (imagen sin cargar o bloqueada).
    function correr(o) {
      var img = $('.obra__marco img', o.boton), marco = $('.obra__marco', o.boton), obra = o.boton.closest('.obra');
      if (!img.complete || !img.naturalWidth) return false;
      var dpr = Math.min(devicePixelRatio || 1, 1.5), W = innerWidth, H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); } catch (e) { return false; }
      var r = marco.getBoundingClientRect(), cs = getComputedStyle(obra), zoom = 1;
      var mt = /matrix\(([^,]+)/.exec(getComputedStyle(img).transform); if (mt) zoom = parseFloat(mt[1]) || 1;
      gl.uniform1i(u.uTex, 0);
      gl.uniform2f(u.uRes, cv.width, cv.height);
      gl.uniform4f(u.uCaja, r.left * dpr, r.top * dpr, r.width * dpr, r.height * dpr);
      gl.uniform1f(u.uImg, img.naturalWidth / img.naturalHeight);
      gl.uniform1f(u.uRadio, 12 * dpr);
      gl.uniform1f(u.uZoom, zoom);
      gl.uniform3fv(u.uFondo, rgb(cs.getPropertyValue('--c-fondo')));
      gl.uniform3fv(u.uAcento, rgb(cs.getPropertyValue('--c-acento')));
      cancelAnimationFrame(anim);
      if (!cv.parentNode) document.body.appendChild(cv);
      obra.classList.add('en-lente');
      var t0 = performance.now();
      (function paso(ahora) {
        var t = Math.min(Math.max((ahora - t0) / o.dur, 0), 1), x = o.abre ? t : 1 - t;
        gl.uniform1f(u.uE, curva(tramo(x, 0, .62)));
        gl.uniform1f(u.uM, curva(tramo(x, .48, 1)));
        gl.uniform1f(u.uT, ahora / 1000);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (t < 1) anim = requestAnimationFrame(paso);
        else o.alFinal(function () { if (cv.parentNode) cv.parentNode.removeChild(cv); obra.classList.remove('en-lente'); });
      })(t0);
      return true;
    }
    return { correr: correr };
  })();
  var detalleAbierto = null, botonOrigen = null, enLente = false;
  $$('.detalle').forEach(function (d) {
    var obra = d.closest('.obra');
    if (obra) { d.style.cssText += ';' + obra.style.cssText; if (obra.classList.contains('caso--valientte')) d.classList.add('caso--valientte'); }
    d.setAttribute('data-lenis-prevent', ''); document.body.appendChild(d);
  });
  function recorte(boton) {
    var r = $('.obra__marco', boton).getBoundingClientRect();
    return 'inset(' + r.top + 'px ' + (innerWidth - r.right) + 'px ' + (innerHeight - r.bottom) + 'px ' + r.left + 'px round 18px)';
  }
  function mostrarDetalle(d, conLente) {
    d.classList.toggle('por-lente', conLente);
    d.hidden = false; d.scrollTop = 0;
    requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.add('abierto'); $('.detalle__cerrar', d).focus({ preventScroll: true }); }); });
  }
  function abrirDetalle(boton) {
    if (enLente || detalleAbierto) return;
    var d = document.getElementById(boton.getAttribute('aria-controls'));
    botonOrigen = boton; detalleAbierto = d;
    html.classList.add('detalle-abierto');
    if (lenis) lenis.stop();
    if (lente && lente.correr({ boton: boton, abre: true, dur: 1500, alFinal: function (limpiar) {
      enLente = false; mostrarDetalle(d, true); requestAnimationFrame(limpiar);
    } })) { enLente = true; return; }
    d.style.setProperty('--desde', recorte(boton));
    mostrarDetalle(d, false);
  }
  function cerrarDetalle() {
    var d = detalleAbierto; if (!d || enLente) return;
    detalleAbierto = null;
    var boton = botonOrigen;
    function fin() { html.classList.remove('detalle-abierto'); if (lenis) lenis.start(); boton.focus({ preventScroll: true }); }
    d.classList.remove('abierto');
    if (lente && d.classList.contains('por-lente')) {
      // El contenido se desvanece y luego el color de la marca se retira y la captura vuelve a su tarjeta
      enLente = true;
      setTimeout(function () {
        var ok = lente.correr({ boton: boton, abre: false, dur: 1200, alFinal: function (limpiar) { limpiar(); enLente = false; fin(); } });
        d.hidden = true;
        if (!ok) { enLente = false; fin(); }
      }, 320);
      return;
    }
    d.style.setProperty('--desde', recorte(boton));
    setTimeout(function () { d.hidden = true; fin(); }, quieto ? 0 : 950);
  }
  $$('.obra__abrir').forEach(function (b) { b.addEventListener('click', function () { abrirDetalle(b); }); });
  $$('.detalle__cerrar').forEach(function (b) { b.addEventListener('click', cerrarDetalle); });

  /* ---------- 9b. Pestañas de cada proyecto ---------- */
  $$('.pestanas').forEach(function (grupo) {
    var caso = grupo.closest('.detalle'), pc = $('.js-pc', caso), cel = $('.js-movil', caso), nombre = $('.caso__nombre', caso).textContent;
    $$('.pestana', grupo).forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('aria-pressed') === 'true') return;
        $$('.pestana', grupo).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        [[pc, b.dataset.pc, 'computador'], [cel, b.dataset.movil, 'celular']].forEach(function (par) {
          var img = par[0];
          img.classList.add('cambiando');
          setTimeout(function () {
            var listo = function () { img.classList.remove('cambiando'); };
            img.onload = listo; img.onerror = listo;
            img.src = par[1]; img.alt = nombre + ' en ' + par[2] + ': ' + b.dataset.nombre;
            if (img.complete) requestAnimationFrame(listo);
          }, 320);
        });
      });
    });
  });

  /* ---------- 9c. Pliegos (servicios y preguntas) ---------- */
  $$('.pliego__boton').forEach(function (b) {
    b.addEventListener('click', function () {
      var li = b.closest('.pliego'), abrir = !li.classList.contains('abierto');
      $$('.pliego.abierto', li.parentNode).forEach(function (o) { if (o !== li) { o.classList.remove('abierto'); $('.pliego__boton', o).setAttribute('aria-expanded', 'false'); } });
      li.classList.toggle('abierto', abrir);
      b.setAttribute('aria-expanded', String(abrir));
    });
  });

  /* ---------- 9d. Menú del celular ---------- */
  var menuBoton = $('.menu-boton'), menuMovil = $('#menu-movil');
  function cerrarMenu() {
    if (!html.classList.contains('menu-abierto')) return;
    html.classList.remove('menu-abierto'); menuMovil.inert = true;
    menuBoton.setAttribute('aria-expanded', 'false'); menuBoton.setAttribute('aria-label', 'Abrir menú');
  }
  menuBoton.addEventListener('click', function () {
    if (html.classList.contains('menu-abierto')) return cerrarMenu();
    html.classList.add('menu-abierto'); menuMovil.inert = false;
    menuBoton.setAttribute('aria-expanded', 'true'); menuBoton.setAttribute('aria-label', 'Cerrar menú');
  });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { cerrarMenu(); cerrarDetalle(); } });
  $$('#menu-movil a:not([href^="#"])').forEach(function (a) { a.addEventListener('click', cerrarMenu); });

  /* ---------- 9e. Contacto: el mensaje se arma solo ---------- */
  var armador = $('.armador');
  if (armador) {
    var burbuja = $('.js-burbuja'), enviar = $('.js-enviar'), negocio = $('input[name="negocio"]', armador);
    var actualizar = function () {
      var marcadas = $$('input[type="checkbox"]:checked', armador).map(function (c) { return c.value; });
      var nombre = negocio.value.trim();
      var texto = 'Hola Jerónimo, vi tu portafolio';
      if (nombre) texto += '. Mi negocio se llama ' + nombre;
      if (marcadas.length) {
        var lista = marcadas.length > 1 ? marcadas.slice(0, -1).join(', ') + ' y ' + marcadas[marcadas.length - 1] : marcadas[0];
        texto += ' y necesito ' + lista + '.';
      } else texto += ' y quiero contarte una idea.';
      burbuja.textContent = texto;
      enviar.href = enlaceWa(texto);
    };
    armador.addEventListener('input', actualizar);
    armador.addEventListener('change', actualizar);
    armador.addEventListener('submit', function (e) { e.preventDefault(); window.open(enviar.href, '_blank', 'noopener'); });
    actualizar();
  }
})();
