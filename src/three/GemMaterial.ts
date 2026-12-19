import * as THREE from 'three'
import { MeshBVH, MeshBVHUniformStruct, SAH, BVHShaderGLSL } from 'three-mesh-bvh'

/**
 * Physically-motivated gemstone material.
 *
 * Every pixel traces a ray *through* the stone using a BVH of the actual
 * facet geometry: refraction on entry (Snell), total internal reflection off
 * pavilion facets (up to MAX_BOUNCES), refraction on exit, then a lookup in
 * the studio environment. Body colour comes from Beer–Lambert absorption
 * along the path travelled inside the stone, so thick areas saturate and
 * thin areas glow, as in a real coloured gem. A Fresnel-weighted surface
 * reflection and light chromatic dispersion complete the look.
 */
const vertex = /* glsl */ `
  varying vec3 vWorldPosition;
  varying vec3 vWorldNormal;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPosition = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const fragment = /* glsl */ `
  precision highp isampler2D;
  precision highp usampler2D;

  #define MAX_BOUNCES 5

  ${BVHShaderGLSL.common_functions}
  ${BVHShaderGLSL.bvh_struct_definitions}
  ${BVHShaderGLSL.bvh_ray_functions}

  uniform BVH bvh;
  uniform sampler2D envMap;
  uniform float envIntensity;
  uniform float ior;
  uniform float dispersion;
  uniform vec3 color;
  uniform float density;
  uniform float reflectivity;
  uniform mat4 modelMatrixInv;
  uniform mat4 objectMatrix;

  varying vec3 vWorldPosition;
  varying vec3 vWorldNormal;

  #include <common>

  vec3 env(vec3 dir) {
    return textureLod(envMap, equirectUv(normalize(dir)), 0.0).rgb * envIntensity;
  }

  // Trace a refracted ray through the stone; returns the exit direction (world) and path length.
  vec3 traceStone(vec3 rdWorld, vec3 nWorld, float eta, out float travelled) {
    vec3 rd = refract(rdWorld, nWorld, 1.0 / eta);
    vec3 ro = (modelMatrixInv * vec4(vWorldPosition + rd * 0.004, 1.0)).xyz;
    rd = normalize((modelMatrixInv * vec4(rd, 0.0)).xyz);
    travelled = 0.0;
    for (int i = 0; i < MAX_BOUNCES; i++) {
      uvec4 faceIndices = uvec4(0u);
      vec3 faceNormal = vec3(0.0, 0.0, 1.0);
      vec3 barycoord = vec3(0.0);
      float side = 1.0;
      float dist = 0.0;
      bool hit = bvhIntersectFirstHit(bvh, ro, rd, faceIndices, faceNormal, barycoord, side, dist);
      if (!hit) break;
      travelled += dist;
      vec3 hitPos = ro + rd * dist;
      vec3 t = refract(rd, faceNormal, eta);
      if (dot(t, t) > 0.0) { rd = t; break; }
      rd = reflect(rd, faceNormal);
      ro = hitPos + rd * 0.004;
    }
    return normalize((objectMatrix * vec4(rd, 0.0)).xyz);
  }

  void main() {
    vec3 V = normalize(vWorldPosition - cameraPosition);
    vec3 n = normalize(vWorldNormal);
    if (dot(n, V) > 0.0) n = -n;

    float d;
    vec3 dir = traceStone(V, n, ior, d);
    vec3 body = vec3(
      env(dir + vec3(dispersion)).r,
      env(dir).g,
      env(dir - vec3(dispersion)).b
    );

    // Beer–Lambert absorption: colour deepens with distance travelled inside.
    vec3 sigma = -log(clamp(color, vec3(0.002), vec3(1.0))) * density;
    body *= exp(-sigma * d);

    // Fresnel surface reflection (Schlick)
    float f0 = pow((ior - 1.0) / (ior + 1.0), 2.0);
    float cosT = clamp(dot(-V, n), 0.0, 1.0);
    float F = (f0 + (1.0 - f0) * pow(1.0 - cosT, 5.0)) * reflectivity;
    vec3 refl = env(reflect(V, n));

    gl_FragColor = vec4(mix(body, refl, F), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export class GemRefractionMaterial extends THREE.ShaderMaterial {
  constructor() {
    super({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: {
        bvh: { value: new MeshBVHUniformStruct() },
        envMap: { value: null },
        envIntensity: { value: 1 },
        ior: { value: 1.77 },
        dispersion: { value: 0.008 },
        color: { value: new THREE.Color('white') },
        density: { value: 0.7 },
        reflectivity: { value: 0.38 },
        modelMatrixInv: { value: new THREE.Matrix4() },
        objectMatrix: { value: new THREE.Matrix4() },
      },
    })
  }
}

const bvhCache = new WeakMap<THREE.BufferGeometry, MeshBVHUniformStruct>()

/** Builds (once per geometry) the GPU BVH used for in-shader ray tracing. */
export function getBVHUniform(geometry: THREE.BufferGeometry) {
  let s = bvhCache.get(geometry)
  if (!s) {
    s = new MeshBVHUniformStruct()
    s.updateFrom(new MeshBVH(geometry.clone(), { strategy: SAH }))
    bvhCache.set(geometry, s)
  }
  return s
}
