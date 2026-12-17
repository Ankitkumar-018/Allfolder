// सिर्फ़ `npm run dev` में चलता है। रिकॉर्डिंग और समय (timing) इसी कंप्यूटर में सहेजता है।
//  /api/voice-sample  -> voice/ में आवाज़ का नमूना (public नहीं, hosting में नहीं जाता)
//  /api/audio-upload  -> public/audio/<आवाज़>/<पाठ>.mp3 (ffmpeg से mp3 में बदलकर)
//  /api/audio-timing  -> public/audio/<आवाज़>/<पाठ>.json (हर पंक्ति कब शुरू होती है)
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const EXT = { 'audio/webm': 'webm', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/x-m4a': 'm4a', 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/aac': 'aac', 'audio/flac': 'flac' };
const VOICES = ['meri', 'singer'];
const KEY = /^[a-z0-9-]{3,48}$/;

const readBody = (req, limit) => new Promise((resolve, reject) => {
  const chunks = [];
  let size = 0;
  req.on('data', (c) => { size += c.length; if (size <= limit) chunks.push(c); });
  req.on('end', () => (size > limit ? reject(new Error('फ़ाइल बहुत बड़ी है')) : resolve(Buffer.concat(chunks))));
  req.on('error', reject);
});

const ffmpeg = (input, output) => new Promise((resolve, reject) => {
  execFile('ffmpeg', ['-v', 'error', '-y', '-i', input, '-vn', '-ac', '2', '-ar', '44100', '-b:a', '160k', output], (err) => (err ? reject(new Error('ffmpeg से audio नहीं बदल पाया')) : resolve()));
});

export default function voiceSave() {
  return {
    name: 'voice-save',
    configureServer(server) {
      const root = server.config.root;
      const handler = (fn, { limit, type }) => async (req, res) => {
        const reply = (code, body) => {
          res.statusCode = code;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(body));
        };
        // कस्टम header के बिना कोई दूसरी website यहाँ कुछ नहीं लिख सकती
        if (req.method !== 'POST' || req.headers['x-voice-sample'] !== '1') return reply(403, { error: 'अनुमति नहीं' });
        try {
          const url = new URL(req.url, 'http://x');
          const ctype = (req.headers['content-type'] || '').split(';')[0];
          const body = await readBody(req, limit);
          if (!body.length) return reply(400, { error: 'खाली फ़ाइल' });
          if (type === 'audio' && !EXT[ctype]) return reply(415, { error: 'यह audio format नहीं चलेगा' });
          reply(200, await fn({ url, ctype, body, root }));
        } catch (e) {
          reply(e.status || 500, { error: e.message });
        }
      };
      const bad = (msg) => Object.assign(new Error(msg), { status: 400 });
      const target = (url) => {
        const voice = url.searchParams.get('voice');
        const key = url.searchParams.get('key');
        if (!VOICES.includes(voice) || !KEY.test(key || '')) throw bad('आवाज़ या पाठ का नाम ग़लत है');
        return { voice, key };
      };

      server.middlewares.use('/api/voice-sample', handler(({ ctype, body, root: r }) => {
        const dir = path.join(r, 'voice');
        mkdirSync(dir, { recursive: true });
        const name = `sample-${new Date().toISOString().replace(/[:.]/g, '-')}.${EXT[ctype]}`;
        writeFileSync(path.join(dir, name), body);
        return { file: `voice/${name}` };
      }, { limit: 30 * 1024 * 1024, type: 'audio' }));

      server.middlewares.use('/api/audio-upload', handler(async ({ url, ctype, body, root: r }) => {
        const { voice, key } = target(url);
        const dir = path.join(r, 'public', 'audio', voice);
        mkdirSync(dir, { recursive: true });
        const tmp = mkdtempSync(path.join(tmpdir(), 'audio-'));
        try {
          const input = path.join(tmp, `in.${EXT[ctype]}`);
          writeFileSync(input, body);
          await ffmpeg(input, path.join(dir, `${key}.mp3`));
        } finally {
          rmSync(tmp, { recursive: true, force: true });
        }
        return { file: `audio/${voice}/${key}.mp3` };
      }, { limit: 150 * 1024 * 1024, type: 'audio' }));

      server.middlewares.use('/api/audio-timing', handler(({ url, body, root: r }) => {
        const { voice, key } = target(url);
        const times = JSON.parse(body.toString('utf-8')).times;
        const ok = Array.isArray(times) && times.length > 0 && times.every((t, i) => Number.isFinite(t) && t >= 0 && (i === 0 || t >= times[i - 1]));
        if (!ok) throw bad('समय की सूची ग़लत है');
        const dir = path.join(r, 'public', 'audio', voice);
        mkdirSync(dir, { recursive: true });
        writeFileSync(path.join(dir, `${key}.json`), JSON.stringify({ file: `${key}.mp3`, times }));
        return { file: `audio/${voice}/${key}.json`, lines: times.length };
      }, { limit: 1024 * 1024, type: 'json' }));
    },
  };
}
