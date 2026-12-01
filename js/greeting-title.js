export const TITLE_STYLE = {
  duration: 2.2,
  wordStagger: 0.09,
  ghostDuration: 0.3,
  focusDuration: 1.2,
  initialOpacity: 0.07,
  initialScale: 1.035,
  initialBlur: 3.2,
  initialLift: 3,
  sheenStart: 1.45,
  sheenDuration: 0.65,
};

const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => { const progress = clamp(value); return progress * progress * (3 - 2 * progress); };

export function sampleGreeting(age, wordIndex = 0) {
  if (age < 0) return { opacity: 0, scale: 1, blur: 0, lift: 0, sheen: 150 };
  const localAge = age - wordIndex * TITLE_STYLE.wordStagger;
  const ghost = smooth(localAge / TITLE_STYLE.ghostDuration);
  const focus = smooth((localAge - TITLE_STYLE.ghostDuration) / TITLE_STYLE.focusDuration);
  const settle = 1 - Math.pow(1 - clamp(localAge / (TITLE_STYLE.ghostDuration + TITLE_STYLE.focusDuration)), 3);
  const sheen = smooth((age - TITLE_STYLE.sheenStart) / TITLE_STYLE.sheenDuration);
  return {
    opacity: TITLE_STYLE.initialOpacity + 0.13 * ghost + (1 - TITLE_STYLE.initialOpacity - 0.13) * focus,
    scale: 1 + (TITLE_STYLE.initialScale - 1) * (1 - settle),
    blur: TITLE_STYLE.initialBlur * (1 - focus),
    lift: TITLE_STYLE.initialLift * (1 - settle),
    sheen: 150 - 200 * sheen,
  };
}

export function createGreetingTitle() {
  const host = document.querySelector('.christmas-title');
  const words = [...host.querySelectorAll('.title-word')];
  let ready = false, previousTime = -1, revealStart = null, previousAge = null;
  document.fonts.load('64px Tangerine').catch(() => {}).finally(() => { ready = true; });
  return { update(time, crowned) {
    if (time < previousTime) { revealStart = null; previousAge = null; }
    previousTime = time;
    if (!ready) return;
    if (revealStart === null) revealStart = Math.max(time, crowned);
    const age = Math.min(TITLE_STYLE.duration, time - revealStart);
    if (age === previousAge) return;
    words.forEach((word, wordIndex) => {
      const state = sampleGreeting(age, wordIndex);
      word.style.opacity = state.opacity;
      word.style.transform = `translateY(${state.lift}px) scale(${state.scale})`;
      word.style.filter = state.blur > 0.01 ? `blur(${state.blur}px)` : 'none';
      word.style.backgroundPosition = `${state.sheen}% 50%`;
    });
    previousAge = age;
  } };
}
