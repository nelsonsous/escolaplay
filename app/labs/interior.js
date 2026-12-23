// Interior da Terra: abre-se o planeta camada a camada. Raios à escala (exceto a crosta, aumentada para se ver).
import { T } from '../tres/motor.js';
import { grupo, mat, cor } from '../tres/pecas3.js';
import { terra } from '../tres/terra.js';

const C = [ // raio de fora, cor, nome, espessura, estado, temperatura, materiais
  { r: 2, c: '#4DA3E8', n: 'Crosta', km: '5 a 70 km', e: 'sólida', t: '15 °C à superfície', m: 'granito e basalto' },
  { r: 1.95, c: '#C2452D', n: 'Manto', km: 'até aos 2900 km', e: 'quase todo sólido', t: '1000 a 3700 °C', m: 'peridotito' },
  { r: 1.09, c: '#FF9F1C', n: 'Núcleo externo', km: 'até aos 5150 km', e: '**líquido**', t: '4000 a 5000 °C', m: 'ferro e níquel' },
  { r: .383, c: '#FFE58A', n: 'Núcleo interno', km: 'até aos 6370 km', e: 'sólido', t: 'mais de 5000 °C', m: 'ferro e níquel' }];

export default {
  async criar(P, ui) {
    P.fundo('#1B2A55', '#0E1838'); P.olha({ para: [0, 0, 0], cabe: [5.2, 5], az: -26, el: 14, elMin: -40, elMax: 60 }); P.luz({ ceu: .5 });
    const g = P.poe(grupo()), tx = terra({ w: 2048 }), ab = [0, 0, 0, 0], alvo = [0, 0, 0, 0], pecas = [];
    const material = i => i === 0 ? new T.MeshPhysicalMaterial({ map: tx, roughness: .55, clearcoat: .3 }) : mat(C[i].c, { rug: .5, verniz: .25, ...(i > 1 ? { emis: i === 2 ? .35 : .5 } : {}) });
    const casca = (i, a) => new T.SphereGeometry(C[i].r, 64, 40, a, Math.PI * 2 - a), anel = (i) => { const r1 = C[i].r, r0 = C[i + 1]?.r || 0, s = new T.Shape(); s.absarc(0, 0, r1, -Math.PI / 2, Math.PI / 2, false); if (r0) s.absarc(0, 0, r0, Math.PI / 2, -Math.PI / 2, true); s.closePath(); return new T.ShapeGeometry(s, 48); };
    C.forEach((c, i) => { const m = material(i), e = new T.Mesh(casca(i, .0001), m), f = [0, 1].map(() => { const x = new T.Mesh(anel(i), new T.MeshStandardMaterial({ color: cor(i ? c.c : '#8A5A32'), roughness: .7, side: T.DoubleSide, emissive: cor(i > 1 ? c.c : '#000000'), emissiveIntensity: i > 1 ? .35 : 0 })); x.visible = false; return x; }); e.castShadow = false; e.receiveShadow = i === 0; g.add(e, ...f); pecas.push({ e, f }); });
    g.rotation.z = .2; const estr = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 900 }, () => { const v = new T.Vector3().randomDirection().multiplyScalar(40 + Math.random() * 20); return [v.x, v.y, v.z]; }).flat(), 3)), new T.PointsMaterial({ color: '#C9D6FF', size: .16, sizeAttenuation: true })); P.poe(estr);
    const G = Math.PI / 180, anc = C.map(() => { const a = new T.Object3D(); g.add(a); return a; }), rots = C.map((c, i) => P.rotulo(c.n, anc[i], { cls: i === 2 ? 'forte' : '' }).ve(false)), poeAnc = i => { if (i < n) { const [e, r] = [[52, 1.98], [22, 1.62], [-42, .78], [0, 0]][i]; anc[i].position.set(-r * Math.cos(e * G), r * Math.sin(e * G), .05); } else { const f = 72 * G, r = C[i].r * 1.02; anc[i].position.set(-r * Math.cos(f) + (i === 3 ? .35 : 0), i === 3 ? .1 : 0, r * Math.sin(f)); } };
    let n = 0, visto = new Set(); const info = ui.info('Fechada, a Terra não mostra nada do que tem dentro. Abre a primeira camada.'), abre = k => { n = k; for (let i = 0; i < 4; i++) alvo[i] = i < k ? Math.PI * (.62 - i * .06) : 0; rots.forEach((r, i) => r.ve(false)); C.forEach((_, i) => poeAnc(i)); P.anima(800, () => {}).then(() => rots.forEach((r, i) => r.ve(n > 0 && i <= n))); if (k) P.olha({ az: -26, el: 14 }, 700); mostra(k ? Math.min(k, 3) : 0); sel.poe(k); };
    const mostra = i => { const c = C[i]; visto.add(i); if (n || i) info.poe(`**${c.n}**: ${c.km}, ${c.e}, ${c.t}. Feita de ${c.m}.`); };
    const sel = ui.escolha({ t: 'Abrir até', ops: [[0, 'Fechada'], [1, 'Crosta'], [2, 'Manto'], [3, 'Núcleo ext.']], valor: 0, f: abre }); P.toca(pecas.flatMap(p => [p.e, ...p.f]), o => { const i = pecas.findIndex(p => p.e === o || p.f.includes(o)); P.som('escolhe'); mostra(i); });
    P.cada((dt, t) => { for (let i = 0; i < 4; i++) { if (Math.abs(alvo[i] - ab[i]) < .002) continue; ab[i] += (alvo[i] - ab[i]) * (1 - .004 ** dt); const a = Math.max(.0001, ab[i]), { e, f } = pecas[i]; e.geometry.dispose(); e.geometry = casca(i, a); f.forEach((x, k) => { x.visible = a > .02; x.rotation.y = Math.PI + (k ? a : 0); }); } });
    return { abre, pecas, desafios: [
      { texto: 'Abre a Terra **camada a camada**, até veres o centro.', feito: () => n === 3 && Math.abs(alvo[2] - ab[2]) < .05, resolve: () => abre(3), depois: 'De fora para dentro: crosta, manto, núcleo externo e núcleo interno. São as camadas do modelo **geoquímico**, com o núcleo dividido em dois.' },
      { texto: 'Qual é a camada **mais fina**?', pergunta: true, ops: ['Manto', 'Crosta', 'Núcleo interno'], certa: 1, depois: 'A **crosta**: 5 a 70 km em 6370 km. Se a Terra fosse uma maçã, seria a casca. Aqui está aumentada para se ver.' },
      { texto: 'Toca nas camadas para leres os dados. Qual é a única **líquida**?', pergunta: true, ops: ['Núcleo externo', 'Manto', 'Núcleo interno'], certa: 0, depois: 'O **núcleo externo**. Sabe-se porque as ondas S não o atravessam. O interno é sólido por causa da enorme pressão.' },
      { texto: 'Da superfície até ao centro, a temperatura sobe cerca de…', pergunta: true, ops: ['50 °C', '500 °C', '5000 °C'], certa: 2, depois: 'De 15 °C a mais de **5000 °C**: tão quente como a superfície do Sol.' }] };
  },
};
