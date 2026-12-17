# मधुर टोन का छोटा डेमो: धीमी गति, शांत लहजा। (echo ffmpeg से बाद में लगता है)
import json, re
import torch, torchaudio
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

texts = json.load(open('src/data/texts.json', encoding='utf-8'))
v = next(s for s in texts['chalisa'] if s['title'] == 'चौपाई')['verses']
LINES = [('chaupai-1a', v[0][0]), ('chaupai-1b', v[0][1]), ('sanskrit', 'मनोजवं मारुततुल्यवेगं जितेन्द्रियं बुद्धिमतां वरिष्ठम्।')]

model = ChatterboxMultilingualTTS.from_pretrained(device='mps' if torch.backends.mps.is_available() else 'cpu')
for name, text in LINES:
    text = re.sub(r'\s*[।॥]+\s*', '. ', text).strip()
    torch.manual_seed(7)
    wav = model.generate(text, language_id='hi', audio_prompt_path='voice/ref.wav',
                         exaggeration=0.6, cfg_weight=0.2, temperature=0.55).cpu()
    torchaudio.save(f'voice/madhur/raw-{name}.wav', wav, model.sr)
    print('ok', name, round(wav.shape[1] / model.sr, 1), 's', flush=True)
print('done')
