import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Heading, Page } from '../components/ui.jsx';
import { texts } from '../data/content.js';

const chaupai = texts.chalisa.find((s) => s.title === 'चौपाई').verses.slice(0, 6);

const SCRIPT = [
  { title: '1. सामान्य बोलचाल (अपनी आम आवाज़ में)', lines: [
    'नमस्ते। आज मैं अपनी आवाज़ रिकॉर्ड कर रहा हूँ, ताकि हनुमान जी और श्री राम के पाठ मेरी आवाज़ में सुनाई दें।',
    'सुबह का समय शांत होता है। मंदिर की घंटी, दीपक की लौ और फूलों की सुगंध मन को प्रसन्न कर देती है।',
    'अयोध्या सरयू नदी के किनारे बसी एक सुंदर और पवित्र नगरी है।',
  ] },
  { title: '2. पाठ (जिस लय में आप रोज़ पढ़ते हैं)', lines: chaupai.flat() },
  { title: '3. संस्कृत (धीरे और साफ़)', lines: [
    'मनोजवं मारुततुल्यवेगं जितेन्द्रियं बुद्धिमतां वरिष्ठम् ।',
    'वातात्मजं वानरयूथमुख्यं श्रीरामदूतं शरणं प्रपद्ये ॥',
  ] },
];

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function VoiceTest() {
  const [state, setState] = useState('idle'); // idle | recording | ready | saving | saved
  const [seconds, setSeconds] = useState(0);
  const [level, setLevel] = useState(0);
  const [clip, setClip] = useState(null);
  const [message, setMessage] = useState('');
  const rec = useRef(null);
  const cleanup = useRef(() => {});
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (rec.current?.state === 'recording') rec.current.stop();
      cleanup.current();
    };
  }, []);

  useEffect(() => () => { if (clip) URL.revokeObjectURL(clip.url); }, [clip]);

  useEffect(() => {
    if (state !== 'recording') return undefined;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [state]);

  const start = async () => {
    setMessage('');
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch {
      setMessage('माइक नहीं खुला। Browser में माइक की अनुमति (Allow) दें और फिर कोशिश करें।');
      return;
    }
    if (!alive.current) return stream.getTracks().forEach((t) => t.stop());

    // आवाज़ का स्तर दिखाने के लिए
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    ctx.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    const meter = setInterval(() => {
      analyser.getByteTimeDomainData(data);
      setLevel(Math.min(1, data.reduce((m, v) => Math.max(m, Math.abs(v - 128)), 0) / 100));
    }, 80);
    cleanup.current = () => {
      cleanup.current = () => {};
      clearInterval(meter);
      ctx.close();
      stream.getTracks().forEach((t) => t.stop());
    };

    const chunks = [];
    const recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = () => {
      cleanup.current();
      if (!alive.current) return;
      const blob = new Blob(chunks, { type: recorder.mimeType });
      setClip({ blob, url: URL.createObjectURL(blob) });
      setState('ready');
    };
    rec.current = recorder;
    recorder.start();
    setClip(null);
    setSeconds(0);
    setState('recording');
  };

  const save = async () => {
    setState('saving');
    try {
      const res = await fetch('/api/voice-sample', {
        method: 'POST',
        headers: { 'Content-Type': clip.blob.type.split(';')[0], 'X-Voice-Sample': '1' },
        body: clip.blob,
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error);
      setMessage(`✅ सहेज लिया: ${out.file}`);
      setState('saved');
    } catch {
      setMessage('सहेज नहीं पाया। यह सुविधा सिर्फ़ `npm run dev` में चलती है। नीचे से फ़ाइल download कर सकते हैं।');
      setState('ready');
    }
  };

  return (
    <Page className="reader">
      <Heading sub="लगभग एक-डेढ़ मिनट पढ़ें। शांत कमरा, पंखा और TV बंद, माइक मुँह से करीब एक बालिश्त दूर।">आवाज़ टेस्ट</Heading>

      <div className="recorder panel center">
        {state === 'recording' ? (
          <button className="btn" onClick={() => rec.current.stop()}>⏹ रोकें</button>
        ) : (
          <button className="btn" onClick={start} disabled={state === 'saving'}>🎙️ {clip ? 'दोबारा रिकॉर्ड करें' : 'रिकॉर्ड शुरू करें'}</button>
        )}
        <p className="timer">{clock(seconds)}</p>
        {state === 'recording' && (
          <div className="meter"><motion.div animate={{ scaleX: level }} transition={{ duration: 0.08 }} /></div>
        )}
        {clip && (
          <>
            <audio controls src={clip.url} />
            <div className="btn-row center-row">
              <button className="btn" onClick={save} disabled={state === 'saving' || state === 'saved'}>
                {state === 'saving' ? 'सहेज रहे हैं…' : '💾 Project में सहेजें'}
              </button>
              <a className="btn ghost" href={clip.url} download={`meri-awaaz.${clip.blob.type.includes('mp4') ? 'm4a' : 'webm'}`}>⬇ Download</a>
            </div>
            {seconds < 30 && <p className="arth">रिकॉर्डिंग छोटी है। कम से कम 30 सेकंड की रखें।</p>}
          </>
        )}
        <p role="status">{message}</p>
      </div>

      <article className="paath">
        {SCRIPT.map((part) => (
          <section key={part.title}>
            <h2>{part.title}</h2>
            {part.lines.map((line) => <p className="verse" key={line}>{line}</p>)}
          </section>
        ))}
      </article>
    </Page>
  );
}
