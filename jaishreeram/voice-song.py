# बोली हुई पंक्तियों (voice/chalisa/*.wav) से गाया हुआ हनुमान चालीसा: हर अक्षर ताल पर, धुन के सुर में,
# साथ में lofi भजन संगीत: electric piano, bass, धीमी beat और बाँसुरी। पहले voice-chalisa.py चलाना ज़रूरी है।
#   ~/.jaishreeram-voice/bin/python voice-song.py
import json, re, subprocess, warnings
warnings.filterwarnings('ignore')
import numpy as np
import pyworld as pw
import soundfile as sf
import torch, torchaudio

SR = 24000
HOP = 0.005
MATRA = 0.20            # एक मात्रा (सेकंड); गीत तेज़/धीमा करना हो तो यही बदलें
BEAT = 2 * MATRA
SA = 138.59             # C#3, आवाज़ के सहज सुर के पास
KEY = 'hanuman-chalisa'

# ---- धुन (Sa से semitone), हर पंक्ति 8 beat ----
A = [4, 4, 7, 7, 9, 7, 7, 7]
B = [5, 5, 4, 2, 4, 2, 0, 0]
A2 = [5, 7, 9, 9, 7, 9, 7, 7]
B2 = [7, 5, 4, 4, 2, 4, 0, 0]
DOHA = ([0, 2, 4, 4, 5, 4], [4, 4, 2, 2, 0, 0])

# ---- अक्षर, मात्रा, रोमन ----
CONS = dict(zip('कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह',
                'k kh g gh n ch chh j jh n t th d dh n t th d dh n p ph b bh m y r l v sh sh s h'.split()))
VOW = {'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ii', 'उ': 'u', 'ऊ': 'uu', 'ऋ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au'}
SIGN = {'ा': 'aa', 'ि': 'i', 'ी': 'ii', 'ु': 'u', 'ू': 'uu', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o'}
SHORT = {'a', 'i', 'u', 'ri'}


def syllables(word):
    """[रोमन, मात्रा] की सूची"""
    out, i = [], 0
    while i < len(word):
        c = word[i]
        if c in CONS:
            onset = [CONS[c]]
            i += 1
            while i < len(word) and word[i] in '़्':
                if word[i] == '्' and i + 1 < len(word) and word[i + 1] in CONS:
                    onset.append(CONS[word[i + 1]])
                    i += 2
                else:
                    i += 1
            if len(onset) > 1 and out and out[-1][1] == 1:
                out[-1][1] = 2  # संयुक्त अक्षर से पहले का लघु, गुरु
            vowel, inherent = 'a', True
            if i < len(word) and word[i] in SIGN:
                vowel, inherent = SIGN[word[i]], False
                i += 1
            syl = [''.join(onset) + vowel, 1 if vowel in SHORT else 2, inherent and len(onset) == 1]
        elif c in VOW:
            syl = [VOW[c], 1 if VOW[c] in SHORT else 2, False]
            i += 1
        else:
            i += 1
            continue
        while i < len(word) and word[i] in 'ंँः':
            syl[0] += 'h' if word[i] == 'ः' else 'n'
            syl[1] = 2 if word[i] != 'ँ' else syl[1]
            syl[2] = False
            i += 1
        out.append(syl)
    if len(out) > 1 and out[-1][2]:  # अंत का मौन 'अ': व्यंजन पिछले अक्षर में जुड़ता है
        last = out.pop()
        out[-1][0] += last[0][:-1]
        out[-1][1] += last[1]
    return [s[:2] for s in out]


# ---- हर अक्षर कहाँ बोला गया (forced alignment) ----
bundle = torchaudio.pipelines.MMS_FA
model, tokenizer, aligner = bundle.get_model(), bundle.get_tokenizer(), bundle.get_aligner()
to16k = torchaudio.transforms.Resample(SR, 16000)


def align(x, words):
    with torch.inference_mode():
        emission, _ = model(to16k(torch.from_numpy(x).float()[None]))
    spans = aligner(emission[0], tokenizer([''.join(s[0] for s in w) for w in words]))
    ratio = len(x) / SR / emission.shape[1]
    starts, scores = [], []
    for w, sp in zip(words, spans):
        k = 0
        for roman, _ in w:
            part = sp[k:k + len(roman)]
            starts.append(part[0].start * ratio)
            scores += [p.score for p in part]
            k += len(roman)
    return starts, float(np.mean(scores))


# ---- गाना: WORLD से समय और सुर बदलना ----
def analyse(x):
    f0, t = pw.harvest(x, SR, f0_floor=70, f0_ceil=420, frame_period=HOP * 1000)
    sp = pw.cheaptrick(x, f0, t, SR)
    ap = pw.d4c(x, f0, t, SR)
    energy = np.sqrt(sp.mean(axis=1))
    return f0, sp, ap, energy


def warp(a, b, n, f0, energy):
    """स्रोत के frame a..b को n frames में (बराबर खिंचाव: इसी से शब्द सबसे साफ़ रहे)"""
    b = max(b, a + 1)
    e, v = energy[a:b], f0[a:b] > 0
    vowel = v & (e > 0.3 * e.max())
    pos = np.clip(a + (np.arange(n) + 0.5) * (b - a) / n - 0.5, a, b - 1)
    return pos, vowel[np.round(pos).astype(int) - a]


def sing(x, syls, starts, grid, melody, hold_last=0):
    """grid: पंक्ति की कुल मात्राएँ; लौटाता है (audio, लक्ष्य f0)"""
    f0, sp, ap, energy = analyse(x)
    loud = np.where(energy > 0.05 * energy.max())[0]
    end = loud[-1] + 1 if len(loud) else len(f0)
    bounds = [min(int(s / HOP), len(f0) - 2) for s in starts] + [end]
    bounds[0] = loud[0] if len(loud) and loud[0] < bounds[1] else bounds[0]
    matras = np.array([s[1] for s in syls], float)
    matras[-1] += hold_last
    matras *= grid / matras.sum()
    natural = np.diff(bounds).astype(float).clip(1)
    matras = 0.7 * matras + 0.3 * grid * natural / natural.sum()  # थोड़ी स्वाभाविक लय, शब्द साफ़ रहें
    cum = np.concatenate([[0], np.cumsum(matras)])
    frames = np.round(cum * MATRA / HOP).astype(int)

    pos, vow, note = [], [], []
    for k in range(len(syls)):
        n = frames[k + 1] - frames[k]
        p, v = warp(bounds[k], bounds[k + 1], n, f0, energy)
        pos.append(p)
        vow.append(v)
        m = cum[k] + matras[k] * (np.arange(n) + 0.5) / n  # इस अक्षर के भीतर मात्रा-स्थिति
        first = int(cum[k] / grid * len(melody))
        idx = (m / grid * len(melody)).astype(int)
        # छोटे अक्षर पर एक सुर; लंबे अक्षर पर धुन के साथ मींड
        note.append(np.array(melody)[np.minimum(idx if matras[k] >= 3 else np.full(n, first), len(melody) - 1)])
    pos, vow, note = np.concatenate(pos), np.concatenate(vow), np.concatenate(note).astype(float)

    lo = np.floor(pos).astype(int)
    hi = np.minimum(lo + 1, len(f0) - 1)
    w = (pos - lo)[:, None]
    sp2 = np.exp((1 - w) * np.log(sp[lo]) + w * np.log(sp[hi]))
    ap2 = (1 - w) * ap[lo] + w * ap[hi]
    voiced = (f0[np.round(pos).astype(int)] > 0) | vow
    loudness = np.sqrt(sp2.mean(axis=1))
    if voiced.any():
        win = np.hanning(41)
        near = np.convolve(loudness * voiced, win, 'same') / np.maximum(np.convolve(voiced.astype(float), win, 'same'), 1e-9)
        ref = np.median(loudness[voiced])
        gain = np.where(voiced, np.clip((ref / np.maximum(near, 1e-9)) ** 0.2, 0.7, 1.4), 1.0)
        gain = np.convolve(np.pad(gain, 6, mode='edge'), np.ones(13) / 13, 'valid')
        sp2 *= (gain ** 2)[:, None]

    # मींड (सुर से सुर तक फिसलना) और लंबे सुर पर गमक (vibrato)
    k = 19
    note = np.convolve(np.pad(note, k // 2, mode='edge'), np.ones(k) / k, mode='valid')
    age = np.zeros(len(note))
    for i in range(1, len(note)):
        age[i] = age[i - 1] + HOP if abs(note[i] - note[i - 1]) < 0.05 and voiced[i] else 0
    depth = 0.2 * np.clip((age - 0.18) / 0.2, 0, 1)
    note += depth * np.sin(2 * np.pi * 5.0 * np.arange(len(note)) * HOP)
    target = np.where(voiced, SA * 2 ** (note / 12), 0.0)
    y = pw.synthesize(np.ascontiguousarray(target), np.ascontiguousarray(sp2), np.ascontiguousarray(ap2), SR, HOP * 1000)
    y = y[:int(round(grid * MATRA * SR))]
    y *= 0.11 / max(np.sqrt(np.mean(y[np.abs(y) > 0.02] ** 2)), 1e-6)
    fade = int(0.025 * SR)
    y[:fade] *= np.linspace(0, 1, fade)
    y[-fade:] *= np.linspace(1, 0, fade)
    return y, target


# ---- वाद्य (सब यहीं बनते हैं, कोई बाहरी sample नहीं) ----
rng = np.random.default_rng(3)


def tt(sec):
    return np.arange(int(sec * SR)) / SR


def pluck(freq, sec=2.2):
    t = tt(sec)
    y = sum(np.sin(2 * np.pi * freq * h * t + h) / h ** 1.1 * np.exp(-t * (0.9 + 0.25 * h)) for h in range(1, 14))
    return y * np.minimum(t / 0.01, 1) * np.clip((sec - t) / 0.05, 0, 1)


def hz(semi):
    return SA * 2 ** (semi / 12)


def keys(semi, sec):  # नरम electric piano
    t = tt(sec)
    w = 2 * np.pi * hz(semi + 12) * t
    y = np.sin(w + 0.9 * np.exp(-t * 3) * np.sin(w)) + 0.25 * np.sin(2.003 * w) * np.exp(-t * 4)
    y *= np.exp(-t * 1.1) * (1 + 0.12 * np.sin(2 * np.pi * 4.2 * t))
    return y * np.minimum(t / 0.015, 1) * np.clip((sec - t) / 0.15, 0, 1)


def flute(semi, sec):  # बाँसुरी
    t = tt(sec)
    f = hz(semi + 24) * (1 + 0.006 * np.sin(2 * np.pi * 5 * t) * np.clip((t - 0.2) / 0.3, 0, 1))
    w = 2 * np.pi * np.cumsum(f) / SR
    breath = np.convolve(rng.standard_normal(len(t)), np.ones(5) / 5, mode='same')
    y = np.sin(w) + 0.18 * np.sin(2 * w) + 0.05 * np.sin(3 * w) + 0.04 * breath
    return y * np.minimum(t / 0.09, 1) * np.clip((sec - t) / 0.15, 0, 1)


def sub(semi, sec):  # गहरा bass
    t = tt(sec)
    w = 2 * np.pi * hz(semi - 12) * t
    return (np.sin(w) + 0.25 * np.sin(2 * w)) * np.minimum(t / 0.03, 1) * np.exp(-t * 0.8) * np.clip((sec - t) / 0.08, 0, 1)


def kick():
    t = tt(0.35)
    f = 48 + 60 * np.exp(-t * 35)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10) * np.minimum(t / 0.006, 1)


def noise_hit(sec, decay, smooth, high):
    t = tt(sec)
    y = np.convolve(rng.standard_normal(len(t)), np.ones(smooth) / smooth, mode='same')
    if high:
        y = y - np.convolve(y, np.ones(high) / high, mode='same')
    return y * np.exp(-t * decay) * np.minimum(t / 0.004, 1)


def eq(x, points):
    """points: [(Hz, dB)], बीच के मान अपने-आप"""
    n = 1 << int(np.ceil(np.log2(len(x) + SR)))
    f = np.fft.rfftfreq(n, 1 / SR)
    hz, gain = zip(*points)
    curve = 10 ** (np.interp(np.log10(f + 1), np.log10(np.array(hz) + 1), gain) / 20)
    return np.fft.irfft(np.fft.rfft(x, n) * curve, n)[:len(x)]


def level(x, win_sec=0.35, ratio=0.6):
    """धीमा compressor: गाते हुए हिस्सों को एक जैसे स्तर पर लाता है, खामोशी को नहीं उठाता"""
    win = np.hanning(int(win_sec * SR))
    n = 1 << int(np.ceil(np.log2(len(x) + len(win))))
    W = np.fft.rfft(win, n)
    smooth = lambda v: np.fft.irfft(np.fft.rfft(v, n) * W, n)[len(win) // 2:len(win) // 2 + len(x)]
    active = (np.abs(x) > 0.015).astype(float)
    density = np.maximum(smooth(active), 0)
    rms = np.sqrt(np.maximum(smooth(x ** 2 * active), 0) / np.maximum(density, 1e-3))
    ref = np.median(rms[active > 0])
    gain = np.where(density > 0.05 * win.sum(), np.clip((ref / np.maximum(rms, 1e-4)) ** ratio, 0.5, 2.0), 1.0)
    return x * np.maximum(smooth(gain) / win.sum(), 0.5)


def put(mix, y, at, gain):
    i = int(round(at * SR))
    j = min(i + len(y), len(mix))
    if j > i:
        mix[i:j] += y[:j - i] * gain


CHORDS = {'I': [0, 4, 7, 11], 'vi': [-3, 0, 4, 7], 'IV': [-7, -3, 0, 4], 'ii': [-10, -7, -3, 0]}
# हर धुन-पंक्ति के दो chord
PROG = {tuple(A): ('I', 'vi'), tuple(B): ('IV', 'I'), tuple(A2): ('IV', 'vi'), tuple(B2): ('ii', 'I')}


def backing(total, segments):
    """segments: (शुरू, beat, धुन, drums?)। एक पंक्ति = 8 beat = lofi का एक धीमा bar (75 BPM)"""
    mix = np.zeros(int(total * SR))
    boom = kick()
    snare = noise_hit(0.22, 22, 6, 40)
    hat = noise_hit(0.07, 70, 2, 4)
    quarter = 2 * BEAT
    for n, (at, beats, melody, drums) in enumerate(segments):
        chords = PROG.get(tuple(melody), ('I', 'IV'))
        half = beats / 2 * BEAT
        for c, name in enumerate(chords):
            start = at + c * half
            for i, semi in enumerate(CHORDS[name]):
                put(mix, keys(semi, half + 0.25), start + 0.018 * i, 0.016)  # हल्का strum
            put(mix, sub(CHORDS[name][0], half), start, 0.04)
        if not drums:
            continue
        for q in range(int(beats // 2)):
            x = at + q * quarter
            if q % 4 == 0:
                put(mix, boom, x, 0.085)
            if q % 4 == 2:
                put(mix, boom, x + quarter / 2, 0.055)
            if q % 2 == 1:
                put(mix, snare, x + 0.012, 0.022)  # थोड़ा पीछे, lofi झूला
            put(mix, hat, x, 0.010)
            put(mix, hat, x + quarter * 0.62, 0.006)  # swing
    return mix


def bansuri(mix, melody, at, grid_beats, gain):
    step = grid_beats / len(melody) * BEAT
    i = 0
    while i < len(melody):
        j = i
        while j + 1 < len(melody) and melody[j + 1] == melody[i]:
            j += 1
        put(mix, flute(melody[i], (j - i + 1) * step + 0.06), at + i * step, gain)
        i = j + 1


def main():
    texts = json.load(open('src/data/texts.json', encoding='utf-8'))
    rows, verse_no, doha_no = [], 0, 0  # (पंक्ति, खंड, धुन, grid मात्राएँ, hold)
    for s, sec in enumerate(texts['chalisa']):
        for verse in sec['verses']:
            for j, line in enumerate(verse):
                if len(verse) > 2:
                    rows.append((line, s, DOHA[j % 2], None, 2 if j % 2 else 0))
                else:
                    pair = (A2, B2) if verse_no % 4 == 2 else (A, B)
                    rows.append((line, s, pair[j], 16, 0))
            if len(verse) == 2:
                verse_no += 1

    vocals, scores, times, targets = [], [], [], []
    t = 16 * BEAT  # शुरू का आलाप (2 आवर्तन)
    interludes = [(0.0, A), (8 * BEAT, B)]
    since = 0
    for k, (line, s, melody, grid, hold) in enumerate(rows):
        words = [syllables(w) for w in re.sub(r'[।॥,\-]+', ' ', line).split()]
        words = [w for w in words if w]
        syls = [x for w in words for x in w]
        x, sr = sf.read(f'voice/chalisa/{k:03d}.wav', dtype='float64')
        assert sr == SR
        starts, score = align(x, words)
        if grid is None:
            grid = 4 * int(np.ceil((sum(m for _, m in syls) + hold + 2) / 4))  # पूरे beat पर
        if k and (s != rows[k - 1][1] or since >= 20):  # खंड बदलने पर छोटा संगीत
            interludes += [(t, A), (t + 8 * BEAT, B)]
            t += 16 * BEAT
            since = 0
        y, target = sing(x, syls, starts, grid, melody, hold)
        vocals.append((t, y))
        targets.append(target)
        times.append(round(t, 2))
        scores.append(round(score, 3))
        t += grid * MATRA
        since += 1
        print(f'{k + 1}/{len(rows)} align={score:.2f} {line}', flush=True)

    outro = t
    interludes += [(t, B)]
    total = t + 8 * BEAT + 2.5
    voice = np.zeros(int(total * SR))
    for at, y in vocals:
        put(voice, y, at, 1.0)
    segments = []
    for (at, _), row, end in zip(vocals, rows, [v[0] + len(v[1]) / SR for v in vocals]):
        segments.append((at, round((end - at) / BEAT), row[2], True))
    for n, (at, melody) in enumerate(interludes):
        segments.append((at, 8, melody, n >= 2))  # शुरुआत बिना drums के
    music = backing(total, segments)
    for at, melody in interludes:
        bansuri(music, melody, at, 8, 0.028)
    # गाते समय संगीत पीछे, आलाप/अंतराल में आगे (धीरे-धीरे बदलता है)
    ride = np.full(len(music), 2.2)
    for at, y in vocals:
        ride[int(at * SR):int(at * SR) + len(y)] = 1.1
    fade = int(0.6 * SR)
    total_sum = np.cumsum(np.pad(ride, (fade // 2 + 1, fade // 2), mode='edge'))
    music *= ((total_sum[fade:] - total_sum[:-fade]) / fade)[:len(music)]
    # कोमल स्वर: गड़गड़ाहट और तीखापन कम, थोड़ी गर्माहट
    voice = level(voice)
    voice = eq(voice, [(0, -40), (60, -18), (100, -1), (220, 2), (700, 0), (1800, -0.5), (3000, -2), (4500, -3), (7000, -7), (12000, -13)])
    music = eq(music, [(0, -30), (35, -6), (60, 0), (1500, 0), (3500, -5), (8000, -12), (12000, -18)])
    on = np.abs(voice) > 0.02
    print('गाते समय स्वर, संगीत से ऊपर (dB):', round(float(10 * np.log10(np.mean(voice[on] ** 2) / np.mean(music[on] ** 2))), 1))
    # गूँज (reverb)
    wet_len = int(2.2 * SR)
    stereo = []
    for side in (0, 1):
        ir = np.random.default_rng(10 + side).standard_normal(wet_len) * np.exp(-np.arange(wet_len) / SR * 3.2)
        ir[:int(0.02 * SR)] = 0
        ir = np.convolve(ir, np.ones(6) / 6, mode='same')  # गहरी, नरम गूँज
        ir /= np.sqrt(np.sum(ir ** 2))
        n = 1 << int(np.ceil(np.log2(len(voice) + wet_len)))
        wet = np.fft.irfft(np.fft.rfft(voice + 0.4 * music, n) * np.fft.rfft(ir, n), n)[:len(voice)]
        stereo.append(voice + music + 0.2 * wet)
    out = np.stack(stereo, axis=1)
    out *= 10 ** (-18 / 20) / np.sqrt(np.mean(out ** 2))
    out = np.tanh(out / 0.85) * 0.85  # चोटियाँ नरमी से सीमित
    sf.write('voice/song/all.wav', out, SR)
    sf.write('voice/song/voice-only.wav', voice, SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'voice/song/all.wav', '-ar', '44100', '-b:a', '160k', f'voice/song/{KEY}.mp3'], check=True)
    json.dump({'file': f'{KEY}.mp3?v=song3', 'times': times}, open(f'voice/song/{KEY}.json', 'w'))
    json.dump({'scores': scores, 'lines': [r[0] for r in rows]}, open('voice/song/qc.json', 'w'), ensure_ascii=False)
    np.savez('voice/song/targets.npz', *targets)
    print('done', round(total), 'सेकंड', flush=True)


if __name__ == '__main__':
    import os
    os.makedirs('voice/song', exist_ok=True)
    main()
