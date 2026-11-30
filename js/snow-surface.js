import { WINTER_LANDSCAPE } from './config.js';

export function snowDriftHeight(positionX, positionZ, settings = WINTER_LANDSCAPE) {
  const scale = settings.snowDriftScale;
  const broad = 0.55*Math.sin(positionX*scale+Math.sin(positionZ*scale*0.61)*1.7)
    + 0.3*Math.cos(positionZ*scale*0.82-positionX*scale*0.27)
    + 0.15*Math.sin((positionX+positionZ)*scale*1.9);
  const distanceSquared = positionX*positionX+positionZ*positionZ;
  return broad*settings.snowDriftAmplitude*(1-Math.exp(-distanceSquared*0.035))*Math.exp(-distanceSquared/18000);
}

export const SNOW_DRIFT_GLSL = `
  float snowDriftHeight(vec2 point) {
    float scale = ${WINTER_LANDSCAPE.snowDriftScale.toFixed(8)};
    float broad = 0.55*sin(point.x*scale+sin(point.y*scale*0.61)*1.7)
      + 0.3*cos(point.y*scale*0.82-point.x*scale*0.27)
      + 0.15*sin((point.x+point.y)*scale*1.9);
    float radiusSquared = dot(point, point);
    return broad*${WINTER_LANDSCAPE.snowDriftAmplitude.toFixed(8)}*(1.0-exp(-radiusSquared*0.035))*exp(-radiusSquared/18000.0);
  }
`;
