import * as THREE from 'three';
import { TREE_BASE_Y, WINTER_LANDSCAPE, GROUND_SNOW } from './config.js';

const TAU = 2 * Math.PI;

export function heightAt(x, z, settings = WINTER_LANDSCAPE) {
  const distance = Math.hypot(x, z);
  const hills = 0.55 + 0.23 * Math.sin(x * 0.069 + z * 0.083)
    + 0.16 * Math.cos(z * 0.15 - x * 0.039)
    + 0.07 * Math.sin(x * 0.27 + z * 0.12);
  const edge = THREE.MathUtils.smoothstep(distance, settings.clearingRadius, settings.forestInnerRadius);
  return TREE_BASE_Y - settings.groundDrop + hills * settings.hillHeight * edge;
}

function makeSnowfield(settings) {
  const geometry = new THREE.PlaneGeometry(settings.groundRadius * 2, settings.groundRadius * 2,
    settings.groundSegments, settings.groundSegments).rotateX(-Math.PI / 2);
  const positions = geometry.getAttribute('position');
  const colors = new Float32Array(positions.count * 3);
  const shadow = new THREE.Color(settings.snowShadow);
  const light = new THREE.Color(settings.snowLight);
  const clearing = new THREE.Color(settings.clearingLight);
  const color = new THREE.Color();
  for (let index = 0; index < positions.count; index++) {
    const x = positions.getX(index), z = positions.getZ(index);
    positions.setY(index, heightAt(x, z, settings));
    const slope = (heightAt(x + 1, z - 1, settings) - heightAt(x - 1, z + 1, settings));
    const drift = 0.11 * Math.cos(z * 0.28 + x * 0.074 + 1.2 * Math.sin(x * 0.091));
    const slopeLight = THREE.MathUtils.clamp(0.38 + drift - slope * 0.85, 0, 1);
    const tone = slopeLight ** 1.7;
    const clearingShade = Math.exp(-(x * x + z * z) / 180) * 0.78;
    color.copy(shadow).lerp(light, tone).lerp(clearing, clearingShade).toArray(colors, index * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    vertexColors: true, metalness: GROUND_SNOW.baseMetalness,
    roughness: GROUND_SNOW.baseRoughness,
  }));
  mesh.layers.set(1);
  mesh.name = 'winter-snowfield';
  return mesh;
}

function pineGeometry() {
  const positions = [], indices = [];
  const sides = 12, tiers = 9;
  for (let tier = 0; tier < tiers; tier++) {
    const level = tier / (tiers - 1);
    const base = 0.08 + level * 0.78;
    const width = 0.24 * (1 - level * 0.86) * (0.95 + 0.05 * Math.cos(tier * 4.2));
    const offset = positions.length / 3;
    positions.push(0, base + (0.20 - level * 0.06), 0, 0, base - 0.045, 0);
    for (let side = 0; side < sides; side++) {
      const angle = side * TAU / sides + tier * 0.44;
      const reach = width * (0.71 + 0.17 * (side % 2) + 0.12 * Math.sin(side * 5.9 + tier));
      positions.push(reach * Math.cos(angle), base + 0.022 * Math.cos(side * 2.9 + tier), reach * Math.sin(angle));
      const current = offset + 2 + side;
      const next = offset + 2 + (side + 1) % sides;
      indices.push(offset, next, current, offset + 1, current, next);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  return geometry;
}

function makeForest(settings, distant = false) {
  const layer = distant ? settings.distantForest : {
    inner: settings.forestInnerRadius, outer: settings.forestOuterRadius, count: settings.forestCount,
    height: settings.pineHeight, dark: settings.pineDark, light: settings.pineEdge,
  };
  const forest = new THREE.InstancedMesh(pineGeometry(), new THREE.MeshBasicMaterial(), layer.count);
  forest.name = distant ? 'winter-distant-forest' : 'winter-pine-ring';
  const instance = new THREE.Object3D();
  const dark = new THREE.Color(layer.dark);
  const edge = new THREE.Color(layer.light);
  const tint = new THREE.Color();
  let seed = distant ? 75317 : 91537;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let index = 0; index < layer.count; index++) {
    const angle = (index + random()) / layer.count * TAU + (random() - 0.5) * 0.085;
    const distance = THREE.MathUtils.lerp(layer.inner, layer.outer, random());
    const x = distance * Math.cos(angle), z = distance * Math.sin(angle);
    const cluster = 0.94 + 0.17 * Math.sin(angle * 11) + 0.10 * Math.cos(angle * 23);
    const height = THREE.MathUtils.lerp(...layer.height, random() ** 1.55) * cluster;
    const width = height * (0.72 + 0.31 * random());
    instance.position.set(x, heightAt(x, z, settings) - 0.26, z);
    instance.rotation.set(0, random() * TAU, (random() - 0.5) * 0.075);
    instance.scale.set(width, height, width);
    instance.updateMatrix();
    forest.setMatrixAt(index, instance.matrix);
    forest.setColorAt(index, tint.copy(dark).lerp(edge, random()));
  }
  forest.computeBoundingSphere();
  return forest;
}

export function createWinterLandscape(scene) {
  const landscape = new THREE.Group();
  landscape.name = 'winter-landscape';
  const settings = WINTER_LANDSCAPE;
  landscape.add(makeSnowfield(settings), makeForest(settings), makeForest(settings, true));
  // Only the snow substrate receives this fill light.
  const snowLight = new THREE.HemisphereLight('#dfefff', '#31445f', GROUND_SNOW.baseLight);
  snowLight.layers.set(1);
  landscape.add(snowLight);
  scene.add(landscape);
}
