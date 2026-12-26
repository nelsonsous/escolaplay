// Mundo do ecrã inicial: a ilha do Pip (3.º ano) e os planetas (7.º ano). A luz vem cozida do estúdio (media/mundos/<ano>.bin), por isso pesa pouco no telemóvel.
import { T, motor, encosta, corre, para, canvas } from './motor.js';
import { h, limita, calmo, escolhe } from '../nucleo/util.js';
import { porDisciplina } from '../nucleo/aprender.js';
import { som } from '../nucleo/som.js';
import { ic } from '../ui/base.js';

const G = Math.PI / 180, SOL = new T.Vector3(-.45, .8, .5).normalize(), suave = k => k * k * (3 - 2 * k), RUIDO = `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float rd(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;

/** Material das peças: cor já iluminada em cada vértice + reflexo de vinil calculado aqui. viva: sem luz cozida (peças feitas na app). */
function tinta({ viva = false, ceu = '#CFEFFF', cor = '#FFFFFF' } = {}) {
  return new T.ShaderMaterial({ uniforms: { uSol: { value: SOL }, uCeu: { value: new T.Color(ceu).convertLinearToSRGB() }, uCor: { value: new T.Color(cor).convertLinearToSRGB() }, uReal: { value: 0 } },
    vertexShader: `${viva ? '' : 'attribute vec3 cor;attribute float bri;'}varying vec3 vC,vN,vP;varying float vB;void main(){vec4 w=modelMatrix*${viva ? '' : ''}vec4(position,1.);vec3 n=normal;\n#ifdef USE_INSTANCING\nw=modelMatrix*instanceMatrix*vec4(position,1.);n=mat3(instanceMatrix)*normal;\n#endif\nvP=w.xyz;vN=mat3(modelMatrix)*n;${viva ? 'vC=vec3(1.);vB=.7;' : 'vC=cor;vB=bri;'}gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform vec3 uSol,uCeu,uCor;uniform float uReal;varying vec3 vC,vN,vP;varying float vB;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);float r=max(dot(reflect(-v,n),uSol),0.),s=pow(r,70.)*.6+pow(r,10.)*.1,f=pow(1.-max(dot(n,v),0.),4.);vec3 c=vC*uCor;${viva ? 'c*=.74+.3*max(dot(n,uSol),0.)+.1*n.y;' : ''}c+=vB*(s+f*.3*uCeu)+uReal*(.12+.25*f);gl_FragColor=vec4(c,1.);}` });
}

/** Lê o ficheiro do mundo: um THREE.Mesh por nó. */
export async function carrega(ano, f = `media/mundos/${ano}.bin`) {
  const r = await fetch(f); if (!r.ok) throw new Error('mundo ' + r.status); const b = await new Response(r.body.pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(), dv = new DataView(b), nj = dv.getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, nj))), N = {}, m = tinta(ano === 7 ? { ceu: '#8C9BFF' } : {}); let p = 4 + nj;
  const le = (C, n) => { const a = new C(b.slice(p, p + n * C.BYTES_PER_ELEMENT)); p += n * C.BYTES_PER_ELEMENT; return a; }, col = (a, n, S, f) => { const o = new S(n * 3); for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) o[i * 3 + k] = f(a[k * n + i], k); return o; };
  for (const o of J.nos) {
    const n = o.v, dq = le(Uint16Array, n * 3), pos = new Float32Array(n * 3); for (let k = 0; k < 3; k++) { let ac = 0; const e = (o.max[k] - o.min[k]) / 65535; for (let i = 0; i < n; i++) { ac = ac + dq[k * n + i] & 65535; pos[i * 3 + k] = o.min[k] + ac * e; } }
    const nor = col(le(Int8Array, n * 3), n, Int8Array, x => x), cor = col(le(Uint8Array, n * 3), n, Uint8Array, x => x), bri = le(Uint8Array, n), di = le(o.b === 4 ? Uint32Array : Uint16Array, o.i), idx = new di.constructor(o.i); let ac = 0; for (let i = 0; i < o.i; i++) idx[i] = ac = ac + di[i] & (o.b === 4 ? -1 : 65535);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3, true)); g.setAttribute('cor', new T.BufferAttribute(cor, 3, true)); g.setAttribute('bri', new T.BufferAttribute(bri, 1, true)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeBoundingSphere();
    const M = new T.Mesh(g, m); M.position.fromArray(o.piv); M.name = o.n; M._p0 = M.position.clone(); M._pai = o.pai; N[o.n] = M;
  }
  for (const M of Object.values(N)) if (M._pai && N[M._pai]) { M.position.sub(N[M._pai]._p0); M._p0 = M.position.clone(); N[M._pai].add(M); } return { J, N };
}
/** Mancha de sombra por baixo do que se mexe. */
function sombra(l, p, f = .32) { const m = new T.Mesh(new T.PlaneGeometry(l, p).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { uF: { value: f } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uF;varying vec2 u;void main(){float d=dot(u,u);gl_FragColor=vec4(.05,.12,.2,uF*smoothstep(1.,.1,d));}' })); m.renderOrder = 1; return m; }
/** Pontos macios: névoa, repuxo e rasto. */
const fumo = (n, tam) => { const g = new T.BufferGeometry(), p = new Float32Array(n * 3), a = new Float32Array(n); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('al', new T.BufferAttribute(a, 1)); const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTam: { value: tam }, uH: { value: 1 } }, vertexShader: 'attribute float al;uniform float uTam,uH;varying float vA;void main(){vA=al;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=uTam*uH/-v.z*(.6+.6*al);}', fragmentShader: 'varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,1.,1.,vA*smoothstep(.5,.2,d));}' })); m.frustumCulled = false; return m; };
/** Estrelas ganhas numa disciplina, a rodar em anel. */
const formaE = () => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .5 : 1; s[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); } const g = new T.ExtrudeGeometry(s, { depth: .22, bevelEnabled: true, bevelSize: .14, bevelThickness: .14, bevelSegments: 2, curveSegments: 1 }); g.center(); g.computeVertexNormals(); return g; };
let GE = null; function anelEstrelas(n, raio, tam) { GE ||= formaE(); const k = Math.min(n, 14), m = new T.InstancedMesh(GE, tinta({ viva: true, cor: '#FFC928', ceu: '#FFF3C4' }), k), M = new T.Matrix4(), q = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3(tam, tam, tam), p = new T.Vector3(); m.frustumCulled = false; m.anda = t => { for (let i = 0; i < k; i++) { const a = i / k * Math.PI * 2 + t * .5; p.set(raio * Math.cos(a), Math.sin(t * 1.4 + i * 1.7) * .03, raio * Math.sin(a)); m.setMatrixAt(i, M.compose(p, q.setFromEuler(E.set(0, .7 * Math.sin(t * 1.3 + i * 1.3), .25 * Math.sin(t + i))), S)); } m.instanceMatrix.needsUpdate = true; }; m.anda(0); return m; }

// ————————————————— ilha —————————————————
function ilha({ J, N }, cena) {
  const U = { uT: { value: 0 }, uC: { value: null }, uF: { value: [new T.Vector4(0, 0, 1, 0), new T.Vector4(0, 0, 1, 0)] } }, R = J.costa, tx = new T.DataTexture(new Uint8Array(R.flatMap(r => { const v = Math.round(r / 8 * 65535); return [v >> 8, v & 255, 0, 255]; })), R.length, 1); tx.magFilter = tx.minFilter = T.NearestFilter; tx.needsUpdate = true; U.uC.value = tx;
  const mar = new T.Mesh(new T.PlaneGeometry(160, 160).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}', fragmentShader: `uniform float uT;uniform sampler2D uC;uniform vec4 uF[2];varying vec3 vP;${RUIDO}
float R(float i){vec4 t=texture2D(uC,vec2((mod(i,${R.length}.)+.5)/${R.length}.,.5));return (t.r*65280.+t.g*255.)/65535.*8.;}
void main(){vec2 p=vP.xz;float a=atan(-p.y,p.x)/6.2831853*${R.length}.,i=floor(a),d=length(p)-mix(R(i),R(i+1.),a-i);float w=rd(p*1.7+uT*.22)*.6+rd(p*3.9-uT*.17)*.4;d+=(w-.5)*.16;
vec3 c=mix(vec3(.62,.96,.9),vec3(.24,.81,.86),smoothstep(-.05,.7,d));c=mix(c,vec3(.12,.69,.8),smoothstep(.5,2.6,d));c=mix(c,vec3(.06,.52,.69),smoothstep(2.,9.,length(p-vec2(0.,-1.))-3.6));
float o=smoothstep(.045,.0,abs(d-.07-.05*sin(uT*.9+w*3.)))*.95;float q=fract(uT*.11+w*.12),e=smoothstep(.05,.0,abs(d-.95+q*.8))*smoothstep(0.,.25,q)*smoothstep(1.,.6,q)*.55;
for(int k=0;k<2;k++){vec4 f=uF[k];float l=length((p-f.xy)*vec2(1.,1.25))-f.z;float z=fract(uT*.45+float(k)*.4);e=max(e,f.w*(smoothstep(.05,.0,abs(l-.03))*.8+smoothstep(.04,.0,abs(l-z*.55))*(1.-z)*.55));}
float l=p.y*3.4+rd(p*vec2(.8,.35)+3.)*7.-uT*.3,cr=smoothstep(.955,1.,sin(l))*smoothstep(.6,.78,rd(p*vec2(.55,1.5)+vec2(uT*.05,9.)))*.42*smoothstep(1.3,2.6,d);gl_FragColor=vec4(mix(c,vec3(1.),clamp(max(max(o,e),cr),0.,1.)),1.);}` })); cena.add(mar);
  // cascata e rio
  const A = J.agua, C = new T.CatmullRomCurve3(A.map(p => new T.Vector3(p[0], p[1] + .015, p[2])), false, 'centripetal'), n = 90, pos = [], uv = [], ix = []; let L = 0, ant = null; for (let i = 0; i <= n; i++) { const t = i / n, p = C.getPoint(t), tg = C.getTangent(t), la = new T.Vector3(-tg.z, 0, tg.x), k = t * (A.length - 1), a = A[Math.floor(k)], b = A[Math.min(A.length - 1, Math.floor(k) + 1)], w = (a[3] + (b[3] - a[3]) * (k % 1)) / 2; if (la.length() < .2) la.set(1, 0, 0); la.normalize(); if (ant) L += p.distanceTo(ant); ant = p; const inc = Math.abs(tg.y); for (const s of [-1, 1]) { pos.push(p.x + la.x * w * s, p.y, p.z + la.z * w * s); uv.push(s, L, inc); } if (i) { const q = i * 2; ix.push(q - 2, q - 1, q, q, q - 1, q + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('u3', new T.Float32BufferAttribute(uv, 3)); g.setIndex(ix); const rio = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uT: U.uT }, vertexShader: 'attribute vec3 u3;varying vec3 u;void main(){u=u3;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uT;varying vec3 u;${RUIDO}void main(){float k=smoothstep(.25,.7,u.z),v=mix(.55,1.7,k),a=rd(vec2(u.x*3.2,u.y*3.-uT*v*3.)),b=rd(vec2(u.x*7.,u.y*mix(7.,2.4,k)-uT*v*4.6));vec3 c=mix(vec3(.24,.8,.88),vec3(.55,.92,.97),a*.7);float e=smoothstep(.62,.74,b*.65+a*.35);e=max(e,smoothstep(.78,.98,abs(u.x)+.18*(b-.5)));e=mix(e*.75,max(e,.35+.65*smoothstep(.35,.7,b)),k);gl_FragColor=vec4(mix(c,vec3(1.),e),1.);}` })); cena.add(rio);
  // névoa na base da cascata e repuxo da baleia
  const pe = A[8], nev = fumo(14, .3), rep = fumo(16, .16), { pip, braco, autocarro: bus, barco, baleia } = N, [px, py, pz, ex, ez] = J.estrada; Object.values(N).forEach(m => m.parent || cena.add(m)); cena.add(nev, rep); const sb = sombra(1.15, .72, .4), sp = sombra(1.15, 1.0, .0); cena.add(sb); let salto = 0, vira = 0, prox = 3;
  const dentes = barco && [barco._p0, baleia._p0];
  return {
    cabe: [9.5, 7.7], foco: [0, .35, .2], el: 38, sitios: Object.fromEntries(Object.entries(J.sitios).map(([k, v]) => [k, { p: new T.Vector3(...v), r: k === 'em' ? 1.7 : 1.15, baixo: k === 'em' ? 1.7 : 1.1 }])), pip: { p: () => pip.position.clone().add(new T.Vector3(0, .62, 0)), r: .75 }, saltaPip() { salto = 1; },
    anda(dt, t, H) {
      U.uT.value = t; nev.material.uniforms.uH.value = rep.material.uniforms.uH.value = H;
      const a = t * .16 - .6, c = Math.cos(a), s = Math.sin(a); bus.position.set(px + ex * c, py + .008 * Math.abs(Math.sin(t * 7)), pz - ez * s); bus.rotation.y = Math.atan2(ez * c, -ex * s) - Math.PI / 2; sb.position.set(bus.position.x + .06, py + .012, bus.position.z + .03); sb.rotation.y = bus.rotation.y + Math.PI / 2;
      prox -= dt; if (prox < 0) { prox = 6 + Math.random() * 5; Math.random() < .6 ? salto = Math.max(salto, .7) : vira = 1; } salto = Math.max(0, salto - dt * 1.35); vira = Math.max(0, vira - dt * .7); const k = 1 - salto, j = salto > 0 ? Math.abs(Math.sin(k * Math.PI * 2)) * salto : 0, re = Math.sin(t * 2.1) * .012; pip.position.y = pip._p0.y + j * .55; const am = salto > 0 ? .16 * Math.cos(k * Math.PI * 4) * salto : 0; pip.scale.set(1 + am * .6 - re, 1 - am + re, 1 + am * .6 - re); pip.rotation.y = Math.sin(t * .7) * .1 + suave(vira) * Math.PI * 2; if (braco) braco.rotation.z = Math.sin(t * (salto > 0 ? 13 : 5.5)) * .22 - .1;
      const [b0, w0] = dentes, tb = t * .22; barco.position.set(b0.x + .5 * Math.sin(tb), -.02 + .035 * Math.sin(t * 1.25), b0.z + .22 * Math.sin(tb * 2)); barco.rotation.set(.05 * Math.sin(t * 1.1), .35 * Math.cos(tb), .05 * Math.sin(t * .9 + 1), 'YXZ'); U.uF.value[0].set(barco.position.x, barco.position.z, .44, .8);
      const q = t % 15 / 15, on = q < .45 ? Math.sin(q / .45 * Math.PI) : 0, y = -.95 + Math.min(1, on * 1.7) * .92; baleia.visible = on > .02; baleia.position.set(w0.x - q * 1.1, y + .03 * Math.sin(t * 1.6), w0.z); baleia.rotation.z = (q < .45 ? Math.cos(q / .45 * Math.PI) : 0) * -.28; U.uF.value[1].set(baleia.position.x, w0.z, .5, limita((y + .45) * 2.4, 0, 1));
      for (let i = 1; i <= 3; i++) { const n = N['nuvem' + i]; n.position.x = n._p0.x + Math.sin(t * .05 * (1 + i * .23) + i * 2) * .9; n.position.y = n._p0.y + Math.sin(t * .4 + i) * .06; }
      const pn = nev.geometry.attributes, pr = rep.geometry.attributes; for (let i = 0; i < 14; i++) { const u = (t * .35 + i / 14 * 1.0) % 1, z = i * 2.4; pn.position.setXYZ(i, pe[0] + Math.cos(z) * (.12 + u * .3), pe[1] + .03 + u * .34, pe[2] + .05 + Math.sin(z) * (.08 + u * .2)); pn.al.setX(i, .5 * Math.sin(Math.PI * u)); } const f = on > .8 ? (on - .8) * 5 : 0; for (let i = 0; i < 16; i++) { const u = (t * 1.1 + i / 16) % 1, z = i * 2.4; pr.position.setXYZ(i, baleia.position.x - .12 + Math.cos(z) * u * .3, y + .5 + u * .75 - u * u * .45, w0.z + Math.sin(z) * u * .22); pr.al.setX(i, f * (1 - u) * .9); } pn.position.needsUpdate = pn.al.needsUpdate = pr.position.needsUpdate = pr.al.needsUpdate = true;
    },
  };
}

// ————————————————— planetas —————————————————
const CEU = [ // constelações visíveis de Portugal: [x, y, tamanho] em graus, e que estrelas se ligam
  { c: [.2, .9], e: 1.5, s: [[12.3, 6.75, 1], [12.6, 1.4, 1], [5.2, -1.3, 1], [2.15, 2, .8], [-3.4, .96, 1], [-7.7, -.1, 1], [-11.2, -5.7, 1]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]] }, // Ursa Maior
  { c: [.86, .55], e: 1.3, s: [[6.4, -.9, 1], [2.4, -3.5, 1], [.41, .7, 1], [-3.2, .2, .9], [-6.8, 3.7, .8]], l: [[0, 1], [1, 2], [2, 3], [3, 4]] }, // Cassiopeia
  { c: [.1, .3], e: 1, s: [[-4.8, 7.4, 1.2], [2.7, 6.35, 1], [1, -.3, .9], [0, -1.2, .9], [-1.2, -1.94, .9], [-2.9, -9.67, 1], [5.4, -8.2, 1.3]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [4, 5], [2, 6], [5, 6]] }]; // Oríon
function planetas({ N }, cena) {
  const ORD = ['mat', 'cn', 'fq', 'geo', 'hist', 'port', 'ing', 'fr'], ANEL = { mat: [1.86, .5], fq: [1.24, -.35], cn: [1.3, .35] }, P = ORD.map((id, i) => { const g = new T.Group(), m = N['p-' + id]; m.position.set(0, 0, 0); g.add(m); cena.add(g); return { id, g, f: i * 1.7, b: new T.Vector3(), giro: 1 }; }), de = Object.fromEntries(P.map(p => [p.id, p]));
  // céu pintado uma vez por formato de ecrã
  const tela = document.createElement('canvas'), x = tela.getContext('2d'), tex = new T.CanvasTexture(tela); tex.colorSpace = T.SRGBColorSpace; let feito = 0;
  function pinta(a) {
    if (Math.abs(a - feito) < .04) return; feito = a; const H = 900, L = tela.width = Math.round(H * a); tela.height = H; tex.dispose(); const g = x.createLinearGradient(0, 0, L * .3, H); g.addColorStop(0, '#0B1230'); g.addColorStop(.5, '#1B2558'); g.addColorStop(1, '#2A2468'); x.fillStyle = g; x.fillRect(0, 0, L, H);
    for (const [px, py, r, c] of [[.15, .75, .62, '104,82,214,.42'], [.9, .25, .55, '36,120,196,.42'], [.55, .5, .5, '196,84,170,.2'], [.95, .95, .5, '34,160,170,.24'], [.3, .15, .4, '90,70,200,.25']]) { const q = x.createRadialGradient(px * L, py * H, 0, px * L, py * H, r * H); q.addColorStop(0, `rgba(${c})`); q.addColorStop(1, `rgba(${c.replace(/[^,]*$/, '0')})`); x.fillStyle = q; x.fillRect(0, 0, L, H); }
    let n = 7; const al = () => (n = n * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 260 * a; i++) { x.fillStyle = `rgba(${al() < .3 ? '255,226,190' : '214,226,255'},${.2 + .5 * al()})`; x.beginPath(); x.arc(al() * L, al() * H, .5 + 1.1 * al() ** 3, 0, 7); x.fill(); }
    for (const k of CEU) { const e = H / 100 * k.e, p = k.s.map(([u, v, r]) => [k.c[0] * L + u * e, (1 - k.c[1]) * H - v * e, r]); x.strokeStyle = 'rgba(170,190,255,.16)'; x.lineWidth = 1.4; x.beginPath(); for (const [i, j] of k.l) { x.moveTo(p[i][0], p[i][1]); x.lineTo(p[j][0], p[j][1]); } x.stroke(); x.fillStyle = 'rgba(225,233,255,.75)'; for (const [u, v, r] of p) { x.beginPath(); x.arc(u, v, 2.1 * r, 0, 7); x.fill(); } }
    tex.needsUpdate = true;
  }
  cena.background = tex;
  // estrelas que piscam e uma cadente de vez em quando
  const ne = 90, pe = new Float32Array(ne * 3), fe = new Float32Array(ne); for (let i = 0; i < ne; i++) { pe.set([(Math.random() - .5) * 44, (Math.random() - .5) * 36, -9 - Math.random() * 14], i * 3); fe[i] = Math.random() * 6.28; } const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(pe, 3)); ge.setAttribute('f', new T.BufferAttribute(fe, 1));
  const UE = { uT: { value: 0 }, uH: { value: 1 } }; cena.add(new T.Points(ge, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: UE, vertexShader: 'attribute float f;uniform float uT,uH;varying float b;void main(){vec4 p=modelViewMatrix*vec4(position,1.);b=.35+.65*pow(.5+.5*sin(uT*(.6+fract(f*3.7))+f*7.),3.);gl_Position=projectionMatrix*p;gl_PointSize=uH*(.1+.12*fract(f*5.3))/-p.z;}', fragmentShader: 'varying float b;void main(){vec2 u=gl_PointCoord*2.-1.;float r=length(u),k=smoothstep(1.,0.,r)*.55+smoothstep(.09,0.,abs(u.x))*smoothstep(1.,.1,abs(u.y))+smoothstep(.09,0.,abs(u.y))*smoothstep(1.,.1,abs(u.x));gl_FragColor=vec4(vec3(.86,.91,1.)*k*b,1.);}' })));
  const cad = new T.Mesh(new T.PlaneGeometry(3.4, .05), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uA: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uA;varying vec2 u;void main(){gl_FragColor=vec4(vec3(1.,.96,.86)*uA*pow(u.x,2.5)*smoothstep(1.,0.,abs(u.y*2.-1.)),1.);}' })); cad.rotation.z = -.5; cena.add(cad);
  // foguetão, chama e rasto
  const fog = N.foguetao; cena.add(fog); fog.position.set(0, 0, 0); fog.scale.setScalar(.82); const lume = (r, a, c) => { const m = new T.Mesh(new T.ConeGeometry(r, a, 14).rotateX(Math.PI).translate(0, -.62 - a / 2, 0), new T.MeshBasicMaterial({ color: c, toneMapped: false })); fog.add(m); return m; }, l1 = lume(.11, .5, '#FF9A2E'), l2 = lume(.06, .3, '#FFF3B8'), nr = 22, ras = fumo(nr, .2); cena.add(ras); const R = Array.from({ length: nr }, () => [new T.Vector3(0, 0, -99), 1]); let ir = 0, tr = 0;
  const alvo = new T.Vector3(), dir = new T.Vector3(), fr = new T.Vector3(), la = new T.Vector3(), M = new T.Matrix4(), onde = (a, v) => v.set((W.cabe[0] / 2 - .9) * Math.sin(a), (W.cabe[1] / 2 - 1.1) * Math.sin(2 * a + .5), 2.5 * Math.cos(3 * a + .4)); let pressa = 0, ar = 1.2, tc = 4;
  const W = {
    cabe: [10, 10], foco: [0, .3, 0], el: 7, fixo: true, sitios: {}, pip: { p: () => fog.position.clone(), r: .8, alto: .9 }, saltaPip() { pressa = 1; },
    disp(a) {
      const F = a < 1.35 ? [[-1, .88], [0, 1.12], [1, .88], [-.5, 0], [.5, 0], [-1, -.88], [0, -1.12], [1, -.88]] : [[-1.5, .5], [-.5, .62], [.5, .5], [1.5, .62], [-1.5, -.62], [-.5, -.5], [.5, -.62], [1.5, -.5]], nx = a < 1.35 ? 2 : 3; let sx = 3.45, sy = a < 1.35 ? 3.1 : 4.1; const larg = () => nx * sx + 3.1, alt = () => (a < 1.35 ? 2.24 : 1.24) * sy + 3.9; if (larg() / alt() < a) sx = Math.min(sx * 1.5, (alt() * a - 3.1) / nx); else sy = Math.min(sy * 1.45, (larg() / a - 3.9) / (a < 1.35 ? 2.24 : 1.24));
      P.forEach((p, i) => p.b.set(F[i][0] * sx, F[i][1] * sy, [-.5, .4, -.2, .5, -.3, .1, -.5, .3][i])); W.cabe = [larg(), alt()];
    },
    toca(k) { const p = de[k]; if (p.giro >= 1) p.giro = 0; },
    anda(dt, t, H) {
      UE.uT.value = t; UE.uH.value = ras.material.uniforms.uH.value = H; pinta(W.a || 1);
      for (const p of P) { p.giro = Math.min(1, p.giro + dt * 1.1); p.g.position.set(p.b.x, p.b.y + .13 * Math.sin(t * .7 + p.f), p.b.z); p.g.rotation.set(.03 * Math.sin(t * .43 + p.f), .2 * Math.sin(t * .37 + p.f) + suave(p.giro) * 6.2832, .06 * Math.sin(t * .5 + p.f * 2)); }
      pressa = Math.max(0, pressa - dt * .4); ar += dt * (.11 + pressa * .5); onde(ar, fog.position); dir.copy(onde(ar + .02, alvo)).sub(fog.position).normalize(); fr.set(0, .1, 1).addScaledVector(dir, -dir.z).normalize(); la.crossVectors(dir, fr); fog.quaternion.setFromRotationMatrix(M.makeBasis(la, dir, fr)); const q = 1 + .22 * Math.sin(t * 31) + .15 * Math.sin(t * 47) + pressa; l1.scale.set(1, q, 1); l2.scale.set(1, q * .9, 1);
      tr -= dt; if (tr < 0) { tr = .09; R[ir][0].copy(fog.position).addScaledVector(dir, -.85); R[ir][1] = 0; ir = (ir + 1) % nr; } const g = ras.geometry.attributes; R.forEach((r, i) => { r[1] = Math.min(1, r[1] + dt / (nr * .09)); g.position.setXYZ(i, r[0].x, r[0].y, r[0].z); g.al.setX(i, .5 * (1 - r[1]) ** 1.5); }); g.position.needsUpdate = g.al.needsUpdate = true;
      tc -= dt; if (tc < 0) { tc = 6 + Math.random() * 7; cad.position.set(-9 + Math.random() * 12, 5 + Math.random() * 4, -8); cad._k = 0; } if (cad._k < 1) { cad._k += dt * 1.3; cad.position.x += dt * 12; cad.position.y -= dt * 6.5; } cad.material.uniforms.uA.value = Math.sin(Math.PI * limita(cad._k ?? 1, 0, 1));
    },
  };
  for (const p of P) { const [r, i] = ANEL[p.id] || [1.32, .38]; W.sitios[p.id] = { p: () => p.g.position.clone().add(new T.Vector3(0, -1.42, 0)), c: () => p.g.position.clone().add(new T.Vector3(0, .35, 0)), r: 1.6, anel: r, tamE: .1, poeAnel(m) { m.rotation.set(.32, 0, i); p.g.add(m); } }; }
  return W;
}

const MUNDO = { 3: ilha, 7: planetas }, CURTO = { cn: 'Ciências' };
const OLA = { 7: ['A luz do Sol demora cerca de 8 minutos a chegar à Terra.', 'Vénus demora mais a rodar sobre si do que a dar a volta ao Sol.', 'A Lua afasta-se de nós quase 4 cm por ano.', 'A Terra não é uma esfera perfeita: é achatada nos polos.', 'O zero nasceu na Índia e chegou à Europa pelos árabes.', 'Vês a Ursa Maior no céu? E a Cassiopeia?'], 3: ['Olá! Por onde começamos?', 'Toca num sítio da ilha!', 'Hoje aprendes uma coisa nova.', 'Eu também gosto de aprender!', 'Já viste a cascata?', 'Errar faz parte. Tenta outra vez!'] };

export async function abreMundo() {
  let ano = 0, W = null, cena = null, cam = null, el = null, tap = null, ets = {}, tam = { w: 1, h: 1 }, az = 0, qaz = 0, el0 = 38, dist = 20, foco = new T.Vector3(), voo = null, t0 = 0, ult = 0, mexe = 0, visto = true, or = null, ouv = [], bal = null; const v = new T.Vector3(), Pr = {};
  /** Enquadra o mundo na parte visível: --mt, --mb e --mr dizem o que o cabeçalho e os painéis tapam (lidos do scroll-padding, que já vem em px). */
  function mede() {
    tam = encosta(el); const cs = getComputedStyle(el), px = k => parseFloat(cs['scrollPadding' + k]) || 0, mt = px('Top'), mb = px('Bottom'), mr = px('Right'), uw = tam.w - mr, uh = tam.h - mt - mb, a = uw / uh, g = Math.tan(13 * G); cam.aspect = tam.w / tam.h; cam.fov = 26; W.a = cam.aspect; W.disp?.(a); const [l, al] = W.cabe;
    el0 = W.el + (W.fixo ? 0 : limita((1.02 / a - 1) * 20, -4, 12)); dist = Math.max(al / 2 / g * tam.h / uh, l / 2 / g * tam.h / uw); cam.setViewOffset(tam.w, tam.h, mr / 2, (mb - mt) / 2, tam.w, tam.h); tam.d = uw; tam.c = mt; tam.solto = cs.position === 'fixed'; for (const x of Object.values(ets)) { x.m = x.e.offsetWidth / 2 + 5; x.n = x.e.offsetHeight / 2 + 4; }
  }
  function quadro(dt, t) {
    t0 = t; mexe = Math.max(0, mexe - dt); ult += dt; if (ult < 1 / 34 && !mexe && !voo) return; const d = Math.min(ult, .1); ult = 0; W.anda(d, t, tam.h * motor().getPixelRatio() * 1.9); az += (qaz - az) * (1 - .002 ** d); if (!Pr.on) qaz *= .25 ** d; let D = dist, a = az + (calmo() ? 0 : Math.sin(t * .13) * 3.5), e = el0; v.copy(foco); if (voo) { voo.k = Math.min(1, voo.k + d / voo.s); const k = suave(voo.k), z = voo.sai ? 1 - k : k; D *= 1 - z * .55; e -= z * 7; v.lerp(voo.p, z); a += z * voo.a; if (voo.k >= 1) { const f = voo.f; voo = null; f?.(); } }
    const E = e * G, A = a * G; cam.position.set(v.x + D * Math.cos(E) * Math.sin(A), v.y + D * Math.sin(E), v.z + D * Math.cos(E) * Math.cos(A)); cam.lookAt(v); motor().render(cena, cam);
    for (const x of Object.values(ets)) { v.copy(typeof x.p === 'function' ? x.p() : x.p).project(cam); x.x = limita((v.x + 1) / 2 * tam.w, x.m || 0, tam.d - (x.m || 0)); x.y = Math.max((1 - v.y) / 2 * tam.h, (tam.c || 0) + (x.n || 0)); x.e.style.transform = `translate(${x.x.toFixed(1)}px,${x.y.toFixed(1)}px) translate(-50%,-50%)`; x.anel?.anda(t); }
    if (bal) { v.copy(W.pip.p()); v.y += W.pip.alto || .75; v.project(cam); bal.style.transform = `translate(${((v.x + 1) / 2 * tam.w).toFixed(1)}px,${((1 - v.y) / 2 * tam.h).toFixed(1)}px) translate(-50%,-100%)`; }
  }
  const ray = new T.Raycaster(), esf = new T.Sphere(); function acha(x, y) { const r = el.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((x - r.left) / tam.w * 2 - 1, 1 - (y - r.top) / tam.h * 2), cam); let m = null, dm = 1e9; const cand = Object.entries(W.sitios).map(([k, s]) => [k, s.c ? s.c() : v.copy(s.p).setY(s.p.y - s.baixo).clone(), s.r]); if (W.pip) cand.push(['pip', W.pip.p(), W.pip.r]); for (const [k, c, R] of cand) { esf.set(c, R); const p = ray.ray.intersectSphere(esf, new T.Vector3()); if (p) { const d = ray.ray.distanceToPoint(c) / R; if (d < dm) { dm = d; m = k; } } } return m; }
  function entra(k) { if (voo) return; const s = W.sitios[k]; if (!s) return; if (calmo()) return tap?.(k); const p = s.c ? s.c() : s.p.clone().setY(s.p.y - s.baixo); W.toca?.(k); voo = { k: 0, s: .5, p, a: limita(p.x * 2.2, -9, 9), f: () => { tap?.(k); voo = { k: .999, s: 9e9, p, a: 0 }; } }; }
  function fala() { if (!OLA[ano] || bal) return; som('pop'); W.saltaPip?.(); bal = h('div.ola', escolhe(OLA[ano])); el.append(bal); setTimeout(() => { bal?.remove(); bal = null; }, 3200); }
  const liga = (o, e, f, q) => { o.addEventListener(e, f, q); ouv.push(() => o.removeEventListener(e, f, q)); };
  function dedos() {
    liga(el, 'pointerdown', e => { Object.assign(Pr, { on: true, x: e.clientX, y: e.clientY, x0: qaz, t: performance.now(), m: false }); mexe = 1.5; });
    liga(el, 'pointermove', e => { if (!Pr.on) return; const dx = e.clientX - Pr.x; if (Math.abs(dx) > 7) Pr.m = true; if (Pr.m) { qaz = limita(Pr.x0 - dx * .16, -26, 26); mexe = 1.5; } });
    liga(el, 'pointerup', e => { if (!Pr.on) return; Pr.on = false; if (Pr.m || performance.now() - Pr.t > 600 || Math.abs(e.clientY - Pr.y) > 10 || e.target.closest('button')) return; const k = acha(e.clientX, e.clientY); if (k === 'pip') fala(); else if (k) entra(k); }); liga(el, 'pointercancel', () => { Pr.on = false; }); liga(el, 'pointerleave', () => { Pr.on = false; });
  }
  function solta() { ouv.forEach(f => f()); ouv = []; or?.disconnect(); for (const x of Object.values(ets)) { x.e.remove(); x.anel?.removeFromParent(); } ets = {}; bal?.remove(); bal = null; para(quadro); }
  const decide = () => visto && el?.isConnected && !document.hidden ? corre(quadro) : para(quadro);
  /** A folha das disciplinas sobe por cima do mundo: quando o tapa todo, o desenho para. Deitado, o mundo está ao lado e vê-se sempre. */
  const repara = () => { const v = tam.solto || el.parentElement.scrollTop < tam.h; if (v !== visto) { visto = v; decide(); } };
  document.addEventListener('visibilitychange', () => el && decide()); addEventListener('palco-perdido', () => { ano = 0; });
  return {
    async mostra(p, onde, onTap) {
      solta(); motor(); if (ano !== p.ano) { const D = await carrega(p.ano); ano = p.ano; cena = new T.Scene(); cam = new T.PerspectiveCamera(26, 1, 1, 120); W = MUNDO[ano](D, cena); }
      el = onde; tap = onTap; foco.set(...W.foco); voo = null; canvas().style.background = ''; if (!el.isConnected) return; const ds = porDisciplina(p);
      for (const d of ds) { const s = W.sitios[d.id]; if (!s) continue; const e = h('button.sitio', { type: 'button', 'aria-label': d.nome, dados: { disc: d.id }, onclick: () => entra(d.id) }, h('span.bola', ic(d.id)), h('b', el.clientWidth < 600 && CURTO[d.id] || d.nome), d.estrelas ? h('small', ic('estrela'), d.estrelas) : null); el.append(e); const x = ets[d.id] = { e, p: s.p }; if (d.estrelas && s.anel) { x.anel = anelEstrelas(d.estrelas, s.anel, s.tamE || .07); s.poeAnel(x.anel); } }
      dedos(); mede(); az = qaz = 0; const chega = !calmo() && !abreMundo._visto; el.classList.toggle('chega', chega); if (chega) { abreMundo._visto = true; voo = { k: 0, s: 1.5, p: foco.clone().add(new T.Vector3(0, 1.4, 0)), a: 14, sai: true }; } quadro(.05, t0 || 1); mexe = 2;
      or = new ResizeObserver(() => { if (el?.isConnected) { mede(); mexe = 1; repara(); } }); or.observe(el); liga(el.parentElement, 'scroll', repara, { passive: true }); visto = null; repara();
    },
    para() { solta(); el = null; },
    get teste() { return { W, cena, cam, quadro: (dt, t) => { ult = 1; quadro(dt, t); }, entra, acha, get ets() { return ets; } }; },
  };
}
