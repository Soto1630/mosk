// Variación de color del piso exterior con ruido Perlin real, en vez de los
// parches dibujados a mano que había antes (que además parpadeaban al girar
// la cámara por ser mallas transparentes superpuestas).
//
// La función de ruido "cnoise" es la clásica de `glsl-noise` (paquete que ya
// viene instalado como dependencia de @react-three/drei) — se copia acá en
// vez de importarse como archivo .glsl porque Metro (el bundler de Expo) no
// trae un loader para esa extensión; el contenido es idéntico al original,
// solo con prefijo `gnd_` para no chocar con nombres del shader de three.js.
//
// Se engancha con `onBeforeCompile` sobre un `meshStandardMaterial` común
// (no un ShaderMaterial aparte) para no perder la iluminación/sombras
// estándar de three.js: `receiveShadow` sigue funcionando igual que antes.
function hexToVec3(hex) {
  const n = parseInt(hex.replace('#', ''), 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  return `vec3(${r.toFixed(4)}, ${g.toFixed(4)}, ${b.toFixed(4)})`
}

const NOISE_GLSL = `
vec4 gnd_mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 gnd_permute(vec4 x) { return gnd_mod289(((x * 34.0) + 1.0) * x); }
vec4 gnd_taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
vec2 gnd_fade(vec2 t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

float gnd_cnoise(vec2 P) {
  vec4 Pi = floor(P.xyxy) + vec4(0.0, 0.0, 1.0, 1.0);
  vec4 Pf = fract(P.xyxy) - vec4(0.0, 0.0, 1.0, 1.0);
  Pi = gnd_mod289(Pi);
  vec4 ix = Pi.xzxz;
  vec4 iy = Pi.yyww;
  vec4 fx = Pf.xzxz;
  vec4 fy = Pf.yyww;
  vec4 i = gnd_permute(gnd_permute(ix) + iy);
  vec4 gx = fract(i * (1.0 / 41.0)) * 2.0 - 1.0;
  vec4 gy = abs(gx) - 0.5;
  vec4 tx = floor(gx + 0.5);
  gx = gx - tx;
  vec2 g00 = vec2(gx.x, gy.x);
  vec2 g10 = vec2(gx.y, gy.y);
  vec2 g01 = vec2(gx.z, gy.z);
  vec2 g11 = vec2(gx.w, gy.w);
  vec4 norm = gnd_taylorInvSqrt(vec4(dot(g00, g00), dot(g01, g01), dot(g10, g10), dot(g11, g11)));
  g00 *= norm.x;
  g01 *= norm.y;
  g10 *= norm.z;
  g11 *= norm.w;
  float n00 = dot(g00, vec2(fx.x, fy.x));
  float n10 = dot(g10, vec2(fx.y, fy.y));
  float n01 = dot(g01, vec2(fx.z, fy.z));
  float n11 = dot(g11, vec2(fx.w, fy.w));
  vec2 fadeXY = gnd_fade(Pf.xy);
  vec2 nX = mix(vec2(n00, n01), vec2(n10, n11), fadeXY.x);
  return 2.3 * mix(nX.x, nX.y, fadeXY.y);
}

// fbm (fractal brownian motion): suma varias "octavas" de ruido a distinta
// escala para que no se vea como una sola onda repetitiva, sino con detalle
// grande y chico a la vez (como manchas de pasto reales).
float gnd_fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * gnd_cnoise(p);
    p *= 2.02;
    a *= 0.5;
  }
  return v;
}
`

// `scale` controla el tamaño de las manchas en unidades de mundo (más chico
// = manchas más grandes). `colorLow`/`colorHigh` son los dos verdes que se
// mezclan según el ruido; `colorFleck` aparece apenas en las zonas de ruido
// más alto, como matas de tierra entre el pasto.
export function createGroundOnBeforeCompile({ colorLow, colorHigh, colorFleck, scale = 0.35 }) {
  const cLow = hexToVec3(colorLow)
  const cHigh = hexToVec3(colorHigh)
  const cFleck = hexToVec3(colorFleck)

  return (shader) => {
    shader.vertexShader =
      'varying vec2 vGroundXZ;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n  vGroundXZ = ( modelMatrix * vec4( transformed, 1.0 ) ).xz;'
      )

    shader.fragmentShader =
      'varying vec2 vGroundXZ;\n' +
      NOISE_GLSL +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          float n1 = gnd_fbm(vGroundXZ * ${scale.toFixed(4)});
          float n2 = gnd_fbm(vGroundXZ * ${(scale * 3.3).toFixed(4)} + 100.0);
          float t = clamp(n1 * 0.5 + 0.5, 0.0, 1.0);
          vec3 groundColor = mix(${cLow}, ${cHigh}, t);
          float fleck = smoothstep(0.74, 0.95, n2 * 0.5 + 0.5);
          groundColor = mix(groundColor, ${cFleck}, fleck * 0.45);
          diffuseColor.rgb = groundColor;
        }`
      )
  }
}
