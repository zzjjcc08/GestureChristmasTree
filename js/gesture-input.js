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
  const fingerAxis = {
    x: landmarks[8].x - landmarks[6].x + landmarks[12].x - landmarks[10].x,
    y: landmarks[8].y - landmarks[6].y + landmarks[12].y - landmarks[10].y,
  };
  const fingerSpan = Math.max(0.001, Math.hypot(fingerAxis.x, fingerAxis.y));
  const fingerGap = (first, second) => Math.abs(
    (landmarks[first].x - landmarks[second].x) * fingerAxis.y
    - (landmarks[first].y - landmarks[second].y) * fingerAxis.x
  ) / (fingerSpan * palm);
  const fingersTogether = fingerGap(8, 12) <= GESTURE_CONTROL.ringFingerTipGap
    && fingerGap(7, 11) <= GESTURE_CONTROL.ringFingerJointGap;
  const pinchRatio = distance(landmarks[4], landmarks[8]) / palm;
  let pose = 'NEUTRAL';
  if (indexCurled && middleCurled && ringCurled && pinkyCurled) pose = 'FIST';
  else if (indexExtended && middleCurled && ringCurled && pinkyCurled) pose = 'POINT';
  else if (pinchRatio < 0.34 && middleExtended && (ringExtended || pinkyExtended)) pose = 'PINCH';
  else if (indexExtended && middleExtended && ringCurled && pinkyCurled && fingersTogether) pose = 'RING';
  else if (indexExtended && middleExtended && ringExtended && pinkyExtended && pinchRatio > 0.45) pose = 'OPEN';
  return { pose, pinchRatio };
}

export function createGestureInput(handlers, settings = GESTURE_CONTROL) {
  let rawPose = 'NONE', poseSince = 0, firedPose = '';
  let lastTime = null, lastSeen = -Infinity, lastAction = -Infinity, lastSwipe = -Infinity;
  let blockedUntil = 0, pinchArmed = true, twoHands = false, zoomSince = null;
  let zoomActive = false, zoomEndSince = null, releaseFists = false;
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
    zoomActive = false; zoomEndSince = null; releaseFists = false;
    pinchArmed = !grace; swipeHistory = []; resetMotion();
    blockedUntil = grace ? now + settings.resumeGraceMs : now;
  }

  function update(hands, now) {
    const delta = lastTime === null ? 1 / settings.maxFps : Math.max(0.001, Math.min(0.1, (now - lastTime) / 1000));
    lastTime = now;
    if (!hands.length) {
      if (zoomActive) {
        resetMotion(); zoomEndSince = null;
        handlers.onStatus('缩放暂停 · 双掌继续 · 双拳结束');
        return;
      }
      if (now - lastSeen > settings.handLossMs) reset(now, true);
      else { resetMotion(); rawPose = 'NONE'; firedPose = ''; swipeHistory = []; }
      return;
    }
    lastSeen = now;
    const photoOpen = handlers.isPhotoOpen();
    const alpha = 1 - Math.exp(-delta / settings.smoothingSeconds);
    if (zoomActive) {
      const poses = hands.map(hand => classifyHand(hand).pose);
      if (hands.length === 2 && poses.every(pose => pose === 'FIST')) {
        if (zoomEndSince === null) zoomEndSince = now;
        resetMotion();
        if (now - zoomEndSince >= settings.zoomEndHoldMs) {
          reset(now, true); releaseFists = true;
          handlers.onFreezeView?.();
          handlers.onStatus('镜头已锁定 · 松开双拳后可切换形态');
        }
        return;
      }
      zoomEndSince = null;
      if (hands.length !== 2 || !poses.every(pose => pose === 'OPEN') || photoOpen) {
        resetMotion();
        handlers.onStatus('缩放暂停 · 双掌继续 · 双拳结束');
        return;
      }
      const first = palmCenter(hands[0]), second = palmCenter(hands[1]);
      const separation = distance(first, second);
      if (separation < settings.zoomMinDistance) { resetMotion(); return; }
      zoomFiltered = zoomFiltered === null ? separation : zoomFiltered + (separation - zoomFiltered) * alpha;
      if (zoomAnchor === null) zoomAnchor = zoomFiltered;
      const travel = zoomFiltered - zoomAnchor;
      if (Math.abs(travel) > settings.zoomDeadzone) {
        const movement = travel - Math.sign(travel) * settings.zoomDeadzone;
        const output = clamp(-movement * settings.zoomGain, settings.maxZoomSpeed * delta);
        zoomAnchor -= output / settings.zoomGain;
        handlers.onZoom(output);
      }
      steer({ x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 }, alpha, delta);
      handlers.onStatus('双掌拉开放大、靠拢缩小 · 同向移动转视角 · 双拳结束');
      return;
    }
    if (releaseFists) {
      if (hands.some(hand => classifyHand(hand).pose === 'FIST')) return;
      releaseFists = false; blockedUntil = now + settings.resumeGraceMs;
      rawPose = 'NONE'; firedPose = ''; resetMotion();
      return;
    }
    if (hands.length > 1) {
      twoHands = true;
      tracked = filtered = anchor = null;
      rawPose = 'NONE'; firedPose = ''; swipeHistory = []; pinchArmed = false;
      const bothOpen = hands.every(hand => classifyHand(hand).pose === 'OPEN');
      if (!bothOpen || photoOpen || now < blockedUntil) {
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
      zoomActive = true;
      zoomFiltered = zoomAnchor = separation;
      filtered = anchor = null;
      handlers.onStatus('双掌缩放已开启 · 双拳结束');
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
      steer(center, alpha, delta);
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
      RING: ['双指并拢 · 星环 · 左右上下移动转视角', handlers.onRing],
      OPEN: ['🖐 星云 · 左右上下移动转视角', handlers.onScatterNebula],
    };
    const action = actions[pose];
    if (action) {
      firedPose = pose; lastAction = now;
      handlers.onStatus(action[0]); action[1]();
    }
  }
  function steer(center, alpha, delta) {
    if (!filtered) filtered = { ...center };
    else {
      filtered.x += (center.x - filtered.x) * alpha;
      filtered.y += (center.y - filtered.y) * alpha;
    }
    if (!anchor) anchor = { ...filtered };
    const travel = value => Math.abs(value) > settings.moveDeadzone ? value - Math.sign(value) * settings.moveDeadzone : 0;
    const yaw = clamp(travel(filtered.x - anchor.x) * settings.yawGain, settings.maxYawSpeed * delta);
    const pitch = clamp(travel(filtered.y - anchor.y) * settings.pitchGain, settings.maxPitchSpeed * delta);
    anchor.x += yaw / settings.yawGain;
    anchor.y += pitch / settings.pitchGain;
    if (yaw || pitch) handlers.onPalmSteer(yaw, pitch);
  }
  return { update, reset, get zoomActive() { return zoomActive; } };
}
