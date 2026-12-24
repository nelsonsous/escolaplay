// As horas: dois ponteiros, quartos de hora e duração (3.º ano)
import { T } from '../../app/tres/motor.js'; import { em, grupo, caixa, cilindro, cone, toro, texto } from '../../app/tres/pecas3.js'; import { cartao, azul } from './pecas-a.js';

const CY = 2.75, R = 2.2, G = Math.PI / 180, h = (a, b = 0) => a * 60 + b;
/** Relógio de brinquedo de frente. poe(t): t em minutos desde a meia-noite (o das horas anda com o dos minutos). */
function relogio(P) {
  const g = grupo(), disco = (r, e, c, z) => em(cilindro(r, e, c, { bis: Math.min(.12, e * .4), n: 72 }), 0, CY, z, { rot: [90, 0, 0] });
  g.add(disco(R + .28, .8, 'coral', -.62), disco(R, .1, 'branco', .14), em(toro(R + .08, .17, 'amarelo', { n: 90 }), 0, CY, .22));
  for (const l of [-1, 1]) g.add(em(caixa(.5, .8, .7, 'coral', { r: .22 }), l * 1.45, .34, -.2, { rot: [0, 0, l * 24] }));
  for (let n = 1; n <= 12; n++) { const a = n * 30 * G, t = n % 3 ? .54 : .7; g.add(em(texto(n, t, 'tinta', { a: .06 }), Math.sin(a) * R * .75, CY + Math.cos(a) * R * .75 - t * .26, .27)); }
  for (let i = 0; i < 60; i++) { const a = i * 6 * G, c = i % 5 === 0, m = caixa(c ? .07 : .035, c ? .18 : .1, .04, c ? 'tinta' : 'cinzae', { r: .015 }); m.castShadow = false; g.add(em(m, Math.sin(a) * R * .92, CY + Math.cos(a) * R * .92, .25, { rot: [0, 0, -i * 6] })); }
  const ponteiro = (comp, larg, c, z) => { const p = grupo(em(caixa(larg, comp + .25, .09, c, { r: larg * .45 }), 0, (comp - .25) / 2, 0), em(cone(larg * 1.3, larg * 2, c), 0, comp - .1, 0)); p.position.set(0, CY, z); g.add(p); return p; };
  g.curto = ponteiro(1.02, .24, 'tinta', .4); g.comprido = ponteiro(1.72, .14, 'azul', .53); g.add(em(cilindro(.19, .2, 'amarelo'), 0, CY, .47, { rot: [90, 0, 0] }));
  g.poe = t => { g.t = t; g.comprido.rotation.z = -(t % 60) * 6 * G; g.curto.rotation.z = -(t % 720) * .5 * G; };
  /** Fatia colorida no mostrador, do minuto a ao minuto b. */
  const fatias = [];
  g.fatia = (c = '#8EE0A8') => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .75, depthWrite: false, toneMapped: false })); m.position.set(0, CY, .245 + fatias.length * .002); g.add(m); fatias.push(m); m.de = (a, b) => { m.geometry.dispose(); m.geometry = new T.CircleGeometry(R * .9, 64, (90 - b * 6) * G, Math.max(.001, b - a) * 6 * G); }; return m; };
  g.limpa = () => fatias.splice(0).forEach(m => { g.remove(m); m.geometry.dispose(); });
  return P.poe(g);
}

export default { ano: 3, disc: 'mat', poster: 2.6, async filme(P, V) {
  const sala = (c = '#A9E5C1') => { V.estudio(c, { y: -.06 }); V.enfeites(['mais', 'bola', 'anel', 'estrela'], { c: '#E6FAEE', z: -7 }); V.sol([0, 2, 0], 5); };
  let r; const lado = { para: [2.05, 2.55, 0], cabe: [10.2, 5.75], az: 0, el: 6 };
  const gira = (ate, s, sons = 5) => { const de = r.t; let u = Math.floor(de / sons); return P.anima(s * 1000, k => { const t = de + (ate - de) * k; r.poe(t); if (Math.floor(t / sons) !== u) { u = Math.floor(t / sons); V.som('tic', 0, .6); } }); };
  const pulsa = async (p, n = 2) => { for (let i = 0; i < n; i++) { V.som('pop'); await P.anima(520, k => { const s = Math.sin(Math.PI * k); p.scale.set(1 + .8 * s, 1 + .06 * s, 1); }, 'linear'); } };
  const hora = (t, nome) => `<div style="font-size:136px;line-height:1">${t}</div><div style="font-size:50px;margin-top:12px">${nome}</div>`;

  // 1 · título
  sala(); V.camara({ para: [-2.95, 2.55, 0], cabe: [10.8, 6.1], az: -8, el: 8 }); r = relogio(P); r.poe(h(10, 10)); P.nasce(r, 700, 100); V.camara({ az: 4 }, 4.4, 'linear');
  V.titulo('Que horas são?', 'Matemática'); const f0 = V.diz('Vamos aprender a ler as horas!', 2.8); await V.espera(.8); await gira(h(11, 10), 2); await f0;

  // 2 · os dois ponteiros
  let c; await V.corta(() => { sala(); r = relogio(P); r.poe(h(3)); V.camara(lado); }); V.deriva(.5);
  c = cartao(V, `ponteiro curto:<br>${azul('horas')}`);
  let f = V.diz('O ponteiro curto mostra as horas.', 2.9); await V.espera(.4); await pulsa(r.curto); await f;
  c.poe(hora('3:00', 'três horas'), 'certo'); await V.espera(1);
  c.poe(`ponteiro comprido:<br>${azul('minutos')}`); f = V.diz('O ponteiro comprido mostra os minutos.', 3); await V.espera(.4); await pulsa(r.comprido); await f;

  // 3 · de 5 em 5
  const conta = n => `<div style="font-size:150px;line-height:1">${azul(n)}</div><div style="font-size:50px;margin-top:8px">minutos</div>`;
  c.poe(conta(0)); f = V.diz('Para os minutos, cada número vale cinco.', 3.1); await V.espera(1); await gira(h(3, 5), .7, 1); c.poe(conta(5), 'nota:0'); await f;
  f = V.diz('Contamos de cinco em cinco.', 3.8); for (let m = 10; m <= 60; m += 5) { await gira(h(3, m), .24, 9); c.poe(conta(m), 'nota:' + (m / 5 - 1) % 12); await V.espera(.13); } await f;
  c.poe(`<div>60 minutos</div><div>= ${azul('1 hora')}</div>`, 'certo'); await V.diz('Uma volta são sessenta minutos.', 2.6);

  // 4 · quarto de hora e meia hora
  const verde = r.fatia('#7FDC9E'); r.poe(h(3)); verde.de(0, 0); c.poe(hora('3:00', 'três horas'));
  const anda = (ate, s) => { const de = r.t % 60, t0 = r.t; return P.anima(s * 1000, k => { const t = t0 + (ate - t0) * k; r.poe(t); verde.de(0, de + (ate - t0) * k); }); };
  f = V.diz('Um quarto de volta são quinze minutos.', 3.2); V.som('sobe'); await anda(h(3, 15), 1.6); c.poe(hora('3:15', 'três e um quarto'), 'certo'); await f; await V.diz('São três e um quarto.', 2.3);
  f = V.diz('Meia volta são trinta minutos.', 2.7); V.som('sobe'); await anda(h(3, 30), 1.4); c.poe(hora('3:30', 'três e meia'), 'certo'); await f; await V.diz('São três e meia.', 2.2);
  r.limpa(); const meio = r.fatia('#FF9F1C'); meio.de(15, 20); c.poe(`<div style="font-size:52px">o curto está<br>${azul('entre o 3 e o 4')}</div>`);
  f = V.diz('Repara: o curto está entre o três e o quatro.', 3.6); await pulsa(r.curto, 3); await f; r.limpa();

  // 5 · quarto para
  c.poe(hora('4:45', 'cinco menos um quarto')); await gira(h(4, 45), 1.8); const falta = r.fatia('#FFCB3C'); falta.de(45, 60); V.som('certo');
  await V.diz('Falta um quarto de hora para as cinco.', 3);

  // 6 · duração: o recreio
  await V.corta(() => { sala('#FFD08A'); r = relogio(P); r.poe(h(10, 30)); V.camara(lado); c = cartao(V, hora('10:30', 'começa o recreio')); }); V.deriva(-.5);
  await V.diz('O recreio começa às dez e meia.', 2.8);
  const am = r.fatia('#FFCB3C'), dur = n => `<div style="font-size:120px;line-height:1">${azul(n)}</div><div style="font-size:50px;margin-top:10px">minutos de recreio</div>`;
  f = V.diz('E acaba às dez e cinquenta. Contamos!', 3.6); c.poe(dur(0)); await V.espera(1); for (let m = 5; m <= 20; m += 5) { const de = r.t; await P.anima(420, k => { r.poe(de + 5 * k); am.de(30, r.t % 60); }); c.poe(dur(m), 'nota:' + (m / 5 - 1) * 2); await V.espera(.2); } await f;
  c.poe(`<div style="font-size:56px">10:30 → 10:50</div><div style="margin-top:12px">${azul('20 minutos')}</div>`, 'plim'); await V.diz('O recreio durou vinte minutos.', 2.6);

  // 7 · pensa tu
  await V.corta(() => { sala('#9DBDFF'); r = relogio(P); r.poe(h(7, 15)); V.camara({ para: [0, 1.95, 0], cabe: [12, 6.8], az: 0, el: 5 }); }); V.deriva(.6);
  await V.pensa('Que horas são neste relógio?', { cls: 'baixo', s: 3, diz: 'Pensa tu. Que horas são neste relógio?' });
  V.camara(lado, .9); await pulsa(r.curto, 1); c = cartao(V, hora('7:15', 'sete e um quarto')); V.som('certo'); await V.diz('São sete e um quarto.', 2.6);

  // 8 · resumo
  let pp; await V.corta(async () => { V.estudio('#9DBDFF'); V.enfeites(['estrela', 'bola'], { c: '#DCE8FF' }); V.sol([0, 0, 0], 4); V.camara({ para: [-1.5, .95, 0], cabe: [5.6, 3.1], az: 0, el: 10 }); pp = await V.pip({ pos: [.35, 0, 0], az: -14 }); }); pp.festa();
  await V.resumo('Já sabes!', ['Curto: <b>horas</b>.<br>Comprido: <b>minutos</b>.', 'Um quarto: <b>15</b> minutos.<br>Meia hora: <b>30</b> minutos.', 'Uma hora tem <b>60</b> minutos.'], { diz: ['Curto, horas. Comprido, minutos.', 'Um quarto, quinze. Meia hora, trinta.', 'Uma hora tem sessenta minutos.'] }); pp.acena(4); await V.espera(.5);
} };
