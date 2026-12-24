// Lupa presa à câmara, no canto de cima à direita: mostra de perto o que se passa na cena (grãos, partículas).
import { T } from '../tres/motor.js';
import { grupo, em, capsula } from '../tres/pecas3.js';
import { limita } from '../nucleo/util.js';

/** Faz com que uma InstancedMesh só se veja dentro do círculo da lupa. */
export function cortaNaLupa(m) { m.onBeforeCompile = s => { s.vertexShader = 'varying vec2 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = (instanceMatrix * vec4(position, 1.)).xy;'); s.fragmentShader = 'varying vec2 vL;\n' + s.fragmentShader.replace('#include <color_fragment>', 'if (dot(vL, vL) > .98) discard;\n#include <color_fragment>'); }; return m; }

/** Devolve um grupo de raio 1 virado para quem vê. Põe o conteúdo em .dentro (entre −1 e 1) e muda a cor de trás com .fundo.set(cor). grande: fração da largura do ecrã. */
export function lupa(P, { cabo = 'laranja', grande = .2, tras = '#77717A' } = {}) {
  const disco = new T.Mesh(new T.CircleGeometry(1, 64), new T.MeshBasicMaterial({ color: tras })), dentro = grupo(), g = grupo(disco, dentro, new T.Mesh(new T.TorusGeometry(1.05, .075, 14, 72), new T.MeshStandardMaterial({ color: '#FFFFFF', roughness: .35 })), em(capsula(.085, .5, cabo), -1.02, -1.02, 0, { rot: [0, 0, -45] })); disco.position.z = -.24;
  const encosta = () => { const { w, h } = P.tamanho, D = 3, topo = -2 * (P.camara.view?.offsetY || 0), px = 2 * D * Math.tan(P.camara.fov * Math.PI / 360) / h, r = limita(Math.min(w * grande, (h - topo) * .27), 50, 132); g.scale.setScalar(r * px); g.position.set((w / 2 - r * 1.12 - 10) * px, (h / 2 - topo / 2 - r * 1.12 - (w > 600 ? 16 : 6)) * px, -D); };
  P.camara.add(g); P.cada(encosta); encosta(); return Object.assign(g, { dentro, fundo: disco.material.color, encosta });
}
