import { GESTURE_CONTROL } from './config.js';

const distance = (first, second) => Math.hypot(first.x - second.x, first.y - second.y);
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));
const palmCenter = landmarks => ({
  x: 1 - (landmarks[0].x + landmarks[5].x + landmarks[9].x + landmarks[17].x) / 4,
  y: (landmarks[0].y + landmarks[5].y + landmarks[9].y + landmarks[17].y) / 4,
});

export function classifyHand(landmarks) {
  const wrist = landmarks[0];
  const palm = Math.max(0.05, distance(wrist, landmarks[9]));
  const extended = (tip, joint) => distance(landmarks[tip], wrist) > distance(landmarks[joint], wrist) * 1.16;
  const curled = (tip, joint) => distance(landmarks[tip], wrist) < distance(landmarks[joint], wrist) * 1.07;
  const indexExtended = extended(8, 6), indexCurled = curled(8, 6);
  const middleExtended = extended(12, 10), middleCurled = curled(12, 10);
  const ringExtended = extended(16, 14), ringCurled = curled(16, 14);
  const pinkyExtended = extended(20, 18), pinkyCurled = curled(20, 18);
  const pinchRatio = distance(landmarks[4], landmarks[8]) / palm;
  let pose = 'NEUTRAL';
  if (indexCurled && middleCurled && ringCurled && pinkyCurled) pose = 'FIST';
  else if (indexExtended && middleCurled && ringCurled && pinkyCurled) pose = 'POINT';
  else if (pinchRatio < 0.34 && middleExtended && (ringExtended || pinkyExtended)) pose = 'PINCH';
  else if (indexExtended && middleExtended && ringCurled && pinkyCurled && pinchRatio > 0.42) pose = 'PEACE';
  else if (indexExtended && middleExtended && ringExtended && pinkyCurled && pinchRatio > 0.42) pose = 'RING';
  else if (indexExtended && middleExtended && ringExtended && pinkyExtended && pinchRatio > 0.45) pose = 'OPEN';
  return { pose, pinchRatio };
}

export function createGestureInput(handlers, settings = GESTURE_CONTROL) {
  let rawPose = 'NONE', poseSince = 0, firedPose = '';
  let lastTime = null, lastSeen = -Infinity, lastAction = -Infinity, lastSwipe = -Infinity;
  let blockedUntil = 0, pinchArmed = true, twoHands = false, zoomSince = null;
  let tracked = null, filtered = null, anchor = null, zoomAnchor = null, zoomFiltered = null;
  let swipeHistory = [];

  function resetMotion() {
    tracked = filtered = anchor = null;
    zoomAnchor = zoomFiltered = null;
    zoomSince = null;
  }

  function reset(now = 0, grace = false) {
    rawPose = 'NONE'; firedPose = ''; poseSince = now;
    lastTime = null; lastSeen = -Infinity; twoHands = false;
    pinchArmed = !grace; swipeHistory = []; resetMotion();
    blockedUntil = grace ? now + settings.resumeGraceMs : now;
  }

  function update(hands, now) {
    const delta = lastTime === null ? 1 / settings.maxFps : Math.max(0.001, Math.min(0.1, (now - lastTime) / 1000));
    lastTime = now;
    if (!hands.length) {
      if (now - lastSeen > settings.handLossMs) reset(now, true);
      else { resetMotion(); rawPose = 'NONE'; firedPose = ''; swipeHistory = []; }
      return;
    }
    lastSeen = now;
    const photoOpen = handlers.isPhotoOpen();
    const alpha = 1 - Math.exp(-delta / settings.smoothingSeconds);
    if (hands.length > 1) {
      twoHands = true;
      tracked = filtered = anchor = null;
      rawPose = 'NONE'; firedPose = ''; swipeHistory = []; pinchArmed = false;
      const bothFists = hands.every(hand => classifyHand(hand).pose === 'FIST');
      if (!bothFists || photoOpen || now < blockedUntil) {
        zoomSince = null; zoomAnchor = zoomFiltered = null;
        return;
      }
      const separation = distance(palmCenter(hands[0]), palmCenter(hands[1]));
      if (separation < settings.zoomMinDistance) {
        zoomSince = null; zoomAnchor = zoomFiltered = null;
        return;
      }
      if (zoomSince === null) zoomSince = now;
      if (now - zoomSince < settings.zoomHoldMs) return;
      zoomFiltered = zoomFiltered === null ? separation : zoomFiltered + (separation - zoomFiltered) * alpha;
      if (zoomAnchor === null) zoomAnchor = zoomFiltered;
      const travel = zoomFiltered - zoomAnchor;
      if (Math.abs(travel) > settings.zoomDeadzone) {
        const movement = travel - Math.sign(travel) * settings.zoomDeadzone;
        const output = clamp(-movement * settings.zoomGain, settings.maxZoomSpeed * delta);
        zoomAnchor -= output / settings.zoomGain;
        handlers.onZoom(output);
      }
      handlers.onStatus('双拳拉开：放大 · 靠拢：缩小');
      return;
    }
    if (twoHands) {
      reset(now, true);
      lastTime = now;
      lastSeen = now;
    }
    if (now < blockedUntil) return;
    const landmarks = hands[0];
    const center = palmCenter(landmarks);
    if (tracked && distance(center, tracked) > settings.reacquireDistance) {
      reset(now, true);
      return;
    }
    tracked = center;
    const { pose, pinchRatio } = classifyHand(landmarks);
    if (pose !== rawPose) {
      rawPose = pose; poseSince = now; firedPose = '';
      filtered = anchor = null;
    }
    if (pose !== 'PINCH' && pinchRatio > 0.44) pinchArmed = true;
    const held = now - poseSince;
    if (!photoOpen && ['FIST', 'RING', 'OPEN', 'NEUTRAL'].includes(pose) && held >= settings.stableMs) {
      if (!filtered) filtered = { ...center };
      else {
        filtered.x += (center.x - filtered.x) * alpha;
        filtered.y += (center.y - filtered.y) * alpha;
      }
      if (!anchor) anchor = { ...filtered };
      const horizontal = filtered.x - anchor.x, vertical = filtered.y - anchor.y;
      const travel = value => Math.abs(value) > settings.moveDeadzone ? value - Math.sign(value) * settings.moveDeadzone : 0;
      const yaw = clamp(travel(horizontal) * settings.yawGain, settings.maxYawSpeed * delta);
      const pitch = clamp(travel(vertical) * settings.pitchGain, settings.maxPitchSpeed * delta);
      anchor.x += yaw / settings.yawGain;
      anchor.y += pitch / settings.pitchGain;
      if (yaw || pitch) handlers.onPalmSteer(yaw, pitch);
    } else filtered = anchor = null;

    if (pose === 'POINT' && !photoOpen) {
      const point = { x: 1 - landmarks[8].x, y: landmarks[8].y, time: now };
      swipeHistory.push(point);
      while (swipeHistory.length && now - swipeHistory[0].time > settings.swipeWindowMs) swipeHistory.shift();
      if (swipeHistory.length >= 4 && now - lastSwipe > settings.swipeCooldownMs) {
        const first = swipeHistory[0], horizontal = point.x - first.x;
        if (Math.abs(horizontal) > settings.swipeDistance && Math.abs(point.y - first.y) < settings.swipeVerticalTolerance) {
          lastSwipe = lastAction = now; swipeHistory = [];
          if (horizontal < 0) handlers.onDiamondRain();
          else handlers.onFirework();
        }
      }
    } else swipeHistory = [];

    if (pose === 'PINCH' && pinchArmed && held >= settings.stableMs && now - lastAction > settings.pinchCooldownMs) {
      pinchArmed = false; lastAction = now;
      handlers.onPinchPhoto();
      return;
    }
    const holdTime = photoOpen && pose === 'FIST' ? settings.closePhotoMs : settings.stableMs;
    if (held < holdTime || firedPose === pose || now - lastAction < settings.actionCooldownMs) return;
    const actions = photoOpen ? { FIST: ['✊ 照片挂回树梢', handlers.onClosePhoto] } : {
      FIST: ['✊ 聚树 · 左右上下移动转视角', handlers.onGatherTree],
      RING: ['三指星环 · 左右上下移动转视角', handlers.onRing],
      OPEN: ['🖐 星云 · 左右上下移动转视角', handlers.onScatterNebula],
      PEACE: ['✌️ 碎钻烟花', handlers.onFirework],
    };
    const action = actions[pose];
    if (action) {
      firedPose = pose; lastAction = now;
      handlers.onStatus(action[0]); action[1]();
    }
  }
  return { update, reset };
}
