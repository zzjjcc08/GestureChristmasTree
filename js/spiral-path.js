import { INTRO_CONFIG, TREE_STYLE, TREE_BASE_Y, TREE_HEIGHT, TREE_BASE_R } from './config.js';

export function spiralPoint(progress, {
  turns = TREE_STYLE.turns, phaseOffset = 0, radiusScale = TREE_STYLE.spiralRadius,
  opening = INTRO_CONFIG.spiralOpen,
} = {}, output = new Float64Array(3)) {
  const height = Math.max(0, Math.min(1, progress));
  const unit = Math.max(0, Math.min(1, height / opening));
  const spread = unit * unit * unit * (unit * (unit * 6 - 15) + 10);
  const radius = TREE_BASE_R * radiusScale * (1 - height) * spread;
  const angle = height * Math.PI * 2 * turns + phaseOffset;
  output[0] = Math.cos(angle) * radius;
  output[1] = TREE_BASE_Y + height * (TREE_HEIGHT + 0.52);
  output[2] = Math.sin(angle) * radius;
  return output;
}
