import { useCallback, useEffect, useRef, useState } from 'react';

export const VOICES = [
  { id: 'meri', label: '🎙️ मेरी आवाज़' },
];

const base = (voice, key) => `./audio/${voice}/${key}`;

// गीत की गति: तेज़ लय गाने में ही बनी है, इसलिए सामान्य 1x; − / + से घटाएँ-बढ़ाएँ
const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5];
const DEFAULT_SPEED = 1;

// पाठ के लिए तैयार audio और पंक्तियों का समय लाता है; न मिले तो null
async function loadTrack(voice, key) {
  try {
    const res = await fetch(`${base(voice, key)}.json`, { cache: 'no-cache' });
    if (!res.ok || !(res.headers.get('content-type') || '').includes('json')) return null;
    const { file, times } = await res.json();
    return { src: `./audio/${voice}/${file}`, times };
  } catch {
    return null;
  }
}

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function AudioBar({ audioKey, lines, onLine, autoplay }) {
  const [voice, setVoice] = useState(() => {
    const v = new URLSearchParams(window.location.hash.split('?')[1]).get('voice') || localStorage.getItem('voice');
    return VOICES.some((x) => x.id === v) ? v : 'meri';
  });
  const [track, setTrack] = useState(undefined); // undefined: खोज रहे हैं, null: उपलब्ध नहीं
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [reload, setReload] = useState(0);
  const [speed, setSpeed] = useState(() => {
    const s = Number(localStorage.getItem('songSpeed'));
    return SPEEDS.includes(s) ? s : DEFAULT_SPEED;
  });
  const audio = useRef(null);
  const raf = useRef(0);
  const times = track?.times;

  useEffect(() => {
    let live = true;
    setTrack(undefined);
    setPlaying(false);
    onLine(-1);
    loadTrack(voice, audioKey).then((t) => live && setTrack(t));
    return () => { live = false; };
  }, [voice, audioKey, reload]); // eslint-disable-line react-hooks/exhaustive-deps

  const lineAt = useCallback((t) => {
    if (!times) return -1;
    let lo = 0;
    let hi = times.length - 1;
    let ans = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (times[mid] <= t) { ans = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return ans;
  }, [times]);

  useEffect(() => {
    if (!playing) return undefined;
    const tick = () => {
      const a = audio.current;
      if (a) { setTime(a.currentTime); onLine(lineAt(a.currentTime)); }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [playing, lineAt, onLine]);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    a.defaultPlaybackRate = speed; // नया audio लोड होने पर भी यही गति रहे
    a.playbackRate = speed;
  }, [track, speed]);

  useEffect(() => {
    if (track && autoplay) audio.current?.play().catch(() => {});
  }, [track, autoplay]);

  const pick = (id) => { setVoice(id); localStorage.setItem('voice', id); };
  const toggle = () => (audio.current.paused ? audio.current.play() : audio.current.pause());
  const changeSpeed = (step) => {
    const next = SPEEDS[SPEEDS.indexOf(speed) + step];
    if (!next) return;
    setSpeed(next);
    localStorage.setItem('songSpeed', next);
  };
  const seek = (t) => { audio.current.currentTime = t; setTime(t); onLine(lineAt(t)); };

  return (
    <div className="audiobar">
      {VOICES.length > 1 && (
        <div className="chips">
          {VOICES.map((v) => <button key={v.id} className={v.id === voice ? 'on' : ''} onClick={() => pick(v.id)}>{v.label}</button>)}
        </div>
      )}

      {track === undefined && <p className="arth">खोज रहे हैं…</p>}
      {track === null && (
        <p className="arth">
          इस आवाज़ में यह पाठ अभी जोड़ा नहीं गया है।
          {!import.meta.env.DEV && ' दूसरी आवाज़ चुनकर देखें।'}
        </p>
      )}
      {track && (
        <div className="player">
          <audio
            ref={audio}
            src={track.src}
            preload="metadata"
            onLoadedMetadata={(e) => setDuration(e.target.duration)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => { setPlaying(false); onLine(-1); }}
          />
          <button className="btn" onClick={toggle} aria-label={playing ? 'रोकें' : 'चलाएँ'}>{playing ? '⏸' : '▶'}</button>
          <input type="range" min="0" max={duration || 0} step="0.1" value={time} onChange={(e) => seek(Number(e.target.value))} aria-label="कहाँ तक चला" />
          <span>{clock(time)} / {clock(duration)}</span>
          <div className="speed" role="group" aria-label="आवाज़ की गति">
            <button onClick={() => changeSpeed(-1)} disabled={speed === SPEEDS[0]} aria-label="गति घटाएँ">−</button>
            <span aria-live="polite">{speed}x</span>
            <button onClick={() => changeSpeed(1)} disabled={speed === SPEEDS.at(-1)} aria-label="गति बढ़ाएँ">+</button>
          </div>
        </div>
      )}
      {import.meta.env.DEV && <Studio voice={voice} audioKey={audioKey} lines={lines} track={track} onSaved={() => setReload((n) => n + 1)} />}
    </div>
  );
}

// ---- सिर्फ़ विकास (dev) में: audio जोड़ें और हर पंक्ति का समय सेट करें ----
const post = async (url, body, type) => {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': type, 'X-Voice-Sample': '1' }, body });
  const out = await res.json();
  if (!res.ok) throw new Error(out.error);
  return out;
};

function Studio({ voice, audioKey, lines, track, onSaved }) {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [src, setSrc] = useState(null);
  const [recording, setRecording] = useState(false);
  const [marks, setMarks] = useState(null); // null: समय सेट नहीं हो रहा
  const rec = useRef(null);
  const player = useRef(null);
  const q = `?voice=${voice}&key=${audioKey}`;
  const audioSrc = src || track?.src;

  const upload = async (blob) => {
    setMsg('अपलोड हो रहा है…');
    try {
      const out = await post(`/api/audio-upload${q}`, blob, blob.type.split(';')[0] || 'audio/mpeg');
      setSrc(`./${out.file}?v=${Date.now()}`);
      setMsg('✅ audio जुड़ गया। अब "समय सेट करें" दबाएँ।');
    } catch (e) {
      setMsg(`❌ ${e.message}`);
    }
  };

  const record = async () => {
    if (recording) return rec.current.stop();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } });
      const chunks = [];
      const r = new MediaRecorder(stream);
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setRecording(false);
        upload(new Blob(chunks, { type: r.mimeType }));
      };
      rec.current = r;
      r.start();
      setRecording(true);
      setMsg('रिकॉर्ड हो रहा है। पूरा पाठ पढ़ें या गाएँ, फिर "रोकें" दबाएँ।');
    } catch {
      setMsg('माइक नहीं खुला। अनुमति दें।');
    }
  };

  const startMarking = () => {
    if (!player.current) return;
    setMarks([]);
    player.current.currentTime = 0;
    player.current.play();
    setMsg('');
  };

  const mark = useCallback(() => {
    setMarks((m) => {
      if (!m || m.length >= lines.length) return m;
      const t = Math.max(0, (player.current?.currentTime || 0) - 0.12); // प्रतिक्रिया-देरी का सुधार
      const next = [...m, Number(t.toFixed(2))];
      if (next.length === lines.length) player.current.pause();
      return next;
    });
  }, [lines.length]);

  useEffect(() => {
    if (!marks || marks.length >= lines.length) return undefined;
    const onKey = (e) => { if (e.code === 'Space') { e.preventDefault(); mark(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [marks, lines.length, mark]);

  const undo = () => setMarks((m) => {
    const next = m.slice(0, -1);
    player.current.currentTime = Math.max(0, (next.at(-1) ?? 0) - 0.5);
    player.current.play();
    return next;
  });

  const save = async () => {
    try {
      const out = await post(`/api/audio-timing${q}`, JSON.stringify({ times: marks }), 'application/json');
      setMsg(`✅ सहेज लिया (${out.lines} पंक्तियाँ)। अब ऊपर ▶ दबाकर देखें।`);
      setMarks(null);
      onSaved();
    } catch (e) {
      setMsg(`❌ ${e.message}`);
    }
  };

  if (!open) return <button className="studio-toggle" onClick={() => setOpen(true)}>🛠 audio जोड़ें / समय सेट करें (सिर्फ़ आपके लिए)</button>;

  const done = marks && marks.length === lines.length;
  return (
    <div className="studio">
      <h3>audio जोड़ें: मेरी आवाज़</h3>
      <p className="arth">सिर्फ़ वही audio डालें जिसे आप इस्तेमाल करने का अधिकार रखते हैं (आपकी अपनी रिकॉर्डिंग, या गायक की अनुमति वाली)।</p>
      <div className="btn-row center-row">
        <label className="btn ghost">
          📁 फ़ाइल चुनें
          <input type="file" accept="audio/*" hidden onChange={(e) => e.target.files[0] && upload(e.target.files[0])} />
        </label>
        <button className="btn ghost" onClick={record}>{recording ? '⏹ रोकें' : '🎙️ रिकॉर्ड करें'}</button>
      </div>

      {audioSrc && (
        <>
          <audio ref={player} src={audioSrc} controls={!marks} />
          {!marks && <button className="btn" onClick={startMarking}>⏱ समय सेट करें</button>}
        </>
      )}

      {marks && (
        <div className="marking">
          {done ? (
            <button className="btn" onClick={save}>💾 समय सहेजें ({marks.length} पंक्तियाँ)</button>
          ) : (
            <>
              <p className="arth">जैसे ही यह पंक्ति शुरू हो, <b>Space</b> या नीचे का बटन दबाएँ ({marks.length + 1}/{lines.length}):</p>
              <p className="mark-line">{lines[marks.length]}</p>
              <button className="btn mark-btn" onClick={mark}>▶ यह पंक्ति शुरू हुई</button>
            </>
          )}
          <button className="btn ghost" onClick={undo} disabled={!marks.length}>↩ पिछला हटाएँ</button>
        </div>
      )}
      <p role="status">{msg}</p>
    </div>
  );
}
