// Peças dos laboratórios das rochas: um cubo de rocha com os cristais desenhados por contas (crescem, fundem e transformam-se) e grãos que se arredondam.
import { T } from '../tres/motor.js';

// e: cristais por unidade; a: achatamento (camadas); o: ondas; b: bordo escuro; v: veios; f: buracos de gás; l: camadas finas; t: brilho de cada cristal; n: bandas; r: aspereza; c: cores dos minerais; w: quanto há de cada
export const TIPOS = {
  granito: { nome: 'granito', e: 3.6, a: 1, o: 0, b: .3, v: 0, f: 0, l: 0, t: .5, n: 0, r: .42, c: ['#E2B39C', '#CBC7C6', '#F3EFE9', '#2C2831'], w: [.36, .66, .85] },
  riolito: { nome: 'riólito', e: 17, a: 1, o: 0, b: .1, v: 0, f: .12, l: .1, t: .08, n: 0, r: .75, c: ['#D9B1A0', '#C99E8E', '#E3C4B5', '#A98476'], w: [.4, .7, .92] },
  gabro: { nome: 'gabro', e: 3.8, a: 1, o: 0, b: .3, v: 0, f: 0, l: 0, t: .5, n: 0, r: .4, c: ['#3B4143', '#8E9693', '#23282B', '#55605A'], w: [.42, .68, .88] },
  basalto: { nome: 'basalto', e: 18, a: 1, o: 0, b: .1, v: 0, f: .85, l: 0, t: .08, n: 0, r: .8, c: ['#3C4045', '#32363B', '#474B50', '#282B30'], w: [.4, .7, .9] },
  argilito: { nome: 'argilito', e: 30, a: 1, o: 0, b: 0, v: 0, f: 0, l: .5, t: 0, n: 0, r: .95, c: ['#9A8672', '#8C7966', '#A6937F', '#7F6D5B'], w: [.35, .7, .9] },
  xisto: { nome: 'xisto', e: 5.2, a: 6.5, o: .2, b: .5, v: 0, f: 0, l: .15, t: .55, n: 0, r: .35, c: ['#66707E', '#8C96A4', '#505965', '#C3CAD3'], w: [.42, .74, .92] },
  corneana: { nome: 'argilito cozido', e: 24, a: 1, o: 0, b: 0, v: 0, f: 0, l: .1, t: .05, n: 0, r: .8, c: ['#5F564F', '#544C46', '#6B6159', '#453E39'], w: [.35, .7, .9] },
  gnaisse: { nome: 'gnaisse', e: 3.8, a: 3, o: .3, b: .25, v: 0, f: 0, l: 0, t: .4, n: .62, r: .42, c: ['#EFE6DB', '#E1BCA6', '#A9A4A6', '#322E38'], w: [.34, .52, .64] },
  calcario: { nome: 'calcário', e: 20, a: 1, o: 0, b: .06, v: 0, f: .3, l: .22, t: 0, n: 0, r: .92, c: ['#E8DEC4', '#DDD0B0', '#F1E9D6', '#CDBD97'], w: [.4, .75, .94] },
  marmore: { nome: 'mármore', e: 4.6, a: 1, o: 0, b: .1, v: .9, f: 0, l: 0, t: .3, n: 0, r: .22, c: ['#F6F5F3', '#ECEBEA', '#FFFFFF', '#E2E2E4'], w: [.35, .7, .92] },
  arenito: { nome: 'arenito', e: 11, a: 1, o: 0, b: .55, v: 0, f: 0, l: .3, t: .12, n: 0, r: .85, c: ['#DBA863', '#CB924E', '#EAC387', '#B9803F'], w: [.4, .7, .92] },
  quartzito: { nome: 'quartzito', e: 5.4, a: 1, o: 0, b: .22, v: 0, f: 0, l: 0, t: .5, n: 0, r: .25, c: ['#EBE3DA', '#DACFC4', '#F8F3EC', '#CDBFB1'], w: [.35, .7, .92] },
};
const CAMPOS = ['e', 'a', 'o', 'b', 'v', 'f', 'l', 't', 'n', 'r'];

const GLSL = `varying vec3 vO; uniform float uE[2],uA[2],uO[2],uB[2],uV[2],uF[2],uL[2],uTi[2],uN[2],uR[2]; uniform vec3 uC[8],uW[2]; uniform float uMis,uG,uQ,uT;
vec3 gId=vec3(.5); float gM=0.,gR=.5,gTi=0.,gL=0.;
vec3 h33(vec3 p){ p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))); return fract(sin(p)*43758.5453); }
float h13(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453); }
float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 rocha(vec3 p){
  int s = vn(p*2.1+5.)*.72+vn(p*5.3)*.28 < uMis ? 1 : 0; vec3 q=p; q.y+=uO[s]*(vn(p*vec3(1.5,.7,1.5)+3.)-.5)*1.6;
  vec3 x=q*uE[s]*vec3(1.,uA[s],1.)+17., i=floor(x), f=fract(x), id=i; float f1=9.,f2=9.;
  for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)for(int c=-1;c<=1;c++){ vec3 g=vec3(float(a),float(b),float(c)); vec3 d=g+h33(i+g)-f; float D=dot(d,d); if(D<f1){f2=f1;f1=D;id=i+g;} else if(D<f2) f2=D; }
  f1=sqrt(f1); f2=sqrt(f2); float b=f1/(f1+f2); vec3 r=h33(id+7.3); float k=clamp(r.x+uN[s]*sin(q.y*8.5+vn(q*2.)*3.)*.8,0.,.999); int o=s*4;
  vec3 c = k<uW[s].x ? uC[o] : k<uW[s].y ? uC[o+1] : k<uW[s].z ? uC[o+2] : uC[o+3]; c*=.9+.2*r.y;
  c*=1.-uB[s]*smoothstep(.41,.5,b); c*=1.+uL[s]*(vn(vec3(q.x*1.3,q.y*15.,q.z*1.3))-.5); float v=abs(vn(q*1.25+vn(q*2.7)*1.3)-.5); c=mix(c,vec3(.36,.39,.45),uV[s]*smoothstep(.055,.0,v)*.8);
  c*=1.-uF[s]*smoothstep(.655,.72,vn(p*6.5)*.62+vn(p*13.)*.38)*.72; gId=r; gR=uR[s]; gTi=uTi[s]; float g=uG*.6; gM=uG>.995?0.:smoothstep(g-.05,g+.005,b);
  gL=.35+.65*vn(vec3(p.x*2.2,p.y*2.2-uT*.22,p.z*2.2)+vn(p*4.+uT*.12)); return mix(c,vec3(.16,.03,.01),gM); }
`;

/** Material de rocha (tipo: nome em TIPOS ou uma receita igual às de lá). .poe(tipo, P, ms) transforma-o aos bocados; .cresce(k): 0 é magma, 1 é tudo cristal; .calor(k): brilho; .anda(t) mexe o magma. */
export function matRocha(tipo = 'granito') {
  const U = Object.fromEntries([['uE', 'e'], ['uA', 'a'], ['uO', 'o'], ['uB', 'b'], ['uV', 'v'], ['uF', 'f'], ['uL', 'l'], ['uTi', 't'], ['uN', 'n'], ['uR', 'r']].map(([k, c]) => [k, { value: [TIPOS[tipo][c], TIPOS[tipo][c]] }])), LETRA = Object.fromEntries(CAMPOS.map((c, i) => [c, ['uE', 'uA', 'uO', 'uB', 'uV', 'uF', 'uL', 'uTi', 'uN', 'uR'][i]]));
  Object.assign(U, { uC: { value: Array.from({ length: 8 }, () => new T.Color()) }, uW: { value: [new T.Vector3(), new T.Vector3()] }, uMis: { value: -1 }, uG: { value: 1 }, uQ: { value: 0 }, uT: { value: 0 } });
  const m = new T.MeshPhysicalMaterial({ roughness: .5, clearcoat: .15, clearcoatRoughness: .4, envMapIntensity: .8 }); let vez = 0;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position;');
    s.fragmentShader = GLSL + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = rocha(vO);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(gR + (gId.z - .5) * gTi * .5, .08, 1.);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + (gId - .5) * gTi * .7 * (1. - gM));').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += mix(vec3(.5, .025, .0), vec3(1., .4, .035), smoothstep(.45, .85, gL)) * gM * (.18 + .92 * uQ) + vec3(.8, .1, .02) * (1. - gM) * uQ * uQ * .55 * (.6 + .4 * gL);');
  };
  const carrega = (i, t) => { const d = TIPOS[t] || t; for (const c of CAMPOS) U[LETRA[c]].value[i] = d[c]; d.c.forEach((c, j) => U.uC.value[i * 4 + j].set(c)); U.uW.value[i].set(...d.w); };
  carrega(0, tipo); carrega(1, tipo); m.tipo = tipo;
  m.poe = (t, P, ms = 0) => { const eu = ++vez; if (t === m.tipo && ms) return Promise.resolve(); m.tipo = t; if (!ms) { carrega(0, t); carrega(1, t); U.uMis.value = -1; return Promise.resolve(); } if (U.uMis.value > .5) for (const c of CAMPOS) U[LETRA[c]].value[0] = U[LETRA[c]].value[1]; carrega(1, t); return P.anima(ms, k => { if (eu === vez) U.uMis.value = k * 1.05; }, 'linear').then(() => { if (eu === vez) { carrega(0, t); U.uMis.value = -1; } }); };
  m.cresce = k => { U.uG.value = k; }; m.calor = k => { U.uQ.value = k; }; m.anda = t => { U.uT.value = t; }; return m;
}

/** Forma de grão que vai de lascas com bicos (k = 0) a calhau redondo (k = 1). Usa-se em InstancedMesh: .molda(k). */
export function grao(n = 3) {
  const g = new T.IcosahedronGeometry(1, n), p = g.attributes.position, L = p.count, red = p.array.slice(), ang = new Float32Array(L * 3), v = new T.Vector3(), PL = [[1, .3, .2, .74], [-.8, .7, .1, .7], [.1, 1, -.5, .66], [-.2, -1, .4, .72], [.3, .2, 1, .7], [-.5, -.1, -1, .68], [.7, -.7, .5, .8], [-.9, -.5, .5, .78], [.5, .6, -.9, .8], [-.3, .5, .9, .84]].map(([x, y, z, d]) => [new T.Vector3(x, y, z).normalize(), d]);
  for (let i = 0; i < L; i++) { v.fromArray(red, i * 3); let r = 1.16; for (const [q, d] of PL) { const c = v.dot(q); if (c > .02) r = Math.min(r, d / c); } ang[i * 3] = v.x * r; ang[i * 3 + 1] = v.y * r; ang[i * 3 + 2] = v.z * r; red[i * 3] *= 1; red[i * 3 + 1] *= .82; red[i * 3 + 2] *= .92; }
  let ant = -1; g.molda = k => { k = Math.round(k * 50) / 50; if (k === ant) return g; ant = k; for (let i = 0; i < L * 3; i++) p.array[i] = ang[i] + (red[i] - ang[i]) * k; p.needsUpdate = true; g.computeVertexNormals(); return g; }; return g.molda(0);
}
