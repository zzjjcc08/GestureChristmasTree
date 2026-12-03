// 星钻圣诞树 · 交互控制、照片 360° 旋飞出入、钻石银河雨、背景音乐与精准手势对接
import { createStarlightScene } from './scene.js';
import { createGestureController } from './gestures.js';
import { loadPhotoNotes, savePhotoNote, loadWishes, saveWish, ORBIT_CAMERA } from './config.js';
import { loadAllPhotos, saveUploadedFiles, clearUploadedPhotos } from './photoStore.js';
import { createIntroMusic } from './music-sync.js';

const $ = (id) => document.getElementById(id);
const container = $('canvas-container');
const toastEl = $('toast');
let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2300);
}

let currentPhotoIdx = -1;
let photoOpen = false;
let photoAnimTimer = null;
let gestureActive = false, autoSpinBeforeGesture = true;

let sceneReady = false, sceneFailed = false;
const soundtrack = createIntroMusic({ onChange: renderMusicState });
const app = createStarlightScene(container, (idx) => openPolaroid(idx), { introClock: soundtrack });

function renderMusicState(status = soundtrack.status) {
  const playing = status === 'playing';
  const loading = !sceneFailed && (!sceneReady || status === 'loading' || status === 'buffering');
  const button = $('musicStartBtn');
  button.hidden = !sceneFailed && (playing || (sceneReady && !app.isIntroActive));
  button.disabled = loading;
  button.textContent = sceneFailed ? '场景准备失败，点击重新加载' : !sceneReady ? '场景准备中…'
    : loading ? '♫ 音乐加载中…' : status === 'stalled' ? '♫ 音乐未能开始，点击重试' : status === 'error' ? '♫ 音乐加载失败，点此重试'
    : status === 'paused' ? '♫ 继续音乐与开场' : '♫ 播放音乐并开始';
  $('musicBtn').textContent = playing ? 'Ⅱ 暂停音乐' : status === 'buffering' ? '♫ 音乐缓冲中…' : '♫ 播放 Mr. “Broken Heart”';
  $('musicBtn').classList.toggle('active', playing);
  $('musicBtn').setAttribute('aria-pressed', String(playing));
  $('quickMusicBtn').textContent = playing ? 'Ⅱ' : '♫';
  $('quickMusicBtn').title = playing ? '暂停音乐' : '播放音乐';
  $('quickMusicBtn').setAttribute('aria-pressed', String(playing));
  document.documentElement.dataset.musicState = status;
}

// 启动时自动加载 photos/ 文件夹 + 浏览器本地导入的回忆照片（空相册也能优雅运行）
async function syncPhotos(silent = true) {
  const list = await loadAllPhotos();
  app.rebuildPhotos(list);
  const hasUploads = list.some((p) => p.source === 'upload');
  $('clearPhotosBtn').hidden = !hasUploads;
  if (!silent) showToast(`已挂上 ${list.length} 张回忆照片 ✦`);
}
syncPhotos(true);

$('photoFileInput').addEventListener('change', async (e) => {
  const added = await saveUploadedFiles(e.target.files);
  e.target.value = '';
  if (!added.length) return;
  await syncPhotos(true);
  showToast(`已添加 ${added.length} 张照片并保存在本机浏览器 ✦`);
});

$('clearPhotosBtn').addEventListener('click', async () => {
  if (photoOpen) closePolaroid();
  await clearUploadedPhotos();
  await syncPhotos(true);
  showToast('已清空网页导入的照片');
});

// 1. 鼠标/触控拖拽旋转与滚轮缩放
let dragging = false, moved = false, lastX = 0, lastY = 0;
container.addEventListener('pointerdown', (e) => {
  if (app.isIntroActive || gestureActive) return;
  dragging = true; moved = false; lastX = e.clientX; lastY = e.clientY;
});
window.addEventListener('pointermove', (e) => {
  if (!dragging || app.isIntroActive || gestureActive) return;
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
  app.ctrl.targetRotY += dx * 0.0065;
  app.ctrl.targetRotX = Math.max(ORBIT_CAMERA.minPitch, Math.min(ORBIT_CAMERA.maxPitch, app.ctrl.targetRotX + dy * 0.0045));
  lastX = e.clientX; lastY = e.clientY;
});
window.addEventListener('pointerup', (e) => {
  if (dragging && !moved) app.hitTestPhoto(e.clientX, e.clientY);
  dragging = false;
});
container.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (app.isIntroActive || gestureActive) return;
  app.ctrl.targetZoom = Math.max(ORBIT_CAMERA.minZoom, Math.min(ORBIT_CAMERA.maxZoom, app.ctrl.targetZoom + e.deltaY * 0.016));
}, { passive: false });

// 2. 四大主题、四大形态、重播点亮与钻石银河雨
function selectShape(shapeKey, label) {
  if (!app.setShape(shapeKey)) {
    showToast('星星正在织成圣诞树，开场后即可切换形态');
    return;
  }
  document.querySelectorAll('#shapeGroup .pill').forEach((button) => {
    const selected = button.dataset.shape === shapeKey;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  document.querySelectorAll('[data-shape-quick]').forEach((button) => {
    const selected = button.dataset.shapeQuick === shapeKey;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  if (label) showToast(`形态变换：${label}`);
}

$('themeGroup').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-theme]');
  if (!btn) return;
  document.querySelectorAll('#themeGroup .pill').forEach((button) => {
    const selected = button === btn;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  app.setTheme(btn.dataset.theme);
  showToast(`已切换星海主题：${btn.getAttribute('aria-label') || btn.textContent.trim()}`);
});
$('shapeGroup').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-shape]');
  if (btn) selectShape(btn.dataset.shape, btn.textContent);
});
$('bottomBar').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-shape-quick]');
  if (btn) selectShape(btn.dataset.shapeQuick, btn.title);
});

function triggerReplay() {
  if (photoOpen) closePolaroid();
  selectShape('tree');
  app.replayIntro();
  playSoundtrack(true);
  showToast('音乐从头播放，主星随节奏重新点亮圣诞树 ✦');
}
$('replayBtn').addEventListener('click', triggerReplay);
$('replayDockBtn').addEventListener('click', triggerReplay);

function triggerRain() {
  app.triggerDiamondRain();
  showToast('远处天空的流星雨 ☄');
}
$('rainBtn').addEventListener('click', triggerRain);
$('quickRainBtn').addEventListener('click', triggerRain);

let photosShown = true;
$('togglePhotosBtn').addEventListener('click', () => {
  photosShown = !photosShown;
  app.setPhotosVisible(photosShown);
  $('togglePhotosBtn').textContent = photosShown ? '◈ 记忆星片：开' : '◈ 记忆星片：关';
  $('togglePhotosBtn').classList.toggle('active', photosShown);
  $('togglePhotosBtn').setAttribute('aria-pressed', String(photosShown));
  showToast(photosShown ? '记忆星片已挂上树梢' : '已收起照片，静赏星钻圣诞树');
});

function setDockOpen(open) {
  const dock = $('controlDock');
  const toggle = $('toggleUiBtn');
  dock.classList.toggle('ui-hidden', !open);
  toggle.classList.toggle('hidden-tab', open);
  toggle.inert = open;
  toggle.setAttribute('aria-expanded', String(open));
  if (!open && dock.contains(document.activeElement)) toggle.focus({ preventScroll: true });
  dock.inert = !open;
  dock.setAttribute('aria-hidden', String(!open));
  if (open) $('closeDockBtn').focus({ preventScroll: true });
}
$('toggleUiBtn').addEventListener('click', () => setDockOpen(true));
$('closeDockBtn').addEventListener('click', () => setDockOpen(false));
function toggleUi() {
  const isClosed = $('controlDock').classList.contains('ui-hidden');
  setDockOpen(isClosed);
}

// 3. 无反光拍立得双面浮层：正转 360° 飞到眼前 / 反转 360° 挂回树梢 / 顺切不卡死
const photoModal = $('photoModal');
const polaroidStage = $('polaroidStage');
const polaroidCard = $('polaroidCard');
const polaroidImg = $('polaroidImg');
const polaroidBgImg = $('polaroidBgImg');
const noteInput = $('photoNoteInput');

function refreshNotePreview(id) {
  const notes = loadPhotoNotes();
  const txt = (notes[id] || '').trim();
  const hintEl = document.querySelector('.polaroid-hint');
  if (hintEl) {
    hintEl.textContent = txt ? `✎ 「${txt.slice(0, 14)}${txt.length > 14 ? '…' : ''}」` : '轻点照片翻面写手记';
  }
}

function fillPolaroidContent(idx) {
  const item = app.photos[idx];
  polaroidCard.classList.remove('flipped');
  polaroidImg.onerror = () => {
    polaroidImg.onerror = null;
    polaroidImg.src = item.fallbackUrl;
    if (polaroidBgImg) polaroidBgImg.src = item.fallbackUrl;
  };
  polaroidImg.src = item.url;
  if (polaroidBgImg) polaroidBgImg.src = item.url;
  $('polaroidTitle').textContent = `✦ ${item.title}`;
  $('polaroidBackTitle').textContent = `✦ ${item.title} 手记`;
  const notes = loadPhotoNotes();
  noteInput.value = notes[item.id] || '';
  $('noteSavedTip').textContent = notes[item.id] ? '已从本机读取 ✓' : '写完自动保存在本机';
  refreshNotePreview(item.id);
}

function setFlyOrigin(idx) {
  const { dx, dy } = app.getPhotoScreenOffset(idx);
  polaroidStage.style.setProperty('--fly-x', `${dx.toFixed(1)}px`);
  polaroidStage.style.setProperty('--fly-y', `${dy.toFixed(1)}px`);
}

function openPolaroid(idx) {
  if (!app.photos.length) {
    setDockOpen(true);
    showToast('树上还没有照片，点右侧「＋ 添加回忆照片」马上挂上去 ✦');
    return;
  }
  clearTimeout(photoAnimTimer);
  const nextIdx = (idx + app.photos.length) % app.photos.length;

  // 若已在看照片，丝滑 360° 旋出再旋入下一张（绝不卡死）
  if (photoOpen && !photoModal.hidden) {
    currentPhotoIdx = nextIdx;
    app.setPhotoHiddenIndex(nextIdx);
    polaroidStage.classList.remove('entering', 'leaving');
    polaroidStage.classList.add('switching');
    photoAnimTimer = setTimeout(() => {
      fillPolaroidContent(nextIdx);
      polaroidStage.classList.remove('switching');
      polaroidStage.classList.add('entering');
      setFlyOrigin(nextIdx);
      void polaroidStage.offsetWidth;
      requestAnimationFrame(() => polaroidStage.classList.remove('entering'));
    }, 240);
    return;
  }

  currentPhotoIdx = nextIdx;
  photoOpen = true;
  fillPolaroidContent(nextIdx);
  setFlyOrigin(nextIdx);
  app.setPhotoHiddenIndex(nextIdx);

  polaroidStage.classList.remove('leaving', 'switching');
  polaroidStage.classList.add('entering');
  photoModal.hidden = false;
  photoModal.classList.remove('open');
  void polaroidStage.offsetWidth;

  requestAnimationFrame(() => {
    photoModal.classList.add('open');
    polaroidStage.classList.remove('entering');
  });
}

function closePolaroid() {
  if (!photoOpen) return;
  clearTimeout(photoAnimTimer);
  photoOpen = false;
  polaroidCard.classList.remove('flipped');
  // 实时追踪此刻树上对应星片的最新屏幕位置，反方向 360° 精准挂回原位
  setFlyOrigin(currentPhotoIdx);
  polaroidStage.classList.remove('entering', 'switching');
  polaroidStage.classList.add('leaving');
  photoModal.classList.remove('open');

  photoAnimTimer = setTimeout(() => {
    photoModal.hidden = true;
    polaroidStage.classList.remove('leaving');
    app.setPhotoHiddenIndex(-1);
  }, 600);
}

function nextSequentialPhoto() {
  if (!app.photos.length) {
    setDockOpen(true);
    showToast('树上还没有照片，点右侧「＋ 添加回忆照片」就能挂满圣诞树 ✦');
    return;
  }
  const next = currentPhotoIdx < 0 ? 0 : (currentPhotoIdx + 1) % app.photos.length;
  openPolaroid(next);
}

$('randomPhotoBtn').addEventListener('click', nextSequentialPhoto);
$('quickPhotoBtn').addEventListener('click', nextSequentialPhoto);
function flipToBack() {
  polaroidCard.classList.add('flipped');
  setTimeout(() => noteInput.focus(), 380);
}
function flipToFront() {
  polaroidCard.classList.remove('flipped');
  noteInput.blur();
}

$('prevPhotoBtn').addEventListener('click', () => openPolaroid(currentPhotoIdx - 1));
$('nextPhotoBtn').addEventListener('click', () => openPolaroid(currentPhotoIdx + 1));
$('flipPhotoBtn').addEventListener('click', () => {
  if (polaroidCard.classList.contains('flipped')) flipToFront();
  else flipToBack();
});
$('fitPhotoBtn').addEventListener('click', () => {
  const isContain = $('polaroidWindow').classList.toggle('fit-contain');
  $('fitPhotoBtn').textContent = isContain ? '⤢ 满框铺满' : '⤢ 完整图';
});
$('flipBackBtn').addEventListener('click', (e) => { e.stopPropagation(); flipToFront(); });
$('polaroidWindow').addEventListener('click', flipToBack);
$('closePhotoBtn').addEventListener('click', closePolaroid);
photoModal.addEventListener('click', (e) => { if (e.target === photoModal) closePolaroid(); });

noteInput.addEventListener('input', () => {
  if (currentPhotoIdx < 0) return;
  const item = app.photos[currentPhotoIdx];
  savePhotoNote(item.id, noteInput.value);
  $('noteSavedTip').textContent = '已自动保存 ✓';
  refreshNotePreview(item.id);
});

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  if (k === 'h') toggleUi();
  if (k === 'r') triggerReplay();
  if (e.key === 'Escape') { closePolaroid(); $('wishModal').hidden = true; }
  if (photoOpen && e.key === 'ArrowRight') openPolaroid(currentPhotoIdx + 1);
  if (photoOpen && e.key === 'ArrowLeft') openPolaroid(currentPhotoIdx - 1);
});

// 4. 放飞许愿星与碎钻烟花
const wishModal = $('wishModal');
function renderWishes() {
  const list = loadWishes();
  $('wishWall').innerHTML = list.length
    ? list.map((w) => `<div class="wish-item">★ ${w.text.replace(/</g, '&lt;')} <span style="opacity:.5">· ${w.at}</span></div>`).join('')
    : '<div class="wish-item" style="opacity:.55">还没有心愿，写下第一颗许愿星吧</div>';
}
$('wishBtn').addEventListener('click', () => { renderWishes(); wishModal.hidden = false; $('wishInput').focus(); });
$('wishCancelBtn').addEventListener('click', () => { wishModal.hidden = true; });
wishModal.addEventListener('click', (e) => { if (e.target === wishModal) wishModal.hidden = true; });
$('wishSendBtn').addEventListener('click', () => {
  const txt = $('wishInput').value.trim();
  if (!txt) { showToast('先写一句小心愿呀'); return; }
  saveWish(txt);
  $('wishInput').value = '';
  wishModal.hidden = true;
  app.launchWishStar();
  showToast('许愿星已放飞，正盘旋飞向树顶 ★');
});
$('fireworkBtn').addEventListener('click', () => {
  app.spawnFirework();
  setTimeout(() => app.spawnFirework(), 260);
  setTimeout(() => app.spawnFirework(), 560);
  showToast('两侧白蓝碎钻烟花绽放 ✺');
});

let audioCtx = null, analyser = null, liveStream = null, liveSource = null;
let audioMode = 'off', musicSource = null, musicAnalyser = null, musicBusy = false;

function getAudioCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    audioCtx.addEventListener('statechange', () => {
      if (audioCtx.state === 'running' && audioMode === 'song') connectMusicAnalyser();
      if (audioCtx.state !== 'running' && audioMode === 'song' && musicSource) {
        soundtrack.pause();
        audioMode = 'off';
      }
    });
  }
  return audioCtx;
}

async function ensureAudioCtx() {
  getAudioCtx();
  if (audioCtx.state !== 'running') await audioCtx.resume();
  if (audioCtx.state !== 'running') throw new Error('Audio output is suspended.');
}

function connectMusicAnalyser() {
  if (audioCtx?.state !== 'running') return;
  if (!musicSource) {
    musicSource = audioCtx.createMediaElementSource(soundtrack.audio);
    musicAnalyser = audioCtx.createAnalyser();
    musicAnalyser.fftSize = 256;
    musicAnalyser.smoothingTimeConstant = 0.72;
    musicSource.connect(musicAnalyser);
    musicAnalyser.connect(audioCtx.destination);
  }
  analyser = musicAnalyser;
}

function unlockMusicAnalysis() {
  if (audioMode !== 'song' || !['playing', 'buffering'].includes(soundtrack.status)) return;
  ensureAudioCtx().then(() => {
    if (audioMode === 'song') connectMusicAnalyser();
  }).catch(() => {});
}

document.addEventListener('pointerdown', unlockMusicAnalysis, { capture: true });
document.addEventListener('keydown', unlockMusicAnalysis, { capture: true });

function stopAllAudio() {
  soundtrack.pause();
  if (liveSource) { try { liveSource.disconnect(); } catch {} liveSource = null; }
  if (liveStream) { liveStream.getTracks().forEach((t) => t.stop()); liveStream = null; }
  audioMode = 'off';
  $('liveListenBtn').textContent = '🎙 联动网易云/外放：关';
  $('liveListenBtn').classList.remove('active');
  $('tabAudioBtn').textContent = '🖥 捕获网页音频（耳机）';
  $('tabAudioBtn').classList.remove('active');
}

async function playSoundtrack(userInitiated = false) {
  if (sceneFailed) { location.reload(); return; }
  if (musicBusy) return;
  musicBusy = true;
  try {
    if (userInitiated) await ensureAudioCtx();
    else { try { getAudioCtx(); } catch {} }
    await app.ready;
    stopAllAudio();
    connectMusicAnalyser();
    audioMode = 'song';
    if (!userInitiated && audioCtx?.state === 'suspended') {
      audioCtx.resume().then(() => {
        if (audioMode === 'song') connectMusicAnalyser();
      }).catch(() => {});
    }
    if (!await soundtrack.play()) audioMode = 'off';
  } catch {
    audioMode = 'off';
    soundtrack.pause();
    showToast('点播放按钮，继续音乐与开场');
  } finally {
    musicBusy = false;
  }
}

function toggleSoundtrack() {
  if (soundtrack.status === 'playing' || soundtrack.status === 'buffering') { stopAllAudio(); return; }
  playSoundtrack(true);
}
$('musicBtn').addEventListener('click', toggleSoundtrack);
$('quickMusicBtn').addEventListener('click', toggleSoundtrack);
$('musicStartBtn').addEventListener('click', () => playSoundtrack(true));
document.addEventListener('visibilitychange', () => {
  if (document.hidden && app.isIntroActive && soundtrack.status === 'playing') stopAllAudio();
});

// 联动网易云 / QQ音乐等任意正在外放的播放器（高保真关闭降噪收音）
$('liveListenBtn').addEventListener('click', async () => {
  if (audioMode === 'mic') { stopAllAudio(); showToast('已关闭外放听歌律动'); return; }
  try {
    await ensureAudioCtx();
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    stopAllAudio();
    liveStream = stream;
    liveSource = audioCtx.createMediaStreamSource(stream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.72;
    liveSource.connect(analyser);
    audioMode = 'mic';
    $('liveListenBtn').textContent = '🎙 联动网易云/外放：开';
    $('liveListenBtn').classList.add('active');
    showToast('正在听你电脑外放的歌，放网易云就能一起律动 🎙');
  } catch {
    showToast('未获麦克风授权，请在浏览器弹窗点允许');
  }
});

// 戴耳机听网页版网易云/歌厅音乐时：纯数字捕获浏览器标签页音频
$('tabAudioBtn').addEventListener('click', async () => {
  if (audioMode === 'tab') { stopAllAudio(); showToast('已停止捕获网页音频'); return; }
  try {
    await ensureAudioCtx();
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
    stream.getVideoTracks().forEach((t) => t.stop());
    if (!stream.getAudioTracks().length) {
      showToast('请在弹窗里勾选「共享音频」，或改用外放联动 🎙');
      return;
    }
    stopAllAudio();
    liveStream = stream;
    liveSource = audioCtx.createMediaStreamSource(stream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.72;
    liveSource.connect(analyser);
    audioMode = 'tab';
    $('tabAudioBtn').textContent = '🖥 网页音频捕获：开';
    $('tabAudioBtn').classList.add('active');
    stream.getAudioTracks()[0].addEventListener('ended', stopAllAudio);
    showToast('已直连音乐标签页，戴耳机也能精准律动 🖥');
  } catch {
    showToast('已取消捕获，外放听网易云可直接点上方 🎙 按钮');
  }
});

// 6. 接入防误触精准手势控制器
createGestureController({
  video: $('webcam'),
  camBox: $('camBox'),
  gestureBtn: $('gestureBtn'),
  gestureTag: $('gestureTag'),
  onToast: showToast,
  handlers: {
    isPhotoOpen: () => photoOpen,
    isTypingPaused: () => app.isIntroActive || polaroidCard.classList.contains('flipped') || !wishModal.hidden,
    onActiveChange: (active) => {
      if (active === gestureActive) return;
      if (active) {
        autoSpinBeforeGesture = app.ctrl.autoSpin;
        app.ctrl.autoSpin = false;
        app.ctrl.targetRotY = app.ctrl.rotY;
        app.ctrl.targetRotX = app.ctrl.rotX;
        app.ctrl.targetZoom = app.ctrl.zoom;
        dragging = false;
      } else app.ctrl.autoSpin = autoSpinBeforeGesture;
      gestureActive = active;
      app.ctrl.gestureActive = active;
    },
    onPalmSteer: (yaw, pitch) => {
      app.ctrl.targetRotY += yaw;
      app.ctrl.targetRotX = Math.max(ORBIT_CAMERA.minPitch, Math.min(ORBIT_CAMERA.maxPitch, app.ctrl.targetRotX + pitch));
    },
    onZoom: (delta) => {
      app.ctrl.targetZoom = Math.max(ORBIT_CAMERA.minZoom, Math.min(ORBIT_CAMERA.maxZoom, app.ctrl.targetZoom + delta));
    },
    onFreezeView: () => {
      app.ctrl.targetZoom = app.ctrl.zoom;
      app.ctrl.targetRotY = app.ctrl.rotY;
      app.ctrl.targetRotX = app.ctrl.rotX;
    },
    onPinchPhoto: nextSequentialPhoto,
    onClosePhoto: closePolaroid,
    onGatherTree: () => selectShape('tree', '星钻圣诞树'),
    onRing: () => selectShape('ring', '璀璨星环'),
    onScatterNebula: () => selectShape('nebula', '散落星云'),
    onFirework: () => {
      app.spawnFirework();
      setTimeout(() => app.spawnFirework(), 260);
      setTimeout(() => app.spawnFirework(), 540);
      showToast('左右高空盛大冰蓝烟花绽放 ✺');
    },
    onDiamondRain: triggerRain,
  },
});

// Read-only scene status is also available to local preview tooling through this export.
export { app };

app.ready.then(() => {
  sceneReady = true;
  renderMusicState();
  return playSoundtrack();
}).catch(() => {
  sceneFailed = true;
  renderMusicState('error');
});
