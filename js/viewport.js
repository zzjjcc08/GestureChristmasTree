import { INTRO_VISUAL, MOBILE_VISUAL } from './config.js';

export function viewportVisuals(width = window.innerWidth, height = window.innerHeight,
  touch = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0) {
  const shortEdge = Math.min(width, height);
  const longEdge = Math.max(width, height);
  const mobile = shortEdge < MOBILE_VISUAL.shortEdge && (touch || longEdge <= MOBILE_VISUAL.maxLongEdge);
  const portrait = mobile && height > width;
  const settings = portrait ? MOBILE_VISUAL.portrait : MOBILE_VISUAL.landscape;
  const cameraScale = portrait ? Math.min(MOBILE_VISUAL.portraitDistance[1],
    Math.max(MOBILE_VISUAL.portraitDistance[0], MOBILE_VISUAL.portraitAspect * height / width)) : 1;
  return { mobile, portrait, cameraScale,
    treeSize: mobile ? settings.treeSize : 1,
    treeOpacity: mobile ? settings.treeOpacity : 1,
    treeWhiteMix: mobile ? settings.treeWhiteMix : 1,
    snowSize: mobile ? settings.snowSize : 1,
    snowOpacity: mobile ? settings.snowOpacity : 1,
    snowWhiteMix: mobile ? settings.snowWhiteMix : 1,
    snowMaxPixels: mobile ? settings.snowMaxPixels : INTRO_VISUAL.snow.depth.maxPixels,
    snowNearMaxPixels: mobile ? settings.snowNearMaxPixels : INTRO_VISUAL.snow.depth.nearMaxPixels };
}
