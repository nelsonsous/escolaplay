// Gera lib/three.js (Three.js só com o que a app usa) e app/tres/letras3d.js (letras e números em 3D).
// Uso: node ferramentas/lib.mjs <pasta com three e esbuild> <grandstander.ttf>
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [NM, TTF] = process.argv.slice(2); if (!NM || !TTF) { console.log('Uso: node ferramentas/lib.mjs <node_modules> <fonte.ttf>'); process.exit(1); }
const R = path.resolve(import.meta.dirname, '..'), imp = p => import(pathToFileURL(path.join(NM, p)).href), { build } = await imp('esbuild/lib/main.js');
const N = `WebGLRenderer PMREMGenerator Scene Group Object3D Mesh InstancedMesh SkinnedMesh Points Line LineSegments LineLoop Sprite SpriteMaterial
 PerspectiveCamera OrthographicCamera DirectionalLight HemisphereLight AmbientLight PointLight SpotLight Fog
 BufferGeometry BufferAttribute InstancedBufferAttribute Float32BufferAttribute BoxGeometry SphereGeometry CylinderGeometry ConeGeometry TorusGeometry CapsuleGeometry PlaneGeometry CircleGeometry RingGeometry LatheGeometry ExtrudeGeometry ShapeGeometry TubeGeometry IcosahedronGeometry EdgesGeometry
 MeshBasicMaterial MeshStandardMaterial MeshPhysicalMaterial MeshLambertMaterial MeshNormalMaterial MeshDepthMaterial ShaderMaterial RawShaderMaterial PointsMaterial LineBasicMaterial LineDashedMaterial ShadowMaterial
 Vector2 Vector3 Vector4 Matrix3 Matrix4 Quaternion Euler Color Box3 Sphere Plane Ray Raycaster Spherical MathUtils Frustum
 Shape Path CatmullRomCurve3 QuadraticBezierCurve3 CubicBezierCurve3 LineCurve3 EllipseCurve Curve
 Texture CanvasTexture DataTexture TextureLoader CubeTexture WebGLRenderTarget
 SRGBColorSpace LinearSRGBColorSpace NoColorSpace NeutralToneMapping ACESFilmicToneMapping AgXToneMapping NoToneMapping PCFShadowMap VSMShadowMap
 FrontSide BackSide DoubleSide AdditiveBlending NormalBlending MultiplyBlending RepeatWrapping ClampToEdgeWrapping MirroredRepeatWrapping LinearFilter NearestFilter LinearMipmapLinearFilter RGBAFormat RedFormat UnsignedByteType HalfFloatType FloatType DynamicDrawUsage`.split(/\s+/).filter(Boolean);
await build({
  stdin: { contents: `export { ${N.join(', ')} } from 'three';\nexport { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';\nexport { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';\nexport { mergeGeometries, mergeVertices, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';\nexport { Font } from 'three/examples/jsm/loaders/FontLoader.js';\nexport { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';`, resolveDir: path.dirname(NM), loader: 'js' },
  bundle: true, format: 'esm', minify: true, target: 'safari16', outfile: path.join(R, 'lib/three.js'), legalComments: 'none', banner: { js: '/* Three.js (MIT, threejs.org), só com o que o EscolaPlay usa. Gerado por ferramentas/lib.mjs */' }, logLevel: 'warning',
});
console.log('lib/three.js', (fs.statSync(path.join(R, 'lib/three.js')).size / 1024).toFixed(0), 'KB');
// letras: só os sinais necessários, com as coordenadas arredondadas
const ot = await imp('opentype.js/dist/opentype.mjs').then(m => m.default?.parse ? m.default : m), b = fs.readFileSync(TTF), F = ot.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), K = 1000 / F.unitsPerEm, n = x => Math.round(x * K);
const S = '0123456789+-−×÷=<>%,.?!x²³°/·ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzáàâãéêíóôõúçÁÉÓÇ ', G = {}, falta = [];
for (const c of S) {
  const g = F.charToGlyph(c); if (!g?.index) { falta.push(c); continue; } let o = '';
  for (const k of g.path.commands) o += k.type === 'M' ? `m ${n(k.x)} ${n(k.y)} ` : k.type === 'L' ? `l ${n(k.x)} ${n(k.y)} ` : k.type === 'Q' ? `q ${n(k.x)} ${n(k.y)} ${n(k.x1)} ${n(k.y1)} ` : k.type === 'C' ? `b ${n(k.x)} ${n(k.y)} ${n(k.x1)} ${n(k.y1)} ${n(k.x2)} ${n(k.y2)} ` : '';
  G[c] = { ha: n(g.advanceWidth), o: o.trim() || undefined };
}
fs.writeFileSync(path.join(R, 'app/tres/letras3d.js'), '// Letras Grandstander (SIL OFL) para o 3D. Gerado por ferramentas/lib.mjs\nexport default ' + JSON.stringify({ glyphs: G, resolution: 1000, boundingBox: { yMin: n(F.descender), yMax: n(F.ascender) }, underlineThickness: 50, familyName: 'Grandstander', ascender: n(F.ascender), descender: n(F.descender) }) + ';\n');
console.log('letras3d.js', (fs.statSync(path.join(R, 'app/tres/letras3d.js')).size / 1024).toFixed(0), 'KB', falta.length ? 'faltam: ' + falta.join(' ') : '');
