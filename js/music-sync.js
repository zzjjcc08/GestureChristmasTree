import { INTRO_MUSIC } from './config.js';
import { introBoundaries } from './intro.js';

export function createIntroTimeMap(settings = INTRO_MUSIC, boundaries = introBoundaries()) {
  const points = settings.cues.map(cue => ({
    audio: cue.audio,
    time: cue.stage === 'start' ? settings.startTime : cue.stage === 'entry' ? settings.entryTime : cue.stage ? boundaries[cue.stage]
      : boundaries.rise + cue.progress * (boundaries.crowned - boundaries.rise),
  }));
  if (points.length < 2 || points[0].audio !== 0) throw new Error('Music cues must start at zero.');
  const widths = [], slopes = [];
  for (let index = 0; index < points.length - 1; index++) {
    const width = points[index + 1].audio - points[index].audio;
    const advance = points[index + 1].time - points[index].time;
    if (!(width > 0 && advance > 0)) throw new Error('Music cues must increase in both clocks.');
    widths.push(width); slopes.push(advance / width);
  }
  const tangents = [slopes[0]];
  for (let index = 1; index < points.length - 1; index++) {
    const before = widths[index - 1], after = widths[index];
    const first = 2 * after + before, second = after + 2 * before;
    tangents.push((first + second) / (first / slopes[index - 1] + second / slopes[index]));
  }
  tangents.push(Math.min(1, 3 * slopes.at(-1)));
  return audioTime => {
    const time = Math.max(0, Number.isFinite(audioTime) ? audioTime : 0);
    const last = points.at(-1);
    if (time >= last.audio) return last.time + time - last.audio;
    const index = points.findIndex((point, cursor) => time < points[cursor + 1]?.audio);
    const progress = (time - points[index].audio) / widths[index];
    const squared = progress * progress, cubed = squared * progress;
    return (2 * cubed - 3 * squared + 1) * points[index].time
      + (cubed - 2 * squared + progress) * widths[index] * tangents[index]
      + (-2 * cubed + 3 * squared) * points[index + 1].time
      + (cubed - squared) * widths[index] * tangents[index + 1];
  };
}

export function createIntroMusic({ settings = INTRO_MUSIC, audio = new Audio(), onChange = () => {}, playTimeoutMs = 8000 } = {}) {
  const mapTime = createIntroTimeMap(settings);
  audio.src = settings.src;
  audio.preload = 'auto';
  audio.loop = true;
  audio.volume = settings.volume;
  audio.playbackRate = 1;
  let status = 'idle', started = false, audioTime = 0, generation = 0;
  let bufferTimer = null, needsReload = false;
  const notify = next => {
    if (next !== 'buffering') clearTimeout(bufferTimer);
    status = next; onChange(status);
  };
  const capture = () => {
    if (started && !audio.seeking && Number.isFinite(audio.currentTime)) audioTime = Math.max(audioTime, audio.currentTime);
  };
  audio.addEventListener('waiting', () => {
    if (!started || audio.paused) return;
    capture(); notify('buffering');
    clearTimeout(bufferTimer);
    bufferTimer = setTimeout(() => {
      generation++;
      audio.pause(); needsReload = true; notify('stalled');
    }, playTimeoutMs);
  });
  audio.addEventListener('playing', () => { if (started && !audio.paused) notify('playing'); });
  audio.addEventListener('pause', () => { if (started) { capture(); notify('paused'); } });
  audio.addEventListener('error', () => { capture(); notify('error'); });
  return {
    audio,
    get status() { return status; },
    sample() {
      if (status === 'playing') capture();
      return { time: mapTime(audioTime), audioTime, status, playing: status === 'playing' };
    },
    async play() {
      const request = ++generation;
      let playTimer;
      notify('loading');
      try {
        if (audio.error || needsReload) {
          audio.load();
          audio.currentTime = audioTime;
          needsReload = false;
        }
        await Promise.race([
          audio.play(),
          new Promise((resolve, reject) => {
            playTimer = setTimeout(() => reject(new DOMException('Playback did not start.', 'TimeoutError')), playTimeoutMs);
          }),
        ]);
        if (request !== generation) return false;
        started = true;
        capture();
        notify(audio.paused ? 'paused' : audio.readyState < 3 ? 'buffering' : 'playing');
        return !audio.paused;
      } catch (error) {
        if (request === generation) {
          if (error.name === 'TimeoutError') {
            audio.pause(); needsReload = true; notify('stalled');
          } else notify(error.name === 'NotAllowedError' ? 'blocked' : 'error');
        }
        return false;
      } finally {
        clearTimeout(playTimer);
      }
    },
    pause() {
      generation++;
      capture();
      audio.pause();
      notify('paused');
    },
    rewind() {
      generation++;
      audio.pause();
      started = false; audioTime = 0;
      audio.currentTime = 0;
      notify('idle');
    },
  };
}
