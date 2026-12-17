chrome.runtime.onMessage.addListener((message) => {
  if (message?.type !== 'flow:play-sound') return;
  const audio = new Audio(chrome.runtime.getURL('sounds/notify.wav'));
  audio.volume = 0.6;
  audio.play().catch(() => undefined);
});
