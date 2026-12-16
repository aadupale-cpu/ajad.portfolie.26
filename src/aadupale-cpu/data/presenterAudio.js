const base = (import.meta.env.BASE_URL || './').replace(/\/?$/, '/');

export const PRESENTER_AUDIO_URLS = Array.from(
  { length: 9 },
  (_, i) => `${base}audio/stop_0${i + 1}.mp3`
);
