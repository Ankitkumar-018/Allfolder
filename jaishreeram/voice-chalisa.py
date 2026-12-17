# हनुमान चालीसा पूरा, आपकी cloned आवाज़ में। सब कुछ इसी कंप्यूटर पर बनता है।
# कट जाए तो दोबारा चलाएँ: बनी हुई पंक्तियाँ छोड़कर आगे बढ़ता है।
#   ~/.jaishreeram-voice/bin/python voice-chalisa.py
import gc, json, os, re, subprocess, sys
import torch, torchaudio
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

OUT = 'voice/chalisa'
KEY = 'hanuman-chalisa'
os.makedirs(OUT, exist_ok=True)

texts = json.load(open('src/data/texts.json', encoding='utf-8'))
lines = [l for sec in texts['chalisa'] for verse in sec['verses'] for l in verse]
verse_end = set()  # जिस पंक्ति पर पद पूरा होता है, वहाँ थोड़ा ज़्यादा ठहराव
i = 0
for sec in texts['chalisa']:
    for verse in sec['verses']:
        i += len(verse)
        verse_end.add(i - 1)
print(len(lines), 'पंक्तियाँ', flush=True)

def spoken(t):
    return re.sub(r'\s*[।॥]+\s*', '. ', t).strip()

todo = [k for k in range(len(lines)) if not os.path.exists(f'{OUT}/{k:03d}.wav')]
if todo:
    model = ChatterboxMultilingualTTS.from_pretrained(device='mps' if torch.backends.mps.is_available() else 'cpu')
    for k in todo:
        words = len(lines[k].split())
        best = None
        for attempt, seed in enumerate((7, 21, 42)):
            torch.manual_seed(seed)
            wav = model.generate(spoken(lines[k]), language_id='hi', audio_prompt_path='voice/ref.wav',
                                 exaggeration=0.4, cfg_weight=0.35, temperature=0.6).cpu()
            sec = wav.shape[1] / model.sr
            ok = 0.28 * words <= sec <= 0.9 * words  # बहुत छोटी = कटी हुई, बहुत लंबी = अटकी हुई
            if best is None or ok:
                best = (wav, sec, ok)
            if ok:
                break
        torchaudio.save(f'{OUT}/{k:03d}.wav', best[0], model.sr)
        print(f'ok {k + 1}/{len(lines)} {best[1]:.1f}s {"" if best[2] else "संदिग्ध"}', flush=True)
        gc.collect()
        if torch.backends.mps.is_available():
            torch.mps.empty_cache()

# ---- सब जोड़कर mp3 और हर पंक्ति का समय बनाना ----
parts, times, t = [], [], 0.0
for k in range(len(lines)):
    wav, sr = torchaudio.load(f'{OUT}/{k:03d}.wav')
    times.append(round(t, 2))
    gap = int(sr * (0.9 if k in verse_end else 0.35))
    parts += [wav, torch.zeros(1, gap)]
    t += (wav.shape[1] + gap) / sr
torchaudio.save(f'{OUT}/all.wav', torch.cat(parts, dim=1), sr)
dest = 'public/audio/meri'
os.makedirs(dest, exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{OUT}/all.wav', '-af', 'loudnorm=I=-18:TP=-2',
                '-ac', '2', '-ar', '44100', '-b:a', '160k', f'{dest}/{KEY}.mp3'], check=True)
json.dump({'file': f'{KEY}.mp3', 'times': times}, open(f'{dest}/{KEY}.json', 'w'))
print('done', round(t), 'सेकंड', flush=True)
