"""Class Helper: question bolo/suno -> Claude ka answer turant stream hota hai.

Use:
  Enter dabao  -> recording start
  Enter dabao  -> recording stop, transcribe, Claude answer stream
  'q' + Enter  -> quit
  Ya seedha question type karke Enter dabao.
"""
import os
import sys
import threading

import numpy as np
import sounddevice as sd
from anthropic import Anthropic
from faster_whisper import WhisperModel

MODEL = "claude-haiku-5-5"  # sabse fast
SAMPLE_RATE = 16000
SYSTEM = (
    "Tum ek class assistant ho. Question ka jawab chhota, seedha aur clear do "
    "(3-5 lines). Student ki language (Hindi/Hinglish/English) mein jawab do. "
    "Agar question code ka hai toh chhota code snippet do."
)

client = Anthropic()  # ANTHROPIC_API_KEY env var se
print("Speech model load ho raha hai...")
stt = WhisperModel("base", compute_type="int8")  # local, free, fast
history = []


def record():
    frames = []
    stop = threading.Event()

    def cb(indata, *_):
        frames.append(indata.copy())

    with sd.InputStream(samplerate=SAMPLE_RATE, channels=1, dtype="float32", callback=cb):
        input("  [recording... Enter dabao stop karne ke liye]")
        stop.set()
    return np.concatenate(frames).flatten() if frames else None


def transcribe(audio):
    segments, _ = stt.transcribe(audio, beam_size=1, vad_filter=True)
    return " ".join(s.text.strip() for s in segments).strip()


def answer(question):
    history.append({"role": "user", "content": question})
    text = ""
    with client.messages.stream(
        model=MODEL, max_tokens=400, system=SYSTEM, messages=history[-10:]
    ) as stream:
        for chunk in stream.text_stream:
            text += chunk
            print(chunk, end="", flush=True)
    print("\n")
    history.append({"role": "assistant", "content": text})


def main():
    if not os.environ.get("ANTHROPIC_API_KEY"):
        sys.exit("ANTHROPIC_API_KEY set karo: export ANTHROPIC_API_KEY=...")
    print("Ready. Enter = record, ya question type karo, 'q' = quit.\n")
    while True:
        typed = input("> ").strip()
        if typed.lower() == "q":
            break
        if typed:
            question = typed
        else:
            audio = record()
            if audio is None or len(audio) < SAMPLE_RATE // 2:
                print("  kuch sunai nahi diya, dobara try karo.")
                continue
            question = transcribe(audio)
            if not question:
                print("  text nahi mila, dobara try karo.")
                continue
            print(f"  Q: {question}\n")
        answer(question)


if __name__ == "__main__":
    main()
