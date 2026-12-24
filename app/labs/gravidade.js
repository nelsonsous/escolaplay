// Quatro pistas (Terra, Lua, Marte, Júpiter): o mesmo objeto largado de 20 m ao mesmo tempo, sem ar, em câmara lenta.
import { T } from '../tres/motor.js';
import { grupo, em, caixa, esfera, cilindro, toro, mat } from '../tres/pecas3.js';
import { jorro } from '../tres/jorro.js';
import { num } from '../nucleo/util.js';
import { quadro, redondo, escreve } from './pecas-fq.js';

const A = [
  { id: 'terra', n: 'Terra', g: 9.8, chao: '#5FBE55', lado: '#A66A3F', ceu: ['#4FA9F0', '#CDEBFF'] },
  { id: 'lua', n: 'Lua', g: 1.6, chao: '#C3C9D6', lado: '#8A92A5', ceu: ['#0E0F2A', '#34365E'] },
  { id: 'marte', n: 'Marte', g: 3.7, chao: '#E06A3B', lado: '#9E4326', ceu: ['#C9805A', '#F6C9A0'] },
  { id: 'jupiter', n: 'Júpiter', g: 25, chao: '#E9C9A0', lado: '#B98258', ceu: ['#B06F55', '#F3DDBF'] }];
const H = 4.4, ALT = 20, LENTA = 1.5, X = [-1.95, -.65, .65, 1.95], tempo = a => Math.sqrt(2 * ALT / a.g);
const um = v => v.toFixed(1).replace('.', ','), peso = v => num(Math.round(v * 10) / 10);

export default {
  async criar(P, ui) {
    P.fundo('#B9A4FF', '#EDE6FF');
    P.olha({ para: [0, 2, 0], cabe: [5.25, 7.7], az: 0, el: 9, elMin: 2, elMax: 30, azMin: -24, azMax: 24 });
    let massa = 2, caindo = false, t = 0, chegou = [], caidas = 0, visto = false;
    const poeira = jorro(P, { n: 80, r: .06, taxa: 0, material: mat('branco', { rug: 1, verniz: 0, unico: true }), nasce: p => { const a = Math.random() * 6.28; Object.assign(p, { x: poeira.x + Math.cos(a) * .15, y: .08, z: .2 + Math.sin(a) * .15, vx: Math.cos(a) * .7, vz: Math.sin(a) * .5, vy: .25 + Math.random() * .4, g: -.8, vida: .7, s: .6 + Math.random() }); } });
    const pistas = A.map((a, i) => {
      const x = X[i], g = grupo(); g.position.x = x; P.poe(g);
      // céu do astro, com as marcas de altura
      const fundo = quadro(1.22, H + .78, (c, w, h) => {
        const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a.ceu[0]); gr.addColorStop(1, a.ceu[1]); c.save(); c.beginPath(); c.roundRect(0, 0, w, h, [46, 46, 6, 6]); c.clip(); c.fillStyle = gr; c.fillRect(0, 0, w, h);
        const al = k => (Math.sin(k * 91.7 + i) * 43758.5) % 1;
        if (a.id === 'lua') for (let k = 0; k < 60; k++) { c.fillStyle = '#fff'; c.globalAlpha = .4 + Math.abs(al(k)) * .6; c.fillRect(Math.abs(al(k + 1)) * w, Math.abs(al(k + 2)) * h * .85, 3, 3); }
        if (a.id === 'jupiter') for (let k = 0; k < 9; k++) { c.globalAlpha = .3; c.fillStyle = k % 2 ? '#8C4F3C' : '#FFF1DA'; c.beginPath(); const y = h * (.06 + k * .11); c.moveTo(0, y); c.bezierCurveTo(w * .3, y - 18, w * .7, y + 18, w, y); c.lineTo(w, y + 34); c.bezierCurveTo(w * .7, y + 52, w * .3, y + 16, 0, y + 34); c.fill(); }
        if (a.id === 'terra') { c.fillStyle = '#fff'; c.globalAlpha = .75; for (const [px, py, r] of [[.3, .42, 22], [.45, .4, 30], [.6, .43, 20], [.72, .72, 16], [.82, .71, 22]]) { c.beginPath(); c.arc(w * px, h * py, r, 0, 7); c.fill(); } }
        if (a.id === 'marte') { c.globalAlpha = .5; c.fillStyle = '#B5603C'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .9); c.lineTo(w * .3, h * .84); c.lineTo(w * .55, h * .93); c.lineTo(w * .8, h * .86); c.lineTo(w, h * .92); c.lineTo(w, h); c.fill(); }
        c.globalAlpha = 1; const escuro = a.id === 'lua';
        for (let m = 5; m <= 20; m += 5) { const y = h * (1 - m / ALT * H / (H + .78)); c.strokeStyle = escuro ? 'rgba(255,255,255,.55)' : 'rgba(23,50,77,.4)'; c.lineWidth = 3; c.setLineDash(m === 20 ? [] : [10, 10]); c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); if (!i) escreve(c, m + ' m', 12, y + 20, 30, '#17324D', 'left'); }
        c.restore();
      }, { px: 200 });
      fundo.position.set(0, (H + .78) / 2, -.45); g.add(fundo);
      // chão
      g.add(em(caixa(1.22, .34, 1.15, a.lado, { r: .09 }), 0, -.21, 0), em(caixa(1.22, .16, 1.17, a.chao, { r: .07 }), 0, -.04, 0));
      if (a.id === 'terra') for (const [px, pz, s] of [[-.44, -.2, 1], [.42, -.28, .8], [.34, .34, .5]]) g.add(em(grupo(em(cilindro(.03, .14, 'madeira'), 0, 0, 0), em(esfera(.14, '#2E9E57'), 0, .24, 0)), px, .03, pz, { esc: s }));
      if (a.id === 'lua') for (const [px, pz, r] of [[-.34, .2, .16], [.36, -.2, .12], [.3, .36, .07]]) g.add(em(toro(r, r * .24, '#AAB1C2', { n: 24 }), px, .045, pz, { rot: [90, 0, 0] }));
      if (a.id === 'marte') for (const [px, pz, r] of [[-.42, .1, .13], [.4, -.15, .17], [.3, .32, .07], [-.3, -.3, .08]]) g.add(em(esfera(r, '#B94F2C', { esc: [1.2, .7, 1], n: 10, rug: .9 }), px, .06, pz));
      if (a.id === 'jupiter') for (const [px, pz, r] of [[-.4, .25, .17], [-.2, .35, .13], [.42, .2, .19], [.3, -.3, .15], [-.45, -.25, .12]]) g.add(em(esfera(r, '#FFF2DE', { rug: .9, verniz: 0, esc: [1, .55, 1] }), px, .05, pz));
      // placa do astro e placa do cronómetro
      const nome = quadro(1.18, .8); nome.position.set(0, -1.22, .5); g.add(nome);
      const crono = quadro(1.04, .46); crono.position.set(0, H + 1.12, -.4); g.add(crono);
      // objeto: um peso de laboratório
      const obj = grupo(), corpo = grupo(cilindro(.3, .42, '#FF5D5D', { bis: .08 }), em(cilindro(.08, .1, '#C93F4A'), 0, .42, 0), em(esfera(.12, '#C93F4A', { esc: [1, .75, 1] }), 0, .57, 0)), rot = quadro(.5, .26); rot.position.set(0, .22, .305); corpo.add(rot); obj.add(corpo); obj.position.set(0, H, .2); g.add(obj);
      // vetor peso: comprimento proporcional a P entre os astros
      const am = new T.MeshBasicMaterial({ color: '#FFCB3C', depthTest: false, transparent: true }), haste = new T.Mesh(new T.CylinderGeometry(.05, .05, 1, 12), am), ponta = new T.Mesh(new T.ConeGeometry(.13, .22, 20), am), F = grupo(haste, ponta); ponta.rotation.x = Math.PI; haste.renderOrder = ponta.renderOrder = 8; F.poe = L => { const c = Math.min(.22, L * .8); ponta.scale.setScalar(c / .22); ponta.position.y = -L + c / 2; haste.scale.y = Math.max(.001, L - c); haste.position.y = -(L - c) / 2; }; g.add(F);
      return { a, x, g, obj, corpo, rot, F, nome, crono };
    });
    const info = ui.info('');
    const marca = (p, v, fim) => p.crono.redesenha((c, w, h) => { c.fillStyle = fim ? '#FFCB3C' : '#17324D'; redondo(c, 4, 4, w - 8, h - 8, 26); escreve(c, um(v) + ' s', w / 2, h / 2 + 3, h * .54, fim ? '#17324D' : '#fff'); });
    const flecha = p => { const k = .76 + .24 * Math.cbrt(massa / 2), P1 = massa * p.a.g, comp = P1 / (massa * 25) * (.85 + .3 * massa / 10); p.corpo.scale.setScalar(k); p.F.poe(comp); p.F.position.set(0, p.obj.position.y + .21 * k, .2 + .31 * k); };
    const poeMassa = () => { for (const p of pistas) { const P1 = massa * p.a.g; p.nome.redesenha((c, w, h) => { c.fillStyle = '#fff'; redondo(c, 6, 6, w - 12, h - 12, 30); escreve(c, p.a.n, w / 2, h * .25, h * .26, '#6B3FE0'); c.fillStyle = '#FFE9A8'; redondo(c, 14, h * .48, w - 28, h * .42, 20); escreve(c, `${peso(P1)} N`, w / 2, h * .7, h * .29); }); p.rot.redesenha((c, w, h) => escreve(c, `${massa} kg`, w / 2, h / 2 + 4, h * .72, '#fff')); flecha(p); } };
    const diz = () => info.poe(caindo ? 'A cair, sem ar e em **câmara lenta**.' : visto ? `Queda de 20 m: ${pistas.map(p => `${p.a.n} **${um(tempo(p.a))} s**`).join(', ')}.` : `O mesmo objeto de **${massa} kg** nos quatro. A seta amarela é o **peso**: P = m × g.`);
    const subir = () => { caindo = false; t = 0; chegou = []; avisa.splice(0).forEach(f => f()); pistas.forEach(p => { p.obj.position.y = H; flecha(p); marca(p, 0); }); bt.lista[0].querySelector('span').textContent = 'Largar'; diz(); };
    let avisa = [];
    const largar = () => { if (caindo) return; if (chegou.length) { subir(); } caindo = true; t = 0; chegou = []; bt.lista[0].disabled = true; P.som('solta'); diz(); return new Promise(ok => avisa.push(ok)); };
    const bt = ui.botoes([{ t: 'Largar', i: 'baixo', on: true, f: () => largar() }, { t: 'Voltar ao alto', i: 'refazer', f: () => { bt.lista[0].disabled = false; subir(); } }]);
    const regua = ui.regua({ t: 'Massa', min: 1, max: 10, valor: 2, f: v => { massa = v; visto = false; poeMassa(); diz(); }, fmt: v => `${v} kg` });
    const anda = dt => {
      if (!caindo) return; t += dt / LENTA;
      pistas.forEach(p => { const tf = tempo(p.a); if (t >= tf) { if (!chegou.includes(p)) { chegou.push(p); p.obj.position.y = .04; marca(p, tf, true); poeira.x = p.x; poeira.emite(16); P.som('bate'); P.anima(260, k => { p.obj.scale.y = 1 - .2 * Math.sin(Math.PI * k); p.obj.scale.x = p.obj.scale.z = 1 + .12 * Math.sin(Math.PI * k); }, 'linear'); flecha(p); } return; } p.obj.position.y = H - H * .5 * p.a.g * t * t / ALT + .04 * (p.a.g * t * t / 2) / ALT; marca(p, t); flecha(p); });
      if (chegou.length === 4) { caindo = false; visto = true; caidas++; bt.lista[0].disabled = false; bt.lista[0].querySelector('span').textContent = 'Outra vez'; diz(); avisa.splice(0).forEach(f => f()); }
    };
    P.cada(anda);
    const poe = m => { massa = m; regua.poe(m); visto = false; poeMassa(); diz(); };
    await document.fonts?.load?.('800 40px Grand').catch(() => {});
    poeMassa(); subir();
    const reinicia = () => { bt.lista[0].disabled = false; caidas = 0; visto = false; poe(2); subir(); };
    return { largar, poe, anda, desafios: [
      { texto: '**Larga** o objeto nos quatro astros ao mesmo tempo. Repara em qual chega **em último**.', prepara: reinicia, feito: () => caidas > 0, resolve: () => largar(), depois: 'Na **Lua**, que atrai menos (1,6 N por kg), demora 5,0 s. Marte 3,3 s, Terra 2,0 s e Júpiter só 1,3 s.' },
      { texto: 'Onde chegou **primeiro**, e porquê?', pergunta: true, ops: ['Na Lua: lá é mais leve', 'Em Júpiter: atrai mais', 'Chegam todos ao mesmo tempo'], certa: 1, depois: '**Júpiter** puxa cada quilograma com cerca de 25 N, por isso a velocidade aumenta mais depressa. (Júpiter é gasoso: o chão aqui é imaginado.)' },
      { texto: 'Muda a massa até o objeto pesar **22,2 N em Marte**.', prepara: reinicia, feito: () => massa === 6, resolve: () => poe(6), depois: '6 kg × 3,7 N = **22,2 N**. Na Terra o mesmo objeto pesa 58,8 N: o peso muda de astro, a massa não.' },
      { texto: 'Um astronauta de **70 kg** vai para a Lua. Qual é lá a sua massa?', pergunta: true, ops: ['70 kg', '11 kg', '112 kg'], certa: 0, prepara: reinicia, depois: 'A massa é a mesma: **70 kg**. O que muda é o peso: 70 × 1,6 = 112 N, em vez de 686 N na Terra.' }] };
  },
};
