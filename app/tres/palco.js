// Palco dos laboratórios: cena, luz, câmara com o dedo, tocar e arrastar peças, etiquetas e animações.
import { T, motor, canvas, encosta, corre, para, limpa, ambiente } from './motor.js';
import { mat, cor, em, podio } from './pecas3.js';
import { h, limita, md, calmo } from '../nucleo/util.js';
import { som } from '../nucleo/som.js';

export const CURVA = { linear: k => k, suave: k => k * k * (3 - 2 * k), sai: k => 1 - (1 - k) ** 3, entra: k => k ** 3, mola: k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, salta: k => k < 1 ? 1 - Math.cos(k * Math.PI * 2.5) * (1 - k) ** 1.6 : 1 };
const G = Math.PI / 180, FOV = 30;

export async function abrePalco(cont, sobre) {
  const R = motor(), cena = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, .1, 400), sol = new T.DirectionalLight('#FFF9F0', 2.35), ceu = new T.HemisphereLight('#EAF3FF', '#E6D6C4', .3), alvo = new T.Vector3(0, 1, 0), ouv = []; await document.fonts?.load?.('800 40px Grand').catch(() => {});
  cena.environment = ambiente(); cena.environmentIntensity = .46; cena.add(cam, ceu, sol, sol.target); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .025; sol.shadow.radius = 5; sol.shadow.intensity = .86;
  let tam = { w: 1, h: 1 }, topo = 0, nPara = 0, nCabe = 0, V = { az: 25, el: 24, elMin: 4, elMax: 80, azMin: -Infinity, azMax: Infinity, zoom: [.55, 1.35], roda: true, cabe: [7, 5] }, dist = 12, k = 1, qAz = 25, qEl = 24, qk = 1, va = 0, ve = 0, morto = false, t0 = 0; const cada = new Set(), tws = new Set(), rot = new Set(), toques = [], arr = [];

  const P = {
    T, cena, camara: cam, sol, ceu, mat, cor, som, mostra: true, get tamanho() { return tam; }, get tempo() { return t0; }, get angulo() { return { az: qAz, el: qEl }; },
    /** Cores do fundo (de cima para baixo). */
    fundo(a = '#EAF3FF', b = '#C9DEFF') { canvas().style.background = `linear-gradient(${cor(a)},${cor(b)})`; },
    /** Chão redondo que recebe as sombras. */
    chao(c = 'branco', r = 3.6, o = {}) { const p = podio(c, r, o.a ?? .3); P.poe(p); return p; },
    /** Só sombra, sem chão visível. */
    sombra(y = 0, r = 30) { const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), new T.ShadowMaterial({ opacity: .18, color: '#17324D' })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; P.poe(m); return m; },
    poe(...o) { cena.add(...o.flat()); return o[0]; }, tira(o) { if (!o) return; o.removeFromParent(); limpa(o); },
    /** Enquadra: para = ponto central, cabe = [largura, altura] que tem de caber no ecrã, az e el em graus. sombra: false não mexe na luz. */
    olha(o = {}, ms = 0) {
      if (o.para) { const a = alvo.clone(), b = new T.Vector3(...o.para), eu = ++nPara; ms ? P.anima(ms, x => eu === nPara && alvo.lerpVectors(a, b, x)) : alvo.copy(b); } if (o.cabe) nCabe++; const c0 = V.cabe; V = { ...V, ...o }; if (o.az != null) qAz = o.az; if (o.el != null) qEl = o.el; if (o.az != null || o.cabe) qk = 1;
      if (ms && o.cabe) { const c1 = o.cabe, eu = nCabe; V.cabe = c0; P.anima(ms, x => { if (eu !== nCabe) return; V.cabe = [c0[0] + (c1[0] - c0[0]) * x, c0[1] + (c1[1] - c0[1]) * x]; medida(); }); } if (!ms) { V.az = qAz; V.el = qEl; k = qk; va = ve = 0; } medida(); if (o.sombra === false) return; const r = Math.max(...V.cabe) * (o.sombra ?? .85), s = sol.shadow.camera; Object.assign(s, { left: -r, right: r, top: r, bottom: -r, near: .5, far: r * 6 }); s.updateProjectionMatrix(); sol.position.copy(o.para ? new T.Vector3(...o.para) : alvo).add(new T.Vector3(-.55, 1.15, .7).multiplyScalar(r * 1.6)); sol.target.position.copy(o.para ? new T.Vector3(...o.para) : alvo);
    },
    luz({ de, forca, cor: c, ceu: fc, ambiente: am } = {}) { if (de) sol.position.copy(alvo).add(new T.Vector3(...de)); if (forca != null) sol.intensity = forca; if (c) sol.color.set(cor(c)); if (fc != null) ceu.intensity = fc; if (am != null) cena.environmentIntensity = am; },
    /** anima(ms, f(k), curva) → promessa. k vai de 0 a 1. */
    anima(ms, f, curva = 'suave') { const c = typeof curva === 'function' ? curva : CURVA[curva] || CURVA.suave; return new Promise(ok => { const w = { t: 0, d: Math.max(1, calmo() ? ms * .5 : ms) / 1000, f: x => f(x >= 1 ? 1 : c(x)), ok }; w.f(0); tws.add(w); }); },
    /** Leva um objeto até lá: vai(obj, { pos:[x,y,z], rot:[graus], esc, salto }, ms, curva). */
    vai(o, { pos, rot: r, esc, salto = 0 }, ms = 500, curva = 'suave') {
      o._vai?.(); let vivo = true; o._vai = () => { vivo = false; }; const p0 = o.position.clone(), q0 = o.quaternion.clone(), s0 = o.scale.clone(), p1 = pos && (pos.isVector3 ? pos.clone() : new T.Vector3(...pos)), q1 = r && new T.Quaternion().setFromEuler(new T.Euler(...r.map(a => a * G))), s1 = esc != null && (typeof esc === 'number' ? new T.Vector3(esc, esc, esc) : new T.Vector3(...esc));
      return P.anima(ms, x => { if (!vivo) return; if (p1) { o.position.lerpVectors(p0, p1, x); if (salto) o.position.y += Math.sin(Math.PI * limita(x, 0, 1)) * salto; } if (q1) o.quaternion.slerpQuaternions(q0, q1, limita(x, 0, 1)); if (s1) o.scale.lerpVectors(s0, s1, x); }, curva);
    },
    /** Aparece com um salto. */
    nasce(o, ms = 450, atraso = 0) { const s = o.scale.clone(); o.scale.setScalar(.001); return P.anima(ms + atraso, x => { const y = limita((x * (ms + atraso) - atraso) / ms, 0, 1); o.scale.copy(s).multiplyScalar(Math.max(.001, CURVA.mola(y))); }, 'linear'); },
    /** Corre em cada imagem: f(dt, t). Devolve a função que o desliga. */
    cada(f) { cada.add(f); return () => cada.delete(f); },
    /** Etiqueta em texto que segue um objeto ou um ponto. o: { cls, dy, dx, raio }. Com raio, fica logo por baixo de uma bola desse tamanho, em qualquer ecrã. */
    rotulo(t, onde, o = {}) { const e = h('div.rotulo' + (o.cls ? '.' + o.cls : ''), { html: md(String(t)), style: 'visibility:hidden' }), r = { el: e, onde, dy: 0, dx: 0, ...o, poe(x) { const n = md(String(x)); if (r._t !== n) { r._t = n; e.innerHTML = n; } return r; }, ve(v) { r.esconde = !v; return r; }, tira() { rot.delete(r); e.remove(); } }; sobre.append(e); rot.add(r); mr.observe(e); return r; },
    /** Tocar: f(obj, ponto, acerto). */
    toca(o, f) { const x = { o: [].concat(o), f }; toques.push(x); return () => { const i = toques.indexOf(x); i >= 0 && toques.splice(i, 1); }; },
    /**
     * Arrastar com o dedo. o: { plano:'chao'|'frente'|T.Plane, levanta, pode(obj), ini(obj,p), move(obj,p), fim(obj,p) }.
     * Sem move, o objeto segue o dedo no plano.
     */
    arrasta(o, f = {}) { const x = { o: [].concat(o), ...f }; arr.push(x); return () => { const i = arr.indexOf(x); i >= 0 && arr.splice(i, 1); }; },
    /** Ponto do ecrã (em px, relativo ao palco) de um ponto 3D. */
    noEcra(p) { const v = (p.isObject3D ? p.getWorldPosition(new T.Vector3()) : p.clone()).project(cam); return { x: (v.x + 1) / 2 * tam.w, y: (1 - v.y) / 2 * tam.h, z: v.z }; },
    comeca() { mede(); corre(quadro); canvas().classList.add('on'); }, quadro,
    fecha() { if (morto) return; morto = true; para(quadro); ro.disconnect(); mr.disconnect(); ouv.forEach(f => f()); rot.forEach(r => r.el.remove()); tws.forEach(w => w.ok()); tws.clear(); limpa(cena); canvas().classList.remove('on'); canvas().style.background = ''; },
  };

  // ——— câmara ———
  function medida() { const hu = Math.max(80, tam.h - topo), a = tam.w / hu, tv = Math.tan(FOV * G / 2), [l, al] = V.cabe; dist = Math.max(al / 2 / tv, l / 2 / (tv * a)); }
  function mede() { tam = encosta(cont); const b = document.querySelector('.lab .topo'), r = cont.getBoundingClientRect(); topo = b ? limita(b.getBoundingClientRect().bottom - r.top, 0, tam.h * .4) : 0; cam.aspect = tam.w / tam.h; cam.fov = 2 * Math.atan(Math.tan(FOV * G / 2) * tam.h / Math.max(80, tam.h - topo)) / G; cam.setViewOffset(tam.w, tam.h, 0, -topo / 2, tam.w, tam.h); cam.updateProjectionMatrix(); medida(); }
  const ro = new ResizeObserver(() => { if (!morto) { mede(); quadro(0, t0); } }); ro.observe(cont); const mr = new ResizeObserver(() => { for (const r of rot) { r.w = r.el.offsetWidth; r.h = r.el.offsetHeight; } });
  function quadro(dt, t) {
    t0 = t; if (!mao) { if (Math.abs(va) > .01) { qAz += va * dt; va *= .02 ** dt; } if (Math.abs(ve) > .01) { qEl += ve * dt; ve *= .02 ** dt; } } qAz = limita(qAz, V.azMin, V.azMax); qEl = limita(qEl, V.elMin, V.elMax); const s = 1 - .0001 ** dt; V.az += (qAz - V.az) * s; V.el += (qEl - V.el) * s; k += (qk - k) * s;
    for (const w of [...tws]) { w.t += dt; w.f(Math.min(1, w.t / w.d)); if (w.t >= w.d) { tws.delete(w); w.ok(); } } for (const f of [...cada]) f(dt, t);
    const d = dist * k, e = V.el * G, a = V.az * G; cam.position.set(alvo.x + d * Math.cos(e) * Math.sin(a), alvo.y + d * Math.sin(e), alvo.z + d * Math.cos(e) * Math.cos(a)); cam.lookAt(alvo); if (P.mostra) R.render(cena, cam);
    const v = new T.Vector3(), vs = []; for (const r of rot) { r.onde.isObject3D ? r.onde.getWorldPosition(v) : v.copy(r.onde); v.y += r.dy; v.x += r.dx; const w = v.clone().project(cam), x = (w.x + 1) / 2 * tam.w, y = (1 - w.y) / 2 * tam.h + (r.raio ? r.raio * tam.h / 2 / Math.tan(cam.fov * G / 2) / cam.position.distanceTo(v) + (r.h || 24) / 2 + 3 : 0), ok = !r.esconde && w.z < 1 && x > -40 && x < tam.w + 40 && !(r.onde.isObject3D && !visivel(r.onde)); r.el.style.visibility = ok ? '' : 'hidden'; if (!ok) { r.ox = null; continue; } r.w ??= r.el.offsetWidth; r.h ??= r.el.offsetHeight; r.x0 = x; r.y0 = y; r.x = limita(x, r.w / 2 + 6, tam.w - r.w / 2 - 6); r.y = Math.max(y, Math.min(y + 40, topo + r.h / 2 + 4)); r.y = Math.min(r.y, Math.max(r.y - 40, tam.h - r.h / 2 - 8)); vs.push(r); }
    // as etiquetas que se tapam afastam-se, e nenhuma sai do ecrã
    for (let n = 0; n < 4; n++) for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) { const a = vs[i], b = vs[j], px = (a.w + b.w) / 2 + 3 - Math.abs(a.x - b.x), py = (a.h + b.h) / 2 + 3 - Math.abs(a.y - b.y); if (px <= 0 || py <= 0) continue; if (px < py) { const s = (a.x <= b.x ? px : -px) / 2; a.x = limita(a.x - s, a.w / 2 + 6, tam.w - a.w / 2 - 6); b.x = limita(b.x + s, b.w / 2 + 6, tam.w - b.w / 2 - 6); } else { const s = (a.y <= b.y ? py : -py) / 2; a.y -= s; b.y += s; } }
    const f = dt ? 1 - .00005 ** dt : 1; for (const r of vs) { const ax = r.x - r.x0, ay = r.y - r.y0; if (r.ox == null) { r.ox = ax; r.oy = ay; } r.ox += (ax - r.ox) * f; r.oy += (ay - r.oy) * f; r.el.style.transform = `translate(${(r.x0 + r.ox).toFixed(1)}px,${(r.y0 + r.oy).toFixed(1)}px) translate(-50%,-50%)`; }
  }
  const visivel = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };

  // ——— dedos ———
  const ray = new T.Raycaster(), dedos = new Map(); let mao = null, ini = null, pinca = 0;
  const raio = (x, y) => { const r = cont.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((x - r.left) / tam.w * 2 - 1, 1 - (y - r.top) / tam.h * 2), cam); return ray; };
  /** O que está debaixo do dedo; à volta também conta, para os dedos pequenos acertarem. */
  function acha(lista, x, y) { const alvos = lista.flatMap(l => l.o.map(o => [o, l])).filter(([o, l]) => o.parent && visivel(o) && (!l.pode || l.pode(o))); if (!alvos.length) return null; for (const [dx, dy] of [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14], [18, 18], [-18, 18], [18, -18], [-18, -18]]) { const a = raio(x + dx, y + dy).intersectObjects(alvos.map(z => z[0]), true)[0]; if (!a) continue; let o = a.object; while (o && !alvos.some(z => z[0] === o)) o = o.parent; const l = alvos.find(z => z[0] === o); return { o, l: l[1], p: a.point, a }; } return null; }
  function noPlano(pl, x, y) { const p = new T.Vector3(); return raio(x, y).ray.intersectPlane(pl, p) ? p : null; }
  const liga = (e, f, o) => { cont.addEventListener(e, f, o); ouv.push(() => cont.removeEventListener(e, f, o)); };
  liga('pointerdown', e => {
    if (e.target.closest('button,input,a,label')) return; try { cont.setPointerCapture(e.pointerId); } catch { /* rato sem captura */ } dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); va = ve = 0; if (dedos.size === 2) { if (mao?.tipo === 'peca') larga(e); const [a, b] = [...dedos.values()]; mao = { tipo: 'pinca' }; pinca = Math.hypot(a.x - b.x, a.y - b.y) * qk; return; } if (dedos.size > 1) return;
    ini = { x: e.clientX, y: e.clientY, t: performance.now(), mexeu: false }; const c = acha(arr, e.clientX, e.clientY);
    if (c) { const { o, l, p } = c, w = o.getWorldPosition(new T.Vector3()), pl = l.plano?.isPlane ? l.plano : l.plano === 'frente' ? new T.Plane().setFromNormalAndCoplanarPoint(cam.getWorldDirection(new T.Vector3()).negate(), w) : new T.Plane(new T.Vector3(0, 1, 0), -(l.plano?.isPlane ? 0 : p.y)), q = noPlano(pl, e.clientX, e.clientY) || p; mao = { tipo: 'peca', o, l, pl, dif: w.sub(q), y0: o.position.y }; som('escolhe'); l.ini?.(o, q); if (l.levanta) P.vai(o, { pos: [o.position.x, o.position.y + l.levanta, o.position.z] }, 120); } else mao = { tipo: 'roda', x: e.clientX, y: e.clientY, t: performance.now() };
  });
  liga('pointermove', e => {
    const d = dedos.get(e.pointerId); if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; if (ini && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 7) ini.mexeu = true;
    if (mao?.tipo === 'pinca' && dedos.size === 2) { const [a, b] = [...dedos.values()]; qk = limita(pinca / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), ...V.zoom); return; }
    if (mao?.tipo === 'peca') { const q = noPlano(mao.pl, e.clientX, e.clientY); if (!q || !ini.mexeu) return; const w = q.clone().add(mao.dif); mao.o._vai?.(); if (mao.l.move) mao.l.move(mao.o, w, q); else { const l = mao.o.parent.worldToLocal(w); mao.o.position.x = l.x; mao.o.position.z = l.z; if (mao.l.plano === 'frente') mao.o.position.y = l.y; } return; }
    if (mao?.tipo === 'roda' && V.roda) { const n = performance.now(), f = 180 / Math.max(320, tam.w), dt = Math.max(8, n - mao.t) / 1000; qAz -= dx * f; qEl += dy * f; va = va * .6 - dx * f / dt * .4; ve = ve * .6 + dy * f / dt * .4; mao.t = n; }
  });
  function larga(e) { const m = mao; mao = null; if (m?.tipo !== 'peca') return; som('solta'); const q = noPlano(m.pl, e.clientX, e.clientY); m.l.fim?.(m.o, q ? q.add(m.dif) : m.o.getWorldPosition(new T.Vector3()), !ini?.mexeu); }
  const sobe = e => { if (!dedos.delete(e.pointerId)) return; const foi = mao?.tipo, parado = ini && !ini.mexeu && performance.now() - ini.t < 600; if (performance.now() - (mao?.t || 0) > 90) va = ve = 0; if (foi === 'peca') larga(e); if (e.type === 'pointerup' && parado && foi !== 'pinca') { const c = acha(toques, e.clientX, e.clientY); if (c) { som('toque'); c.l.f(c.o, c.p, c.a); } } if (!dedos.size) { mao = null; ini = null; } };
  liga('pointerup', sobe); liga('pointercancel', sobe); liga('wheel', e => { e.preventDefault(); qk = limita(qk * (1 + e.deltaY * .001), ...V.zoom); }, { passive: false });
  P.fundo(); P.olha({}); return P;
}
