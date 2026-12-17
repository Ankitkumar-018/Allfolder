# अपनी आवाज़ में टेस्ट पंक्तियाँ बनाता है। सब कुछ इसी कंप्यूटर पर चलता है।
# चलाएँ:  ~/.jaishreeram-voice/bin/python voice-clone.py
import json, os, re
import torch, torchaudio
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

texts = json.load(open('src/data/texts.json', encoding='utf-8'))
chaupai = next(s for s in texts['chalisa'] if s['title'] == 'चौपाई')['verses']

LINES = [('01-namaste', 'जय श्री राम। यह मेरी आवाज़ का टेस्ट है।')]
LINES += [(f'{i + 2:02d}-chaupai-{i + 1}', ' '.join(v)) for i, v in enumerate(chaupai[:4])]
LINES += [('06-sanskrit', 'मनोजवं मारुततुल्यवेगं जितेन्द्रियं बुद्धिमतां वरिष्ठम्।')]

device = 'mps' if torch.backends.mps.is_available() else 'cpu'  # string ही दें
model = ChatterboxMultilingualTTS.from_pretrained(device=device)

parts = []
for name, text in LINES:
    out = f'voice/test/{name}.wav'
    if os.path.exists(out):  # पहले बनी फ़ाइल दोबारा नहीं बनाते
        wav, sr = torchaudio.load(out)
        parts += [wav, torch.zeros(1, int(sr * 0.7))]
        print('skip', name, flush=True)
        continue
    text = re.sub(r'\s*[।॥]+\s*', '. ', text).strip()
    torch.manual_seed(7)
    wav = model.generate(text, language_id='hi', audio_prompt_path='voice/ref.wav',
                         exaggeration=0.4, cfg_weight=0.35, temperature=0.6).cpu()
    torchaudio.save(out, wav, model.sr)
    parts += [wav, torch.zeros(1, int(model.sr * 0.7))]
    print('ok', name, round(wav.shape[1] / model.sr, 1), 's', flush=True)
torchaudio.save('voice/test/all.wav', torch.cat(parts, dim=1), model.sr)
print('done')
