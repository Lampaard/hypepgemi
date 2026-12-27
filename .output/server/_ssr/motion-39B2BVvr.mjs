import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/hugeicons__react+react.mjs";
import { a as frame, c as surface, i as target, n as uniforms, o as draw, r as storage, s as sampler, t as init } from "../_libs/vgpu.mjs";
import { p as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as gsapWithCSS, t as ScrollTrigger } from "../_libs/gsap.mjs";
import { a as Program, i as Renderer, n as Texture, r as Mesh, t as Triangle } from "../_libs/ogl.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
// node_modules/.nitro/vite/services/ssr/assets/motion-39B2BVvr.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var ROOT = "relative h-full w-full overflow-hidden";
var CANVAS = "absolute inset-0 block h-full w-full";
var PLACEMENTS = [
	"full",
	"left",
	"right",
	"center"
];
var MATERIALS = {
	glass: [
		0,
		0,
		0,
		0
	],
	chrome: [
		1,
		0,
		0,
		0
	]
};
var FLOATS = 24;
var SAMPLES = 160;
var CAMERA = 4;
var FOCUS = 3.1;
var SHARD_FOCUS = 2.75;
var LAYER_SCALES = [1, .5];
var MAX_BANK = 1;
var DEPTHS = [
	2.7,
	3.9,
	5.6,
	8.1,
	11.6
];
var SHARE = [
	.26,
	.23,
	.2,
	.17,
	.14
];
var GROWTH = [
	1,
	1.3,
	1.8,
	2.6,
	3.6
];
var FADE = [
	1,
	.8,
	.52,
	.32,
	.2
];
var LEVELS = DEPTHS.length;
var MARKER_STYLES = {
	plus: 0,
	dots: 1
};
var MARKER_FLOATS = 8;
var MARKER_PHASES = [
	[.37, .61],
	[.83, .12],
	[.21, .88],
	[.66, .44],
	[.05, .27]
];
var MAX_RINGS = 4;
var RING_SECONDS = 2.6;
var BLOOM_LEVELS = 4;
var FULL_SLOPES = [
	[.2, -.78],
	[-.72, .02],
	[.58, -.06],
	[-.24, .62],
	[.8, .3]
];
var SIDE_OFFSETS = [
	.84,
	.62,
	.44,
	.28,
	.14
];
var RING_SIZES = [
	[.98, .78],
	[.9, .7],
	[.84, .64],
	[.8, .6],
	[.76, .56]
];
var TAU = Math.PI * 2;
var SHARD_SHADER = `
struct Frame {
  view: vec4f,
  eye: vec4f,
  forward: vec4f,
  right: vec4f,
  up: vec4f,
  shard: vec4f,
  accent: vec4f,
  marker: vec4f,
  surface: vec4f,
}

struct Layer {
  view: vec4f,
  look: vec4f,
}

struct VertexOut {
  @builtin(position) position: vec4f,
  @location(0) @interpolate(flat, first) center: vec4f,
  @location(1) @interpolate(flat, first) axis: vec4f,
  @location(2) @interpolate(flat, first) normal: vec4f,
  @location(3) @interpolate(flat, first) p01: vec4f,
  @location(4) @interpolate(flat, first) p23: vec4f,
  @location(5) @interpolate(flat, first) p4: vec4f,
  @location(6) @interpolate(flat, first) topA: vec4f,
  @location(7) @interpolate(flat, first) topB: vec4f,
  @location(8) @interpolate(flat, first) topC: vec4f,
  @location(9) @interpolate(flat, first) bottomA: vec4f,
  @location(10) @interpolate(flat, first) bottomB: vec4f,
  @location(11) @interpolate(flat, first) bottomC: vec4f,
}

struct FragmentOut {
  @location(0) color: vec4f,
  @builtin(frag_depth) depth: f32,
}

@group(0) @binding(0) var<uniform> scene: Frame;
@group(0) @binding(1) var<storage, read> shards: array<vec4f>;
@group(0) @binding(2) var<uniform> layerInfo: Layer;

fn project(world: vec3f) -> vec3f {
  let offset = world - scene.eye.xyz;
  let depth = max(dot(offset, scene.forward.xyz), 0.05);
  let x = dot(offset, scene.right.xyz);
  let y = dot(offset, scene.up.xyz);
  return vec3f(layerInfo.view.x * 0.5 + x * layerInfo.view.z / depth, layerInfo.view.y * 0.5 - y * layerInfo.view.z / depth, depth);
}

@vertex
fn vs_main(@builtin(vertex_index) vertexIndex: u32, @builtin(instance_index) instance: u32) -> VertexOut {
  let index = instance * 6u;
  let a = shards[index];
  let b = shards[index + 1u];
  let c = shards[index + 2u];
  let d = shards[index + 3u];
  let e = shards[index + 4u];
  let f = shards[index + 5u];
  let center = a.xyz;
  let size = a.w;
  let axis = normalize(b.xyz);
  let normal = normalize(c.xyz);
  let side = normalize(cross(normal, axis));

  var out: VertexOut;
  let middle = project(center);
  if (middle.z < 0.35 || size <= 0.0) {
    out.position = vec4f(2.0, 2.0, 0.5, 1.0);
    return out;
  }

  let count = i32(f.z);
  let points = array<vec2f, 5>(d.xy, d.zw, e.xy, e.zw, f.xy);
  var low = vec2f(1e9);
  var high = vec2f(-1e9);
  var tops = array<vec2f, 5>(vec2f(0.0), vec2f(0.0), vec2f(0.0), vec2f(0.0), vec2f(0.0));
  var bottoms = array<vec2f, 5>(vec2f(0.0), vec2f(0.0), vec2f(0.0), vec2f(0.0), vec2f(0.0));
  for (var i = 0; i < 5; i += 1) {
    let corner = points[min(i, count - 1)];
    let onPlate = center + (axis * corner.x + side * corner.y) * size;
    let top = project(onPlate + normal * b.w * size);
    let bottom = project(onPlate - normal * b.w * size);
    tops[i] = top.xy;
    bottoms[i] = bottom.xy;
    low = min(low, min(top.xy, bottom.xy));
    high = max(high, max(top.xy, bottom.xy));
  }
  low -= vec2f(2.0);
  high += vec2f(2.0);
  let corners = array<vec2f, 6>(vec2f(0.0, 0.0), vec2f(1.0, 0.0), vec2f(0.0, 1.0), vec2f(0.0, 1.0), vec2f(1.0, 0.0), vec2f(1.0, 1.0));
  let pixel = mix(low, high, corners[vertexIndex]);
  out.position = vec4f(pixel.x / layerInfo.view.x * 2.0 - 1.0, 1.0 - pixel.y / layerInfo.view.y * 2.0, 0.5, 1.0);
  out.center = a;
  out.axis = vec4f(axis, b.w);
  out.normal = vec4f(normal, c.w);
  out.p01 = d;
  out.p23 = e;
  out.p4 = f;
  out.topA = vec4f(tops[0], tops[1]);
  out.topB = vec4f(tops[2], tops[3]);
  out.topC = vec4f(tops[4], 0.0, 0.0);
  out.bottomA = vec4f(bottoms[0], bottoms[1]);
  out.bottomB = vec4f(bottoms[2], bottoms[3]);
  out.bottomC = vec4f(bottoms[4], 0.0, 0.0);
  return out;
}

fn cross2(a: vec2f, b: vec2f) -> f32 {
  return a.x * b.y - a.y * b.x;
}

fn outlineCoverage(p: vec2f, points: array<vec2f, 5>, count: i32) -> f32 {
  var area = 0.0;
  for (var i = 0; i < 5; i += 1) {
    if (i < count) {
      area += cross2(points[i], points[(i + 1) % count]);
    }
  }
  let orient = select(-1.0, 1.0, area > 0.0);
  var distance = -1e9;
  for (var i = 0; i < 5; i += 1) {
    if (i < count) {
      let a = points[i];
      let edge = points[(i + 1) % count] - a;
      let span = length(edge);
      if (span > 1e-4) {
        let n = vec2f(edge.y, -edge.x) * (orient / span);
        distance = max(distance, dot(p - a, n));
      }
    }
  }
  return clamp(0.5 - distance, 0.0, 1.0);
}

struct Prism {
  points: array<vec2f, 5>,
  count: i32,
  half: f32,
}

struct Hit {
  near: f32,
  far: f32,
  normal: vec3f,
}

fn plane(prism: Prism, k: i32) -> vec4f {
  if (k == 0) { return vec4f(0.0, 0.0, 1.0, prism.half); }
  if (k == 1) { return vec4f(0.0, 0.0, -1.0, prism.half); }
  let a = prism.points[k - 2];
  let b = prism.points[(k - 1) % prism.count];
  let edge = b - a;
  let n = normalize(vec2f(edge.y, -edge.x));
  return vec4f(n, 0.0, dot(n, a));
}

fn trace(prism: Prism, ro: vec3f, rd: vec3f) -> Hit {
  var hit: Hit;
  hit.near = -1e9;
  hit.far = 1e9;
  hit.normal = vec3f(0.0, 0.0, 1.0);
  for (var k = 0; k < 7; k += 1) {
    if (k < prism.count + 2) {
      let p = plane(prism, k);
      let denom = dot(p.xyz, rd);
      let gap = p.w - dot(p.xyz, ro);
      if (abs(denom) < 1e-7) {
        if (gap < 0.0) { hit.far = -1e9; }
      } else {
        let t = gap / denom;
        if (denom < 0.0) {
          if (t > hit.near) {
            hit.near = t;
            hit.normal = p.xyz;
          }
        } else if (t < hit.far) {
          hit.far = t;
        }
      }
    }
  }
  return hit;
}

fn exitFrom(prism: Prism, ro: vec3f, rd: vec3f) -> vec4f {
  var best = 1e9;
  var normal = vec3f(0.0, 0.0, -1.0);
  for (var k = 0; k < 7; k += 1) {
    if (k < prism.count + 2) {
      let p = plane(prism, k);
      let denom = dot(p.xyz, rd);
      if (denom > 1e-6) {
        let t = (p.w - dot(p.xyz, ro)) / denom;
        if (t < best) {
          best = t;
          normal = p.xyz;
        }
      }
    }
  }
  return vec4f(normal, max(best, 0.0));
}

fn rectLight(r: vec3f, dir: vec3f, across: vec3f, extent: vec2f, soft: f32) -> f32 {
  let facing = dot(r, dir);
  if (facing <= 0.0) { return 0.0; }
  let up = cross(dir, across);
  let u = dot(r, across) / facing;
  let v = dot(r, up) / facing;
  let a = 1.0 - smoothstep(extent.x - soft, extent.x + soft, abs(u));
  let b = 1.0 - smoothstep(extent.y - soft, extent.y + soft, abs(v));
  return a * b;
}

const KEY_DIR = vec3f(-0.28, 0.72, 0.64) / length(vec3f(-0.28, 0.72, 0.64));
const KEY_ACROSS = vec3f(0.92, 0.0, 0.4) / length(vec3f(0.92, 0.0, 0.4));
const LEFT_DIR = vec3f(-0.86, 0.12, 0.5) / length(vec3f(-0.86, 0.12, 0.5));
const LEFT_ACROSS = vec3f(0.5, 0.0, 0.86) / length(vec3f(0.5, 0.0, 0.86));
const RIM_DIR = vec3f(0.78, 0.22, -0.58) / length(vec3f(0.78, 0.22, -0.58));
const RIM_ACROSS = vec3f(0.6, 0.0, 0.8) / length(vec3f(0.6, 0.0, 0.8));
const TOP_DIR = vec3f(0.05, 0.94, -0.33) / length(vec3f(0.05, 0.94, -0.33));
const TOP_ACROSS = vec3f(1.0, 0.0, 0.0);

fn lobe(r: vec3f, dir: vec3f, width: f32) -> f32 {
  return exp((dot(r, dir) - 1.0) / (width * width));
}

fn studio(r: vec3f, soft: f32, accent: vec3f, ink: vec3f) -> vec3f {
  let sky = clamp(r.y * 0.5 + 0.5, 0.0, 1.0);
  var col = mix(ink * 0.03, ink * 0.12 + accent * 0.03, smoothstep(0.25, 0.95, sky));
  col += mix(ink, vec3f(1.0), 0.6) * lobe(r, KEY_DIR, 0.38) * 3.6;
  col += mix(accent, vec3f(1.0), 0.2) * lobe(r, RIM_DIR, 0.34) * 3.4;
  col += vec3f(1.0, 0.98, 1.0) * rectLight(r, LEFT_DIR, LEFT_ACROSS, vec2f(0.12, 0.8), 0.08 + soft) * 3.2;
  col += vec3f(1.0, 0.98, 1.0) * rectLight(r, TOP_DIR, TOP_ACROSS, vec2f(0.9, 0.1), 0.08 + soft) * 2.6;
  return col;
}

fn studioLight(r: vec3f, soft: f32, accent: vec3f) -> vec3f {
  let ground = vec3f(0.2, 0.2, 0.23);
  let skyTone = vec3f(0.97, 0.97, 0.99);
  var col = mix(ground, skyTone, smoothstep(-0.08 - soft, 0.16 + soft, r.y));
  col = mix(col, vec3f(0.55, 0.55, 0.6), lobe(r, vec3f(0.0, -1.0, 0.0), 0.5) * 0.4);
  col += vec3f(0.4) * rectLight(r, KEY_DIR, KEY_ACROSS, vec2f(0.46, 0.3), 0.07 + soft);
  col -= vec3f(0.55) * rectLight(r, LEFT_DIR, LEFT_ACROSS, vec2f(0.1, 0.85), 0.05 + soft);
  col -= vec3f(0.45) * rectLight(r, RIM_DIR, RIM_ACROSS, vec2f(0.12, 0.9), 0.05 + soft);
  return clamp(col, vec3f(0.05), vec3f(1.2));
}

fn schlick(cosine: f32, f0: f32) -> f32 {
  return f0 + (1.0 - f0) * pow(1.0 - clamp(cosine, 0.0, 1.0), 5.0);
}

fn rayFor(pixel: vec2f) -> vec3f {
  let x = pixel.x - layerInfo.view.x * 0.5;
  let y = layerInfo.view.y * 0.5 - pixel.y;
  return normalize(scene.forward.xyz * layerInfo.view.z + scene.right.xyz * x + scene.up.xyz * y);
}

struct Surface {
  coverage: f32,
  color: vec3f,
  alpha: f32,
  depth: f32,
}

fn shade(pixel: vec2f, in: VertexOut) -> Surface {
  let center = in.center.xyz;
  let size = in.center.w;
  let axis = in.axis.xyz;
  let plateNormal = in.normal.xyz;
  let side = normalize(cross(plateNormal, axis));
  var prism: Prism;
  prism.points = array<vec2f, 5>(in.p01.xy, in.p01.zw, in.p23.xy, in.p23.zw, in.p4.xy);
  prism.count = i32(in.p4.z);
  prism.half = in.axis.w;

  let eye = scene.eye.xyz;
  let toLocal = mat3x3f(axis.x, side.x, plateNormal.x, axis.y, side.y, plateNormal.y, axis.z, side.z, plateNormal.z);
  let fromLocal = mat3x3f(axis, side, plateNormal);
  let origin = toLocal * (eye - center) / size;

  let rd = rayFor(pixel);
  let ray = toLocal * rd;
  let denom = dot(ray, vec3f(0.0, 0.0, 1.0));
  let flatT = -origin.z / select(denom, 1e-4, abs(denom) < 1e-4);
  let flatPoint = origin.xy + ray.xy * flatT;
  let footprint = max(length(fwidth(flatPoint)) * 0.7, 1e-4);
  let softBase = clamp(length(fwidth(reflect(rd, plateNormal))) * 0.5, 0.0, 0.5);

  let primary = trace(prism, origin, ray);
  let tops = array<vec2f, 5>(in.topA.xy, in.topA.zw, in.topB.xy, in.topB.zw, in.topC.xy);
  let bottoms = array<vec2f, 5>(in.bottomA.xy, in.bottomA.zw, in.bottomB.xy, in.bottomB.zw, in.bottomC.xy);
  let coverage = max(outlineCoverage(pixel, tops, prism.count), outlineCoverage(pixel, bottoms, prism.count));

  var surface: Surface;
  let facing = select(-1.0, 1.0, origin.z > 0.0);
  let capT = (facing * prism.half - origin.z) / select(ray.z, -1e-4 * facing, abs(ray.z) < 1e-4);
  let missed = primary.near > primary.far;
  let hitT = select(primary.near, capT, missed);
  let hitNormal = select(primary.normal, vec3f(0.0, 0.0, facing), missed);
  surface.coverage = select(0.0, coverage, hitT > 0.0);
  surface.color = vec3f(0.0);
  surface.alpha = 0.0;
  surface.depth = 1.0;
  if (surface.coverage <= 0.0) { return surface; }
  let mainRay = ray;

  let local = origin + mainRay * hitT;
  let worldRay = fromLocal * mainRay;
  let viewDepth = max(hitT * size * dot(worldRay, scene.forward.xyz), 0.05);
  surface.depth = clamp(1.0 - 0.3 / viewDepth, 0.0, 1.0);

  let radius = max(prism.half * 1.15, footprint * 2.5);
  var n = hitNormal;
  var bevel = 0.0;
  if (abs(n.z) > 0.5) {
    var gap = 1e9;
    for (var k = 2; k < 7; k += 1) {
      if (k < prism.count + 2) {
        let p = plane(prism, k);
        gap = min(gap, p.w - dot(p.xy, local.xy));
      }
    }
    var toward = vec2f(0.0);
    for (var k = 2; k < 7; k += 1) {
      if (k < prism.count + 2) {
        let p = plane(prism, k);
        let g = p.w - dot(p.xy, local.xy);
        toward += p.xy * exp(-(g - gap) / (radius * 0.35));
      }
    }
    toward = normalize(toward);
    bevel = clamp(1.0 - gap / radius, 0.0, 1.0);
    let angle = bevel * bevel * 0.7853982;
    n = normalize(n * cos(angle) + vec3f(toward, 0.0) * sin(angle));
  } else {
    let gap = prism.half - abs(local.z);
    bevel = clamp(1.0 - gap / radius, 0.0, 1.0);
    let angle = bevel * bevel * 0.7853982;
    n = normalize(n * cos(angle) + vec3f(0.0, 0.0, sign(local.z)) * sin(angle));
  }
  let bendRate = 1.8 / max(radius / footprint, 1.0);
  let normal = normalize(fromLocal * n);
  let view = -worldRay;
  let reflected = reflect(worldRay, normal);
  let soft = softBase + bendRate * smoothstep(0.0, 0.25, bevel) * 1.2 + clamp(footprint * 0.6, 0.0, 0.5);
  let ndv = clamp(dot(normal, view), 0.0, 1.0);

  let accent = scene.accent.rgb;
  let base = scene.shard.rgb;
  let world = center + fromLocal * local * size;
  let height = clamp(0.5 + world.y * 0.45, 0.0, 1.0);
  let tone = mix(accent, base, height);
  let body = mix(tone, mix(base, accent, 0.5), in.normal.w * 0.3);
  let mode = scene.surface.x;
  let lightMode = scene.up.w > 0.5;
  let wrap = clamp(dot(normal, KEY_DIR) * 0.5 + 0.5, 0.0, 1.0);

  var color = vec3f(0.0);
  var alpha = 1.0;
  let chrome = mode > 0.5;
  if (lightMode) {
    let env = studioLight(reflected, soft, accent);
    if (chrome) {
      color = env * mix(body, vec3f(1.0), 0.6);
    } else {
      let fresnel = schlick(ndv, 0.05);
      let diffuse = clamp(dot(normal, KEY_DIR) * 0.5 + 0.5, 0.0, 1.0);
      alpha = clamp(0.32 + fresnel * 0.5 + (1.0 - abs(n.z)) * 0.5, 0.0, 1.0);
      color = mix(body, vec3f(1.0), 0.15) * (0.5 + 0.4 * diffuse) * alpha + (env - vec3f(0.78)) * fresnel * 0.8;
    }
  } else if (chrome) {
    let env = studio(reflected, soft, accent, body);
    color = env * mix(body, vec3f(1.0), 0.55) * 0.9 + body * 0.02;
  } else {
    let fresnel = schlick(ndv, 0.04);
    let env = studio(reflected, soft, accent, body);
    var light = vec3f(0.0);
    var cursor = local;
    var direction = toLocal * refract(worldRay, normal, 1.0 / 1.5);
    var travelled = 0.0;
    var carry = 1.0 - fresnel;
    var through = 0.0;
    for (var bounce = 0; bounce < 3; bounce += 1) {
      let outlet = exitFrom(prism, cursor, direction);
      travelled += outlet.w;
      cursor = cursor + direction * outlet.w;
      let outward = outlet.xyz;
      let escaped = refract(direction, -outward, 1.5);
      if (dot(escaped, escaped) > 0.0) {
        let leave = schlick(dot(direction, outward), 0.04);
        let worldOut = normalize(fromLocal * escaped);
        let absorb = exp(-(vec3f(1.0) - body) * travelled * size * 22.0);
        let straight = smoothstep(0.97, 0.999, dot(worldOut, worldRay));
        let energy = carry * (1.0 - leave);
        light += studio(worldOut, soft * 2.0 + 0.04, accent, body) * absorb * energy * (1.0 - straight) * 2.0;
        through += energy * straight * (absorb.r + absorb.g + absorb.b) / 3.0;
        carry *= leave;
      }
      direction = reflect(direction, outward);
    }
    let edge = max(pow(1.0 - abs(n.z), 1.2), bevel * bevel * 0.85);
    let glow = mix(mix(body, accent, 0.35), vec3f(1.0), 0.28) * edge * (0.35 + 0.45 * wrap);
    color = env * fresnel * 0.85 + light * (1.0 - smoothstep(0.0, 0.6, bevel)) + body * 0.02 + glow;
    alpha = clamp(1.0 - through + edge * 0.25, 0.0, 1.0);
  }

  color *= select(1.3, 1.0, lightMode);
  let haze = smoothstep(3.5, 12.0, viewDepth) * layerInfo.look.x;
  let hazeColor = select(mix(base, accent, 0.5) * 0.3, mix(base, vec3f(1.0), 0.72), lightMode);
  color = mix(color, hazeColor * alpha + color * 0.3, haze);
  let flash = in.p4.w;
  color += mix(accent, vec3f(1.0), 0.35) * flash * select(0.5, 0.0, lightMode) * max(alpha, 0.35);
  alpha = max(alpha, flash * 0.45 * select(1.0, 0.0, lightMode));
  surface.color = color;
  surface.alpha = alpha;
  return surface;
}

@fragment
fn fs_solid(in: VertexOut) -> FragmentOut {
  let surface = shade(in.position.xy, in);
  if (surface.coverage < 0.999 || surface.alpha < 0.6) { discard; }
  var out: FragmentOut;
  out.color = vec4f(surface.color, surface.alpha);
  out.depth = surface.depth;
  return out;
}

@fragment
fn fs_edge(in: VertexOut) -> FragmentOut {
  let surface = shade(in.position.xy, in);
  if (surface.coverage <= 0.001 || (surface.coverage >= 0.9996 && surface.alpha >= 0.62)) { discard; }
  var out: FragmentOut;
  out.color = vec4f(surface.color, surface.alpha) * surface.coverage;
  out.depth = surface.depth;
  return out;
}
`;
var SCREEN_VERTEX = `
struct ScreenOut {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
}

@vertex
fn vs_screen(@builtin(vertex_index) index: u32) -> ScreenOut {
  var corners = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  var coords = array<vec2f, 3>(vec2f(0.0, 1.0), vec2f(2.0, 1.0), vec2f(0.0, -1.0));
  var out: ScreenOut;
  out.position = vec4f(corners[index], 0.0, 1.0);
  out.uv = coords[index];
  return out;
}
`;
var LAYER_BLUR_SHADER = `${SCREEN_VERTEX}
struct Spread { texel: vec4f }
@group(0) @binding(0) var source: texture_2d<f32>;
@group(0) @binding(1) var linearSampler: sampler;
@group(0) @binding(2) var<uniform> spreadInfo: Spread;

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let sigma = max(spreadInfo.texel.z, 0.3);
  let reach = min(i32(ceil(sigma * 2.6)), 20);
  var total = textureSampleLevel(source, linearSampler, uv, 0.0);
  var weight = 1.0;
  for (var i = 1; i <= reach; i += 1) {
    let w = exp(-f32(i * i) / (2.0 * sigma * sigma));
    let o = spreadInfo.texel.xy * f32(i);
    total += (textureSampleLevel(source, linearSampler, uv + o, 0.0) + textureSampleLevel(source, linearSampler, uv - o, 0.0)) * w;
    weight += 2.0 * w;
  }
  return total / weight;
}
`;
var SHADOW_SHADER = `${SCREEN_VERTEX}
struct Shade {
  info: vec4f,
  more: vec4f,
}
@group(0) @binding(0) var source: texture_2d<f32>;
@group(0) @binding(1) var depthMap: texture_depth_2d;
@group(0) @binding(2) var<uniform> shadeInfo: Shade;

@fragment
fn fs_main(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
  let bounds = vec2i(textureDimensions(source)) - vec2i(1);
  let here = vec2i(pixel.xy);
  let color = textureLoad(source, here, 0);
  if (color.a <= 0.002 || shadeInfo.info.z <= 0.0) { return color; }
  let depth = textureLoad(depthMap, here, 0);
  let east = textureLoad(depthMap, clamp(here + vec2i(1, 0), vec2i(0), bounds), 0);
  let west = textureLoad(depthMap, clamp(here - vec2i(1, 0), vec2i(0), bounds), 0);
  let south = textureLoad(depthMap, clamp(here + vec2i(0, 1), vec2i(0), bounds), 0);
  let north = textureLoad(depthMap, clamp(here - vec2i(0, 1), vec2i(0), bounds), 0);
  let limit = shadeInfo.more.x * 0.5;
  let slopeX = clamp(select(east - depth, depth - west, abs(depth - west) < abs(east - depth)), -limit, limit);
  let slopeY = clamp(select(south - depth, depth - north, abs(depth - north) < abs(south - depth)), -limit, limit);
  var occlusion = 0.0;
  for (var i = 1; i <= 12; i += 1) {
    let offset = -shadeInfo.info.xy * f32(i);
    let probe = clamp(vec2i(pixel.xy + offset), vec2i(0), bounds);
    let other = textureLoad(depthMap, probe, 0);
    let expected = depth + slopeX * offset.x + slopeY * offset.y;
    let closer = smoothstep(shadeInfo.more.x * 0.6, shadeInfo.more.x * 2.4, expected - other);
    let reach = 1.0 - f32(i - 1) / 12.0;
    occlusion = max(occlusion, closer * reach * reach);
  }
  return vec4f(color.rgb * (1.0 - occlusion * shadeInfo.info.z), color.a);
}
`;
var COMPOSITE_SHADER = `${SCREEN_VERTEX}
struct Blend { info: vec4f }
@group(0) @binding(0) var source: texture_2d<f32>;
@group(0) @binding(1) var linearSampler: sampler;
@group(0) @binding(2) var<uniform> mixInfo: Blend;

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  return textureSampleLevel(source, linearSampler, uv, 0.0) * mixInfo.info.x;
}
`;
var MARKER_SHADER = `
struct Frame {
  view: vec4f,
  eye: vec4f,
  forward: vec4f,
  right: vec4f,
  up: vec4f,
  shard: vec4f,
  accent: vec4f,
  marker: vec4f,
  surface: vec4f,
}

struct MarkerOut {
  @builtin(position) position: vec4f,
  @location(0) local: vec2f,
  @location(1) @interpolate(flat, first) shape: vec4f,
  @location(2) @interpolate(flat, first) light: vec4f,
}

@group(0) @binding(0) var<uniform> scene: Frame;
@group(0) @binding(1) var<storage, read> markers: array<vec4f>;

@vertex
fn vs_main(@builtin(vertex_index) vertexIndex: u32, @builtin(instance_index) instance: u32) -> MarkerOut {
  let a = markers[instance * 2u];
  let b = markers[instance * 2u + 1u];
  let offset = a.xyz - scene.eye.xyz;
  let depth = max(dot(offset, scene.forward.xyz), 0.05);
  let center = vec2f(
    scene.view.x * 0.5 + dot(offset, scene.right.xyz) * scene.view.z / depth,
    scene.view.y * 0.5 - dot(offset, scene.up.xyz) * scene.view.z / depth,
  );
  let pixel = scene.marker.y;
  let size = scene.marker.z * clamp(sqrt(scene.marker.w / depth), 0.6, 1.3) * b.z;
  let blur = min(scene.forward.w * abs(1.0 - scene.eye.w / depth), scene.right.w) * 0.18;
  let frame = b.y;
  let reach = select(size, size * 2.6, frame > 0.001) + blur + 1.5 * pixel;
  let corners = array<vec2f, 6>(vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(-1.0, 1.0), vec2f(-1.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0));
  let corner = corners[vertexIndex % 6u] * reach;
  var out: MarkerOut;
  if (depth < 0.35 || a.w <= 0.002) {
    out.position = vec4f(2.0, 2.0, 0.5, 1.0);
    return out;
  }
  let at = center + corner;
  out.position = vec4f(at.x / scene.view.x * 2.0 - 1.0, 1.0 - at.y / scene.view.y * 2.0, 0.5, 1.0);
  out.local = corner;
  out.shape = vec4f(size, blur, frame, pixel);
  out.light = vec4f(b.x, a.w, 0.0, 0.0);
  return out;
}

fn bar(value: f32, edge: f32, soft: f32) -> f32 {
  return clamp((edge - value) / soft + 0.5, 0.0, 1.0);
}

@fragment
fn fs_main(in: MarkerOut) -> @location(0) vec4f {
  let size = in.shape.x;
  let blur = in.shape.y;
  let frame = in.shape.z;
  let pixel = in.shape.w;
  let q = abs(in.local);
  let soft = 1.0 + blur;
  let thick = 0.6 * pixel + blur * 0.5;
  let energy = (0.6 * pixel) / thick;
  var cover = 0.0;
  if (scene.marker.x < 0.5) {
    let across = bar(q.x, size, soft) * bar(q.y, thick, soft);
    let down = bar(q.y, size, soft) * bar(q.x, thick, soft);
    cover = max(across, down) * energy;
  } else {
    cover = bar(length(in.local), size * 0.42 + blur * 0.3, soft) * mix(1.0, energy, 0.6);
  }
  if (frame > 0.001) {
    let edge = size * 2.3;
    let span = edge * 0.45;
    let line = 0.5 * pixel;
    let sides = bar(abs(q.x - edge), line, 1.0) * bar(edge - span - q.y, 0.0, 1.0) * bar(q.y - edge - line, 0.0, 1.0);
    let caps = bar(abs(q.y - edge), line, 1.0) * bar(edge - span - q.x, 0.0, 1.0) * bar(q.x - edge - line, 0.0, 1.0);
    cover = max(cover, max(sides, caps) * frame * 0.85);
  }
  let glow = in.light.x;
  let fade = in.light.y;
  let tint = mix(scene.shard.rgb, scene.accent.rgb, 0.4);
  if (scene.up.w > 0.5) {
    let ink = (1.0 - exp(-glow * 1.6)) * 0.85 * cover * fade;
    return vec4f(mix(tint, scene.accent.rgb, 0.5) * 0.55 * ink, ink);
  }
  let light = cover * glow * fade;
  let color = (1.0 - exp(-mix(tint, vec3f(1.0), 0.35) * light * 1.6)) * 1.4;
  return vec4f(color, max(max(color.r, color.g), color.b) * 0.8);
}
`;
var PREFILTER_SHADER = `${SCREEN_VERTEX}
struct Bloom { texel: vec4f }
@group(0) @binding(0) var source: texture_2d<f32>;
@group(0) @binding(1) var linearSampler: sampler;
@group(0) @binding(2) var<uniform> bloom: Bloom;

fn bright(uv: vec2f) -> vec3f {
  let color = textureSampleLevel(source, linearSampler, uv, 0.0).rgb;
  let peak = max(max(color.r, color.g), color.b);
  return color * smoothstep(bloom.texel.z, bloom.texel.z + bloom.texel.w, peak);
}

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let o = bloom.texel.xy;
  let total = bright(uv + vec2f(o.x, o.y)) + bright(uv + vec2f(-o.x, o.y)) + bright(uv + vec2f(o.x, -o.y)) + bright(uv - o);
  return vec4f(total * 0.25, 0.0);
}
`;
var DOWNSAMPLE_SHADER = `${SCREEN_VERTEX}
struct Bloom { texel: vec4f }
@group(0) @binding(0) var source: texture_2d<f32>;
@group(0) @binding(1) var linearSampler: sampler;
@group(0) @binding(2) var<uniform> bloom: Bloom;

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let o = bloom.texel.xy;
  var color = textureSampleLevel(source, linearSampler, uv, 0.0) * 0.25;
  color += textureSampleLevel(source, linearSampler, uv + vec2f(o.x, o.y), 0.0) * 0.1875;
  color += textureSampleLevel(source, linearSampler, uv + vec2f(-o.x, o.y), 0.0) * 0.1875;
  color += textureSampleLevel(source, linearSampler, uv + vec2f(o.x, -o.y), 0.0) * 0.1875;
  color += textureSampleLevel(source, linearSampler, uv - o, 0.0) * 0.1875;
  return color;
}
`;
var BLUR_SHADER = `${SCREEN_VERTEX}
struct Bloom { texel: vec4f }
@group(0) @binding(0) var source: texture_2d<f32>;
@group(0) @binding(1) var linearSampler: sampler;
@group(0) @binding(2) var<uniform> bloom: Bloom;

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let delta = bloom.texel.xy;
  var color = textureSampleLevel(source, linearSampler, uv, 0.0) * 0.181862;
  color += (textureSampleLevel(source, linearSampler, uv + delta * 1.423135, 0.0) + textureSampleLevel(source, linearSampler, uv - delta * 1.423135, 0.0)) * 0.284316;
  color += (textureSampleLevel(source, linearSampler, uv + delta * 3.326702, 0.0) + textureSampleLevel(source, linearSampler, uv - delta * 3.326702, 0.0)) * 0.106598;
  color += (textureSampleLevel(source, linearSampler, uv + delta * 5.242989, 0.0) + textureSampleLevel(source, linearSampler, uv - delta * 5.242989, 0.0)) * 0.018156;
  return color;
}
`;
var FINISH_SHADER = `${SCREEN_VERTEX}
struct Finish {
  info: vec4f,
  paper: vec4f,
  mode: vec4f,
}
@group(0) @binding(0) var sceneTexture: texture_2d<f32>;
@group(0) @binding(1) var linearSampler: sampler;
@group(0) @binding(2) var bloom0: texture_2d<f32>;
@group(0) @binding(3) var bloom1: texture_2d<f32>;
@group(0) @binding(4) var bloom2: texture_2d<f32>;
@group(0) @binding(5) var bloom3: texture_2d<f32>;
@group(0) @binding(6) var<uniform> finish: Finish;

fn hash12(value: vec2f) -> f32 {
  let p = fract(value * vec2f(0.1031, 0.1030));
  let mixed = p + dot(p, p.yx + 33.33);
  return fract((mixed.x + mixed.y) * mixed.x);
}

fn smootherstep(x: f32) -> f32 {
  let t = clamp(x, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

@fragment
fn fs_main(@location(0) uv: vec2f, @builtin(position) pixel: vec4f) -> @location(0) vec4f {
  let scene = textureLoad(sceneTexture, vec2i(pixel.xy), 0);
  let alpha = clamp(scene.a, 0.0, 1.0);
  let noise = hash12(floor(pixel.xy) + vec2f(finish.info.y, finish.info.y * 1.618)) - 0.5;
  let grain = 1.0 + noise * finish.info.x;
  var rgb = vec3f(0.0);
  var a = alpha;
  if (finish.mode.x > 0.5) {
    rgb = clamp(scene.rgb, vec3f(0.0), vec3f(alpha)) * grain;
  } else {
    var halo = textureSampleLevel(bloom0, linearSampler, uv, 0.0).rgb * 0.4;
    halo += textureSampleLevel(bloom1, linearSampler, uv, 0.0).rgb * 0.3;
    halo += textureSampleLevel(bloom2, linearSampler, uv, 0.0).rgb * 0.2;
    halo += textureSampleLevel(bloom3, linearSampler, uv, 0.0).rgb * 0.1;
    halo = halo * finish.info.z;
    rgb = (1.0 - exp(-max(scene.rgb, vec3f(0.0)) * finish.info.w)) * grain + halo / (1.0 + halo);
    a = max(alpha, max(max(rgb.r, rgb.g), rgb.b));
  }
  let vignette = finish.mode.y;
  if (vignette > 0.0) {
    let size = vec2f(textureDimensions(sceneTexture));
    let reach = max(vignette * 0.5 * min(size.x, size.y), 1.0);
    let fromEdge = min(pixel.xy, size - pixel.xy);
    let mask = smootherstep(fromEdge.x / reach) * smootherstep(fromEdge.y / reach);
    rgb *= mask;
    a *= mask;
  }
  rgb = clamp(rgb, vec3f(0.0), vec3f(max(a, 0.0)));
  if (finish.paper.a > 0.5) {
    return vec4f(finish.paper.rgb * (1.0 - a) + rgb, 1.0);
  }
  return vec4f(rgb, a);
}
`;
var clamp$2 = (value, min, max) => Math.min(max, Math.max(min, value));
var smoother = (x) => {
	const t = clamp$2(x, 0, 1);
	return t * t * t * (t * (t * 6 - 15) + 10);
};
var probe = null;
var parseColor = (value, fallback) => {
	if (value === "transparent") return null;
	if (typeof document === "undefined") return fallback;
	if (!probe) probe = document.createElement("canvas").getContext("2d");
	if (!probe) return fallback;
	probe.fillStyle = "#000000";
	probe.fillStyle = value;
	const text = probe.fillStyle;
	if (text.startsWith("#")) {
		const hex = parseInt(text.slice(1), 16);
		return [
			(hex >> 16 & 255) / 255,
			(hex >> 8 & 255) / 255,
			(hex & 255) / 255
		];
	}
	const match = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(text);
	if (!match) return fallback;
	if (match[4] !== void 0 && Number(match[4]) === 0) return null;
	return [
		Number(match[1]) / 255,
		Number(match[2]) / 255,
		Number(match[3]) / 255
	];
};
var prefersReduced = () => typeof window !== "undefined" && (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
var latticeHash = (a, b, c, d) => {
	let h = Math.imul(a + 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35);
	h ^= Math.imul(c + 668265263, 374761393) ^ Math.imul(d + 0x7f4a7c15, 0x9e3779b1);
	h = Math.imul(h ^ h >>> 15, 739982445);
	h = Math.imul(h ^ h >>> 12, 695872825);
	return ((h ^ h >>> 15) >>> 0) / 4294967296;
};
var random = (seed) => () => {
	seed = seed + 0x6d2b79f5 | 0;
	let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
	t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
	return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
var ribbonPoint = (placement, level, s, aspect, out) => {
	let u;
	let v;
	let d;
	if (placement === 0) {
		u = -1.32 + 2.64 * s;
		const slope = FULL_SLOPES[level];
		v = slope[0] + (slope[1] - slope[0]) * s + .1 * Math.sin(s * TAU * .7 + level * 2.3) + .045 * Math.sin(s * TAU * 1.9 + level);
		d = DEPTHS[level] + .35 * Math.sin(s * Math.PI * 1.4 + level * 1.9);
	} else if (placement === 3) {
		const angle = s * TAU + level * .9 + Math.PI * .5;
		const size = RING_SIZES[level];
		u = Math.cos(angle) * size[0];
		v = Math.sin(angle) * size[1] - .02;
		d = DEPTHS[level] * 1.1 - Math.sin(angle) * (.5 + level * .25);
	} else {
		const mirror = placement === 1 ? -1 : 1;
		v = 1.32 - 2.64 * s;
		u = mirror * (SIDE_OFFSETS[level] + .1 * Math.sin(s * TAU * .6 + level * 1.3) + .03 * Math.sin(s * TAU * 2.1 + level) - .08 * (1 - s));
		d = DEPTHS[level] + .3 * Math.sin(s * Math.PI * 1.2 + level);
	}
	out[0] = u * aspect * d / CAMERA;
	out[1] = v * d / CAMERA;
	out[2] = CAMERA - d;
	return out;
};
var createShards = (count, seed) => {
	const next = random(seed);
	const shards = [];
	let made = 0;
	for (let level = 0; level < LEVELS; level += 1) {
		const amount = level === LEVELS - 1 ? count - made : Math.round(count * SHARE[level]);
		made += amount;
		for (let index = 0; index < amount; index += 1) {
			const flat = next() * 2 - 1;
			const family = next();
			const outline = [];
			if (family < .55) {
				const spread = .17 + next() * .15;
				outline.push([1, (next() - .5) * .08]);
				outline.push([-.5 - next() * .25, spread * (.8 + next() * .4)]);
				outline.push([-.5 - next() * .25, -spread * (.8 + next() * .4)]);
			} else if (family < .8) {
				const spread = .2 + next() * .14;
				outline.push([1, 0]);
				outline.push([(next() - .3) * .5, spread]);
				outline.push([-.55 - next() * .2, (next() - .5) * .1]);
				outline.push([(next() - .3) * .5, -spread * (.8 + next() * .4)]);
			} else {
				const sides = next() < .5 ? 4 : 5;
				const stretch = .4 + next() * .3;
				const turn = next() * TAU;
				for (let corner = 0; corner < sides; corner += 1) {
					const angle = turn + (corner + (next() - .5) * .6) * TAU / sides;
					outline.push([Math.cos(angle), Math.sin(angle) * stretch]);
				}
			}
			const sides = outline.length;
			let mx = 0;
			let my = 0;
			for (const point of outline) {
				mx += point[0] / sides;
				my += point[1] / sides;
			}
			const shape = [];
			for (let corner = 0; corner < 5; corner += 1) {
				const point = outline[Math.min(corner, sides - 1)];
				shape.push(point[0] - mx, point[1] - my);
			}
			shards.push({
				level,
				phase: (index + next()) / Math.max(amount, 1),
				lane: Math.sign(flat) * Math.pow(Math.abs(flat), .85),
				layer: Math.sqrt(-2 * Math.log(Math.max(next(), 1e-6))) * Math.cos(TAU * next()),
				size: .6 + next() * next() * 1.25,
				shape,
				sides,
				thickness: .06 + next() * .04,
				yaw: (next() - .5) * .36,
				bank: (next() - .5) * .5,
				pitch: (next() - .5) * .24,
				tint: next(),
				drift: [
					next() * TAU,
					next() * TAU,
					next() * TAU
				],
				rate: [
					.3 + next() * .35,
					.25 + next() * .35,
					.3 + next() * .3
				],
				flutter: [next() * TAU, .5 + next() * .5],
				arrive: next(),
				sign: next() < .5 ? -1 : 1,
				slot: [
					next() * TAU,
					.06 + .3 * Math.sqrt(next()),
					next() - .5,
					next() < .85 ? 1 : -1
				],
				offset: [
					0,
					0,
					0
				],
				velocity: [
					0,
					0,
					0
				],
				tilt: 0,
				tiltVelocity: 0,
				flash: 0,
				gather: 0,
				joined: false,
				position: [
					0,
					0,
					0
				],
				s: 0
			});
		}
	}
	return shards;
};
function AeroShards({ shardColor = "#896ABD", accentColor = "#A855F7", backgroundColor = "transparent", lightMode = false, placement = "full", material = "glass", count = 1300, shardSize = 1, spread = 1, twist = 1, billow = 1, speed = 1, scale = 1, depthOfField = .75, glow = .35, grain = .06, vignette = .3, intro = true, mouseInteraction = true, mouseStrength = .6, markers = "plus", pulseOnClick = true, holdToGather = true, parallax = .5, paused = false, dpr = 2, className = "", style, onError }) {
	const containerRef = import_react.useRef(null);
	const onErrorRef = import_react.useRef(onError);
	onErrorRef.current = onError;
	const settings = {
		shard: parseColor(shardColor, [
			.54,
			.42,
			.74
		]) ?? [
			.54,
			.42,
			.74
		],
		accent: parseColor(accentColor, [
			.66,
			.33,
			.97
		]) ?? [
			.66,
			.33,
			.97
		],
		paper: parseColor(backgroundColor, null),
		lightMode,
		placement: Math.max(0, PLACEMENTS.indexOf(placement)),
		material: MATERIALS[material] ?? MATERIALS.glass,
		count: Math.round(clamp$2(count, 100, 6e3)),
		shardSize: clamp$2(shardSize, .2, 4),
		spread: clamp$2(spread, 0, 3),
		twist: clamp$2(twist, 0, 3),
		billow: clamp$2(billow, 0, 3),
		speed: clamp$2(speed, 0, 4),
		scale: clamp$2(scale, .4, 2.5),
		depthOfField: clamp$2(depthOfField, 0, 1),
		glow: clamp$2(glow, 0, 2),
		grain: clamp$2(grain, 0, .5),
		vignette: clamp$2(vignette, 0, 1),
		intro,
		mouseInteraction,
		mouseStrength: clamp$2(mouseStrength, 0, 1),
		markers: MARKER_STYLES[markers] ?? -1,
		pulseOnClick,
		holdToGather,
		parallax: clamp$2(parallax, 0, 1),
		paused,
		dpr: Math.max(.5, dpr)
	};
	const settingsRef = import_react.useRef(settings);
	settingsRef.current = settings;
	import_react.useEffect(() => {
		const container = containerRef.current;
		if (!container) return void 0;
		const canvas = document.createElement("canvas");
		canvas.className = CANVAS;
		container.appendChild(canvas);
		let disposed = false;
		let gpu = null;
		let raf = 0;
		const cleanups = [];
		const fail = (error) => {
			if (disposed) return;
			disposed = true;
			cancelAnimationFrame(raf);
			gpu?.dispose();
			gpu = null;
			onErrorRef.current?.(error instanceof Error ? error : new Error(String(error)));
		};
		const start = async () => {
			if (typeof navigator === "undefined" || !("gpu" in navigator)) throw new Error("WebGPU is not available");
			const instance = await init({ powerPreference: "high-performance" });
			gpu = instance;
			if (disposed) {
				instance.dispose();
				return;
			}
			cleanups.push(instance.onError(fail));
			const format = navigator.gpu.getPreferredCanvasFormat();
			const sizeFor = () => {
				const ratio = Math.min(window.devicePixelRatio || 1, settingsRef.current.dpr);
				return [Math.max(1, Math.round(container.clientWidth * ratio)), Math.max(1, Math.round(container.clientHeight * ratio))];
			};
			const output = surface(instance, canvas, {
				autoResize: false,
				size: sizeFor(),
				format,
				alphaMode: "premultiplied"
			});
			const linear = sampler(instance, {
				minFilter: "linear",
				magFilter: "linear",
				addressModeU: "clamp-to-edge",
				addressModeV: "clamp-to-edge"
			});
			const scene = target(instance, {
				size: output.size,
				format: "rgba16float"
			});
			const levelSize = (index) => [Math.max(1, Math.round(output.size[0] / 2 ** (index + 1))), Math.max(1, Math.round(output.size[1] / 2 ** (index + 1)))];
			const levels = Array.from({ length: BLOOM_LEVELS }, (_, index) => ({
				main: target(instance, {
					size: levelSize(index),
					format: "rgba16float"
				}),
				spare: target(instance, {
					size: levelSize(index),
					format: "rgba16float"
				})
			}));
			const frameParams = uniforms(instance, {
				view: [
					1,
					1,
					1,
					0
				],
				eye: [
					0,
					0,
					CAMERA,
					FOCUS
				],
				forward: [
					0,
					0,
					-1,
					0
				],
				right: [
					1,
					0,
					0,
					0
				],
				up: [
					0,
					1,
					0,
					0
				],
				shard: [
					.54,
					.42,
					.74,
					.5
				],
				accent: [
					.66,
					.33,
					.97,
					0
				],
				marker: [
					0,
					1,
					4,
					CAMERA
				],
				surface: [
					7,
					0,
					0,
					2.4
				]
			});
			const channel = new MessageChannel();
			cleanups.push(() => channel.port1.close());
			const breathe = () => new Promise((resolve) => {
				channel.port1.onmessage = resolve;
				channel.port2.postMessage(0);
			});
			const pending = [];
			const prepare = (item, signature) => {
				const ready = item.compile(signature);
				ready.catch(() => {});
				pending.push(ready);
				return item;
			};
			const groupSize = (scale) => [Math.max(1, Math.round(output.size[0] * scale)), Math.max(1, Math.round(output.size[1] * scale))];
			const groups = LAYER_SCALES.map((scale, index) => ({
				scale,
				layer: target(instance, {
					size: groupSize(scale),
					format: "rgba16float",
					depth: "depth32float"
				}),
				shaded: target(instance, {
					size: groupSize(scale),
					format: "rgba16float"
				}),
				temp: target(instance, {
					size: index === 0 ? [1, 1] : groupSize(scale),
					format: "rgba16float"
				}),
				blurred: target(instance, {
					size: index === 0 ? [1, 1] : groupSize(scale),
					format: "rgba16float"
				}),
				softReady: index !== 0
			}));
			const params = groups.map(() => uniforms(instance, {
				view: [
					1,
					1,
					1,
					0
				],
				look: [
					.7,
					0,
					0,
					0
				]
			}));
			const shades = groups.map(() => uniforms(instance, {
				info: [
					0,
					0,
					0,
					0
				],
				more: [
					0,
					0,
					0,
					0
				]
			}));
			const solids = [];
			const edges = [];
			const shadows = [];
			for (let index = 0; index < groups.length; index += 1) {
				const group = groups[index];
				solids.push(prepare(draw(instance, {
					shader: SHARD_SHADER,
					entry: { fragment: "fs_solid" },
					vertices: 6,
					cull: "none",
					depth: {
						write: true,
						compare: "less"
					},
					label: `aero-shards-solid-${index}`
				}), group.layer));
				await breathe();
				if (disposed) return;
				edges.push(prepare(draw(instance, {
					shader: SHARD_SHADER,
					entry: { fragment: "fs_edge" },
					vertices: 6,
					cull: "none",
					depth: {
						write: false,
						compare: "less"
					},
					blend: "premultiplied",
					label: `aero-shards-edge-${index}`
				}), group.layer));
				await breathe();
				if (disposed) return;
				shadows.push(prepare(draw(instance, {
					shader: SHADOW_SHADER,
					label: `aero-shards-shadow-${index}`,
					set: {
						source: group.layer,
						depthMap: group.layer.depth,
						shadeInfo: shades[index]
					}
				}), group.shaded));
			}
			let markerCapacity = 0;
			let markerBuffer = null;
			let markerData = /* @__PURE__ */ new Float32Array(0);
			const markerDraw = prepare(draw(instance, {
				shader: MARKER_SHADER,
				vertices: 6,
				cull: "none",
				depth: false,
				blend: "premultiplied",
				label: "aero-shards-markers"
			}), scene);
			const ensureMarkers = (needed) => {
				if (needed <= markerCapacity && markerBuffer) return;
				markerCapacity = Math.max(needed, 512);
				markerData = new Float32Array(markerCapacity * MARKER_FLOATS);
				markerBuffer = storage(instance, markerData.byteLength, "read");
				markerDraw.set({
					scene: frameParams,
					markers: markerBuffer
				});
			};
			ensureMarkers(512);
			let capacity = 0;
			let shardBuffer = null;
			let upload = /* @__PURE__ */ new Float32Array(0);
			let staging = /* @__PURE__ */ new Float32Array(0);
			let depths = /* @__PURE__ */ new Float32Array(0);
			const ensureCapacity = (needed) => {
				if (needed <= capacity && shardBuffer) return;
				capacity = Math.max(needed, 256);
				upload = new Float32Array(capacity * FLOATS);
				staging = new Float32Array(capacity * FLOATS);
				depths = new Float32Array(capacity);
				shardBuffer = storage(instance, upload.byteLength, "read");
				groups.forEach((_, index) => {
					solids[index].set({
						scene: frameParams,
						shards: shardBuffer,
						layerInfo: params[index]
					});
					edges[index].set({
						scene: frameParams,
						shards: shardBuffer,
						layerInfo: params[index]
					});
				});
			};
			ensureCapacity(settingsRef.current.count);
			const passes = levels.map((level, index) => {
				const source = index === 0 ? scene : levels[index - 1].main;
				const downParams = uniforms(instance, { texel: [
					0,
					0,
					0,
					0
				] });
				const horizontalParams = uniforms(instance, { texel: [
					0,
					0,
					0,
					0
				] });
				const verticalParams = uniforms(instance, { texel: [
					0,
					0,
					0,
					0
				] });
				return {
					source,
					level,
					downParams,
					horizontalParams,
					verticalParams,
					down: prepare(draw(instance, {
						shader: index === 0 ? PREFILTER_SHADER : DOWNSAMPLE_SHADER,
						label: `aero-shards-down-${index}`,
						set: {
							source,
							linearSampler: linear,
							bloom: downParams
						}
					}), level.main),
					horizontal: prepare(draw(instance, {
						shader: BLUR_SHADER,
						label: `aero-shards-blur-x-${index}`,
						set: {
							source: level.main,
							linearSampler: linear,
							bloom: horizontalParams
						}
					}), level.spare),
					vertical: prepare(draw(instance, {
						shader: BLUR_SHADER,
						label: `aero-shards-blur-y-${index}`,
						set: {
							source: level.spare,
							linearSampler: linear,
							bloom: verticalParams
						}
					}), level.main)
				};
			});
			const finishParams = uniforms(instance, {
				info: [
					0,
					0,
					0,
					1
				],
				paper: [
					0,
					0,
					0,
					0
				],
				mode: [
					0,
					0,
					0,
					0
				]
			});
			const finish = prepare(draw(instance, {
				shader: FINISH_SHADER,
				label: "aero-shards-finish",
				set: {
					sceneTexture: scene,
					linearSampler: linear,
					bloom0: levels[0].main,
					bloom1: levels[1].main,
					bloom2: levels[2].main,
					bloom3: levels[3].main,
					finish: finishParams
				}
			}), { colors: [format] });
			await breathe();
			if (disposed) return;
			const spreadX = DEPTHS.map(() => uniforms(instance, { texel: [
				0,
				0,
				0,
				0
			] }));
			const spreadY = DEPTHS.map(() => uniforms(instance, { texel: [
				0,
				0,
				0,
				0
			] }));
			const mixParams = DEPTHS.map(() => uniforms(instance, { info: [
				1,
				0,
				0,
				0
			] }));
			const layerPasses = [];
			for (let level = 0; level < LEVELS; level += 1) {
				layerPasses.push(groups.map((group, index) => ({
					blurX: prepare(draw(instance, {
						shader: LAYER_BLUR_SHADER,
						label: `aero-shards-depth-x-${level}-${index}`,
						set: {
							source: group.shaded,
							linearSampler: linear,
							spreadInfo: spreadX[level]
						}
					}), group.temp),
					blurY: prepare(draw(instance, {
						shader: LAYER_BLUR_SHADER,
						label: `aero-shards-depth-y-${level}-${index}`,
						set: {
							source: group.temp,
							linearSampler: linear,
							spreadInfo: spreadY[level]
						}
					}), group.blurred),
					sharp: prepare(draw(instance, {
						shader: COMPOSITE_SHADER,
						label: `aero-shards-sharp-${level}-${index}`,
						blend: "premultiplied",
						set: {
							source: group.shaded,
							linearSampler: linear,
							mixInfo: mixParams[level]
						}
					}), scene),
					soft: prepare(draw(instance, {
						shader: COMPOSITE_SHADER,
						label: `aero-shards-soft-${level}-${index}`,
						blend: "premultiplied",
						set: {
							source: group.blurred,
							linearSampler: linear,
							mixInfo: mixParams[level]
						}
					}), scene)
				})));
				await breathe();
				if (disposed) return;
			}
			await Promise.all(pending);
			if (disposed) return;
			channel.port1.close();
			const paths = Array.from({ length: LEVELS }, () => ({
				position: /* @__PURE__ */ new Float32Array(480),
				tangent: /* @__PURE__ */ new Float32Array(480),
				across: /* @__PURE__ */ new Float32Array(480),
				lift: /* @__PURE__ */ new Float32Array(480),
				length: 1
			}));
			const markerCounts = [
				0,
				0,
				0,
				0,
				0
			];
			const markerStarts = [
				0,
				0,
				0,
				0,
				0
			];
			const raw = /* @__PURE__ */ new Float32Array(483);
			const lengths = /* @__PURE__ */ new Float32Array(161);
			const point = [
				0,
				0,
				0
			];
			let pathKey = "";
			const state = {
				visible: false,
				clock: 0,
				last: 0,
				travel: new Float64Array(LEVELS),
				roll: 0,
				twist: 0,
				drift: 0,
				introAt: -1,
				weights: PLACEMENTS.map((_, index) => index === settingsRef.current.placement ? 1 : 0),
				weightVelocity: [
					0,
					0,
					0,
					0
				],
				shards: createShards(settingsRef.current.count, 1337),
				order: [],
				pointer: [.5, .5],
				inside: false,
				presence: 0,
				yaw: 0,
				pitch: 0,
				yawVelocity: 0,
				pitchVelocity: 0,
				pressAt: -1,
				pressPoint: null,
				holding: false,
				hold: 0,
				reach: 0,
				gatherCenter: [
					0,
					0,
					0
				],
				rings: [],
				markerDrift: 0,
				markerTarget: "",
				markerTotal: 0,
				targets: /* @__PURE__ */ new Map(),
				quiet: 0,
				seen: null
			};
			const buildPaths = (aspect) => {
				const closed = state.weights[3] > .999;
				const key = `${aspect.toFixed(4)}|${state.weights.map((w) => w.toFixed(4)).join(",")}`;
				if (key === pathKey) return closed;
				pathKey = key;
				for (let level = 0; level < LEVELS; level += 1) {
					const path = paths[level];
					let total = 0;
					for (let i = 0; i <= SAMPLES; i += 1) {
						const s = i / SAMPLES;
						let x = 0;
						let y = 0;
						let z = 0;
						for (let k = 0; k < 4; k += 1) {
							const weight = state.weights[k];
							if (weight < 1e-4) continue;
							ribbonPoint(k, level, s, aspect, point);
							x += point[0] * weight;
							y += point[1] * weight;
							z += point[2] * weight;
						}
						raw[i * 3] = x;
						raw[i * 3 + 1] = y;
						raw[i * 3 + 2] = z;
						if (i > 0) total += Math.hypot(x - raw[i * 3 - 3], y - raw[i * 3 - 2], z - raw[i * 3 - 1]);
						lengths[i] = total;
					}
					path.length = Math.max(total, .001);
					let cursor = 0;
					for (let i = 0; i < SAMPLES; i += 1) {
						const want = i / 159 * total;
						while (cursor < 159 && lengths[cursor + 1] < want) cursor += 1;
						const span = Math.max(lengths[cursor + 1] - lengths[cursor], 1e-6);
						const f = clamp$2((want - lengths[cursor]) / span, 0, 1);
						for (let c = 0; c < 3; c += 1) path.position[i * 3 + c] = raw[cursor * 3 + c] + (raw[cursor * 3 + 3 + c] - raw[cursor * 3 + c]) * f;
					}
					let px = 0;
					let py = 1;
					let pz = 0;
					for (let i = 0; i < SAMPLES; i += 1) {
						const a = Math.max(0, i - 1);
						const b = Math.min(159, i + 1);
						let tx = path.position[b * 3] - path.position[a * 3];
						let ty = path.position[b * 3 + 1] - path.position[a * 3 + 1];
						let tz = path.position[b * 3 + 2] - path.position[a * 3 + 2];
						const tl = Math.hypot(tx, ty, tz) || 1;
						tx /= tl;
						ty /= tl;
						tz /= tl;
						if (i === 0) {
							px = -ty;
							py = tx;
							pz = 0;
						}
						const along = px * tx + py * ty + pz * tz;
						px -= tx * along;
						py -= ty * along;
						pz -= tz * along;
						const pl = Math.hypot(px, py, pz) || 1;
						px /= pl;
						py /= pl;
						pz /= pl;
						path.tangent[i * 3] = tx;
						path.tangent[i * 3 + 1] = ty;
						path.tangent[i * 3 + 2] = tz;
						path.across[i * 3] = px;
						path.across[i * 3 + 1] = py;
						path.across[i * 3 + 2] = pz;
						path.lift[i * 3] = ty * pz - tz * py;
						path.lift[i * 3 + 1] = tz * px - tx * pz;
						path.lift[i * 3 + 2] = tx * py - ty * px;
					}
				}
				return closed;
			};
			const resize = () => {
				const next = sizeFor();
				if (next[0] === output.size[0] && next[1] === output.size[1]) return;
				output.resize(next);
				scene.resize(next);
				groups.forEach((group) => {
					group.layer.resize(groupSize(group.scale));
					group.shaded.resize(groupSize(group.scale));
					if (group.softReady) {
						group.temp.resize(groupSize(group.scale));
						group.blurred.resize(groupSize(group.scale));
					}
				});
				levels.forEach((level, index) => {
					level.main.resize(levelSize(index));
					level.spare.resize(levelSize(index));
				});
				groups.forEach((group, index) => shadows[index].set({ depthMap: group.layer.depth }));
				state.quiet = 0;
			};
			const sizes = new ResizeObserver(resize);
			sizes.observe(container);
			cleanups.push(() => sizes.disconnect());
			const cam = {
				eye: [
					0,
					0,
					CAMERA
				],
				forward: [
					0,
					0,
					-1
				],
				right: [
					1,
					0,
					0
				],
				up: [
					0,
					1,
					0
				],
				focal: 1
			};
			const updateCamera = (s) => {
				const cy = Math.cos(state.yaw);
				const sy = Math.sin(state.yaw);
				const cp = Math.cos(state.pitch);
				const sp = Math.sin(state.pitch);
				cam.eye[0] = sy * cp * CAMERA;
				cam.eye[1] = sp * CAMERA;
				cam.eye[2] = cy * cp * CAMERA;
				cam.forward[0] = -sy * cp;
				cam.forward[1] = -sp;
				cam.forward[2] = -cy * cp;
				const rl = Math.hypot(cam.forward[2], cam.forward[0]) || 1;
				cam.right[0] = -cam.forward[2] / rl;
				cam.right[1] = 0;
				cam.right[2] = cam.forward[0] / rl;
				cam.up[0] = cam.right[1] * cam.forward[2] - cam.right[2] * cam.forward[1];
				cam.up[1] = cam.right[2] * cam.forward[0] - cam.right[0] * cam.forward[2];
				cam.up[2] = cam.right[0] * cam.forward[1] - cam.right[1] * cam.forward[0];
				cam.focal = output.size[1] * .5 * CAMERA * s.scale;
			};
			const ray = [
				0,
				0,
				1
			];
			const rayAt = (px, py) => {
				const x = (px - .5) * output.size[0];
				const y = (.5 - py) * output.size[1];
				ray[0] = cam.forward[0] * cam.focal + cam.right[0] * x + cam.up[0] * y;
				ray[1] = cam.forward[1] * cam.focal + cam.right[1] * x + cam.up[1] * y;
				ray[2] = cam.forward[2] * cam.focal + cam.right[2] * x + cam.up[2] * y;
				const length = Math.hypot(ray[0], ray[1], ray[2]) || 1;
				ray[0] /= length;
				ray[1] /= length;
				ray[2] /= length;
				return ray;
			};
			const simulate = (s, dt, reduced) => {
				const aspect = output.size[0] / Math.max(output.size[1], 1);
				const closed = buildPaths(aspect);
				const introOn = s.intro && !reduced;
				const introAge = state.introAt < 0 ? 0 : state.clock - state.introAt;
				const hover = s.mouseInteraction && !reduced ? state.presence * s.mouseStrength : 0;
				let rx = 0;
				let ry = 0;
				let rz = 0;
				if (hover > .001) {
					rayAt(state.pointer[0], state.pointer[1]);
					rx = ray[0];
					ry = ray[1];
					rz = ray[2];
				}
				const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
				const h = dt / Math.max(steps, 1);
				const halfHeight = output.size[1] * .5;
				const rings = state.rings.map((ring) => {
					const life = ring.age / RING_SECONDS;
					return {
						x: ring.x,
						y: ring.y,
						age: ring.age,
						strength: (1 - Math.exp(-ring.age / .06)) * (1 - life) * (1 - life)
					};
				});
				const screenOf = (x, y, z, out) => {
					const ex = x - cam.eye[0];
					const ey = y - cam.eye[1];
					const ez = z - cam.eye[2];
					const depth = Math.max(ex * cam.forward[0] + ey * cam.forward[1] + ez * cam.forward[2], .05);
					out[0] = (ex * cam.right[0] + ey * cam.right[1] + ez * cam.right[2]) * cam.focal / depth / halfHeight;
					out[1] = (ex * cam.up[0] + ey * cam.up[1] + ez * cam.up[2]) * cam.focal / depth / halfHeight;
					return depth;
				};
				const ringBand = (sx, sy, level) => {
					let total = 0;
					for (const ring of rings) {
						const radius = Math.max(0, ring.age - level * .07) * 2.3;
						const distance = Math.hypot(sx - ring.x, sy - ring.y);
						total += Math.exp(-((distance - radius) * (distance - radius)) / .012) * ring.strength;
					}
					return total;
				};
				const flat = [0, 0];
				const shards = state.shards;
				const twistWeight = Math.min(1, s.twist);
				for (let index = 0; index < shards.length; index += 1) {
					const shard = shards[index];
					const level = shard.level;
					const path = paths[level];
					let s0 = (shard.phase + state.travel[level]) % 1;
					let appear = 1;
					let introBank = 0;
					if (introOn) {
						const local = clamp$2((introAge - (level * .22 + Math.max(0, s0 - .1) * (2.4 - (LEVELS - 1) * .22) + shard.arrive * .15)) / .9, 0, 1);
						appear = smoother(local);
						const glide = (1 - local) * (1 - local);
						s0 = closed ? s0 - glide * .06 : Math.max(0, s0 - glide * .06);
						introBank = glide * .9 * shard.sign;
					}
					shard.s = s0;
					const f = (s0 % 1 + 1) % 1 * 159;
					const i0 = Math.floor(f);
					const i1 = Math.min(i0 + 1, 159);
					const t = f - i0;
					const at = (array, c) => array[i0 * 3 + c] + (array[i1 * 3 + c] - array[i0 * 3 + c]) * t;
					const cx = at(path.position, 0);
					const cy = at(path.position, 1);
					const cz = at(path.position, 2);
					const tx = at(path.tangent, 0);
					const ty = at(path.tangent, 1);
					const tz = at(path.tangent, 2);
					const ax0 = at(path.across, 0);
					const ay0 = at(path.across, 1);
					const az0 = at(path.across, 2);
					const lx0 = at(path.lift, 0);
					const ly0 = at(path.lift, 1);
					const lz0 = at(path.lift, 2);
					const angle = s.twist * (s0 * TAU * .6 + state.twist + level * 1.7);
					const ca = Math.cos(angle);
					const sa = Math.sin(angle);
					const ax = ax0 * ca + lx0 * sa;
					const ay = ay0 * ca + ly0 * sa;
					const az = az0 * ca + lz0 * sa;
					const bx = lx0 * ca - ax0 * sa;
					const by = ly0 * ca - ay0 * sa;
					const bz = lz0 * ca - az0 * sa;
					const depthScale = DEPTHS[level] / CAMERA;
					const width = s.spread * (.15 + .035 * DEPTHS[level]) * (.8 + .3 * Math.sin(s0 * TAU * 1.3 + level * .8));
					const lane = shard.lane * width;
					const layer = shard.layer * .012 * depthScale;
					const taper = closed ? 1 : smoother(s0 / .12) * smoother((1 - s0) / .12);
					const billow = s.billow * .16 * depthScale * Math.sin(s0 * TAU * 1.3 - state.drift * .5 + level * 1.1) * (.4 + .6 * taper);
					const sway = s.billow * .06 * depthScale * Math.sin(s0 * TAU * .8 - state.drift * .35 + level * 2.4);
					const wobble = .009 * depthScale;
					const drift = state.drift;
					const hx = cx + lx0 * billow + ax0 * sway + ax * lane + bx * layer + Math.sin(drift * shard.rate[0] + shard.drift[0]) * wobble;
					const hy = cy + ly0 * billow + ay0 * sway + ay * lane + by * layer + Math.sin(drift * shard.rate[1] + shard.drift[1]) * wobble;
					const hz = cz + lz0 * billow + az0 * sway + az * lane + bz * layer + Math.sin(drift * shard.rate[2] + shard.drift[2]) * wobble;
					let fx = 0;
					let fy = 0;
					let fz = 0;
					let tiltTarget = 0;
					const px = hx + shard.offset[0];
					const py = hy + shard.offset[1];
					const pz = hz + shard.offset[2];
					if (hover > .001) {
						const ex = px - cam.eye[0];
						const ey = py - cam.eye[1];
						const ez = pz - cam.eye[2];
						const along = ex * rx + ey * ry + ez * rz;
						const qx = ex - rx * along;
						const qy = ey - ry * along;
						const qz = ez - rz * along;
						const gap = Math.hypot(qx, qy, qz);
						const reach = .24 * depthScale / s.scale;
						const falloff = Math.exp(-(gap * gap) / (reach * reach));
						if (falloff > .002 && gap > 1e-5) {
							const nx = qx / gap;
							const ny = qy / gap;
							const nz = qz / gap;
							const sideways = (nx * tx + ny * ty + nz * tz) * .7;
							const strength = hover * falloff * 9 * depthScale;
							fx += (nx - tx * sideways) * strength;
							fy += (ny - ty * sideways) * strength;
							fz += (nz - tz * sideways) * strength;
							tiltTarget += hover * falloff * 1.1 * (nx * ax0 + ny * ay0 + nz * az0);
						}
					}
					if (state.hold > .001 && shard.joined) {
						const slot = shard.slot;
						const orbit = slot[0] + state.clock * (.8 / (.12 + slot[1])) * slot[3];
						const radius = slot[1] / s.scale;
						const gx = state.gatherCenter[0] + Math.cos(orbit) * radius;
						const gy = state.gatherCenter[1] + Math.sin(orbit) * radius * .75;
						const gz = state.gatherCenter[2] + Math.sin(orbit) * radius * .45 + slot[2] * .3;
						shard.gather += (state.hold - shard.gather) * (1 - Math.exp(-dt / .3));
						const pull = shard.gather * 30;
						fx += (gx - px) * pull;
						fy += (gy - py) * pull;
						fz += (gz - pz) * pull;
						tiltTarget += shard.gather * .6 * Math.sin(orbit);
					} else shard.gather += (0 - shard.gather) * (1 - Math.exp(-dt / .2));
					if (rings.length) {
						screenOf(px, py, pz, flat);
						for (const ring of rings) {
							const radius = Math.max(0, ring.age - level * .07) * 2.3;
							const dxr = flat[0] - ring.x;
							const dyr = flat[1] - ring.y;
							const distance = Math.hypot(dxr, dyr);
							const band = Math.exp(-((distance - radius) * (distance - radius)) / .012) * ring.strength;
							if (band > .01) {
								shard.flash = Math.max(shard.flash, band * .75);
								const outward = Math.max(distance, .05);
								const ux = (cam.right[0] * dxr + cam.up[0] * dyr) / outward;
								const uy = (cam.right[1] * dxr + cam.up[1] * dyr) / outward;
								const uz = (cam.right[2] * dxr + cam.up[2] * dyr) / outward;
								tiltTarget += band * 1.4 * (ux * ax0 + uy * ay0 + uz * az0);
								const push = band * 2.2 * depthScale / Math.max(distance, .05);
								fx += (cam.right[0] * dxr + cam.up[0] * dyr) * push;
								fy += (cam.right[1] * dxr + cam.up[1] * dyr) * push;
								fz += (cam.right[2] * dxr + cam.up[2] * dyr) * push;
							}
						}
					}
					const stiffness = 24 * (1 - shard.gather * .95);
					for (let step = 0; step < steps; step += 1) {
						shard.velocity[0] += (fx - stiffness * shard.offset[0] - 7.5 * shard.velocity[0]) * h;
						shard.velocity[1] += (fy - stiffness * shard.offset[1] - 7.5 * shard.velocity[1]) * h;
						shard.velocity[2] += (fz - stiffness * shard.offset[2] - 7.5 * shard.velocity[2]) * h;
						shard.offset[0] += shard.velocity[0] * h;
						shard.offset[1] += shard.velocity[1] * h;
						shard.offset[2] += shard.velocity[2] * h;
						shard.tiltVelocity += (90 * (tiltTarget - shard.tilt) - 15 * shard.tiltVelocity) * h;
						shard.tilt += shard.tiltVelocity * h;
					}
					shard.flash *= Math.exp(-dt / .45);
					const ox = hx + shard.offset[0];
					const oy = hy + shard.offset[1];
					const oz = hz + shard.offset[2];
					shard.position[0] = ox;
					shard.position[1] = oy;
					shard.position[2] = oz;
					let vx = cam.eye[0] - ox;
					let vy = cam.eye[1] - oy;
					let vz = cam.eye[2] - oz;
					const vl = Math.hypot(vx, vy, vz) || 1;
					vx /= vl;
					vy /= vl;
					vz /= vl;
					let dx = tx + shard.velocity[0] * .05;
					let dy = ty + shard.velocity[1] * .05;
					let dz = tz + shard.velocity[2] * .05;
					const facingPart = dx * vx + dy * vy + dz * vz;
					dx -= vx * facingPart;
					dy -= vy * facingPart;
					dz -= vz * facingPart;
					let dl = Math.hypot(dx, dy, dz);
					if (dl < 1e-4) {
						dx = cam.right[0];
						dy = cam.right[1];
						dz = cam.right[2];
						dl = 1;
					}
					dx /= dl;
					dy /= dl;
					dz /= dl;
					const wx = vy * dz - vz * dy;
					const wy = vz * dx - vx * dz;
					const wz = vx * dy - vy * dx;
					const yaw = shard.yaw + .05 * Math.sin(state.clock * shard.flutter[1] * .7 + shard.flutter[0]);
					const cyaw = Math.cos(yaw);
					const syaw = Math.sin(yaw);
					const kx = dx * cyaw + wx * syaw;
					const ky = dy * cyaw + wy * syaw;
					const kz = dz * cyaw + wz * syaw;
					const jx = wx * cyaw - dx * syaw;
					const jy = wy * cyaw - dy * syaw;
					const jz = wz * cyaw - dz * syaw;
					const wave = .8 * twistWeight * Math.sin(angle) + .3 * Math.sin(s0 * TAU * 1.6 - state.roll * .55 + level * .9 + shard.lane * .7);
					const flutter = .06 * Math.sin(state.clock * shard.flutter[1] + shard.flutter[0]);
					const bank = MAX_BANK * Math.tanh((wave + shard.bank + flutter + shard.tilt + introBank) / MAX_BANK);
					const cb = Math.cos(bank);
					const sb = Math.sin(bank);
					const mx = vx * cb + jx * sb;
					const my = vy * cb + jy * sb;
					const mz = vz * cb + jz * sb;
					const pitch = shard.pitch + .2 * Math.sin(s0 * TAU * 1.1 - state.roll * .4 + level * 2.1);
					const cp = Math.cos(pitch);
					const sp = Math.sin(pitch);
					const axisX = kx * cp + mx * sp;
					const axisY = ky * cp + my * sp;
					const axisZ = kz * cp + mz * sp;
					const nx = mx * cp - kx * sp;
					const ny = my * cp - ky * sp;
					const nz = mz * cp - kz * sp;
					const ex = ox - cam.eye[0];
					const ey = oy - cam.eye[1];
					const ez = oz - cam.eye[2];
					const viewDepth = ex * cam.forward[0] + ey * cam.forward[1] + ez * cam.forward[2];
					depths[index] = viewDepth;
					const core = 1 - .45 * shard.lane * shard.lane;
					const size = .062 * s.shardSize * shard.size * GROWTH[level] * appear * Math.sqrt(taper) * core;
					const o = index * FLOATS;
					staging[o] = ox;
					staging[o + 1] = oy;
					staging[o + 2] = oz;
					staging[o + 3] = size > 1e-5 ? size : 0;
					staging[o + 4] = axisX;
					staging[o + 5] = axisY;
					staging[o + 6] = axisZ;
					staging[o + 7] = shard.thickness;
					staging[o + 8] = nx;
					staging[o + 9] = ny;
					staging[o + 10] = nz;
					staging[o + 11] = shard.tint;
					for (let k = 0; k < 10; k += 1) staging[o + 12 + k] = shard.shape[k];
					staging[o + 22] = shard.sides;
					staging[o + 23] = shard.flash;
				}
				let markerTotal = 0;
				for (let level = 0; level < LEVELS; level += 1) {
					markerCounts[level] = 0;
					markerStarts[level] = 0;
				}
				if (s.markers >= 0) {
					const ratio = output.size[1] / Math.max(container.clientHeight, 1);
					const pointerX = (state.pointer[0] - .5) * 2 * aspect;
					const pointerY = (.5 - state.pointer[1]) * 2;
					const engaged = s.mouseInteraction && !reduced ? state.presence : 0;
					const previousTargets = state.targets;
					const nextTargets = /* @__PURE__ */ new Map();
					const targetEase = 1 - Math.exp(-dt / .12);
					let nearestKey = "";
					let nearestGap = 72;
					for (let level = LEVELS - 1; level >= 0; level -= 1) {
						markerStarts[level] = markerTotal;
						const depth = DEPTHS[level];
						const depthScale = depth / CAMERA;
						const spacing = .42 * Math.pow(depthScale, .55);
						const halfW = aspect * depth / (CAMERA * s.scale) * 1.12 + spacing;
						const halfH = depth / (CAMERA * s.scale) * 1.12 + spacing;
						const drift = state.markerDrift;
						const phase = MARKER_PHASES[level];
						const i0 = Math.floor((drift - halfW) / spacing - phase[0]);
						const i1 = Math.ceil((drift + halfW) / spacing - phase[0]);
						const j0 = Math.floor(-halfH / spacing - phase[1]);
						const j1 = Math.ceil(halfH / spacing - phase[1]);
						const band = s.spread * (.15 + .035 * depth) * 1.4;
						const position = paths[level].position;
						for (let i = i0; i <= i1; i += 1) for (let j = j0; j <= j1; j += 1) {
							if (latticeHash(level, i, j, 11) > .5) continue;
							const x = (i + phase[0]) * spacing - drift;
							const y = (j + phase[1]) * spacing;
							const z = CAMERA - depth;
							const markerDepth = screenOf(x, y, z, flat);
							if (Math.abs(flat[0]) > aspect * 1.05 || Math.abs(flat[1]) > 1.05) continue;
							let best = 1e400;
							for (let k = 0; k < SAMPLES; k += 2) {
								const dx = x - position[k * 3];
								const dy = y - position[k * 3 + 1];
								const dz = z - position[k * 3 + 2];
								const d2 = dx * dx + dy * dy + dz * dz;
								if (d2 < best) best = d2;
							}
							const near = Math.exp(-best / (band * band));
							const blinkSeed = latticeHash(level, i, j, 23);
							const blinkRate = latticeHash(level, i, j, 37);
							const blink = blinkSeed < .07 ? .5 + .5 * Math.sin(state.clock * (1.4 + blinkRate * 2.2) + blinkRate * 40) : 0;
							const pointerGap = Math.hypot(flat[0] - pointerX, flat[1] - pointerY) * halfHeight / ratio;
							const key = `${level}:${i}:${j}`;
							if (level <= 2 && engaged > .01 && pointerGap < nearestGap) {
								nearestGap = pointerGap;
								nearestKey = key;
							}
							const wanted = key === state.markerTarget ? engaged * (1 - smoother((pointerGap - 30) / 42)) : 0;
							const before = previousTargets.get(key) ?? 0;
							const target = before + (wanted - before) * targetEase;
							if (target > .002) nextTargets.set(key, target);
							const bracket = Math.max(smoother((blink - .55) / .4), target);
							let ring = 0;
							if (rings.length) ring = ringBand(flat[0], flat[1], level);
							let reveal = 1;
							if (introOn) {
								const across = clamp$2((flat[0] / aspect + 1) * .5, 0, 1);
								reveal = smoother((introAge - (level * .22 + .35 + across * (2.0999999999999996 - (LEVELS - 1) * .22))) / .5);
							}
							const fade = FADE[level] * (1 - smoother((markerDepth - 3) / 10) * .45) * reveal;
							if (fade < .002) continue;
							if (markerTotal >= markerCapacity) ensureMarkers(markerCapacity * 2);
							const o = markerTotal * MARKER_FLOATS;
							markerData[o] = x;
							markerData[o + 1] = y;
							markerData[o + 2] = z;
							markerData[o + 3] = fade;
							markerData[o + 4] = .42 + .5 * near + blink * .9 + target * 1.3 + ring * 2.5;
							markerData[o + 5] = bracket;
							markerData[o + 6] = 1 + .15 * near + .3 * blink + .2 * target;
							markerData[o + 7] = 0;
							markerTotal += 1;
							markerCounts[level] += 1;
						}
					}
					state.targets = nextTargets;
					state.markerTarget = nearestKey;
				}
				state.markerTotal = markerTotal;
			};
			const render = (s, dt, reduced) => {
				updateCamera(s);
				const shards = state.shards;
				ensureCapacity(shards.length);
				simulate(s, dt, reduced);
				if (state.order.length !== shards.length) state.order = shards.map((_, index) => index);
				const order = state.order;
				for (let i = 0; i < shards.length; i += 1) depths[i] += shards[i].level * 100;
				for (let i = 1; i < order.length; i += 1) {
					const value = order[i];
					const key = depths[value];
					let j = i - 1;
					while (j >= 0 && depths[order[j]] < key) {
						order[j + 1] = order[j];
						j -= 1;
					}
					order[j + 1] = value;
				}
				const counts = [
					0,
					0,
					0,
					0,
					0
				];
				for (let slot = 0; slot < order.length; slot += 1) {
					const from = order[slot] * FLOATS;
					const to = slot * FLOATS;
					counts[shards[order[slot]].level] += 1;
					for (let k = 0; k < FLOATS; k += 1) upload[to + k] = staging[from + k];
				}
				shardBuffer?.write(upload.subarray(0, shards.length * FLOATS));
				if (state.markerTotal > 0) markerBuffer?.write(markerData.subarray(0, state.markerTotal * MARKER_FLOATS));
				const starts = [
					0,
					0,
					0,
					0,
					0
				];
				let running = 0;
				for (let level = LEVELS - 1; level >= 0; level -= 1) {
					starts[level] = running;
					running += counts[level];
				}
				frameParams.set({
					view: [
						output.size[0],
						output.size[1],
						cam.focal,
						state.clock
					],
					eye: [
						cam.eye[0],
						cam.eye[1],
						cam.eye[2],
						FOCUS
					],
					forward: [
						cam.forward[0],
						cam.forward[1],
						cam.forward[2],
						s.depthOfField * output.size[1] * .03
					],
					right: [
						cam.right[0],
						cam.right[1],
						cam.right[2],
						output.size[1] * .05
					],
					up: [
						cam.up[0],
						cam.up[1],
						cam.up[2],
						s.lightMode ? 1 : 0
					],
					shard: [...s.shard, 0],
					accent: [...s.accent, 0],
					surface: s.material,
					marker: [
						s.markers,
						output.size[1] / Math.max(container.clientHeight, 1),
						4 * (output.size[1] / Math.max(container.clientHeight, 1)),
						FOCUS
					]
				});
				passes.forEach(({ downParams, horizontalParams, verticalParams, source, level }) => {
					downParams.set({ texel: [
						.5 / source.size[0],
						.5 / source.size[1],
						.75,
						.5
					] });
					horizontalParams.set({ texel: [
						1 / level.main.size[0],
						0,
						0,
						0
					] });
					verticalParams.set({ texel: [
						0,
						1 / level.main.size[1],
						0,
						0
					] });
				});
				const paper = s.paper ?? [
					0,
					0,
					0
				];
				const blooming = s.glow > .001 && !s.lightMode;
				finishParams.set({
					info: [
						s.grain,
						Math.floor(state.clock * 24),
						blooming ? s.glow : 0,
						1.3
					],
					paper: [
						paper[0],
						paper[1],
						paper[2],
						s.paper ? 1 : 0
					],
					mode: [
						s.lightMode ? 1 : 0,
						s.vignette,
						0,
						0
					]
				});
				const coc = s.depthOfField * output.size[1] * .012;
				const cap = output.size[1] * .02;
				const plan = DEPTHS.map((depth, level) => {
					const sigma = Math.min(coc * Math.abs(1 - SHARD_FOCUS / depth), cap);
					const groupIndex = sigma >= 2.2 ? 1 : 0;
					const group = groups[groupIndex];
					const soft = sigma >= .45;
					if (soft && !group.softReady) {
						group.softReady = true;
						group.temp.resize(groupSize(group.scale));
						group.blurred.resize(groupSize(group.scale));
					}
					const size = group.layer.size;
					params[groupIndex].set({
						view: [
							size[0],
							size[1],
							cam.focal * (size[0] / output.size[0]),
							0
						],
						look: [
							s.lightMode ? .5 : .7,
							0,
							0,
							0
						]
					});
					const local = sigma * group.scale;
					spreadX[level].set({ texel: [
						1 / size[0],
						0,
						local,
						0
					] });
					spreadY[level].set({ texel: [
						0,
						1 / size[1],
						local,
						0
					] });
					mixParams[level].set({ info: [
						FADE[level],
						0,
						0,
						0
					] });
					const step = Math.max(.6, 1.4 * (size[0] / Math.max(container.clientWidth, 1)));
					const shadowStrength = s.material === MATERIALS.glass ? 0 : s.lightMode ? .32 : .62;
					shades[groupIndex].set({
						info: [
							step * .55,
							step * .85,
							shadowStrength,
							0
						],
						more: [
							45e-5,
							0,
							0,
							0
						]
					});
					return {
						group,
						groupIndex,
						soft
					};
				});
				frame(instance, (current) => {
					for (let level = LEVELS - 1; level >= 0; level -= 1) {
						const { group, groupIndex, soft } = plan[level];
						const steps = layerPasses[level][groupIndex];
						if (counts[level] > 0) {
							current.pass({
								target: group.layer,
								clear: [
									0,
									0,
									0,
									0
								],
								clearDepth: 1
							}, (pass) => {
								pass.draw(solids[groupIndex], {
									instances: counts[level],
									firstInstance: starts[level]
								});
								pass.draw(edges[groupIndex], {
									instances: counts[level],
									firstInstance: starts[level]
								});
							});
							current.pass({
								target: group.shaded,
								clear: [
									0,
									0,
									0,
									0
								]
							}, (pass) => pass.draw(shadows[groupIndex]));
							if (soft) {
								current.pass({
									target: group.temp,
									clear: [
										0,
										0,
										0,
										0
									]
								}, (pass) => pass.draw(steps.blurX));
								current.pass({
									target: group.blurred,
									clear: [
										0,
										0,
										0,
										0
									]
								}, (pass) => pass.draw(steps.blurY));
							}
						}
						current.pass({
							target: scene,
							clear: level === LEVELS - 1 ? [
								0,
								0,
								0,
								0
							] : false
						}, (pass) => {
							if (markerCounts[level] > 0) pass.draw(markerDraw, {
								instances: markerCounts[level],
								firstInstance: markerStarts[level]
							});
							if (counts[level] > 0) pass.draw(soft ? steps.soft : steps.sharp);
						});
					}
					passes.forEach((pass, index) => {
						const level = levels[index];
						if (!blooming) {
							current.pass({
								target: level.main,
								clear: [
									0,
									0,
									0,
									0
								]
							}, () => {});
							return;
						}
						current.pass({
							target: level.main,
							clear: [
								0,
								0,
								0,
								0
							]
						}, (p) => p.draw(pass.down));
						current.pass({
							target: level.spare,
							clear: [
								0,
								0,
								0,
								0
							]
						}, (p) => p.draw(pass.horizontal));
						current.pass({
							target: level.main,
							clear: [
								0,
								0,
								0,
								0
							]
						}, (p) => p.draw(pass.vertical));
					});
					current.pass({
						target: output,
						clear: [
							0,
							0,
							0,
							0
						]
					}, (pass) => pass.draw(finish));
				});
			};
			const tick = (now) => {
				raf = requestAnimationFrame(tick);
				if (!state.visible || document.hidden) {
					state.last = now;
					return;
				}
				const s = settingsRef.current;
				const dt = state.last ? Math.min((now - state.last) / 1e3, .05) : 0;
				state.last = now;
				const reduced = prefersReduced();
				state.clock += dt;
				if (state.introAt < 0) state.introAt = state.clock;
				if (state.shards.length !== s.count) {
					state.shards = createShards(s.count, 1337);
					state.order = [];
				}
				const moving = !s.paused && !reduced;
				if (moving) {
					for (let level = 0; level < LEVELS; level += 1) state.travel[level] = (state.travel[level] + dt * s.speed * .09 / paths[level].length) % 1;
					state.roll += dt * s.speed * 1;
					state.twist += dt * s.speed * .08;
					state.drift += dt * s.speed;
				}
				const goal = PLACEMENTS.map((_, index) => index === s.placement ? 1 : 0);
				let settling = false;
				const decay = Math.exp(-4 * dt);
				for (let index = 0; index < 4; index += 1) {
					const offset = state.weights[index] - goal[index];
					const momentum = state.weightVelocity[index] + 4 * offset;
					state.weights[index] = goal[index] + (offset + momentum * dt) * decay;
					state.weightVelocity[index] = (state.weightVelocity[index] - 4 * momentum * dt) * decay;
					if (Math.abs(state.weights[index] - goal[index]) > 5e-4) settling = true;
				}
				if (!settling) {
					state.weights = goal;
					state.weightVelocity = [
						0,
						0,
						0,
						0
					];
				}
				const engaged = s.mouseInteraction && state.inside && !reduced;
				state.presence += ((engaged ? 1 : 0) - state.presence) * (1 - Math.exp(-dt / .25));
				const lean = engaged ? s.parallax : 0;
				const targetYaw = (state.pointer[0] - .5) * lean * .14;
				const targetPitch = (state.pointer[1] - .5) * lean * .08;
				state.yawVelocity += (38 * (targetYaw - state.yaw) - 11 * state.yawVelocity) * dt;
				state.pitchVelocity += (38 * (targetPitch - state.pitch) - 11 * state.pitchVelocity) * dt;
				state.yaw += state.yawVelocity * dt;
				state.pitch += state.pitchVelocity * dt;
				const leaning = Math.abs(targetYaw - state.yaw) + Math.abs(targetPitch - state.pitch) > 1e-4 || Math.abs(state.yawVelocity) + Math.abs(state.pitchVelocity) > 1e-4;
				if (state.pressAt >= 0 && state.pressPoint && s.holdToGather && !reduced && state.clock - state.pressAt > .18) {
					if (!state.holding) {
						state.holding = true;
						updateCamera(s);
						rayAt(state.pressPoint[0], state.pressPoint[1]);
						const travelTo = FOCUS / Math.max(ray[0] * cam.forward[0] + ray[1] * cam.forward[1] + ray[2] * cam.forward[2], .2);
						state.gatherCenter = [
							cam.eye[0] + ray[0] * travelTo,
							cam.eye[1] + ray[1] * travelTo,
							cam.eye[2] + ray[2] * travelTo
						];
						state.reach = 0;
					}
					state.hold = Math.min(1, state.hold + dt / .5);
					state.reach = Math.min(state.reach + dt * .5, .55);
					const reach = (.22 + state.reach) / s.scale;
					for (const shard of state.shards) {
						if (shard.joined || shard.level > 2) continue;
						const gx = shard.position[0] - state.gatherCenter[0];
						const gy = shard.position[1] - state.gatherCenter[1];
						if (gx * gx + gy * gy < reach * reach) shard.joined = true;
					}
				} else if (state.hold > 0) {
					state.hold = Math.max(0, state.hold - dt / .3);
					if (state.hold === 0) for (const shard of state.shards) shard.joined = false;
				}
				for (const ring of state.rings) ring.age += dt;
				state.rings = state.rings.filter((ring) => ring.age < RING_SECONDS);
				if (moving) state.markerDrift += dt * s.speed * .045;
				const flashing = state.shards.some((shard) => shard.flash > .01 || Math.abs(shard.tiltVelocity) > .01 || Math.abs(shard.tilt) > .01);
				const transient = settling || leaning || flashing || state.presence > .002 || state.rings.length > 0 || state.hold > 0 || s.intro && !reduced && state.clock - state.introAt < 3.9;
				if (state.seen !== s || transient || moving) state.quiet = 0;
				else state.quiet += 1;
				state.seen = s;
				if (state.quiet > 30) return;
				resize();
				render(s, dt, reduced);
			};
			const local = (event) => {
				const rect = container.getBoundingClientRect();
				return {
					point: [(event.clientX - rect.left) / Math.max(rect.width, 1), (event.clientY - rect.top) / Math.max(rect.height, 1)],
					inside: event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom
				};
			};
			const onMove = (event) => {
				const hit = local(event);
				state.inside = hit.inside;
				if (hit.inside) state.pointer = hit.point;
			};
			const onLeave = () => {
				state.inside = false;
			};
			const onDown = (event) => {
				const s = settingsRef.current;
				if (event.button !== 0 || prefersReduced() || !s.mouseInteraction) return;
				if (event.target instanceof Element && event.target.closest("a, button, input, textarea, select, label, [role=\"button\"]")) return;
				const hit = local(event);
				if (!hit.inside) return;
				state.pointer = hit.point;
				state.pressAt = state.clock;
				state.pressPoint = hit.point;
			};
			const onUp = () => {
				const s = settingsRef.current;
				if (state.pressAt < 0) return;
				if (!state.holding && s.pulseOnClick && state.pressPoint) {
					const aspect = output.size[0] / Math.max(output.size[1], 1);
					state.rings.push({
						x: (state.pressPoint[0] * 2 - 1) * aspect,
						y: 1 - state.pressPoint[1] * 2,
						age: 0
					});
					if (state.rings.length > MAX_RINGS) state.rings.shift();
				}
				if (state.holding) {
					for (const shard of state.shards) if (shard.joined) shard.tiltVelocity += 9 * shard.sign;
				}
				state.pressAt = -1;
				state.holding = false;
			};
			window.addEventListener("pointermove", onMove, { passive: true });
			window.addEventListener("pointerdown", onDown);
			window.addEventListener("pointerup", onUp);
			window.addEventListener("pointercancel", onUp);
			document.documentElement.addEventListener("pointerleave", onLeave);
			cleanups.push(() => {
				window.removeEventListener("pointermove", onMove);
				window.removeEventListener("pointerdown", onDown);
				window.removeEventListener("pointerup", onUp);
				window.removeEventListener("pointercancel", onUp);
				document.documentElement.removeEventListener("pointerleave", onLeave);
			});
			const visibility = new IntersectionObserver((entries) => {
				state.visible = entries.some((entry) => entry.isIntersecting);
			});
			visibility.observe(container);
			cleanups.push(() => visibility.disconnect());
			raf = requestAnimationFrame(tick);
		};
		start().catch(fail);
		return () => {
			disposed = true;
			cancelAnimationFrame(raf);
			cleanups.forEach((cleanup) => cleanup());
			gpu?.dispose();
			canvas.remove();
		};
	}, []);
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		ref: containerRef,
		className: [ROOT, className].filter(Boolean).join(" "),
		style
	});
}
gsapWithCSS.registerPlugin(ScrollTrigger);
var WIPES = {
	up: "linear-gradient(to top, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
	down: "linear-gradient(to bottom, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
	left: "linear-gradient(to left, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
	right: "linear-gradient(to right, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
	center: "radial-gradient(farthest-corner at 50% 50%, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))"
};
var AnimatedContent = ({ children, container, distance = 100, direction = "vertical", reverse = false, duration = .8, ease = "power3.out", initialOpacity = 0, animateOpacity = true, scale = 1, blur = 0, rotate = 0, tilt = 0, wipe = "none", threshold = .1, delay = 0, stagger = 0, staggerFrom = "start", trigger = "scroll", once = true, scrub = false, disappearAfter = 0, disappearDuration = .5, disappearEase = "power3.in", onStart, onComplete, onDisappearanceComplete, className = "", style, ...props }) => {
	const ref = import_react.useRef(null);
	const callbacksRef = import_react.useRef({
		onStart,
		onComplete,
		onDisappearanceComplete
	});
	callbacksRef.current = {
		onStart,
		onComplete,
		onDisappearanceComplete
	};
	import_react.useEffect(() => {
		const el = ref.current;
		if (!el) return void 0;
		let scroller = container || document.getElementById("snap-main-container") || null;
		if (typeof scroller === "string") scroller = document.querySelector(scroller);
		const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
		const ctx = gsapWithCSS.context(() => {
			const targets = stagger > 0 && el.children.length ? Array.from(el.children) : [el];
			const horizontal = direction === "horizontal";
			const axis = horizontal ? "x" : "y";
			const sign = reverse ? -1 : 1;
			const mask = WIPES[wipe];
			gsapWithCSS.set(el, { visibility: "visible" });
			if (reduce) {
				callbacksRef.current.onComplete?.();
				return;
			}
			const from = {
				[axis]: distance * sign,
				scale,
				opacity: animateOpacity ? initialOpacity : 1
			};
			const to = {
				[axis]: 0,
				scale: 1,
				opacity: 1,
				duration,
				ease
			};
			if (blur > 0) {
				from.filter = `blur(${blur}px)`;
				to.filter = "blur(0px)";
			}
			if (rotate) {
				from.rotation = rotate * sign;
				to.rotation = 0;
			}
			if (tilt) {
				const tiltAxis = horizontal ? "rotationY" : "rotationX";
				from[tiltAxis] = horizontal ? -tilt * sign : tilt * sign;
				to[tiltAxis] = 0;
				from.transformPerspective = 900;
				to.transformPerspective = 900;
			}
			if (mask) {
				gsapWithCSS.set(targets, {
					maskImage: mask,
					webkitMaskImage: mask
				});
				from["--ac-wipe"] = 0;
				to["--ac-wipe"] = 1;
			}
			if (stagger > 0) to.stagger = {
				each: stagger,
				from: staggerFrom
			};
			const settle = () => {
				if (scrub) return;
				gsapWithCSS.set(targets, { clearProps: mask ? "filter,transform,maskImage,webkitMaskImage" : "filter,transform" });
			};
			const disappear = () => {
				if (disappearAfter <= 0) return;
				const out = {
					[axis]: -distance * sign,
					scale: .8,
					opacity: animateOpacity ? initialOpacity : 0,
					delay: disappearAfter,
					duration: disappearDuration,
					ease: disappearEase,
					onComplete: () => callbacksRef.current.onDisappearanceComplete?.()
				};
				if (blur > 0) out.filter = `blur(${blur}px)`;
				if (stagger > 0) out.stagger = {
					each: stagger,
					from: staggerFrom
				};
				gsapWithCSS.to(targets, out);
			};
			const tl = gsapWithCSS.timeline({
				paused: true,
				onStart: () => callbacksRef.current.onStart?.(),
				onComplete: () => {
					callbacksRef.current.onComplete?.();
					settle();
					if (once && !scrub) disappear();
				}
			});
			tl.fromTo(targets, from, to, scrub ? 0 : Math.max(delay, 0));
			if (trigger === "mount") {
				tl.play();
				return;
			}
			const start = `top ${(1 - threshold) * 100}%`;
			if (scrub) {
				ScrollTrigger.create({
					trigger: el,
					scroller,
					start,
					end: `top ${Math.max((1 - threshold) * 100 - 45, 5)}%`,
					scrub: scrub === true ? true : Math.max(Number(scrub) || 0, .01),
					animation: tl
				});
				return;
			}
			ScrollTrigger.create({
				trigger: el,
				scroller,
				start,
				once,
				onEnter: () => tl.play(),
				onLeaveBack: once ? void 0 : () => {
					if (mask) gsapWithCSS.set(targets, {
						maskImage: mask,
						webkitMaskImage: mask
					});
					tl.reverse();
				}
			});
		}, el);
		return () => ctx.revert();
	}, [
		container,
		distance,
		direction,
		reverse,
		duration,
		ease,
		initialOpacity,
		animateOpacity,
		scale,
		blur,
		rotate,
		tilt,
		wipe,
		threshold,
		delay,
		stagger,
		staggerFrom,
		trigger,
		once,
		scrub,
		disappearAfter,
		disappearDuration,
		disappearEase
	]);
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		ref,
		className: ["invisible", className].filter(Boolean).join(" "),
		style,
		...props,
		children
	});
};
var BOLT = `data:image/svg+xml;charset=utf-8,${encodeURIComponent("<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"64\" height=\"64\" viewBox=\"0 0 64 64\"><path d=\"M39 3 12 37h17l-4 24 27-34H35z\" fill=\"#fff\"/></svg>")}`;
var RASTER = 560;
var CELL = 4;
var FAR = 1e20;
var ARCS = 5;
var PULSES = 3;
var PIXEL_BUDGET = 4e6;
var hexToRgb$1 = (hex) => {
	let h = String(hex || "").replace("#", "");
	if (h.length === 3) h = h.replace(/./g, (c) => c + c);
	const n = parseInt(h.slice(0, 6), 16);
	return Number.isNaN(n) ? [
		1,
		1,
		1
	] : [
		(n >> 16 & 255) / 255,
		(n >> 8 & 255) / 255,
		(n & 255) / 255
	];
};
var transformLine = (f, d, v, z, n) => {
	let k = 0;
	v[0] = 0;
	z[0] = -1e20;
	z[1] = FAR;
	for (let q = 1; q < n; q++) {
		let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
		while (s <= z[k]) {
			k--;
			s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
		}
		k++;
		v[k] = q;
		z[k] = s;
		z[k + 1] = FAR;
	}
	k = 0;
	for (let q = 0; q < n; q++) {
		while (z[k + 1] < q) k++;
		d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
	}
};
var transformGrid = (grid, w, h) => {
	const n = Math.max(w, h);
	const f = new Float64Array(n);
	const d = new Float64Array(n);
	const v = new Int32Array(n);
	const z = new Float64Array(n + 1);
	for (let x = 0; x < w; x++) {
		for (let y = 0; y < h; y++) f[y] = grid[y * w + x];
		transformLine(f, d, v, z, h);
		for (let y = 0; y < h; y++) grid[y * w + x] = d[y];
	}
	for (let y = 0; y < h; y++) {
		for (let x = 0; x < w; x++) f[x] = grid[y * w + x];
		transformLine(f, d, v, z, w);
		for (let x = 0; x < w; x++) grid[y * w + x] = d[x];
	}
};
var blurLine = (src, dst, offset, stride, n, r) => {
	const scale = 1 / (2 * r + 1);
	let sum = 0;
	for (let i = 0; i <= r && i < n; i++) sum += src[offset + i * stride];
	for (let i = 0; i < n; i++) {
		dst[offset + i * stride] = sum * scale;
		if (i + r + 1 < n) sum += src[offset + (i + r + 1) * stride];
		if (i - r >= 0) sum -= src[offset + (i - r) * stride];
	}
};
var blurGrid = (grid, w, h, r) => {
	const tmp = new Float32Array(w * h);
	for (let pass = 0; pass < 3; pass++) {
		for (let y = 0; y < h; y++) blurLine(grid, tmp, y * w, 1, w, r);
		for (let x = 0; x < w; x++) blurLine(tmp, grid, x, w, h, r);
	}
};
var readCoverage = (data, w, h) => {
	const coverage = new Float32Array(w * h);
	let clear = 0;
	for (let i = 0; i < w * h; i++) if (data[i * 4 + 3] < 250) clear++;
	if (clear > w * h * .01) {
		for (let i = 0; i < w * h; i++) coverage[i] = data[i * 4 + 3] / 255;
		return coverage;
	}
	let r = 0;
	let g = 0;
	let b = 0;
	let n = 0;
	const sample = (i) => {
		r += data[i * 4];
		g += data[i * 4 + 1];
		b += data[i * 4 + 2];
		n++;
	};
	for (let x = 0; x < w; x++) {
		sample(x);
		sample((h - 1) * w + x);
	}
	for (let y = 0; y < h; y++) {
		sample(y * w);
		sample(y * w + w - 1);
	}
	r /= n;
	g /= n;
	b /= n;
	for (let i = 0; i < w * h; i++) {
		const diff = Math.max(Math.abs(data[i * 4] - r), Math.abs(data[i * 4 + 1] - g), Math.abs(data[i * 4 + 2] - b));
		coverage[i] = Math.min(1, Math.max(0, (diff - 24) / 48));
	}
	return coverage;
};
var sampleField = (shape, x, y) => {
	const { field, width, height } = shape;
	const cx = Math.min(Math.max(x, .5), width - .5);
	const cy = Math.min(Math.max(y, .5), height - .5);
	const x0 = Math.min(Math.floor(cx - .5), width - 2);
	const y0 = Math.min(Math.floor(cy - .5), height - 2);
	const tx = cx - .5 - x0;
	const ty = cy - .5 - y0;
	const i = y0 * width + x0;
	const top = field[i] + (field[i + 1] - field[i]) * tx;
	return top + (field[i + width] + (field[i + width + 1] - field[i + width]) * tx - top) * ty + Math.hypot(x - cx, y - cy);
};
var traceShape = (image) => {
	const iw = image.naturalWidth || image.width;
	const ih = image.naturalHeight || image.height;
	if (!iw || !ih) return null;
	const fit = RASTER / Math.max(iw, ih);
	const w = Math.max(2, Math.round(iw * fit));
	const h = Math.max(2, Math.round(ih * fit));
	const canvas = document.createElement("canvas");
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	if (!ctx) return null;
	ctx.drawImage(image, 0, 0, w, h);
	const coverage = readCoverage(ctx.getImageData(0, 0, w, h).data, w, h);
	let left = w;
	let top = h;
	let right = -1;
	let bottom = -1;
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
		if (coverage[y * w + x] <= .01) continue;
		if (x < left) left = x;
		if (x > right) right = x;
		if (y < top) top = y;
		if (y > bottom) bottom = y;
	}
	if (right < 0) return null;
	const logoWidth = right - left + 1;
	const logoHeight = bottom - top + 1;
	const pad = Math.ceil(Math.max(logoWidth, logoHeight) * .25) + 2;
	const width = logoWidth + pad * 2;
	const height = logoHeight + pad * 2;
	const outer = new Float32Array(width * height);
	const inner = new Float32Array(width * height);
	for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
		const sx = x - pad + left;
		const sy = y - pad + top;
		const a = sx >= 0 && sy >= 0 && sx < w && sy < h ? coverage[sy * w + sx] : 0;
		const i = y * width + x;
		if (a >= 1) {
			outer[i] = 0;
			inner[i] = FAR;
		} else if (a <= 0) {
			outer[i] = FAR;
			inner[i] = 0;
		} else {
			const e = .5 - a;
			outer[i] = e > 0 ? e * e : 0;
			inner[i] = e < 0 ? e * e : 0;
		}
	}
	transformGrid(outer, width, height);
	transformGrid(inner, width, height);
	const field = new Float32Array(width * height);
	for (let i = 0; i < width * height; i++) field[i] = Math.sqrt(outer[i]) - Math.sqrt(inner[i]);
	const points = [];
	for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
		const i = y * width + x;
		const d = field[i];
		if (d > 0) continue;
		if (field[i - 1] <= 0 && field[i + 1] <= 0 && field[i - width] <= 0 && field[i + width] <= 0) continue;
		const gx = field[i + 1] - field[i - 1];
		const gy = field[i + width] - field[i - width];
		const len = Math.hypot(gx, gy) || 1;
		points.push(x + .5 - d * gx / len, y + .5 - d * gy / len);
	}
	const stride = Math.max(1, Math.ceil(points.length / 2 / 3e3)) * 2;
	const edges = [];
	for (let i = 0; i < points.length; i += stride) edges.push(points[i], points[i + 1]);
	const size = Math.max(logoWidth, logoHeight);
	const glowPad = Math.ceil(size * .7 / CELL);
	const glowWidth = Math.ceil(logoWidth / CELL) + glowPad * 2;
	const glowHeight = Math.ceil(logoHeight / CELL) + glowPad * 2;
	const tight = new Float32Array(glowWidth * glowHeight);
	for (let y = 0; y < height; y++) {
		const gy = Math.floor((y - pad) / CELL) + glowPad;
		for (let x = 0; x < width; x++) {
			const gx = Math.floor((x - pad) / CELL) + glowPad;
			tight[gy * glowWidth + gx] += Math.exp(-Math.abs(field[y * width + x]) / 1.5) / 16;
		}
	}
	const wide = tight.slice();
	const tightRadius = Math.max(1, Math.round(size * .035 / CELL));
	const wideRadius = Math.max(2, Math.round(size * .13 / CELL));
	blurGrid(tight, glowWidth, glowHeight, tightRadius);
	blurGrid(wide, glowWidth, glowHeight, wideRadius);
	const tightNorm = Math.sqrt(2 * Math.PI * (tightRadius * tightRadius + tightRadius)) * CELL / 3;
	const wideNorm = Math.sqrt(2 * Math.PI * (wideRadius * wideRadius + wideRadius)) * CELL / 3;
	const glow = new Float32Array(glowWidth * glowHeight * 2);
	for (let i = 0; i < glowWidth * glowHeight; i++) {
		glow[i * 2] = tight[i] * tightNorm;
		glow[i * 2 + 1] = wide[i] * wideNorm;
	}
	return {
		field,
		edges,
		width,
		height,
		pad,
		logoWidth,
		logoHeight,
		glow,
		glowWidth,
		glowHeight,
		glowOffset: pad - glowPad * CELL
	};
};
var spawnArc = (shape, time, focus) => {
	const { edges, logoWidth, logoHeight } = shape;
	const count = edges.length / 2;
	if (count < 2) return null;
	const size = Math.max(logoWidth, logoHeight);
	let i = Math.floor(Math.random() * count);
	if (focus) {
		let found = false;
		for (let attempt = 0; attempt < 40 && !found; attempt++) {
			const j = Math.floor(Math.random() * count);
			if (Math.hypot(edges[j * 2] - focus.x, edges[j * 2 + 1] - focus.y) < focus.radius) {
				i = j;
				found = true;
			}
		}
		if (!found) return null;
	}
	const ax = edges[i * 2];
	const ay = edges[i * 2 + 1];
	for (let attempt = 0; attempt < 24; attempt++) {
		const j = Math.floor(Math.random() * count);
		const bx = edges[j * 2];
		const by = edges[j * 2 + 1];
		const len = Math.hypot(bx - ax, by - ay);
		if (len < size * .08 || len > size * .3) continue;
		const nx = -(by - ay) / len;
		const ny = (bx - ax) / len;
		const bow = len * (.2 + Math.random() * .3);
		const mx = (ax + bx) / 2;
		const my = (ay + by) / 2;
		const left = sampleField(shape, mx + nx * bow, my + ny * bow);
		const right = sampleField(shape, mx - nx * bow, my - ny * bow);
		if (Math.max(left, right) <= 0) continue;
		return {
			ax,
			ay,
			bx,
			by,
			bow: left >= right ? bow : -bow,
			seed: 1 + Math.random() * 60,
			born: time,
			life: .35 + Math.random() * .45
		};
	}
	return null;
};
var vertex = `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;
var fragment = `#version 300 es
precision highp float;
precision highp int;

uniform sampler2D tFieldFrom;
uniform sampler2D tGlowFrom;
uniform sampler2D tFieldTo;
uniform sampler2D tGlowTo;
uniform vec4 uMapFrom;
uniform vec4 uSizeFrom;
uniform vec4 uMapTo;
uniform vec4 uSizeTo;
uniform float uMorph;
uniform vec2 uResolution;
uniform float uUnit;
uniform float uTime;
uniform float uPresence;
uniform vec3 uHover;
uniform float uHoverRadius;
uniform vec4 uPulses[${PULSES}];
uniform float uPulseBoost;
uniform float uFlash;
uniform vec3 uColor;
uniform vec3 uGlowColor;
uniform float uIntensity;
uniform float uGlow;
uniform float uThickness;
uniform float uStrands;
uniform float uBend;
uniform float uCrackle;
uniform float uFlicker;
uniform float uFill;
uniform float uInk;
uniform vec4 uArcEnds[${ARCS}];
uniform vec4 uArcShape[${ARCS}];

in vec2 vUv;
out vec4 fragColor;

uint scramble(uint x) {
  x ^= x >> 16u;
  x *= 0x7feb352du;
  x ^= x >> 15u;
  x *= 0x846ca68bu;
  x ^= x >> 16u;
  return x;
}

float fieldAt(sampler2D tex, vec4 map, vec4 size, vec2 p) {
  vec2 f = (p - map.xy) / map.z;
  vec2 c = clamp(f, vec2(0.5), size.xy - 0.5);
  return (textureLod(tex, c / size.xy, 0.0).r + length(f - c)) * map.z;
}

vec2 glowAt(sampler2D tex, vec4 map, vec4 size, vec2 p) {
  vec2 f = (p - map.xy) / map.z - map.w;
  return textureLod(tex, f / (size.zw * ${CELL}.0), 0.0).rg;
}

float shape(vec2 p, float k) {
  float to = fieldAt(tFieldTo, uMapTo, uSizeTo, p);
  if (k >= 1.0) return to;
  return mix(fieldAt(tFieldFrom, uMapFrom, uSizeFrom, p), to, k);
}

vec2 aura(vec2 p, float k) {
  vec2 to = glowAt(tGlowTo, uMapTo, uSizeTo, p);
  if (k >= 1.0) return to;
  return mix(glowAt(tGlowFrom, uMapFrom, uSizeFrom, p), to, k);
}

vec4 corner(ivec2 c, uint seed) {
  uint h = scramble(uint(c.x) * 0x8da6b343u + uint(c.y) * 0xd8163841u + seed * 0xcb1ab31fu);
  return vec4(uvec4(h, h >> 8u, h >> 16u, h >> 24u) & 255u) / 127.5 - 1.0;
}

vec2 drift(vec2 p, uint seed, out mat2 jac) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec2 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  ivec2 c = ivec2(i);
  vec4 ga = corner(c, seed);
  vec4 gb = corner(c + ivec2(1, 0), seed);
  vec4 gc = corner(c + ivec2(0, 1), seed);
  vec4 gd = corner(c + ivec2(1, 1), seed);
  vec2 fb = f - vec2(1.0, 0.0);
  vec2 fc = f - vec2(0.0, 1.0);
  vec2 fd = f - vec2(1.0);
  vec2 va = vec2(dot(ga.xy, f), dot(ga.zw, f));
  vec2 vb = vec2(dot(gb.xy, fb), dot(gb.zw, fb));
  vec2 vc = vec2(dot(gc.xy, fc), dot(gc.zw, fc));
  vec2 vd = vec2(dot(gd.xy, fd), dot(gd.zw, fd));
  vec2 k = va - vb - vc + vd;
  vec4 g = ga + u.x * (gb - ga) + u.y * (gc - ga) + u.x * u.y * (ga - gb - gc + gd);
  jac = mat2(
    g.xy + du * (u.yx * k.x + vec2(vb.x - va.x, vc.x - va.x)),
    g.zw + du * (u.yx * k.y + vec2(vb.y - va.y, vc.y - va.y))
  );
  return va + u.x * (vb - va) + u.y * (vc - va) + u.x * u.y * k;
}

float wobble(vec2 p, uint seed) {
  mat2 jac;
  return drift(p, seed, jac).x;
}

vec2 ripple(vec2 p, out float surge) {
  vec2 push = vec2(0.0);
  surge = 0.0;
  float width = uUnit * 10.0;
  for (int i = 0; i < ${PULSES}; i++) {
    vec4 pulse = uPulses[i];
    if (pulse.w <= 0.0) continue;
    vec2 d = p - pulse.xy;
    float dist = length(d);
    float front = (dist - pulse.z * uUnit * 150.0) / width;
    float env = exp(-front * front) * pulse.w * exp(-pulse.z * 1.7) * smoothstep(0.0, uUnit * 8.0, dist);
    push += d / max(dist, 1.0) * env * cos(front * 2.2) * uUnit * 7.5;
    surge += env;
  }
  return push;
}

vec2 wander(vec2 p, float t, uint seed, float reachScale, out mat2 jac, out vec2 sway) {
  vec2 q = p / uUnit;
  mat2 ja;
  mat2 jb;
  mat2 jc;
  mat2 jd;
  vec2 a = drift(q * 0.028 + vec2(t * 0.29, t * 0.21), seed, ja);
  vec2 b = drift(q * 0.085 + a * 0.4 + vec2(t * 0.83, -t * 0.61) + 17.0, seed + 1u, jb);
  vec2 c = drift(p / 9.0 + b * 0.6 + vec2(t * 1.9, t * 1.3) + 5.0, seed + 2u, jc);
  vec2 d = drift(p / 4.1 + vec2(-t * 2.7, t * 2.2) + 11.0, seed + 3u, jd);
  float bendAmp = uBend * 8.0 * reachScale;
  float rippleAmp = uBend * 3.2 * reachScale;
  float crinkleAmp = uCrackle * 1.5 * reachScale;
  jac = ja * (0.028 * bendAmp) + jb * (0.085 * rippleAmp) + jc * (crinkleAmp / 9.0) + jd * (crinkleAmp * 0.35 / 4.1);
  sway = (a * bendAmp + b * rippleAmp) * uUnit;
  return sway + (c + d * 0.35) * crinkleAmp;
}

vec2 glowShape(float line, float spread, float w) {
  float x = abs(line);
  float y = abs(spread);
  return vec2(exp(-x * x / (w * w * 0.5)) + exp(-y / (w * 2.2)) * 0.6, exp(-y / (w * 4.5)) * 0.5);
}

void addArc(vec2 p, vec4 ends, vec4 info, float t, inout vec3 light, inout float energy, inout float hot) {
  if (info.y < 0.002) return;
  vec2 ab = ends.zw - ends.xy;
  float len = max(length(ab), 1.0);
  vec2 dir = ab / len;
  vec2 rel = p - ends.xy;
  float s = dot(rel, dir);
  float h = dot(rel, vec2(-dir.y, dir.x));
  float margin = abs(info.x) + uCrackle * (2.0 + len * 0.08) + uThickness * 12.0 + 10.0;
  if (s < -margin || s > len + margin || abs(h) > margin) return;
  float u = clamp(s / len, 0.0, 1.0);
  float taper = sin(3.14159265 * u);
  float bendSlope = s > 0.0 && s < len ? 3.14159265 / len * cos(3.14159265 * u) : 0.0;
  float beyond = max(-s, 0.0) + max(s - len, 0.0);
  for (int c = 0; c < 2; c++) {
    uint seed = uint(info.z * 131.0) + uint(c) * 29u + 7u;
    float jag = 0.0;
    float jagSlope = 0.0;
    float wave = max(len * 0.3, 14.0);
    float weight = uCrackle * (1.5 + len * 0.05) * (c == 0 ? 1.0 : 1.5);
    for (int o = 0; o < 3; o++) {
      mat2 jac;
      float n = drift(vec2(s / wave + info.z * 3.0, t * (1.4 + float(o) * 1.1)), seed + uint(o), jac).x;
      jag += n * weight;
      jagSlope += jac[0].x * weight / wave;
      wave *= 0.42;
      weight *= 0.4;
    }
    float offset = (info.x + jag) * taper;
    float offsetSlope = (info.x + jag) * bendSlope + jagSlope * taper;
    float across = (h - offset) / sqrt(1.0 + offsetSlope * offsetSlope);
    float gap = length(vec2(beyond, across));
    float w = uThickness * (c == 0 ? 0.9 : 0.6);
    vec2 g = glowShape(gap, gap, w);
    float k = info.y * (c == 0 ? 1.0 : 0.45);
    light += (uColor * g.x + uGlowColor * g.y * uGlow) * k;
    energy += (g.x + g.y * uGlow) * k;
    hot += exp(-gap * gap / (w * w * 0.16)) * k * (c == 0 ? 1.0 : 0.0);
  }
}

void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uResolution;
  float t = uTime;
  vec3 light = vec3(0.0);
  float energy = 0.0;
  float hot = 0.0;

  float surge;
  vec2 pr = p - ripple(p, surge);
  float k = uMorph >= 1.0 ? 1.0 : smoothstep(0.0, 1.0, clamp(uMorph * 1.7 - 0.35 + 0.35 * wobble(p / uUnit * 0.018, 41u), 0.0, 1.0));
  float transit = uMorph >= 1.0 ? 0.0 : sin(3.14159265 * uMorph);
  float base = shape(pr, k);

  vec2 toHover = p - uHover.xy;
  float heat = min(uHover.z * exp(-dot(toHover, toHover) / (uHoverRadius * uHoverRadius)) + surge * 1.4 + transit * 0.5, 2.0);
  float heatCap = min(uHover.z + uPulseBoost * 1.4 + transit * 0.5, 2.0);
  float breath = 1.0 + uFlicker * 0.6 * wobble(vec2(t * 2.1, 7.0), 3u);
  float grow = uPresence;

  float edge = abs(base);
  vec2 halo = aura(pr, k);
  float ink = uInk;
  float bloom = (halo.x * 0.16 + halo.y * 0.08) * (1.0 - ink * 0.65) * uGlow * (1.0 + heat * 1.2);
  float body = smoothstep(0.75, -0.75, base) * uFill * (0.06 + 1.2 * min(halo.x, 1.0)) * (1.0 + heat * 0.5);
  light += uGlowColor * bloom * grow * grow;
  energy += bloom * grow * grow;

  float reachScale = mix(0.15, 1.0, grow) * (1.0 + heat * 0.9);
  float reach = (uUnit * uBend * 16.0 + uCrackle * 3.0) * (1.0 + heatCap * 0.9) + uThickness * 20.0 + 8.0;
  if (edge < reach && grow > 0.0) {
    float fade = smoothstep(reach, reach * 0.55, edge);
    vec2 q = pr / uUnit;
    float count = min(uStrands + heat * 2.5, 6.0);
    float limit = min(uStrands + heatCap * 2.5, 6.0);
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      if (fi >= limit) break;
      float present = clamp(count - fi, 0.0, 1.0);
      if (present <= 0.0) continue;
      uint seed = uint(i) * 7u + 3u;
      mat2 jac;
      vec2 sway;
      float lead = i == 0 ? 1.0 : 0.0;
      vec2 warped = pr + wander(pr, t * (1.0 + fi * 0.19), seed, reachScale * mix(0.6 + fi * 0.2, 0.7, lead), jac, sway);
      float dw = shape(warped, k);
      vec2 slope = vec2(shape(warped + vec2(1.0, 0.0), k), shape(warped + vec2(0.0, 1.0), k)) - dw;
      float d = dw / max(length(slope + jac * slope), 0.3);
      float spread = shape(pr + sway, k);
      float swell = 0.5 + 0.5 * wobble(q * 0.06 + vec2(t * 0.9, fi * 5.1 - t * 0.6), seed + 8u);
      float w = uThickness * mix(0.5, 1.0, lead) * (0.5 + swell);
      float vis = mix(0.3 + 0.45 * smoothstep(-0.25, 0.2, wobble(q * 0.035 + vec2(t * 0.21, fi * 3.7), seed + 5u)), 1.0, lead);
      float spark = 1.0 - uFlicker * 0.3 * (0.5 + 0.5 * wobble(vec2(t * 6.0, fi * 2.3), seed + 6u));
      float weight = max(vis, heat * 0.85) * spark * fade * present * (0.7 + 0.6 * swell);
      vec2 g = glowShape(d, spread, w) * weight;
      float soft = mix(1.0, mix(0.5, 1.0, lead), ink);
      vec3 stroke = mix(uColor, uGlowColor, ink * (1.0 - lead) * 0.65);
      float haze = uGlow * (1.0 + heat) * (1.0 - ink * 0.7);
      light += stroke * g.x * soft + uGlowColor * g.y * haze;
      energy += g.x * soft + g.y * haze;
      hot += exp(-d * d / (w * w * 0.16)) * lead * weight;
    }
    light *= grow;
    energy *= grow;
  }

  for (int i = 0; i < ${ARCS}; i++) addArc(pr, uArcEnds[i], uArcShape[i], t, light, energy, hot);

  float gain = uIntensity * breath * (1.0 + heat * 0.45) * (1.0 + uFlash * 0.3) * 1.4;
  float alpha = 1.0 - exp(-energy * gain);
  vec3 color = mix(1.0 - exp(-light * gain), alpha * light / max(energy, 1e-4), ink);
  color = mix(color, vec3(alpha), clamp(hot * grow, 0.0, 1.0) * ink * 0.85);
  float tint = (1.0 - exp(-body * gain * 1.2)) * grow * grow * (1.0 - ink * 0.82);
  color += uGlowColor * tint * (1.0 - alpha);
  alpha += tint * (1.0 - alpha);
  float grain = (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  alpha = clamp(alpha + grain, 0.0, 1.0);
  fragColor = vec4(clamp(color + grain, 0.0, alpha), alpha);
}
`;
var ElectricLogo = ({ src = BOLT, color = "#ecc7ff", glowColor = "#ad6dff", scale = .7, intensity = 1, glow = 1, thickness = 1.5, strands = 4, bend = .6, crackle = 1.5, arcs = 1, flicker = .6, fill = 0, speed = 2.5, interactive = true, cursorIntensity = .75, cursorRadius = 100, theme = "dark", onRender, className = "", style }) => {
	const containerRef = import_react.useRef(null);
	const settingsRef = import_react.useRef(null);
	const shapeRef = import_react.useRef(null);
	import_react.useEffect(() => {
		settingsRef.current = {
			color,
			glowColor,
			scale,
			intensity,
			glow,
			thickness,
			strands,
			bend,
			crackle,
			arcs,
			flicker,
			fill,
			speed,
			interactive,
			cursorIntensity,
			cursorRadius,
			theme,
			onRender
		};
	});
	import_react.useEffect(() => {
		let alive = true;
		const image = new Image();
		image.crossOrigin = "anonymous";
		image.decoding = "async";
		image.onload = () => {
			if (!alive) return;
			let traced = null;
			try {
				traced = traceShape(image);
			} catch {
				traced = null;
			}
			if (traced) shapeRef.current = traced;
		};
		image.src = src || BOLT;
		return () => {
			alive = false;
			image.onload = null;
		};
	}, [src]);
	import_react.useEffect(() => {
		const container = containerRef.current;
		if (!container) return void 0;
		const renderer = new Renderer({
			dpr: Math.min(window.devicePixelRatio || 1, 2),
			alpha: true,
			premultipliedAlpha: true,
			antialias: false
		});
		const gl = renderer.gl;
		const gl2 = gl;
		if (!renderer.isWebgl2) {
			gl.getExtension("WEBGL_lose_context")?.loseContext();
			return;
		}
		gl.clearColor(0, 0, 0, 0);
		const canvas = gl.canvas;
		canvas.style.display = "block";
		canvas.style.width = "100%";
		canvas.style.height = "100%";
		container.appendChild(canvas);
		const makeSlot = () => ({
			shape: null,
			field: new Texture(gl, {
				image: new Float32Array([1e3]),
				width: 1,
				height: 1,
				internalFormat: gl2.R16F,
				format: gl2.RED,
				type: gl.FLOAT,
				minFilter: gl.LINEAR,
				magFilter: gl.LINEAR,
				generateMipmaps: false,
				flipY: false,
				unpackAlignment: 1
			}),
			glow: new Texture(gl, {
				image: new Float32Array([0, 0]),
				width: 1,
				height: 1,
				internalFormat: gl2.RG16F,
				format: gl2.RG,
				type: gl.FLOAT,
				minFilter: gl.LINEAR,
				magFilter: gl.LINEAR,
				generateMipmaps: false,
				flipY: false,
				unpackAlignment: 1
			})
		});
		const slots = [makeSlot(), makeSlot()];
		const arcEnds = Array.from({ length: 20 }, () => 0);
		const arcShape = Array.from({ length: 20 }, () => 0);
		const pulseData = Array.from({ length: 12 }, () => 0);
		const uniforms = {
			tFieldFrom: { value: slots[1].field },
			tGlowFrom: { value: slots[1].glow },
			tFieldTo: { value: slots[0].field },
			tGlowTo: { value: slots[0].glow },
			uMapFrom: { value: [
				0,
				0,
				1,
				0
			] },
			uSizeFrom: { value: [
				1,
				1,
				1,
				1
			] },
			uMapTo: { value: [
				0,
				0,
				1,
				0
			] },
			uSizeTo: { value: [
				1,
				1,
				1,
				1
			] },
			uMorph: { value: 1 },
			uResolution: { value: [1, 1] },
			uUnit: { value: 1 },
			uTime: { value: 0 },
			uPresence: { value: 0 },
			uHover: { value: [
				0,
				0,
				0
			] },
			uHoverRadius: { value: 120 },
			uPulses: { value: pulseData },
			uPulseBoost: { value: 0 },
			uFlash: { value: 0 },
			uColor: { value: [
				1,
				1,
				1
			] },
			uGlowColor: { value: [
				.43,
				.48,
				1
			] },
			uIntensity: { value: 1 },
			uGlow: { value: 1 },
			uThickness: { value: 1.8 },
			uStrands: { value: 3 },
			uBend: { value: 1 },
			uCrackle: { value: 1 },
			uFlicker: { value: .4 },
			uFill: { value: .5 },
			uInk: { value: 0 },
			uArcEnds: { value: arcEnds },
			uArcShape: { value: arcShape }
		};
		const mesh = new Mesh(gl, {
			geometry: new Triangle(gl),
			program: new Program(gl, {
				vertex,
				fragment,
				uniforms,
				depthTest: false,
				depthWrite: false
			})
		});
		const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
		const pointer = {
			x: 0,
			y: 0,
			over: false
		};
		const hover = {
			x: 0,
			y: 0,
			vx: 0,
			vy: 0,
			power: 0
		};
		const sparks = [];
		const pulses = [];
		let target = 0;
		let pending = null;
		let morph = 1;
		let burst = null;
		let progress = 0;
		let ink = 0;
		const hues = [[
			1,
			1,
			1
		], [
			1,
			1,
			1
		]];
		let settled = false;
		let time = 0;
		let width = 1;
		let height = 1;
		let raf = 0;
		let last = performance.now();
		let visible = true;
		const load = (slot, next) => {
			slot.shape = next;
			slot.field.image = next.field;
			slot.field.width = next.width;
			slot.field.height = next.height;
			slot.field.needsUpdate = true;
			slot.glow.image = next.glow;
			slot.glow.width = next.glowWidth;
			slot.glow.height = next.glowHeight;
			slot.glow.needsUpdate = true;
		};
		const place = (shape, s) => {
			const fit = Math.max(1e-4, Math.min(width * s.scale / shape.logoWidth, height * s.scale / shape.logoHeight));
			return {
				fit,
				ox: width / 2 - (shape.pad + shape.logoWidth / 2) * fit,
				oy: height / 2 - (shape.pad + shape.logoHeight / 2) * fit,
				unit: Math.max(shape.logoWidth, shape.logoHeight) * fit / 100
			};
		};
		let resizePending = false;
		const applyResize = () => {
			width = Math.max(1, container.clientWidth);
			height = Math.max(1, container.clientHeight);
			renderer.dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(PIXEL_BUDGET / (width * height)));
			renderer.setSize(width, height);
			uniforms.uResolution.value = [width, height];
		};
		const resize = () => {
			resizePending = true;
			start();
		};
		const frame = (now) => {
			raf = 0;
			if (resizePending) {
				resizePending = false;
				applyResize();
			}
			const s = settingsRef.current;
			const dt = Math.min(.05, Math.max(0, (now - last) / 1e3));
			last = now;
			const incoming = shapeRef.current;
			if (incoming && incoming !== slots[target].shape) pending = incoming;
			if (pending && morph >= 1) {
				if (slots[target].shape) {
					target = 1 - target;
					morph = 0;
					sparks.length = 0;
				}
				load(slots[target], pending);
				pending = null;
			}
			if (morph < 1) morph = Math.min(1, morph + dt / (pending ? .3 : 1.6));
			const to = slots[target].shape;
			const from = morph < 1 ? slots[1 - target].shape : null;
			if (to) progress = Math.min(1, progress + dt / 1.4);
			const presence = progress * progress * (3 - 2 * progress);
			if (to && s) {
				const near = place(to, s);
				const far = from ? place(from, s) : near;
				const blend = morph * morph * (3 - 2 * morph);
				const unit = far.unit + (near.unit - far.unit) * blend;
				const engaged = s.interactive && pointer.over;
				if (engaged && hover.power < .01) {
					hover.x = pointer.x;
					hover.y = pointer.y;
					hover.vx = 0;
					hover.vy = 0;
				}
				hover.vx += ((pointer.x - hover.x) * 120 - hover.vx * 19) * dt;
				hover.vy += ((pointer.y - hover.y) * 120 - hover.vy * 19) * dt;
				hover.x += hover.vx * dt;
				hover.y += hover.vy * dt;
				hover.power += ((engaged ? 1 : 0) - hover.power) * (1 - Math.exp(-dt / (engaged ? .3 : .55)));
				const motion = reducedMotion ? .2 : 1;
				time += dt * s.speed * motion;
				for (let i = sparks.length - 1; i >= 0; i--) if (time - sparks[i].born > sparks[i].life) sparks.splice(i, 1);
				const focus = (spot) => ({
					x: (spot.x - near.ox) / near.fit,
					y: (spot.y - near.oy) / near.fit,
					radius: Math.max(1, s.cursorRadius) / near.fit
				});
				if (burst && morph >= 1 && s.arcs > 0) for (let i = 0; i < 3 && sparks.length < ARCS; i++) {
					const spark = spawnArc(to, time, focus(burst));
					if (spark) sparks.push(spark);
				}
				burst = null;
				if (!reducedMotion && presence > .8 && morph >= 1 && sparks.length < ARCS) {
					const chance = dt * s.speed * s.arcs;
					if (Math.random() < chance * 6 * hover.power * s.cursorIntensity) {
						const spark = spawnArc(to, time, focus(hover));
						if (spark) sparks.push(spark);
					} else if (Math.random() < chance * 2.2) {
						const spark = spawnArc(to, time, null);
						if (spark) sparks.push(spark);
					}
				}
				for (let i = 0; i < ARCS; i++) {
					const o = i * 4;
					const spark = sparks[i];
					if (!spark) {
						arcShape[o + 1] = 0;
						continue;
					}
					const k = (time - spark.born) / spark.life;
					arcEnds[o] = near.ox + spark.ax * near.fit;
					arcEnds[o + 1] = near.oy + spark.ay * near.fit;
					arcEnds[o + 2] = near.ox + spark.bx * near.fit;
					arcEnds[o + 3] = near.oy + spark.by * near.fit;
					arcShape[o] = spark.bow * near.fit;
					arcShape[o + 1] = Math.sin(Math.PI * Math.min(1, Math.max(0, k))) * presence;
					arcShape[o + 2] = spark.seed;
				}
				let boost = 0;
				let flash = 0;
				for (let i = pulses.length - 1; i >= 0; i--) if ((now - pulses[i].born) / 1e3 > 2) pulses.splice(i, 1);
				for (let i = 0; i < PULSES; i++) {
					const o = i * 4;
					const pulse = pulses[i];
					if (!pulse) {
						pulseData[o + 3] = 0;
						continue;
					}
					const age = (now - pulse.born) / 1e3;
					pulseData[o] = pulse.x;
					pulseData[o + 1] = pulse.y;
					pulseData[o + 2] = age;
					pulseData[o + 3] = 1;
					boost = Math.max(boost, Math.exp(-age * 1.7));
					flash += Math.exp(-age * 7);
				}
				const fromSlot = slots[1 - target];
				uniforms.tFieldTo.value = slots[target].field;
				uniforms.tGlowTo.value = slots[target].glow;
				uniforms.tFieldFrom.value = fromSlot.field;
				uniforms.tGlowFrom.value = fromSlot.glow;
				uniforms.uMapTo.value = [
					near.ox,
					near.oy,
					near.fit,
					to.glowOffset
				];
				uniforms.uSizeTo.value = [
					to.width,
					to.height,
					to.glowWidth,
					to.glowHeight
				];
				if (from) {
					uniforms.uMapFrom.value = [
						far.ox,
						far.oy,
						far.fit,
						from.glowOffset
					];
					uniforms.uSizeFrom.value = [
						from.width,
						from.height,
						from.glowWidth,
						from.glowHeight
					];
				}
				uniforms.uMorph.value = morph;
				uniforms.uUnit.value = unit;
				uniforms.uTime.value = time;
				uniforms.uPresence.value = presence;
				uniforms.uHover.value = [
					hover.x,
					hover.y,
					hover.power * Math.max(0, s.cursorIntensity)
				];
				uniforms.uHoverRadius.value = Math.max(1, s.cursorRadius);
				uniforms.uPulseBoost.value = boost;
				uniforms.uFlash.value = flash;
				const targets = [hexToRgb$1(s.color), hexToRgb$1(s.glowColor)];
				const shift = settled ? 1 - Math.exp(-dt / .35) : 1;
				settled = true;
				for (let i = 0; i < 2; i++) for (let c = 0; c < 3; c++) hues[i][c] += (targets[i][c] - hues[i][c]) * shift;
				uniforms.uColor.value = hues[0].slice();
				uniforms.uGlowColor.value = hues[1].slice();
				uniforms.uIntensity.value = s.intensity;
				uniforms.uGlow.value = s.glow;
				uniforms.uThickness.value = s.thickness;
				uniforms.uStrands.value = Math.max(1, Math.min(6, Math.round(s.strands)));
				uniforms.uBend.value = s.bend;
				uniforms.uCrackle.value = s.crackle;
				uniforms.uFlicker.value = reducedMotion ? 0 : s.flicker;
				ink += ((s.theme === "light" ? 1 : 0) - ink) * (1 - Math.exp(-dt / .25));
				uniforms.uFill.value = s.fill;
				uniforms.uInk.value = ink;
				renderer.render({ scene: mesh });
				s.onRender?.(canvas);
			}
			if (visible) raf = requestAnimationFrame(frame);
		};
		const start = () => {
			if (raf || !visible) return;
			last = performance.now();
			raf = requestAnimationFrame(frame);
		};
		const onMove = (e) => {
			const rect = container.getBoundingClientRect();
			pointer.x = e.clientX - rect.left;
			pointer.y = e.clientY - rect.top;
			pointer.over = true;
		};
		const onDown = (e) => {
			onMove(e);
			if (!settingsRef.current?.interactive || reducedMotion) return;
			pulses.push({
				x: pointer.x,
				y: pointer.y,
				born: performance.now()
			});
			if (pulses.length > PULSES) pulses.shift();
			burst = {
				x: pointer.x,
				y: pointer.y
			};
		};
		const onLeave = () => {
			pointer.over = false;
		};
		container.addEventListener("pointermove", onMove);
		container.addEventListener("pointerdown", onDown);
		container.addEventListener("pointerleave", onLeave);
		container.addEventListener("pointercancel", onLeave);
		const resizeObserver = new ResizeObserver(resize);
		resizeObserver.observe(container);
		const intersectionObserver = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			start();
		});
		intersectionObserver.observe(container);
		resize();
		start();
		return () => {
			visible = false;
			cancelAnimationFrame(raf);
			resizeObserver.disconnect();
			intersectionObserver.disconnect();
			container.removeEventListener("pointermove", onMove);
			container.removeEventListener("pointerdown", onDown);
			container.removeEventListener("pointerleave", onLeave);
			container.removeEventListener("pointercancel", onLeave);
			gl.getExtension("WEBGL_lose_context")?.loseContext();
			if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
		};
	}, []);
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		ref: containerRef,
		className: `relative w-full h-full overflow-hidden ${className}`.trim(),
		style
	});
};
var MODES = [
	"slices",
	"rgb",
	"scan",
	"noise"
];
var GLYPHS = "#%&@$?<>/\\=+*~^!";
var SLICE_STOPS = [
	[20, 50],
	[10, 60],
	[15, 55],
	[25, 35],
	[30, 40],
	[40, 20],
	[10, 60],
	[15, 55],
	[25, 35],
	[30, 40],
	[20, 50],
	[10, 60],
	[15, 55],
	[25, 35],
	[30, 40],
	[40, 20],
	[20, 50],
	[10, 60],
	[15, 55],
	[25, 35],
	[30, 40]
];
var ROOT_CLASS = "relative mx-auto cursor-pointer select-none whitespace-nowrap text-[clamp(2rem,10vw,8rem)] font-black";
var TEXT_CLASS = "block origin-[0_50%] [opacity:var(--glitch-alpha,1)] [transform:skewX(var(--glitch-skew,0deg))]";
var TEXT_LAYER = {
	band: "[-webkit-mask-composite:source-in] [-webkit-mask-image:var(--glitch-mask-a),var(--glitch-mask-b)] [mask-composite:intersect] [mask-image:var(--glitch-mask-a),var(--glitch-mask-b)]",
	split: "relative z-[1]",
	hidden: "[-webkit-mask-composite:source-in] [-webkit-mask-image:var(--glitch-mask-a),var(--glitch-mask-b)] [mask-composite:intersect] [mask-image:var(--glitch-mask-a),var(--glitch-mask-b)]"
};
var SLICE_CLASS = "pointer-events-none absolute top-0 left-0 overflow-hidden origin-[0_50%]";
var SLICE_A = {
	band: "[clip-path:inset(var(--glitch-a-top,0%)_0_var(--glitch-a-bottom,100%)_0)] [opacity:var(--glitch-alpha,1)] [text-shadow:var(--glitch-a-shadow,none)] [transform:translate3d(var(--glitch-a-x,0px),var(--glitch-a-y,0px),0)_skewX(var(--glitch-skew,0deg))]",
	split: "[color:var(--glitch-color-a,currentColor)] [opacity:calc(var(--glitch-alpha,1)*var(--glitch-split,0))] [transform:translate3d(var(--glitch-a-x,0px),var(--glitch-a-y,0px),0)_skewX(var(--glitch-skew,0deg))]",
	hidden: "hidden"
};
var SLICE_B = {
	band: "[-webkit-mask-image:var(--glitch-mask-a)] [clip-path:inset(var(--glitch-b-top,0%)_0_var(--glitch-b-bottom,100%)_0)] [mask-image:var(--glitch-mask-a)] [opacity:var(--glitch-alpha,1)] [text-shadow:var(--glitch-b-shadow,none)] [transform:translate3d(var(--glitch-b-x,0px),var(--glitch-b-y,0px),0)_skewX(var(--glitch-skew,0deg))]",
	split: "[color:var(--glitch-color-b,currentColor)] [opacity:calc(var(--glitch-alpha,1)*var(--glitch-split,0))] [transform:translate3d(var(--glitch-b-x,0px),var(--glitch-b-y,0px),0)_skewX(var(--glitch-skew,0deg))]",
	hidden: "hidden"
};
var CHAR_CLASS = "relative data-[glyph]:invisible after:visible after:absolute after:top-0 after:right-0 after:left-0 after:overflow-hidden after:text-center after:content-[attr(data-glyph)] after:[color:var(--glitch-glyph,currentColor)]";
var bandMask = (band) => `linear-gradient(#000 var(--glitch-${band}-top, 0%), transparent var(--glitch-${band}-top, 0%), transparent calc(100% - var(--glitch-${band}-bottom, 100%)), #000 calc(100% - var(--glitch-${band}-bottom, 100%)))`;
var clamp$1 = (v, min, max) => Math.min(max, Math.max(min, v));
var bandAt = (u) => {
	const x = clamp$1(u, 0, 1) * (SLICE_STOPS.length - 1);
	const i = Math.min(SLICE_STOPS.length - 2, Math.floor(x));
	const f = x - i;
	const [t0, b0] = SLICE_STOPS[i];
	const [t1, b1] = SLICE_STOPS[i + 1];
	return [t0 + (t1 - t0) * f, b0 + (b1 - b0) * f];
};
var pingPong = (time, period) => {
	const p = time / period % 2;
	return p < 1 ? 1 - p : p - 1;
};
var fitBand = (top, bottom) => {
	const t = clamp$1(top, 0, 100);
	const b = clamp$1(bottom, 0, 100);
	return t + b >= 100 ? [0, 100] : [t, b];
};
var makeEvent = (now, ms) => {
	const r = Math.random;
	const sign = () => r() < .5 ? -1 : 1;
	return {
		until: now + ms * (1 + Math.floor(r() * 3)),
		aTop: r() * 80,
		aHeight: 5 + r() * 22,
		bTop: r() * 85,
		bHeight: 3 + r() * 14,
		ax: sign() * (1.3 + r() * 1.5),
		bx: sign() * (1.1 + r() * 1.2),
		ay: (r() - .5) * .5,
		by: (r() - .5) * .5,
		skew: sign() * (.4 + r() * .6),
		fresh: true
	};
};
var stepLength = (speed) => 70 * Math.sqrt(Math.max(.05, speed) / .5);
var GlitchText = ({ children, speed = .5, enableShadows = true, enableOnHover = false, offset = 10, shadowColors = ["#ff0000", "#00ffff"], className = "", mode = "slices", intensity = .5, skew = 0, flicker = false, trigger = "always", burstDuration = .6, color, fontSize, fontWeight }) => {
	const rootRef = import_react.useRef(null);
	const charRefs = import_react.useRef([]);
	const settings = {
		speed,
		offset,
		intensity,
		skew,
		flicker,
		enableShadows,
		shadowColors,
		burstDuration
	};
	const settingsRef = import_react.useRef(settings);
	settingsRef.current = settings;
	const safeMode = MODES.includes(mode) ? mode : "slices";
	const activeTrigger = trigger === "hover" || trigger === "click" ? trigger : enableOnHover ? "hover" : "always";
	const chars = safeMode === "noise" && typeof children === "string" ? Array.from(children) : null;
	const charCount = chars ? chars.length : 0;
	import_react.useEffect(() => {
		const root = rootRef.current;
		if (!root) return void 0;
		const reduce = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
		const cells = charRefs.current.slice(0, charCount).filter((cell) => Boolean(cell));
		const written = {};
		const swaps = /* @__PURE__ */ new Map();
		let raf = 0;
		let last = 0;
		let clock = 0;
		let visible = true;
		let hovering = false;
		let burstStart = 0;
		let burstEnd = 0;
		let nextStep = 0;
		let event = null;
		let alpha = 1;
		let jitter = [
			1,
			1,
			0,
			0
		];
		const write = (name, value) => {
			if (written[name] === value) return;
			written[name] = value;
			root.style.setProperty(name, value);
		};
		const rest = () => {
			write("--glitch-a-top", "0%");
			write("--glitch-a-bottom", "100%");
			write("--glitch-b-top", "0%");
			write("--glitch-b-bottom", "100%");
			write("--glitch-a-x", "0px");
			write("--glitch-a-y", "0px");
			write("--glitch-b-x", "0px");
			write("--glitch-b-y", "0px");
			write("--glitch-a-shadow", "none");
			write("--glitch-b-shadow", "none");
			write("--glitch-skew", "0deg");
			write("--glitch-alpha", "1");
			write("--glitch-split", "0");
			swaps.forEach((_, i) => cells[i].removeAttribute("data-glyph"));
			swaps.clear();
			event = null;
		};
		const isActive = (now) => !reduce && visible && (activeTrigger === "always" || activeTrigger === "hover" && hovering || now < burstEnd);
		const swap = (i, now, ms, s) => {
			const cell = cells[i];
			if (!cell || cell.textContent === " ") return;
			cell.setAttribute("data-glyph", GLYPHS[Math.floor(Math.random() * 16)]);
			cell.style.setProperty("--glitch-glyph", s.enableShadows ? s.shadowColors[i % 2] : "currentColor");
			swaps.set(i, now + ms * (1 + Math.floor(Math.random() * 3)));
		};
		const step = (now, s, power) => {
			const ms = stepLength(s.speed);
			if (event && now >= event.until) event = null;
			if (!event && Math.random() < power * power * .35) event = makeEvent(now, ms);
			jitter = [
				.6 + Math.random() * .8,
				.6 + Math.random() * .8,
				Math.random() * 2 - 1,
				Math.random() * 2 - 1
			];
			alpha = s.flicker && Math.random() < .04 + .16 * power ? .45 + Math.random() * .35 : 1;
			if (cells.length) {
				swaps.forEach((until, i) => {
					if (now < until) return;
					cells[i].removeAttribute("data-glyph");
					swaps.delete(i);
				});
				const chance = .01 + .16 * power * power;
				cells.forEach((_, i) => {
					if (Math.random() < (swaps.has(i) ? .35 : chance)) swap(i, now, ms, s);
				});
				if (event?.fresh) {
					const start = Math.floor(Math.random() * cells.length);
					const run = 2 + Math.floor(Math.random() * 3);
					for (let k = 0; k < run; k++) swap((start + k) % cells.length, now, ms, s);
				}
			}
			if (event) event.fresh = false;
			nextStep = now + ms * (.7 + Math.random() * .6);
		};
		const frame = (now) => {
			raf = 0;
			if (!isActive(now)) {
				rest();
				last = 0;
				return;
			}
			const s = settingsRef.current;
			const dt = last ? Math.min(.1, (now - last) / 1e3) : 0;
			last = now;
			clock += dt;
			const burstLeft = now < burstEnd ? 1 - (now - burstStart) / Math.max(1, burstEnd - burstStart) * .55 : 0;
			const power = Math.max(clamp$1(s.intensity, 0, 1), burstLeft);
			if (now >= nextStep) step(now, s, power);
			const live = event && now < event.until ? event : null;
			const scale = .4 + 1.2 * power;
			const off = Math.max(0, s.offset);
			const pace = Math.max(.05, s.speed);
			let a = [0, 100];
			let b = [0, 100];
			let ax = 0;
			let ay = 0;
			let bx = 0;
			let by = 0;
			let split = 0;
			if (safeMode === "slices") {
				a = bandAt(pingPong(clock, 3 * pace));
				b = bandAt(pingPong(clock, 2 * pace));
				ax = off * scale;
				bx = -off * scale;
				if (live) {
					a = [live.aTop, 100 - live.aTop - live.aHeight];
					b = [live.bTop, 100 - live.bTop - live.bHeight];
					ax = off * scale * live.ax;
					bx = off * scale * live.bx;
					ay = off * live.ay;
					by = off * live.by;
				}
			} else if (safeMode === "rgb") {
				const spread = off * (.22 + .45 * power);
				ax = spread * jitter[0];
				bx = -spread * jitter[1];
				ay = off * .06 * jitter[2];
				by = off * .06 * jitter[3];
				if (live) {
					ax = off * scale * Math.abs(live.ax);
					bx = -off * scale * Math.abs(live.bx);
					ay = off * live.ay;
					by = off * live.by;
				}
				split = s.enableShadows ? .9 : .4;
			} else if (safeMode === "scan") {
				const pass = 2.4 * pace;
				const cycle = pass * (1 + (1 - power) * 1.2);
				const local = clock % cycle;
				const height = 9 + 9 * power;
				if (local < pass) {
					const dir = Math.floor(clock / cycle) % 2 ? -1 : 1;
					const center = -height + local / pass * (100 + 2 * height);
					const trail = center - height * 1.5;
					const thin = height * .35;
					a = [center - height / 2, 100 - (center + height / 2)];
					b = [trail - thin / 2, 100 - (trail + thin / 2)];
					ax = off * scale * 1.5 * dir * (.75 + .25 * Math.sin(clock * 23));
					bx = -ax * .5;
				}
				if (live) {
					b = [live.bTop, 100 - live.bTop - live.bHeight];
					bx = off * scale * live.bx * 1.4;
				}
			}
			a = fitBand(a[0], a[1]);
			b = fitBand(b[0], b[1]);
			const shadows = s.enableShadows && safeMode !== "rgb";
			write("--glitch-a-top", `${a[0].toFixed(2)}%`);
			write("--glitch-a-bottom", `${a[1].toFixed(2)}%`);
			write("--glitch-b-top", `${b[0].toFixed(2)}%`);
			write("--glitch-b-bottom", `${b[1].toFixed(2)}%`);
			write("--glitch-a-x", `${ax.toFixed(2)}px`);
			write("--glitch-a-y", `${ay.toFixed(2)}px`);
			write("--glitch-b-x", `${bx.toFixed(2)}px`);
			write("--glitch-b-y", `${by.toFixed(2)}px`);
			write("--glitch-a-shadow", shadows ? `${(-ax / 2).toFixed(2)}px 0 ${s.shadowColors[0]}` : "none");
			write("--glitch-b-shadow", shadows ? `${(-bx / 2).toFixed(2)}px 0 ${s.shadowColors[1]}` : "none");
			write("--glitch-skew", `${(live ? s.skew * live.skew : 0).toFixed(2)}deg`);
			write("--glitch-alpha", alpha.toFixed(2));
			write("--glitch-split", String(split));
			raf = requestAnimationFrame(frame);
		};
		const wake = () => {
			if (raf || !isActive(performance.now())) return;
			last = 0;
			raf = requestAnimationFrame(frame);
		};
		const onEnter = () => {
			hovering = true;
			wake();
		};
		const onLeave = () => {
			hovering = false;
		};
		const onClick = () => {
			const now = performance.now();
			const s = settingsRef.current;
			burstStart = now;
			burstEnd = now + Math.max(.1, s.burstDuration) * 1e3;
			event = makeEvent(now, stepLength(s.speed));
			nextStep = now;
			wake();
		};
		if (activeTrigger === "hover") {
			root.addEventListener("pointerenter", onEnter);
			root.addEventListener("pointerleave", onLeave);
		}
		if (activeTrigger === "click") root.addEventListener("click", onClick);
		const observer = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			if (visible) wake();
		}) : null;
		observer?.observe(root);
		wake();
		return () => {
			cancelAnimationFrame(raf);
			observer?.disconnect();
			root.removeEventListener("pointerenter", onEnter);
			root.removeEventListener("pointerleave", onLeave);
			root.removeEventListener("click", onClick);
			rest();
		};
	}, [
		safeMode,
		activeTrigger,
		charCount
	]);
	const rootStyle = {
		color,
		fontSize: typeof fontSize === "number" ? `${fontSize}px` : fontSize,
		fontWeight,
		"--glitch-color-a": enableShadows ? shadowColors[0] : "currentColor",
		"--glitch-color-b": enableShadows ? shadowColors[1] : "currentColor",
		"--glitch-mask-a": bandMask("a"),
		"--glitch-mask-b": bandMask("b")
	};
	const layer = safeMode === "rgb" ? "split" : safeMode === "noise" ? "hidden" : "band";
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		ref: rootRef,
		className: `${ROOT_CLASS} ${className}`,
		style: rootStyle,
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: `${TEXT_CLASS} ${TEXT_LAYER[layer]}`,
				"aria-hidden": chars ? "true" : void 0,
				children: chars ? chars.map((char, i) => /* @__PURE__ */ import_jsx_runtime.jsx("span", {
					ref: (el) => {
						charRefs.current[i] = el;
					},
					className: CHAR_CLASS,
					children: char
				}, i)) : children
			}),
			chars && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "sr-only",
				children
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: `${SLICE_CLASS} ${SLICE_B[layer]}`,
				"aria-hidden": "true",
				children
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: `${SLICE_CLASS} ${SLICE_A[layer]}`,
				"aria-hidden": "true",
				children
			})
		]
	});
};
var MAX_WAVES = 6;
var field = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform vec2 source;
uniform vec2 scale;
uniform mat2 rotation;
uniform float time;
uniform float reveal;
uniform float rays;
uniform float intensity;
uniform vec3 tint;
uniform bool light;
uniform vec4 waves[${MAX_WAVES}];
uniform int waveCount;

float bell(float x) { return exp(-x*x); }
float hash(float n) {
  vec3 v = fract(vec3(n) * vec3(.1031, .11369, .13787));
  v += dot(v, v.yzx + 19.19);
  return fract((v.x + v.y) * v.z);
}

// Project through a moving aperture. Each slit has a fine core and a diffuse shoulder.
float aperture(vec2 p) {
  float x = p.x * rays / (.52 * max(.45, 1. + 2.15 * p.y));
  x += .19 * sin(1.72 * x + 3.8) + .08 * sin(3.1 * x + .24 * time) - .16;
  float slit = floor(x + .5);
  float seed = hash(slit + 24.);
  float shift = .09 * sin(slit * 4.1 + time * .24) + .065 * sin(time * .51 + seed * 31.);
  float d = x - slit - shift;
  float shaft = bell(d / (.14 + .2 * seed)) + .29 * bell((d - .14) * 7.);
  float flutter = .7 + .30 * sin(time * .46 + seed * 47.);
  float edge = 1. - smoothstep(.3, .50, abs(x) / rays);
  float fringes = 1. - smoothstep(.31, .49, abs(x - slit));
  return shaft * flutter * (.58 + seed) * edge * fringes;
}

float illumination(vec2 p, float shafts) {
  float y = max(p.y, 0.);
  float a = bell(p.x / (.127 + .035 * y));
  float b = bell(p.x / (.249 + .105 * y));
  float c = bell(p.x / (.65 + .06 * y));
  float column = .71 * a * bell(y * 3.88) + .30 * b * bell(y * 1.83) + .088 * c * bell(y * 1.79);
  float plume = .24 * bell(p.x / (.056 + .108 * y)) * bell((y - .36) * 3.47);
  plume += .066 * bell(p.x / .19) * bell((y - .69) * 6.2);
  plume += .043 * bell(p.x / .08) * bell((y - .46) * 12.);
  float fan = bell(p.x / (.208 + .34 * y));
  float contrast = .33 - .17 * bell(p.x / (.060 + .14 * y));
  float streaks = (shafts - .19) * contrast * bell(y * 4.65) * fan;
  return max(0., column + plume + streaks) * smoothstep(-.2, .0, p.y) * (1. - smoothstep(.83, 1.1, y));
}

float opening(float y) {
  float delay = max(y, 0.) * .395;
  float elapsed = reveal * 1.6;
  float front = smoothstep(-.065, .57, elapsed - delay);
  float ignition = .21 * bell((elapsed - .12) / .12) * bell(y / .067);
  return mix(front + ignition, 1., smoothstep(.4, .625, elapsed)) * smoothstep(0., .075, reveal);
}
`;
var screenVertex = `#version 300 es
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  gl_Position = vec4(p, 0., 1.);
}`;
var beamFragment = field + `
out vec4 fragColor;
void main() {
  vec2 point = vec2(gl_FragCoord.x, resolution.y - gl_FragCoord.y) / resolution.y;
  vec2 bend = vec2(0.);
  float pulse = 0.;
  for (int i = 0; i < waveCount; i++) {
    vec2 delta = point - waves[i].xy;
    float r = length(delta);
    float t = waves[i].z - r / 1.38;
    if (t < -.25 || t > .45) continue;
    float attenuation = exp(-1.75 * r);
    float strength = waves[i].w * attenuation;
    // Refract the shafts away from the click, with a slight recoil behind the front.
    float phase = (t - .032) * 11.8;
    float bow = (1. - 1.18 * phase) * bell(phase) * smoothstep(0., .045, waves[i].z);
    bend += delta * (.0188 * strength * bow / max(r, .03));
    pulse += strength * attenuation * bell((t - .08) * 8.) * smoothstep(-.06,.04,t);
  }
  vec2 p = ((point - source - bend) * rotation) / scale;
  float beam = illumination(p, aperture(p));
  float energy = beam * opening(p.y) * intensity * (1. + .39 * pulse);
  float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715)))) - .5;
  float y = max(0., p.y);
  float hot = bell(p.x / (.079 + .08 * y)) * (.147 + .30 * smoothstep(.79, 1.58, energy));
  float scatter = .056 * smoothstep(.025, .48, y) * bell(p.x / (.18 + .09 * y));
  vec3 chroma = tint * mix(tint, vec3(1.), .40 + .5 * smoothstep(.0, .75, energy));
  vec3 rgb = energy * mix(chroma, vec3(1.), .78 * hot + scatter);
  rgb.b += energy * .025 * (1. - tint.b) * (1. - smoothstep(.2, 1., energy));
  rgb = max(vec3(0.), rgb + grain * min(energy, .004));
  float alpha = max(max(rgb.r,rgb.g),rgb.b);
  if (light) {
    alpha = min(.94, energy * .83);
    rgb = mix(tint, vec3(1.), hot * .68) * alpha;
  }
  fragColor = vec4(rgb, alpha);
}`;
var dustVertex = field + `
uniform vec3 dustColor;
uniform float size;
uniform vec4 pointer;
uniform float clock;
out vec2 uv;
out vec4 ink;
out float focus;

void main() {
  float id = float(gl_InstanceID) + 1.;
  float phase = hash(id + 50231.) * 6.2831853;
  float depth = hash(id + 981.) * 2. - 1.;
  float z = depth * depth;
  float y = fract(hash(id * 1.21) + time * (.0019 + .0013 * depth)) * 1.24 - .12;
  float radius = sqrt(-2. * log(max(.00001, hash(id + 7777.))));
  float x = radius * cos(phase) * (.155 + .01 * y + .11 * z);
  x *= 1. - .37 * bell((y - .40) * 5.) * (1. - z);
  vec2 p = vec2(x,y);
  p.x += .018 * sin(16. * y + 6. * depth + .4 * time) * cos(39. * x + depth);
  p.y += .011 * cos(24. * x + .31 * time) * sin(43. * y + 7. * depth);
  vec2 drift = vec2(sin(time * .39 + y * 18. + phase), cos(time * .26 + x * 25. + phase));
  p += (.01 + .018 * z) * drift;
  vec2 point = source + rotation * (p * scale);
  float seed = hash(id + 2488.);
  float twinkle = .5 + .5 * sin(time * (1.2 + 2.1 * seed) + phase * 7.);
  vec2 offset = point - pointer.xy;
  float hover = .68 * pointer.w * (1. - smoothstep(.0, pointer.z, length(offset)));
  float flicker = .5 + .5 * sin(clock * (14. + seed * 22.) + phase);
  point += hover * (.038 * offset + .003 * vec2(sin(clock * 10. + phase), cos(clock * 7. + phase)));

  vec2 trail = vec2(.00048, .00041) * vec2(drift.x, sin(phase * 11.));
  vec2 velocity = vec2(0.);
  float flash = 0.;
  vec2 displacement = vec2(0.);
  for (int i = 0; i < waveCount; i++) {
    vec2 delta = point - waves[i].xy;
    float r = max(length(delta), .00001);
    float t = (waves[i].z - r / (1.38 + .26 * depth)) / .24;
    if (t <= 0. || t > 4.5) continue;
    vec2 dir = delta / r;
    float strength = waves[i].w * exp(-3.1 * r) * (.94 + .38 * depth + .2 * drift.y);
    // The derivative of the radial displacement sets the motion blur.
    float envelope = strength * exp(1. - t) * (1. - smoothstep(2.2, 4.5, t));
    displacement += dir * (.101 * t * envelope);
    velocity += dir * (.0046 * (1. - t) * envelope * smoothstep(.0, .08, t));
    flash += max(0., envelope * (1. - t)) * smoothstep(.0, .08, t);
  }
  point += displacement;
  trail += velocity;

  float shafts = aperture(p);
  float beam = illumination(p, shafts);
  float lit = (.34 + .66 * bell(p.x / (.17 + .25 * max(0.,p.y)))) * (1. - smoothstep(.53, 1.03, p.y));
  float power = (.16 + 1.05 * beam + .64 * lit + shafts * .58) * smoothstep(-.095, .03, p.y)
              * (1. - smoothstep(.78, 1.03, p.y)) * bell((p.y - .36) * 1.6);
  power *= smoothstep(.0, .13, reveal * 1.6 - .43 * max(p.y, 0.) - .15 * seed);
  power *= (.09 + .41 * seed * seed + .52 * pow(seed, 16.)) * (.54 + .46 * twinkle);
  power *= .22 + .44 * smoothstep(.02, .24, p.y) + .49 * smoothstep(.5,.8,p.y);
  power *= .855 + .82 * shafts - .40 * bell(p.x / (.035 + .07 * p.y)) * bell(p.y * 3.);
  power *= 1. + .43 * bell((p.y - .21) * 6.) * bell((abs(p.x) - .13) * 12.);
  power *= intensity * (1. + 3.2 * hover * pow(flicker, 3.) + .12 * flash);
  // Let the moving motes pass through shafts and fall into shadow.
  float motion = smoothstep(.0008, .005, length(velocity));
  if (motion > 0.) {
    vec2 shifted = p + (displacement * rotation) / scale;
    float glint = illumination(shifted, aperture(shifted));
    power *= mix(1., .16 + .80 * smoothstep(.025, .73, glint), motion);
  }

  float blur = pow(z, 5.);
  float sharp = .00043 + .00079 * hash(id + 521.) + .0001 * seed;
  float width = size * (sharp + .0064 * blur);
  float sigma = max(.60 / resolution.y, width);
  float streak = length(trail);
  float major = sigma + streak;
  focus = 1. - blur;
  power *= (.88 / (1. + 6. * blur)) * min(1., width / sigma) * pow(sigma / major, .91);
  vec3 color = mix(tint, dustColor, .60 + .40 * seed);
  color = mix(color, vec3(1.), .49 * bell(p.x / .067) * smoothstep(.09, .32, p.y));
  color = mix(color, vec3(1.), min(.86, .32 * power + .35 * hover * flicker));
  if (light) {
    color = mix(dustColor, vec3(1.), min(1., smoothstep(.26, .63, beam) + .35 * flicker * hover));
    power *= 1.38;
  }
  ink = vec4(color, power);

  vec2 along = streak > .0000001 ? trail / streak : vec2(1., 0.);
  vec2 across = vec2(-along.y, along.x);
  // Trim the transparent margins on dim, out-of-focus particles before rasterization.
  float extent = min(5., 3.4 + 6. * power);
  uv = (vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.) * extent;
  point += along * (uv.x * major) + across * (uv.y * sigma);
  gl_Position = vec4(point * vec2(2. * resolution.y / resolution.x, -2.) + vec2(-1.,1.), 0., 1.);
}`;
var dustFragment = `#version 300 es
precision highp float;
in vec2 uv;
in vec4 ink;
in float focus;
uniform bool light;
out vec4 fragColor;
void main() {
  float d = dot(uv, uv);
  float soft = .54 * (1. - smoothstep(.36, 1.7, d));
  float spot = mix(soft, exp(-.72 * d), focus);
  float energy = ink.a * (spot + .155 * exp(-.14 * d));
  vec3 color = light ? ink.rgb : mix(ink.rgb * ink.rgb, ink.rgb, spot);
  fragColor = vec4(color * min(1.,energy), min(1., energy));
}`;
function createProgram$1(gl, vertex, fragment) {
	const program = gl.createProgram();
	if (!program) return null;
	for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
		const shader = gl.createShader(type);
		if (!shader) {
			gl.deleteProgram(program);
			return null;
		}
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(program, shader);
		gl.deleteShader(shader);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		if (!gl.isContextLost()) console.error("ParticleRays:", gl.getProgramInfoLog(program), gl.getAttachedShaders(program)?.map((s) => gl.getShaderInfoLog(s)));
		gl.deleteProgram(program);
		return null;
	}
	const u = {};
	const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
	for (let i = 0; i < count; i++) {
		const name = gl.getActiveUniform(program, i).name;
		u[name.replace("[0]", "")] = gl.getUniformLocation(program, name);
	}
	return {
		program,
		u
	};
}
function rgb(hex) {
	const raw = hex.replace(/^#/, "");
	const value = parseInt(raw.length === 3 ? raw.replace(/./g, "$&$&") : raw, 16);
	return [
		(value >> 16 & 255) / 255,
		(value >> 8 & 255) / 255,
		(value & 255) / 255
	];
}
function ParticleRays({ color = "#ff4d3d", particleColor = "#ff9270", intensity = 1, spread = 1, length = 1, originX = .5, angle = 0, rayCount = 12, particleCount = 16500, particleSize = 1, speed = 1, sparkle = 1, hoverRadius = .16, rippleStrength = 1, rippleSpeed = 1, intro = true, introDuration = 1.6, lightMode = false, className = "", style }) {
	const canvasRef = import_react.useRef(null);
	const wakeRef = import_react.useRef(null);
	const [generation, setGeneration] = import_react.useState(0);
	const settings = {
		color: rgb(color),
		particleColor: rgb(particleColor),
		intensity,
		spread,
		length,
		originX,
		angle: angle * Math.PI / 180,
		rayCount,
		particleCount,
		particleSize,
		speed,
		sparkle,
		hoverRadius,
		rippleStrength,
		rippleSpeed,
		intro,
		introDuration,
		lightMode
	};
	const current = import_react.useRef(settings);
	import_react.useEffect(() => {
		current.current = settings;
		wakeRef.current?.();
	});
	import_react.useEffect(() => {
		const canvas = canvasRef.current;
		const gl = canvas?.getContext("webgl2", {
			alpha: true,
			antialias: false,
			depth: false,
			stencil: false
		});
		if (!gl || !canvas) return;
		const beam = createProgram$1(gl, screenVertex, beamFragment);
		const dust = createProgram$1(gl, dustVertex, dustFragment);
		if (!beam || !dust) {
			if (beam) gl.deleteProgram(beam.program);
			if (dust) gl.deleteProgram(dust.program);
			return;
		}
		const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
		const pointer = {
			x: 0,
			y: 0,
			targetX: 0,
			targetY: 0,
			active: false,
			strength: 0
		};
		const rotation = /* @__PURE__ */ new Float32Array(4);
		const waves = /* @__PURE__ */ new Float32Array(24);
		let waveCount = 0;
		let visible = true;
		let contextLost = false;
		let resizePending = true;
		let raf = 0;
		let last = 0;
		let time = 0;
		let clock = 0;
		let reveal = current.current.intro && !motion.matches ? 0 : 1;
		const ripple = (x, y, strength) => {
			if (strength <= 0 || motion.matches) return;
			if (waveCount === MAX_WAVES) {
				waves.copyWithin(0, 4);
				waveCount--;
			}
			waves.set([
				x,
				y,
				0,
				strength
			], waveCount++ * 4);
		};
		const frame = (now) => {
			raf = 0;
			if (!visible || document.hidden || contextLost) return;
			if (resizePending) {
				const w = canvas.clientWidth;
				const h = canvas.clientHeight;
				if (!w || !h) return;
				const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(32e5 / (w * h)));
				canvas.width = Math.max(1, Math.round(w * ratio));
				canvas.height = Math.max(1, Math.round(h * ratio));
				gl.viewport(0, 0, canvas.width, canvas.height);
				resizePending = false;
			}
			const s = current.current;
			const aspect = canvas.width / canvas.height;
			const width = Math.max(.01, s.spread) * Math.min(1, Math.max(.46, aspect));
			const height = Math.max(.01, s.length);
			const sn = Math.sin(s.angle);
			const cs = Math.cos(s.angle);
			rotation[0] = rotation[3] = cs;
			rotation[1] = -sn;
			rotation[2] = sn;
			const dt = Math.min(.05, Math.max(0, (now - last) / 1e3));
			last = now;
			const hovering = pointer.active && s.sparkle > 0 && s.hoverRadius > 0;
			if (motion.matches) {
				reveal = 1;
				waveCount = 0;
				pointer.strength = 0;
			} else {
				clock += dt;
				time += dt * Math.max(s.speed, 0);
				const follow = 1 - Math.exp(-dt * 22);
				pointer.x += (pointer.targetX - pointer.x) * follow;
				pointer.y += (pointer.targetY - pointer.y) * follow;
				const target = hovering ? s.sparkle : 0;
				pointer.strength += (target - pointer.strength) * (1 - Math.exp(-dt * (target ? 18 : 10)));
				for (let i = 0; i < waveCount; i++) waves[i * 4 + 2] += dt * Math.max(.01, s.rippleSpeed);
				while (waveCount && waves[2] > 2.2) {
					waves.copyWithin(0, 4);
					waveCount--;
				}
				const previous = reveal;
				reveal = s.intro ? Math.min(1, reveal + dt / Math.max(.1, s.introDuration)) : 1;
				if (s.intro && previous < .46 && reveal >= .46) ripple(s.originX * aspect + sn * height * .075, cs * height * .075, s.rippleStrength);
			}
			const bind = ({ program, u }) => {
				gl.useProgram(program);
				gl.uniform2f(u.resolution, canvas.width, canvas.height);
				gl.uniform2f(u.source, s.originX * aspect, 0);
				gl.uniformMatrix2fv(u.rotation, false, rotation);
				gl.uniform2f(u.scale, width, height);
				gl.uniform1f(u.time, time);
				gl.uniform1f(u.reveal, reveal);
				gl.uniform1f(u.rays, Math.max(1, s.rayCount));
				gl.uniform1f(u.intensity, Math.max(0, s.intensity));
				gl.uniform3fv(u.tint, s.color);
				gl.uniform1i(u.light, Number(s.lightMode));
				gl.uniform1i(u.waveCount, waveCount);
				if (waveCount) gl.uniform4fv(u.waves, waves);
			};
			gl.disable(gl.BLEND);
			bind(beam);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			if (s.particleCount > 0 && s.particleSize > 0) {
				gl.enable(gl.BLEND);
				gl.blendFunc(gl.ONE, s.lightMode ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
				bind(dust);
				gl.uniform3fv(dust.u.dustColor, s.particleColor);
				gl.uniform1f(dust.u.size, s.particleSize);
				gl.uniform1f(dust.u.clock, clock);
				gl.uniform4f(dust.u.pointer, pointer.x * aspect, pointer.y, Math.max(1e-4, s.hoverRadius * Math.min(1, aspect)), pointer.strength);
				gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.min(1e5, Math.floor(s.particleCount)));
			}
			if (!motion.matches && (s.speed > 0 || reveal < 1 || waveCount || hovering || pointer.strength > .001)) raf = requestAnimationFrame(frame);
		};
		const wake = () => {
			if (raf || !visible || document.hidden || contextLost) return;
			last = performance.now();
			raf = requestAnimationFrame(frame);
		};
		wakeRef.current = wake;
		const resize = () => {
			resizePending = true;
			wake();
		};
		const leave = () => {
			pointer.active = false;
		};
		const move = (event) => {
			if (!visible || motion.matches) return;
			const rect = canvas.getBoundingClientRect();
			const x = (event.clientX - rect.left) / rect.width;
			const y = (event.clientY - rect.top) / rect.height;
			if (!(x >= 0 && x <= 1 && y >= 0 && y <= 1)) return leave();
			if (!pointer.active) {
				pointer.x = x;
				pointer.y = y;
			}
			pointer.targetX = x;
			pointer.targetY = y;
			pointer.active = true;
			if (event.type === "pointerdown" && event.button === 0) ripple(x * rect.width / rect.height, y, current.current.rippleStrength);
			wake();
		};
		const release = (event) => {
			if (event.pointerType !== "mouse") leave();
		};
		const lost = (event) => {
			event.preventDefault();
			contextLost = true;
			cancelAnimationFrame(raf);
			raf = 0;
		};
		const restored = () => setGeneration((n) => n + 1);
		const observer = new ResizeObserver(resize);
		observer.observe(canvas);
		const intersection = new IntersectionObserver((entries) => {
			visible = entries.some((entry) => entry.isIntersecting);
			if (!visible) leave();
			wake();
		});
		intersection.observe(canvas);
		const events = new AbortController();
		const options = {
			passive: true,
			signal: events.signal
		};
		window.addEventListener("pointermove", move, options);
		window.addEventListener("pointerdown", move, options);
		window.addEventListener("pointerup", release, options);
		window.addEventListener("pointercancel", leave, options);
		window.addEventListener("blur", leave, options);
		window.addEventListener("scroll", leave, options);
		document.documentElement.addEventListener("pointerleave", leave, options);
		document.addEventListener("visibilitychange", wake, options);
		motion.addEventListener("change", wake, options);
		canvas.addEventListener("webglcontextlost", lost, { signal: events.signal });
		canvas.addEventListener("webglcontextrestored", restored, options);
		wake();
		return () => {
			wakeRef.current = null;
			events.abort();
			observer.disconnect();
			intersection.disconnect();
			cancelAnimationFrame(raf);
			if (!contextLost) {
				gl.deleteProgram(beam.program);
				gl.deleteProgram(dust.program);
			}
		};
	}, [generation]);
	return /* @__PURE__ */ import_jsx_runtime.jsx("canvas", {
		ref: canvasRef,
		className: `pointer-events-none block h-full w-full ${className}`,
		style,
		"aria-hidden": "true"
	});
}
var MAX_COLORS = 8;
var ROLES = 7;
var VERT = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;
var FRAG = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform vec3 uMotion;
uniform float uLevel;
uniform vec3 uColors[8];
uniform int uCount;
uniform float uAmplitude;
uniform float uWaviness;
uniform float uThickness;
uniform float uGlow;
uniform float uTaper;
uniform float uSpread;
uniform float uHueShift;
uniform float uIntensity;
uniform float uSaturation;
uniform float uScale;
uniform float uGlass;
uniform float uRadius;
uniform float uRefraction;
uniform float uDispersion;
uniform float uRim;
uniform vec2 uLean;
uniform float uIntro;
uniform float uPulse;
uniform float uLight;
uniform float uOpacity;

out vec4 fragColor;

const int NB = 10;
const float PI = 3.14159265;

vec3 hueRotate(vec3 c, float a) {
  const mat3 toYiq = mat3(0.299, 0.596, 0.211, 0.587, -0.274, -0.523, 0.114, -0.322, 0.312);
  const mat3 toRgb = mat3(1.0, 1.0, 1.0, 0.956, -0.272, -1.106, 0.621, -0.647, 1.703);
  vec3 yiq = toYiq * c;
  float ca = cos(a);
  float sa = sin(a);
  yiq.yz = mat2(ca, sa, -sa, ca) * yiq.yz;
  return max(toRgb * yiq, 0.0);
}

vec3 grade(vec3 c) {
  float g = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = clamp(mix(vec3(g), c, 1.5 * uSaturation), 0.0, 1.0);
  return hueRotate(c, uHueShift * 6.2831853);
}

vec3 lightInk(vec3 L, float halo, vec3 body) {
  vec3 Lg = grade(L);
  float lum = dot(Lg, vec3(0.2126, 0.7152, 0.0722));
  float cov = 1.0 - exp(-lum * 2.6);
  vec3 hue = Lg / max(max(Lg.r, max(Lg.g, Lg.b)), 1e-4);
  float white = pow(clamp(min(hue.r, min(hue.g, hue.b)), 0.0, 1.0), 1.4);
  vec3 ink = pow(hue, vec3(2.2)) * 0.88;
  float coreAmt = white * smoothstep(0.05, 2.2, lum) * 0.92;
  vec3 cream = mix(mix(uColors[3], vec3(1.0), 0.3), vec3(1.0, 0.985, 0.95), smoothstep(1.2, 3.5, lum));
  vec3 c = mix(body, vec3(0.66, 0.69, 0.76), halo * 0.32);
  c = mix(c, ink, cov * (1.0 - white));
  return mix(c, cream, clamp(coreAmt, 0.0, 1.0));
}

float sstep(float a, float b, float x) {
  float t = clamp((x - a) / (b - a), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

float erfa(float x) {
  float a = abs(x);
  float t = 1.0 / (1.0 + 0.3275911 * a);
  float y = 1.0 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * exp(-a * a);
  return x < 0.0 ? -y : y;
}

vec3 grad4(vec3 c0, vec3 c1, vec3 c2, vec3 c3, float p1, float p2, float f) {
  vec3 c = mix(c0, c1, sstep(0.0, p1, f));
  c = mix(c, c2, sstep(p1, p2, f));
  return mix(c, c3, sstep(p2, 1.0, f));
}

float smaxk(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(a, b, h) + k * h * (1.0 - h);
}

vec2 sheetW(float tt, float H, float sig, float sigB, float ridges) {
  float ew = 0.04 * uThickness;
  float res0;
  float res1;
  for (int pass = 0; pass < 2; pass++) {
    float sg = pass == 0 ? sig : sigB;
    float fill = 0.5 * (erfa(tt / sg) - erfa((tt - H) / sg)) / H;
    float se = sqrt(sg * sg + 0.25 * ew * ew * H * H);
    float de = (tt - H + 0.5 * ew * H) / se;
    float eg = exp(-de * de) / (se * 1.7724539);
    float rgw = sqrt(sg * sg + 0.0025 * H * H);
    float d1 = (tt - 0.45 * H) / rgw;
    float d2 = (tt - 0.241 * H) / rgw;
    float rid = 0.04 * (exp(-d1 * d1) * step(1.5, ridges) + 0.7 * exp(-d2 * d2) * step(2.5, ridges)) / (rgw * 1.7724539);
    float v = 0.6 * fill * (1.0 - 0.55 * uLight) + (1.6 * ew * 0.886 * eg + rid) * (1.0 + 1.3 * uLight);
    if (pass == 0) res0 = v;
    else res1 = v;
  }
  return vec2(res0, res1);
}

float axis(float x) {
  float a = uAmplitude;
  return -0.2318 + uLean.y * 0.06 + (-0.2394 + uLean.x * 0.1) * x + 0.2815 * a * x * x + 0.3368 * a * x * x * x;
}

float softp(float z) {
  return 0.03 * log(1.0 + exp(clamp(z / 0.03, -60.0, 60.0)));
}

vec3 light(vec2 u, float fp, float bend, float level, out float halo) {
  float amp = level < 0.65 ? mix(0.25, 1.0, sstep(0.0, 0.65, level)) : mix(1.0, 1.12, (level - 0.65) / 0.35);
  float grow = clamp((amp - 0.25) / 0.75, 0.0, 1.25);
  float x = u.x / uScale;
  float uy = u.y;
  float ya = axis(x);
  float taper = max(uTaper, 0.05);
  float bx = 0.0437 + uMotion.z + uLean.x * 0.08;
  float bump = exp(-pow((x - bx) / (0.6879 * taper), 2.0));
  float hW = 0.02 + softp(-0.12 + 0.5324 * uAmplitude * grow * uMotion.y * bump - 0.02);
  float k = 1.0 * uWaviness;
  float cphi = cos(0.5 * PI + k * (x + 0.0664) + uMotion.x);
  float envC = (0.0886 + 0.3 * exp(-pow((x - 0.0634) / 0.6873, 2.0))) * uSpread * grow;
  float hC = -envC * tanh(cphi / 0.6);
  float th = 0.051 * uThickness * exp(-pow(cphi / 0.5, 2.0));
  float sig = sqrt(pow(0.005 + 0.05 * bend, 2.0) + fp * fp + th * th);
  float sigB = sqrt(0.0064 * max(uGlow, 0.05) * max(uGlow, 0.05) + fp * fp + th * th);
  float mend = exp(-pow(abs((x + 0.0421) / (0.4235 * taper)), 2.2689));
  vec3 red = uColors[0];
  vec3 orange = uColors[1];
  vec3 amber = uColors[2];
  vec3 warmWhite = uColors[3];
  vec3 cyan = uColors[4];
  vec3 blue = uColors[5];
  vec3 deep = uColors[6];
  vec3 orangeEdge = orange * vec3(1.0, 0.85, 0.77);
  vec3 coolCore = mix(warmWhite, vec3(1.0, 1.0, 0.7), 0.6);
  vec3 mint = clamp(mix(cyan, warmWhite, 0.35) * vec3(0.92, 1.05, 0.95), 0.0, 1.0);
  float ridges = float(uCount);
  float glow = max(uGlow, 0.0);
  vec3 L = vec3(0.0);
  vec3 Lb = vec3(0.0);
  {
    float H = max(abs(hW), 1e-4);
    float tt = uy - ya;
    vec2 w = sheetW(tt, H, sig, sigB, ridges);
    float f = clamp(tt / H, 0.0, 1.0);
    vec3 c = grad4(warmWhite, amber, orange, orangeEdge, 0.2351, 0.5643, f);
    c = mix(c, red, sstep(0.75, 1.0, f) * sstep(0.196, 0.3376, hW));
    vec3 mean = (grad4(warmWhite, amber, orange, orangeEdge, 0.2351, 0.5643, 0.1) + grad4(warmWhite, amber, orange, orangeEdge, 0.2351, 0.5643, 0.35) + grad4(warmWhite, amber, orange, orangeEdge, 0.2351, 0.5643, 0.6) + grad4(warmWhite, amber, orange, orangeEdge, 0.2351, 0.5643, 0.9)) * 0.25;
    L += mix(c, mean, sstep(0.3, 1.2, sig / H)) * (w.x * 0.2101 * mend);
    Lb += mix(c, mean, sstep(0.3, 1.2, sigB / H)) * (w.y * 0.2101 * mend);
  }
  {
    float H = max(abs(hC), 1e-4);
    float tt = (uy - ya) * (hC >= 0.0 ? 1.0 : -1.0);
    vec2 w = sheetW(tt, H, sig, sigB, 1.0);
    float f = clamp(tt / H, 0.0, 1.0);
    vec3 c = grad4(coolCore, cyan, blue, deep, 0.15, 0.7931, f);
    vec3 mean = (grad4(coolCore, cyan, blue, deep, 0.15, 0.7931, 0.1) + grad4(coolCore, cyan, blue, deep, 0.15, 0.7931, 0.35) + grad4(coolCore, cyan, blue, deep, 0.15, 0.7931, 0.6) + grad4(coolCore, cyan, blue, deep, 0.15, 0.7931, 0.9)) * 0.25;
    L += mix(c, mean, sstep(0.3, 1.2, sig / H)) * (w.x * 0.28 * mend);
    Lb += mix(c, mean, sstep(0.3, 1.2, sigB / H)) * (w.y * 0.28 * mend);
  }
  vec3 G = vec3(0.0);
  float wh = sqrt(0.0256 + envC * envC * cphi * cphi);
  float dg = (uy - ya) / wh;
  G += vec3(1.0, 0.97, 0.92) * (exp(-dg * dg) * 0.0315 / wh * mend * glow);
  float nx = -0.0664 - uMotion.x / k + 0.2168;
  float bxx = (x - nx) / 0.1849;
  float byy = (uy - axis(nx) - 0.0333) / (0.0544 * mix(0.7, 1.0, min(amp, 1.0)));
  G += mint * (exp(-bxx * bxx - byy * byy) * 1.4 * glow * sstep(0.0, 0.6, amp));
  float hb = (uy - ya - 0.3 * hW) / (0.07 + 0.45 * hW + 0.3 * envC);
  halo = exp(-hb * hb) * mend * smoothstep(0.0, 0.3, uIntro);
  vec3 total = L + 0.16 * glow * Lb + 1.16 * G;
  return total * 2.4 * uIntensity * smoothstep(0.0, 0.3, uIntro) * sstep(uIntro * 1.6, uIntro * 1.6 - 0.5, abs(x));
}

vec2 remap(vec2 p, float f, out float r, out float bend) {
  r = min(length(p), 0.9995);
  bend = pow(r, 5.17);
  float k = clamp(uRefraction, 0.0, 1.8);
  float sc = (1.0 - 0.278 * k * (1.0 - bend)) * (1.0 - 0.632 * k * bend) / (1.0 - 0.278 * k);
  return p * sc * f;
}

void main() {
  vec2 res = uResolution;
  vec2 p = (gl_FragCoord.xy - 0.5 * res) / min(res.x, res.y);
  float level = clamp(uLevel, 0.0, 1.0);
  float appear = smoothstep(0.0, 0.35, uIntro);

  if (uGlass > 0.5) {
    float R = uRadius * mix(0.94, 1.0, uIntro) * (1.0 + 0.03 * uPulse);
    float px = 1.0 / (min(res.x, res.y) * R);
    vec2 pc = p / R;
    float rho = length(pc);
    if (rho > 1.0 + 2.0 * px) {
      float sh = uLight * 0.07 * exp(-pow((rho - 0.985) / 0.07, 2.0)) * smoothstep(-0.6, 0.4, -pc.y) * appear * uOpacity;
      fragColor = vec4(0.0, 0.0, 0.0, sh);
      return;
    }
    float r;
    float bend;
    vec2 u = remap(pc, 1.0, r, bend);
    float fp = 0.5 * max(length(dFdx(u)), length(dFdy(u)));
    float halo;
    float skip;
    vec3 L = light(u, fp, bend, level, halo);
    float ca = 0.02 * uDispersion * bend;
    if (ca > 0.0015) {
      float r2;
      float b2;
      L.r = light(remap(pc, 1.0 - ca, r2, b2), fp, bend, level, skip).r;
      L.b = light(remap(pc, 1.0 + ca, r2, b2), fp, bend, level, skip).b;
    }
    vec3 col = 1.0 - exp(-L);
    vec2 d = pc / max(rho, 1e-6);
    float key = 0.4 * pow(max(0.0, d.x * 0.94 - d.y * 0.34), 6.0) + 0.2 * pow(max(0.0, -d.x * 0.5 + d.y * 0.87), 6.0);
    float ring = exp(-pow((r - 0.985) / 0.011, 2.0));
    float hzk = 0.25 + 0.7 * pow(max(0.0, -d.x * 0.6 + d.y * 0.8), 2.0) + pow(max(0.0, d.x * 0.8 - d.y * 0.6), 2.0);
    float haze = exp(-pow((1.0 - r) / 0.09, 2.0)) * hzk * 0.13 * uRim;
    vec3 orb;
    if (uLight > 0.5) {
      float lz = dot(d * r, vec2(-0.55, 0.83));
      vec3 body = mix(vec3(0.885, 0.893, 0.915), vec3(0.972, 0.975, 0.983), 0.5 + 0.5 * lz);
      float fres = smoothstep(0.8, 1.0, r);
      body = mix(body, vec3(0.82, 0.83, 0.86), fres * fres * 0.5);
      orb = lightInk(L, halo, body);
      float spec = exp(-pow((r - 0.955) / 0.03, 2.0)) * pow(max(0.0, dot(d, vec2(-0.55, 0.83))), 3.0);
      orb = mix(orb, vec3(1.0), clamp(spec * 0.85 * uRim + haze * 0.6, 0.0, 1.0));
      float edge = exp(-pow((1.0 - r) / (0.01 + 1.2 * px), 2.0));
      orb *= 1.0 - 0.12 * edge;
    } else {
      orb = vec3(0.04) + col * (1.0 + 0.1 * bend * uRim) + ring * key * uRim * (1.0 + 0.4 * level) + haze * vec3(1.0, 1.02, 1.04);
      orb = grade(clamp(orb, 0.0, 1.0));
    }
    float inside = clamp((1.0 - rho) / px + 0.5, 0.0, 1.0) * appear;
    vec3 rgb = orb * inside;
    fragColor = vec4(rgb, max(inside * mix(0.92, 1.0, uLight), max(max(rgb.r, rgb.g), rgb.b))) * uOpacity;
  } else {
    float span = 0.5 * res.x / min(res.x, res.y);
    vec2 u = p * (0.78 / span) + vec2(0.0, -0.15);
    float fp = 0.5 * max(length(dFdx(u)), length(dFdy(u)));
    float halo;
    float fade = sstep(0.82, 0.55, abs(u.x));
    vec3 L = light(u, fp, 0.0, level, halo) * fade;
    vec3 col = grade(1.0 - exp(-L)) * appear;
    if (uLight > 0.5) {
      vec3 c = lightInk(L, halo * fade * 0.6, vec3(1.0));
      float a = clamp(1.0 - min(c.r, min(c.g, c.b)), 0.0, 1.0) * appear;
      fragColor = vec4((c - (1.0 - a)) * appear, a) * uOpacity;
    } else {
      fragColor = vec4(col, max(max(col.r, col.g), col.b)) * uOpacity;
    }
  }
}
`;
var hexToRgb = (hex) => {
	let h = String(hex).replace("#", "").trim();
	if (h.length === 3) h = h.replace(/(.)/g, "$1$1");
	const v = parseInt(h.slice(0, 6), 16);
	if (!isFinite(v)) return [
		1,
		1,
		1
	];
	return [
		(v >> 16 & 255) / 255,
		(v >> 8 & 255) / 255,
		(v & 255) / 255
	];
};
var clamp = (value, min, max) => Math.min(max, Math.max(min, value));
var compile = (gl, type, source) => {
	const shader = gl.createShader(type);
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	return shader;
};
var createProgram = (gl) => {
	const program = gl.createProgram();
	gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
	gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
	gl.bindAttribLocation(program, 0, "position");
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
	return program;
};
var smooth = (a, b, x) => {
	const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return k * k * (3 - 2 * k);
};
var speech = (t) => {
	const phrase = smooth(-.8, -.3, .6 * Math.sin(t * 2.7) + .5 * Math.sin(t * 1.53 + 1.2));
	const syllable = Math.max(0, Math.sin(t * 17 + 1.6 * Math.sin(t * 5.3)));
	const stress = .6 + .4 * Math.sin(t * 3.7 + .7);
	return phrase * (.35 + .65 * syllable) * (.25 + stress);
};
var DEFAULT_COLORS = [
	"#d95b56",
	"#ba5046",
	"#ffa24c",
	"#ffe0b3",
	"#93f1ff",
	"#3569fa",
	"#193d9b"
];
function Strands({ colors = DEFAULT_COLORS, count = 3, speed = 1, amplitude = 1, waviness = 1, thickness = 1, glow = 1, taper = 1, spread = 1, hueShift = 0, intensity = 1, saturation = 1, opacity = 1, scale = 1, glass = true, refraction = 1, dispersion = 1, glassSize = 1, rim = 1, energy = .65, listening = false, level, interactive = true, clickPulse = true, intro = true, lightMode = false, maxDevicePixelRatio = 2, className = "", style }) {
	const containerRef = import_react.useRef(null);
	const propsRef = import_react.useRef({});
	propsRef.current = {
		colors,
		count,
		speed,
		amplitude,
		waviness,
		thickness,
		glow,
		taper,
		spread,
		hueShift,
		intensity,
		saturation,
		opacity,
		scale,
		glass,
		refraction,
		dispersion,
		glassSize,
		rim,
		energy,
		listening,
		level,
		interactive,
		clickPulse,
		intro,
		lightMode,
		maxDevicePixelRatio
	};
	import_react.useEffect(() => {
		const container = containerRef.current;
		if (!container) return;
		const canvas = document.createElement("canvas");
		canvas.style.display = "block";
		canvas.style.width = "100%";
		canvas.style.height = "100%";
		canvas.setAttribute("aria-hidden", "true");
		const gl = canvas.getContext("webgl2", {
			alpha: true,
			premultipliedAlpha: true,
			antialias: false
		});
		if (!gl) return;
		container.appendChild(canvas);
		let program = null;
		let buffer = null;
		let loc = {};
		const names = [
			"uResolution",
			"uMotion",
			"uLevel",
			"uColors",
			"uCount",
			"uAmplitude",
			"uWaviness",
			"uThickness",
			"uGlow",
			"uTaper",
			"uSpread",
			"uHueShift",
			"uIntensity",
			"uSaturation",
			"uScale",
			"uGlass",
			"uRadius",
			"uRefraction",
			"uDispersion",
			"uRim",
			"uLean",
			"uIntro",
			"uPulse",
			"uLight",
			"uOpacity"
		];
		const setup = () => {
			const next = createProgram(gl);
			if (!next) return false;
			program = next;
			buffer = gl.createBuffer();
			gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
			gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
				-1,
				-1,
				3,
				-1,
				-1,
				3
			]), gl.STATIC_DRAW);
			gl.enableVertexAttribArray(0);
			gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
			gl.useProgram(next);
			loc = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(next, name)]));
			gl.disable(gl.BLEND);
			gl.clearColor(0, 0, 0, 0);
			return true;
		};
		if (!setup()) {
			canvas.remove();
			return;
		}
		const query = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
		const st = {
			clock: 0,
			pace: 0,
			activity: 0,
			hover: 0,
			hoverTarget: 0,
			burst: 0,
			lean: [0, 0],
			leanTarget: [0, 0],
			pulse: 0,
			pulseV: 0,
			introStart: -1,
			intro: propsRef.current.intro ? 0 : 1,
			visible: typeof IntersectionObserver === "undefined",
			lost: false,
			raf: 0,
			last: 0,
			width: 0,
			height: 0,
			speechT: 0,
			paletteKey: "",
			palette: {
				flat: /* @__PURE__ */ new Float32Array(24),
				count: 1
			}
		};
		const resize = () => {
			const dpr = Math.min(window.devicePixelRatio || 1, Math.max(.5, propsRef.current.maxDevicePixelRatio));
			const w = Math.max(1, Math.round(container.clientWidth * dpr));
			const h = Math.max(1, Math.round(container.clientHeight * dpr));
			if (w !== st.width || h !== st.height) {
				st.width = w;
				st.height = h;
				canvas.width = w;
				canvas.height = h;
			}
		};
		const updatePalette = (list) => {
			const key = list.join(",");
			if (key === st.paletteKey) return;
			st.paletteKey = key;
			const rgb = (list.length ? list : DEFAULT_COLORS).slice(0, MAX_COLORS).map(hexToRgb);
			const flat = /* @__PURE__ */ new Float32Array(24);
			for (let i = 0; i < ROLES; i++) {
				const t = rgb.length > 1 ? i / 6 * (rgb.length - 1) : 0;
				const a = Math.floor(t);
				const b = Math.min(a + 1, rgb.length - 1);
				const f = t - a;
				flat.set(rgb[a].map((c, k) => c + (rgb[b][k] - c) * f), i * 3);
			}
			st.palette = {
				flat,
				count: ROLES
			};
		};
		const draw = () => {
			if (st.lost || !program) return;
			const p = propsRef.current;
			updatePalette(Array.isArray(p.colors) ? p.colors : []);
			gl.viewport(0, 0, st.width, st.height);
			gl.uniform2f(loc.uResolution, st.width, st.height);
			const c = st.clock;
			const sway = .75 + .45 * st.pace;
			gl.uniform3f(loc.uMotion, (.26 * Math.sin(.53 * c) + .1 * Math.sin(1.19 * c + 1.3)) * sway, 1 + (.06 * Math.sin(.71 * c) + .035 * Math.sin(1.37 * c + .4)) * sway, .06 * Math.sin(.41 * c + 2) * sway);
			gl.uniform1f(loc.uLevel, clamp(st.activity, 0, 1));
			gl.uniform3fv(loc.uColors, st.palette.flat);
			gl.uniform1i(loc.uCount, clamp(Math.round(p.count), 1, 3));
			gl.uniform1f(loc.uAmplitude, p.amplitude);
			gl.uniform1f(loc.uWaviness, p.waviness);
			gl.uniform1f(loc.uThickness, p.thickness);
			gl.uniform1f(loc.uGlow, p.glow);
			gl.uniform1f(loc.uTaper, Math.max(.05, p.taper));
			gl.uniform1f(loc.uSpread, p.spread);
			gl.uniform1f(loc.uHueShift, p.hueShift);
			gl.uniform1f(loc.uIntensity, p.intensity);
			gl.uniform1f(loc.uSaturation, p.saturation);
			gl.uniform1f(loc.uScale, Math.max(.05, p.scale));
			gl.uniform1f(loc.uGlass, p.glass ? 1 : 0);
			gl.uniform1f(loc.uRadius, .42 * p.glassSize);
			gl.uniform1f(loc.uRefraction, p.refraction);
			gl.uniform1f(loc.uDispersion, p.dispersion);
			gl.uniform1f(loc.uRim, p.rim);
			gl.uniform2f(loc.uLean, st.lean[0], st.lean[1]);
			gl.uniform1f(loc.uIntro, st.intro);
			gl.uniform1f(loc.uPulse, st.pulse);
			gl.uniform1f(loc.uLight, p.lightMode ? 1 : 0);
			gl.uniform1f(loc.uOpacity, p.opacity);
			gl.clear(gl.COLOR_BUFFER_BIT);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		};
		const frame = (now) => {
			st.raf = 0;
			const p = propsRef.current;
			const dt = st.last ? clamp((now - st.last) / 1e3, 0, .05) : 0;
			st.last = now;
			const reduced = !!query?.matches;
			if (st.introStart < 0 && st.visible) st.introStart = now;
			if (p.intro && !reduced && st.introStart >= 0) {
				const t = clamp((now - st.introStart) / 1400, 0, 1);
				st.intro = 1 - Math.pow(1 - t, 3);
			} else st.intro = 1;
			st.hover += (st.hoverTarget - st.hover) * (1 - Math.exp(-dt / (st.hoverTarget > st.hover ? .25 : .6)));
			for (let i = 0; i < 2; i++) st.lean[i] += (st.leanTarget[i] - st.lean[i]) * (1 - Math.exp(-dt / .35));
			st.pulseV += (-170 * st.pulse - 14 * st.pulseV) * dt;
			st.pulse += st.pulseV * dt;
			st.burst *= Math.exp(-dt / .45);
			if (p.listening && !reduced) st.speechT += dt;
			const voice = typeof p.level === "number" ? clamp(p.level, 0, 1) : p.listening && !reduced ? speech(st.speechT) : 0;
			const target = Math.min(1.2, Math.max(clamp(p.energy, 0, 1), voice) + st.hover * .18 + st.burst);
			st.activity += (target - st.activity) * (1 - Math.exp(-dt / (target > st.activity ? .12 : .4)));
			st.pace += (Math.min(1, st.activity) - st.pace) * (1 - Math.exp(-dt / .8));
			if (!reduced) st.clock += dt * p.speed * (.6 + 1.6 * st.pace);
			draw();
			const settled = reduced && Math.abs(st.activity - target) < .001 && Math.abs(st.pulse) < .001 && Math.abs(st.pulseV) < .001 && st.burst < .001 && Math.abs(st.hover - st.hoverTarget) < .001 && Math.abs(st.lean[0] - st.leanTarget[0]) < .001 && Math.abs(st.lean[1] - st.leanTarget[1]) < .001;
			if (st.visible && !document.hidden && !st.lost && !settled) st.raf = requestAnimationFrame(frame);
		};
		const wake = () => {
			if (!st.raf && st.visible && !st.lost) {
				st.last = 0;
				st.raf = requestAnimationFrame(frame);
			}
		};
		const local = (e) => {
			const r = container.getBoundingClientRect();
			const m = Math.min(r.width, r.height) || 1;
			return [(e.clientX - r.left - r.width / 2) / (m / 2), (e.clientY - r.top - r.height / 2) / (m / 2)];
		};
		const onMove = (e) => {
			if (!propsRef.current.interactive) return;
			const [x, y] = local(e);
			st.hoverTarget = clamp(1.6 - Math.hypot(x, y), 0, 1);
			st.leanTarget = [clamp(x, -1.2, 1.2) * .8, clamp(-y, -1.2, 1.2) * .8];
			wake();
		};
		const onLeave = () => {
			st.hoverTarget = 0;
			st.leanTarget = [0, 0];
			wake();
		};
		const onDown = () => {
			if (!propsRef.current.clickPulse) return;
			st.pulseV += 5;
			st.burst = Math.min(1.2, st.burst + .9);
			wake();
		};
		const onLost = (e) => {
			e.preventDefault();
			st.lost = true;
			if (st.raf) cancelAnimationFrame(st.raf);
			st.raf = 0;
		};
		const onRestored = () => {
			st.lost = false;
			if (setup()) wake();
		};
		canvas.addEventListener("webglcontextlost", onLost);
		canvas.addEventListener("webglcontextrestored", onRestored);
		container.addEventListener("pointermove", onMove);
		container.addEventListener("pointerleave", onLeave);
		container.addEventListener("pointerdown", onDown);
		const resizeObserver = new ResizeObserver(() => {
			resize();
			draw();
		});
		resizeObserver.observe(container);
		resize();
		let intersection = null;
		if (typeof IntersectionObserver !== "undefined") {
			intersection = new IntersectionObserver((entries) => {
				st.visible = entries[entries.length - 1].isIntersecting;
				if (st.visible) wake();
			});
			intersection.observe(container);
		}
		const onVisibility = () => {
			if (!document.hidden) wake();
		};
		document.addEventListener("visibilitychange", onVisibility);
		wake();
		return () => {
			if (st.raf) cancelAnimationFrame(st.raf);
			canvas.removeEventListener("webglcontextlost", onLost);
			canvas.removeEventListener("webglcontextrestored", onRestored);
			container.removeEventListener("pointermove", onMove);
			container.removeEventListener("pointerleave", onLeave);
			container.removeEventListener("pointerdown", onDown);
			document.removeEventListener("visibilitychange", onVisibility);
			resizeObserver.disconnect();
			intersection?.disconnect();
			if (program) gl.deleteProgram(program);
			if (buffer) gl.deleteBuffer(buffer);
			gl.getExtension("WEBGL_lose_context")?.loseContext();
			canvas.remove();
		};
	}, []);
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		ref: containerRef,
		className: `relative h-full w-full bg-transparent [-webkit-tap-highlight-color:transparent] ${className}`.trim(),
		style
	});
}
var NEON = ["#3ef0e0", "#b06bff"];
function GlitchTitle({ text, size = "2rem" }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx(GlitchText, {
		className: "!mx-0 max-w-full text-left font-display",
		fontSize: size,
		fontWeight: 800,
		color: "#f4f1ff",
		shadowColors: NEON,
		mode: "rgb",
		intensity: .7,
		speed: .4,
		trigger: "always",
		enableShadows: true,
		children: text
	});
}
function PageEnter({ children, className }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx(AnimatedContent, {
		trigger: "mount",
		distance: 32,
		duration: .7,
		blur: 8,
		ease: "power3.out",
		className,
		children
	});
}
function CosmosField() {
	const [shards, setShards] = import_react.useState(false);
	import_react.useEffect(() => {
		setShards(typeof navigator !== "undefined" && "gpu" in navigator);
	}, []);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "pointer-events-none fixed inset-0 z-0",
		"aria-hidden": true,
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "absolute inset-0",
			children: /* @__PURE__ */ import_jsx_runtime.jsx(ParticleRays, {
				color: "#3ef0e0",
				particleColor: "#c9a6ff",
				intensity: .7,
				spread: 1.05,
				length: .9,
				originX: .42,
				angle: -4,
				rayCount: 11,
				particleCount: 5600,
				particleSize: .9,
				speed: .7,
				sparkle: .9,
				intro: true
			})
		}), shards ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "absolute inset-0",
			children: /* @__PURE__ */ import_jsx_runtime.jsx(AeroShards, {
				shardColor: "#5eeadf",
				accentColor: "#b06bff",
				backgroundColor: "transparent",
				placement: "right",
				material: "glass",
				count: 220,
				shardSize: .82,
				spread: .85,
				speed: .5,
				glow: .38,
				grain: .035,
				vignette: .18,
				markers: "none",
				mouseInteraction: true,
				mouseStrength: .32,
				holdToGather: false,
				pulseOnClick: true,
				intro: true,
				onError: () => setShards(false)
			})
		}) : null]
	});
}
function EnergyFlowCanvas({ boostRef, goldAura }) {
	const ref = import_react.useRef(null);
	import_react.useEffect(() => {
		const canvas = ref.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
		let raf = 0;
		const filaments = Array.from({ length: 14 }, (_, i) => {
			const roll = i % 3;
			return {
				baseAngle: i / 14 * Math.PI * 2 + Math.sin(i * 2.1) * .14,
				spread: .18 + i % 4 * .06,
				curve: (i % 2 === 0 ? 1 : -1) * (.28 + i % 3 * .16),
				freq: 2.1 + i % 4 * .45,
				phase: i * .85,
				speed: .34 + i % 5 * .07,
				lenScale: .86 + i % 3 * .22,
				hue: roll === 0 ? "cyan" : roll === 1 ? "blue" : "violet",
				width: 1.15 + i % 3 * .35
			};
		});
		const particles = Array.from({ length: 24 }, (_, i) => {
			const roll = i % 3;
			return {
				angle: i / 24 * Math.PI * 2 + i * .37,
				radius: .35 + i * 19 % 100 / 145,
				speed: .08 + i % 5 * .025,
				swayPhase: i * 1.1,
				size: .8 + i % 3 * .45,
				hue: roll === 0 ? "cyan" : roll === 1 ? "blue" : "violet"
			};
		});
		const resize = () => {
			const rect = canvas.getBoundingClientRect();
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			canvas.width = Math.max(1, Math.round(rect.width * dpr));
			canvas.height = Math.max(1, Math.round(rect.height * dpr));
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		};
		resize();
		const ro = new ResizeObserver(resize);
		ro.observe(canvas);
		let last = performance.now();
		let elapsed = 0;
		const strokeColor = (hue, alpha, core = false) => {
			if (goldAura) return core ? `rgba(255, 245, 200, ${alpha})` : hue === "violet" ? `rgba(176, 107, 255, ${alpha * .85})` : `rgba(240, 193, 74, ${alpha})`;
			if (core) return hue === "cyan" ? `rgba(180, 248, 255, ${alpha})` : hue === "blue" ? `rgba(190, 220, 255, ${alpha})` : `rgba(222, 198, 255, ${alpha})`;
			return hue === "cyan" ? `rgba(62, 240, 224, ${alpha})` : hue === "blue" ? `rgba(79, 134, 255, ${alpha})` : `rgba(155, 92, 255, ${alpha})`;
		};
		const draw = (now) => {
			const dt = Math.min(.05, Math.max(0, (now - last) / 1e3));
			last = now;
			if (!reduced) elapsed += dt;
			const rect = canvas.getBoundingClientRect();
			const w = rect.width;
			const h = rect.height;
			ctx.clearRect(0, 0, w, h);
			boostRef.current *= Math.pow(.28, dt);
			const breath = .5 + .5 * Math.sin(elapsed * .9);
			const energy = Math.min(1, .5 + breath * .22 + boostRef.current * .35);
			const cx = w / 2;
			const cy = h / 2;
			const baseR = Math.min(w, h) * .21;
			const rad = Math.min(w, h) * (.42 + breath * .06 + boostRef.current * .08);
			const aura = ctx.createRadialGradient(cx, cy, rad * .08, cx, cy, rad);
			if (goldAura) {
				aura.addColorStop(0, `rgba(240, 193, 74, ${.2 * energy})`);
				aura.addColorStop(.5, `rgba(176, 107, 255, ${.12 * energy})`);
				aura.addColorStop(1, "rgba(0, 0, 0, 0)");
			} else {
				aura.addColorStop(0, `rgba(62, 240, 224, ${.2 * energy})`);
				aura.addColorStop(.45, `rgba(86, 114, 248, ${.15 * energy})`);
				aura.addColorStop(.75, `rgba(147, 51, 234, ${.09 * energy})`);
				aura.addColorStop(1, "rgba(0, 0, 0, 0)");
			}
			ctx.fillStyle = aura;
			ctx.fillRect(0, 0, w, h);
			ctx.globalCompositeOperation = "lighter";
			ctx.lineCap = "round";
			ctx.lineJoin = "round";
			const segments = 18;
			for (const f of filaments) {
				const pulsePos = (elapsed * f.speed + f.phase * .17) % 1;
				const maxLen = baseR * (.9 + f.lenScale * (.55 + boostRef.current * .32));
				const pts = [];
				for (let s = 0; s <= segments; s++) {
					const u = s / segments;
					const swirl = f.curve * u * u + Math.sin(u * f.freq * Math.PI - elapsed * 1.4 + f.phase) * f.spread * Math.sin(u * Math.PI * .85);
					const a = f.baseAngle + swirl + Math.sin(elapsed * .45 + f.phase) * .08;
					const dist = baseR * .62 + maxLen * u;
					pts.push({
						x: cx + Math.cos(a) * dist,
						y: cy + Math.sin(a) * dist
					});
				}
				const startPt = pts[0];
				const endPt = pts[segments];
				const grad = ctx.createLinearGradient(startPt.x, startPt.y, endPt.x, endPt.y);
				const tailStop = Math.max(.05, pulsePos - .22);
				const headStop = Math.min(.95, pulsePos + .18);
				grad.addColorStop(0, strokeColor(f.hue, .22 * energy));
				grad.addColorStop(tailStop, strokeColor(f.hue, .12 * energy));
				grad.addColorStop(Math.min(.98, Math.max(.02, pulsePos)), strokeColor(f.hue, .62 * energy));
				grad.addColorStop(headStop, strokeColor(f.hue, .12 * energy));
				grad.addColorStop(1, strokeColor(f.hue, 0));
				ctx.beginPath();
				ctx.moveTo(pts[0].x, pts[0].y);
				for (let s = 1; s < pts.length; s++) {
					const prev = pts[s - 1];
					const curr = pts[s];
					ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) / 2, (prev.y + curr.y) / 2);
				}
				ctx.lineTo(endPt.x, endPt.y);
				ctx.lineWidth = f.width * 2.5;
				ctx.strokeStyle = grad;
				ctx.stroke();
				const coreGrad = ctx.createLinearGradient(startPt.x, startPt.y, endPt.x, endPt.y);
				coreGrad.addColorStop(0, strokeColor(f.hue, .1 * energy, true));
				coreGrad.addColorStop(tailStop, strokeColor(f.hue, .08 * energy, true));
				coreGrad.addColorStop(Math.min(.98, Math.max(.02, pulsePos)), strokeColor(f.hue, .72 * energy, true));
				coreGrad.addColorStop(headStop, strokeColor(f.hue, .06 * energy, true));
				coreGrad.addColorStop(1, strokeColor(f.hue, 0, true));
				ctx.lineWidth = f.width * .7;
				ctx.strokeStyle = coreGrad;
				ctx.stroke();
			}
			for (const p of particles) {
				if (!reduced) {
					p.radius += dt * p.speed * (1 + boostRef.current * .65);
					p.angle += dt * .11;
					if (p.radius > 1.2) p.radius -= .92;
				}
				const fade = Math.sin((p.radius - .28) / .92 * Math.PI);
				if (fade <= 0) continue;
				const dist = baseR * (.65 + p.radius * 1.2);
				const sway = Math.sin(elapsed * 1.1 + p.swayPhase) * .06;
				const x = cx + Math.cos(p.angle + sway) * dist;
				const y = cy + Math.sin(p.angle + sway) * dist;
				ctx.fillStyle = strokeColor(p.hue, fade * .65 * energy, true);
				ctx.beginPath();
				ctx.arc(x, y, p.size, 0, Math.PI * 2);
				ctx.fill();
			}
			ctx.globalCompositeOperation = "source-over";
			if (!reduced) raf = requestAnimationFrame(draw);
		};
		raf = requestAnimationFrame(draw);
		return () => {
			cancelAnimationFrame(raf);
			ro.disconnect();
		};
	}, [boostRef, goldAura]);
	return /* @__PURE__ */ import_jsx_runtime.jsx("canvas", {
		ref,
		"aria-hidden": true,
		className: "pointer-events-none absolute -inset-4 size-[calc(100%+2rem)]"
	});
}
function ElectricMark() {
	const [goldAura, setGoldAura] = import_react.useState(false);
	const boostRef = import_react.useRef(0);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "pi-note-mark relative size-full cursor-pointer select-none",
		onClick: () => {
			boostRef.current = .85;
			setGoldAura((v) => !v);
		},
		title: "Tap to shift energy aura",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx(EnergyFlowCanvas, {
			boostRef,
			goldAura
		}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "pi-note-float relative z-10 size-full",
			children: /* @__PURE__ */ import_jsx_runtime.jsx(ElectricLogo, {
				src: "/pi-note-mark.svg",
				color: goldAura ? "#f7d982" : "#5eeeff",
				glowColor: goldAura ? "#f0c14a" : "#7c3aed",
				scale: .76,
				intensity: 1.16,
				glow: 1.32,
				thickness: 1.28,
				strands: 5,
				bend: .72,
				crackle: .55,
				arcs: 1,
				flicker: .08,
				fill: .06,
				speed: 1.05,
				interactive: true,
				theme: "dark"
			})
		})]
	});
}
function StrandOrb({ className }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: cn("size-16 shrink-0", className),
		"aria-hidden": true,
		children: /* @__PURE__ */ import_jsx_runtime.jsx(Strands, {
			colors: [
				"#3ef0e0",
				"#9ff7ee",
				"#b06bff",
				"#f0c14a",
				"#5b4dff"
			],
			count: 4,
			speed: .8,
			amplitude: .85,
			thickness: 1.05,
			glow: 1.05,
			glass: true,
			glassSize: .9,
			energy: .68,
			interactive: true,
			intro: true
		})
	});
}
export { StrandOrb as a, PageEnter as i, ElectricMark as n, Strands as o, GlitchTitle as r, cn as s, CosmosField as t };
