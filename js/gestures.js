import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { GESTURE_CONTROL } from './config.js';
import { createGestureInput } from './gesture-input.js';

export function createGestureController({ video, camBox, gestureBtn, gestureTag, onToast, handlers }) {
  let handLandmarker = null, running = false, loading = false, wasPaused = false;
  let frameHandle = null, lastInference = -Infinity, lastVideoTime = -1;
  const guide = '✊聚树 · 双指伸直并拢切星环 · 🖐星云 · 双掌缩放并转向 · 双拳锁定镜头';
  const input = createGestureInput({ ...handlers, onStatus: text => { gestureTag.textContent = text; } });

  function stop() {
    running = false;
    if (frameHandle !== null) cancelAnimationFrame(frameHandle);
    frameHandle = null;
    video.srcObject?.getTracks().forEach(track => track.stop());
    video.srcObject = null;
    camBox.hidden = true;
    gestureBtn.textContent = '✋ 手势控制：关';
    gestureBtn.classList.remove('active');
    input.reset();
    handlers.onActiveChange(false);
  }

  function detectLoop() {
    if (!running) return;
    const now = performance.now();
    const paused = handlers.isTypingPaused?.() || ['TEXTAREA', 'INPUT'].includes(document.activeElement?.tagName);
    if (paused) {
      if (!wasPaused) {
        input.reset(now, true);
        gestureTag.textContent = '手势暂停中';
      }
      wasPaused = true;
    } else {
      if (wasPaused) { input.reset(now, true); gestureTag.textContent = guide; }
      wasPaused = false;
      if (video.readyState >= 2 && video.currentTime !== lastVideoTime && now - lastInference >= 1000 / GESTURE_CONTROL.maxFps) {
        lastVideoTime = video.currentTime;
        lastInference = now;
        try {
          input.update(handLandmarker.detectForVideo(video, now).landmarks || [], now);
        } catch {
          stop();
          onToast('手势识别中断，请重新开启');
          return;
        }
      }
    }
    frameHandle = requestAnimationFrame(detectLoop);
  }

  async function toggle() {
    if (loading) return;
    if (running) { stop(); return; }
    loading = true;
    gestureBtn.textContent = '✋ 加载离线模型…';
    try {
      if (!handLandmarker) {
        const vision = await FilesetResolver.forVisionTasks('./vendor/mediapipe/wasm');
        handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: './vendor/mediapipe/hand_landmarker.task', delegate: 'GPU' },
          runningMode: 'VIDEO', numHands: 2,
        });
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 480, height: 360 } });
      video.srcObject = stream;
      await video.play();
      running = true; wasPaused = false; lastInference = -Infinity; lastVideoTime = -1;
      input.reset(performance.now(), true);
      handlers.onActiveChange(true);
      stream.getVideoTracks()[0]?.addEventListener('ended', () => { if (video.srcObject === stream) stop(); });
      camBox.hidden = false;
      gestureBtn.textContent = '✋ 手势控制：开';
      gestureBtn.classList.add('active');
      gestureTag.textContent = guide;
      detectLoop();
    } catch {
      stop();
      onToast('摄像头未授权或不可用，请通过 HTTPS 或本地链接打开');
    } finally { loading = false; }
  }
  gestureBtn.addEventListener('click', toggle);
  return { toggle };
}
