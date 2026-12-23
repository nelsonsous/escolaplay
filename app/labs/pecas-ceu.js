// Astros para os laboratórios do céu: luz do Sol só de um lado (metade iluminada exata) e Lua com crateras.
import { T } from '../tres/motor.js';

/** Material de astro: a metade virada para o Sol está iluminada, a outra fica na noite. `sol` é o vetor (no mundo) do astro para o Sol. */
export function matAstro({ map, vc = false, noite = .09 } = {}) {
  return new T.ShaderMaterial({
    vertexColors: vc, uniforms: { sol: { value: new T.Vector3(1, 0, 0) }, mapa: { value: map || null }, noite: { value: noite } },
    defines: map ? { COM_MAPA: '' } : {},
    vertexShader: `varying vec3 vN, vG, vV; varying vec2 vUv; varying vec3 vC;
      void main(){ vUv=uv; vC=vec3(1.);
      #ifdef USE_COLOR
      vC=color.rgb;
      #endif
      vec4 w=modelMatrix*vec4(position,1.); vec3 c=(modelMatrix*vec4(0.,0.,0.,1.)).xyz; vG=normalize(w.xyz-c); vN=normalize(mat3(modelMatrix)*normal); vV=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 sol; uniform sampler2D mapa; uniform float noite; varying vec3 vN, vG, vV; varying vec2 vUv; varying vec3 vC;
      void main(){ vec3 base=vC;
      #ifdef COM_MAPA
      base*=texture2D(mapa,vUv).rgb;
      #endif
      float d=dot(normalize(vG),sol), dia=smoothstep(-.035,.07,d), relevo=clamp(.78+.42*dot(normalize(vN),sol),.45,1.12);
      vec3 cor=mix(base*noite+vec3(.004,.006,.02), base*relevo*1.12, dia);
      float borda=pow(1.-abs(dot(normalize(vN),normalize(vV))),3.); cor+=borda*(.05+.16*dia)*vec3(.45,.6,1.);
      gl_FragColor=vec4(cor,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
}

/** Geometria de uma Lua de brinquedo: crateras no relevo e na cor. */
export function geoLua(r = .3, semente = 7, relevo = 1) {
  let s = semente; const al = () => (s = (s * 16807) % 2147483647) / 2147483647, g = new T.SphereGeometry(r, 96, 72), p = g.attributes.position, c = new Float32Array(p.count * 3), v = new T.Vector3(), a = new T.Color('#D5DAE4'), b = new T.Color('#737D92'), k = new T.Color();
  const cr = Array.from({ length: 46 }, (_, i) => [new T.Vector3(al() * 2 - 1, al() * 2 - 1, al() * 2 - 1).normalize(), i < 7 ? .26 + al() * .2 : .08 + al() * .15]);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize(); let h = 0, fundo = 0;
    for (const [q, t] of cr) { const d = v.distanceTo(q) / t; if (d < 1.4) { if (d < 1) { h -= .075 * t * 3 * (1 - d * d); fundo = Math.max(fundo, (1 - d * d) * (.45 + t)); } h += .05 * t * 2.4 * Math.exp(-(((d - 1) / .16) ** 2)); } }
    k.copy(a).lerp(b, Math.min(1, fundo)); c.set([k.r, k.g, k.b], i * 3); v.multiplyScalar(r * (1 + h * relevo)); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}

/** Halo suave (para o Sol). */
export function halo(tam = 2, cor = '255,205,90') {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${cor},.9)`); g.addColorStop(.45, `rgba(${cor},.32)`); g.addColorStop(1, `rgba(${cor},0)`); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.setScalar(tam); return s;
}

/** Céu de estrelas. */
export function estrelas(n = 700) {
  const pts = []; for (let i = 0; i < n; i++) { const v = new T.Vector3().randomDirection().multiplyScalar(45 + Math.random() * 30); pts.push(v.x, v.y, v.z); }
  return new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pts, 3)), new T.PointsMaterial({ color: '#D9DEFF', size: .17 }));
}
