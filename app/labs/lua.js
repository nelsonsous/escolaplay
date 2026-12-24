// A Lua à volta da Terra (fases) e a Terra à volta do Sol (estações). Tamanhos e distâncias fora de escala.
import { T } from '../tres/motor.js';
import { grupo, em, esfera } from '../tres/pecas3.js';
import { terra, noGlobo } from '../tres/terra.js';
import { matAstro, geoLua, halo, estrelas } from './pecas-ceu.js';
import { num } from '../nucleo/util.js';

const CICLO = 29.5, G = Math.PI / 180, R = 2.1;
const fase = d => d < 1 || d > 28.5 ? 'Lua nova' : d < 6.4 ? 'Lua crescente' : d <= 8.4 ? 'Quarto crescente' : d < 13.75 ? 'Quase cheia, a crescer' : d <= 15.75 ? 'Lua cheia' : d < 21.1 ? 'Já a minguar' : d <= 23.1 ? 'Quarto minguante' : 'Lua minguante';
const ESTACOES = [
  { id: 'mar', t: '20 mar', nome: '20 de março', tipo: 'equinócio', est: 'primavera', a: 90, porque: 'Nenhum hemisfério está virado para o Sol: dia e noite quase iguais.' },
  { id: 'jun', t: '21 jun', nome: '21 de junho', tipo: 'solstício', est: 'verão', a: 180, porque: 'O norte inclina-se **para o Sol**: raios a pique e o dia mais longo.' },
  { id: 'set', t: '22 set', nome: '22 de setembro', tipo: 'equinócio', est: 'outono', a: 270, porque: 'Nenhum hemisfério está virado para o Sol: dia e noite quase iguais.' },
  { id: 'dez', t: '21 dez', nome: '21 de dezembro', tipo: 'solstício', est: 'inverno', a: 0, porque: 'O norte inclina-se **para longe**: raios rasantes e a noite mais longa.' }];

/** Desenho da fase como se vê de Portugal: a crescer ilumina-se pela direita. */
function pintaFase(cv, d) {
  const x = cv.getContext('2d'), m = cv.width / 2, r = m - 8, f = d / CICLO * Math.PI * 2, k = Math.cos(f), cresce = d <= CICLO / 2;
  x.clearRect(0, 0, cv.width, cv.width); x.fillStyle = '#17163A'; x.beginPath(); x.arc(m, m, m, 0, 7); x.fill();
  const manchas = c => { x.fillStyle = c; for (const [a, b, s] of [[-.35, -.3, .25], [.2, -.45, .16], [.28, .15, .28], [-.25, .35, .18], [-.5, .05, .12], [.05, .55, .1]]) { x.beginPath(); x.arc(m + a * r, m + b * r, s * r, 0, 7); x.fill(); } };
  x.fillStyle = '#34345C'; x.beginPath(); x.arc(m, m, r, 0, 7); x.fill(); manchas('#2C2C52');
  x.save(); x.translate(m, m); if (!cresce) x.scale(-1, 1); x.beginPath(); x.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); x.ellipse(0, 0, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, k > 0); x.closePath(); x.restore(); x.save(); x.clip(); x.fillStyle = '#F4F1E4'; x.fillRect(0, 0, cv.width, cv.width); manchas('#D2D0C8'); x.restore();
}

export default {
  async criar(P, ui) {
    P.fundo('#35287C', '#100C33'); P.luz({ ambiente: .25, ceu: .5 });
    P.poe(estrelas());
    const tx = terra({ w: 1024 });
    // ——— modo Lua ———
    const mundoLua = P.poe(grupo()), SOL = new T.Vector3(0, 0, -1);
    const terraM = matAstro({ map: tx }); terraM.uniforms.sol.value.copy(SOL);
    const globo = new T.Mesh(new T.SphereGeometry(.84, 64, 48), terraM), eixoT = grupo(globo); eixoT.rotation.z = -23.5 * G * .0; eixoT.rotation.x = .25; mundoLua.add(eixoT);
    const orbita = (raio, cor = '#FFFFFF', a = .5) => { const o = new T.Mesh(new T.TorusGeometry(raio, .014, 8, 160), new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: a })); o.rotation.x = -Math.PI / 2; return o; };
    mundoLua.add(orbita(R));
    const luaM = matAstro({ vc: true, noite: .07 }); luaM.uniforms.sol.value.copy(SOL);
    const lua = grupo(), corpo = new T.Mesh(geoLua(.42), luaM), pega = new T.Mesh(new T.SphereGeometry(.7, 12, 8), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })), anel = new T.Mesh(new T.TorusGeometry(.5, .018, 8, 64), new T.MeshBasicMaterial({ color: '#FFE58A', transparent: true, opacity: .9 })); anel.rotation.x = -Math.PI / 2; lua.add(corpo, pega, anel); mundoLua.add(lua);
    // o Sol, ao longe, de um só lado
    const sol = grupo(esfera(.62, '#FFD23F', { emis: 1, rug: .9, verniz: 0 }), halo(2.6)); sol.position.set(0, .2, -3.75); mundoLua.add(sol);
    const raios = []; for (const x of [-1.5, -.75, .75, 1.5]) for (let i = 0; i < 2; i++) { const m = new T.Mesh(new T.CapsuleGeometry(.028, .55, 4, 8), new T.MeshBasicMaterial({ color: '#FFD86B', transparent: true, opacity: .7, depthWrite: false })); m.rotation.x = Math.PI / 2; m.userData = { x, f: i / 2 + Math.abs(x) * .13 }; raios.push(m); mundoLua.add(m); }
    // ——— modo Ano ———
    const mundoAno = P.poe(grupo()); mundoAno.visible = false;
    const RA = 2.15, solA = grupo(esfera(.52, '#FFD23F', { emis: 1, rug: .9, verniz: 0 }), halo(2.7)); mundoAno.add(solA, orbita(RA, '#FFFFFF', .4));
    const EIXO = 23.5 * G, terras = ESTACOES.map(e => {
      const pos = new T.Vector3(Math.cos(e.a * G) * RA, 0, -Math.sin(e.a * G) * RA), g = grupo(); g.position.copy(pos);
      const m = matAstro({ map: tx, noite: .12 }); m.uniforms.sol.value.copy(pos).negate().normalize();
      const bola = new T.Mesh(new T.SphereGeometry(.52, 48, 32), m), inc = grupo(), haste = esfera(.001, 'branco'), pau = new T.Mesh(new T.CylinderGeometry(.025, .025, 1.6, 10), new T.MeshBasicMaterial({ color: '#FFFFFF' })), norte = new T.Mesh(new T.ConeGeometry(.07, .17, 16), new T.MeshBasicMaterial({ color: '#FF7A7A' })), eq = new T.Mesh(new T.TorusGeometry(.527, .009, 6, 64), new T.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .6 }));
      haste.visible = false; norte.position.y = .86; eq.rotation.x = Math.PI / 2;
      // Portugal virado para quem olha
      bola.rotation.y = -(Math.atan2(noGlobo(-8, 39.5).x, noGlobo(-8, 39.5).z)); const pt = em(esfera(.04, 'coral', { emis: .8 }), ...noGlobo(-8, 39.5, .53).toArray()); bola.add(pt);
      inc.rotation.z = -EIXO; inc.add(bola, pau, norte, eq); const sel = new T.Mesh(new T.TorusGeometry(.73, .025, 8, 64), new T.MeshBasicMaterial({ color: '#FFE58A' })); sel.rotation.x = -Math.PI / 2; sel.position.y = 0; g.add(inc, sel); mundoAno.add(g);
      return { ...e, g, bola, sel, pt, pos };
    });
    // ——— estado ———
    let modo = 'lua', dia = 3, est = 'jun', mexe = false, anim = 0, visto = new Set();
    const info = ui.info(''); info.firstChild.style.whiteSpace = 'pre-line'; const cv = document.createElement('canvas'); cv.width = cv.height = 160; cv.style.cssText = 'flex:none;width:66px;height:66px;margin-right:12px;border-radius:50%'; cv.setAttribute('role', 'img'); info.prepend(cv);
    const poeLua = () => { const a = dia / CICLO * Math.PI * 2; lua.position.set(-Math.sin(a) * R, 0, -Math.cos(a) * R); corpo.rotation.y = a; };
    const rSol = P.rotulo('Sol (muito longe)', new T.Vector3(0, -.62, -3.75)), rVe = P.rotulo('', new T.Vector3()), rAno = terras.map(t => P.rotulo(t.t, t.pos.clone().add(new T.Vector3(0, -.95, 0))).ve(false)), rEst = P.rotulo('', new T.Vector3(), { cls: 'forte' }).ve(false), rSolA = P.rotulo('Sol (fora de escala)', new T.Vector3(0, -.8, 0)).ve(false);
    const diz = () => {
      cv.style.display = modo === 'lua' ? '' : 'none';
      if (modo === 'lua') { pintaFase(cv, dia); cv.setAttribute('aria-label', fase(dia)); info.poe(`**${fase(dia)}**, dia ${num(Math.round(dia * 2) / 2)}.\nÉ assim que se vê de Portugal.`); }
      else { const e = ESTACOES.find(x => x.id === est); info.poe(`**${e.nome}** (${e.tipo}): ${e.est} em Portugal.\n${e.porque}`); }
    };
    const mudaDia = v => { anim++; dia = ((v % CICLO) + CICLO) % CICLO; if (v === CICLO) dia = CICLO; poeLua(); diz(); };
    const olha = ms => modo === 'lua' ? P.olha({ para: [0, 0, -.85], cabe: [5.4, 7], az: 0, el: 58, elMin: 40, elMax: 85, azMin: -30, azMax: 30 }, ms) : P.olha({ para: [0, -.25, .1], cabe: [6.3, 5.2], az: 0, el: 48, elMin: 25, elMax: 75, azMin: -28, azMax: 28 }, ms);
    const escolheEst = id => { est = id; visto.add(id); terras.forEach((t, i) => { const s = t.id === id; t.sel.visible = s; t.pt.visible = true; P.vai(t.g, { esc: s ? 1.18 : .86 }, 350, 'mola'); rAno[i].el.classList.toggle('forte', s); }); diz(); };
    const muda = m => {
      modo = m; mundoLua.visible = m === 'lua'; mundoAno.visible = m === 'ano'; rSol.ve(m === 'lua'); rVe.ve(false); rSolA.ve(m === 'ano'); rAno.forEach(r => r.ve(m === 'ano')); regua.style.display = m === 'lua' ? '' : 'none'; datas.style.display = m === 'ano' ? '' : 'none'; sel.poe(m); olha(); if (m === 'ano') escolheEst(est); else diz();
    };
    const sel = ui.escolha({ ops: [['lua', 'Fases da Lua'], ['ano', 'Estações do ano']], valor: 'lua', f: muda });
    const regua = ui.regua({ t: 'Dia do ciclo', min: 0, max: CICLO, passo: .5, valor: 3, f: mudaDia, fmt: v => num(v) });
    const datas = ui.escolha({ ops: ['mar', 'jun', 'set', 'dez'].map(id => [id, ESTACOES.find(e => e.id === id).t]), valor: 'jun', f: escolheEst });
    P.arrasta(lua, { plano: new T.Plane(new T.Vector3(0, 1, 0), 0), ini: () => { mexe = true; anim++; }, move(o, w, q) { let a = Math.atan2(-q.x, -q.z); if (a < 0) a += Math.PI * 2; dia = a / (Math.PI * 2) * CICLO; poeLua(); regua.poe(Math.round(dia * 2) / 2); diz(); }, fim: () => { mexe = false; } });
    P.toca(terras.map(t => t.g), o => { const t = terras.find(x => x.g === o); P.som('escolhe'); datas.poe(t.id); escolheEst(t.id); });
    P.cada((dt, t) => {
      globo.rotation.y += dt * .25; anel.scale.setScalar(1 + Math.sin(t * 3) * .05);
      raios.forEach(m => { const k = (t * .22 + m.userData.f) % 1; m.position.set(m.userData.x, .05, -3.05 + k * 2); m.material.opacity = .75 * Math.sin(Math.PI * k) * (Math.abs(m.userData.x) < 1 && k > .7 ? 0 : 1); });
    });
    poeLua(); muda('lua');
    const leva = async (alvo) => { if (modo !== 'lua') muda('lua'); const eu = ++anim, a = dia; let d = alvo - a; if (d > CICLO / 2) d -= CICLO; if (d < -CICLO / 2) d += CICLO; await P.anima(900, k => { if (eu !== anim) return; dia = ((a + d * k) % CICLO + CICLO) % CICLO; poeLua(); regua.poe(Math.round(dia * 2) / 2); diz(); }); };
    const comeca = d => () => { if (modo !== 'lua') muda('lua'); regua.poe(d); mudaDia(d); };
    const perto = a => modo === 'lua' && !mexe && Math.min(Math.abs(dia - a), CICLO - Math.abs(dia - a)) <= 1;
    return { muda, leva, desafios: [
      { texto: 'Arrasta a Lua à volta da Terra até ser **lua cheia**.', prepara: comeca(3), feito: () => perto(14.75), resolve: () => leva(14.75), depois: 'A Terra fica **entre** o Sol e a Lua: vemos toda a metade iluminada. Sem eclipse quase sempre, porque a órbita da Lua é inclinada.' },
      { texto: 'Agora leva-a até à **lua nova**.', prepara: comeca(14.5), feito: () => perto(0), resolve: () => leva(0), depois: 'A Lua está **entre** o Sol e a Terra: a metade iluminada fica virada para o lado de lá.' },
      { texto: 'Procura o **quarto crescente**. Olha para o desenho: que metade brilha?', prepara: comeca(0), feito: () => perto(7.4), resolve: () => leva(7.4), depois: 'A metade **direita**, como um D, a que está virada para o Sol. O Sol ilumina sempre meia Lua: nós é que mudamos de vista.' },
      { texto: 'Vê as quatro datas nas estações. Porque é que em junho é **verão** em Portugal?', pergunta: true, ops: ['A Terra está mais perto do Sol', 'O norte está inclinado para o Sol', 'O Sol dá mais calor em junho'], certa: 1, prepara: () => { est = 'dez'; datas.poe('dez'); muda('ano'); }, depois: 'O eixo, inclinado **23,5°**, aponta sempre para o mesmo lado. A distância não explica: em janeiro a Terra está mais perto do Sol.' }] };
  },
};
