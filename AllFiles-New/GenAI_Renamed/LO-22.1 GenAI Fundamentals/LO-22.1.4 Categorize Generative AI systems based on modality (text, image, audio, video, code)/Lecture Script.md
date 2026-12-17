# Lecture Script: Categorizing Generative AI by Modality

## Why

When someone says "Generative AI," they might be talking about ChatGPT writing an essay, Midjourney creating a painting, Suno composing a song, Sora generating a video clip, or Copilot writing Python code. These are fundamentally different types of output, and understanding the differences is essential for two reasons.

First, the **modality determines the architecture**. You would not use the same model design to generate a 1024x1024 image (3 million continuous values) and a 500-word essay (500 discrete tokens). The data representation, training objective, and generation mechanism all change with modality.

Second, the **modality determines the challenges**. Text hallucination is a factual accuracy problem. Image artifacts are a spatial coherence problem. Video flickering is a temporal consistency problem. Code bugs are a logical correctness problem. Diagnosing and fixing these failures requires understanding the modality-specific context.

By the end of this lecture, you should be able to place any Generative AI system into its modality category (or categories, for multimodal systems) and explain the data representation, dominant architectures, and key challenges for each.

## What

### The Five Primary Modalities

| Modality | Data Type | Dominant Architecture | Key Systems | Core Challenge |
|----------|----------|----------------------|-------------|----------------|
| **Text** | Discrete tokens, sequential | Autoregressive Transformer | GPT-4, Claude, LLaMA, Gemini | Factual accuracy, coherence |
| **Image** | Continuous pixels, 2D spatial | Diffusion models, GANs | Stable Diffusion, DALL-E 3, Midjourney | Spatial coherence, fine details |
| **Audio** | Continuous waveform, 1D temporal | Autoregressive + diffusion | Bark, MusicGen, WaveNet, Suno | Long-range structure, naturalness |
| **Video** | Continuous frames, 3D spatiotemporal | Diffusion + Transformer | Sora, Runway Gen-2, Pika | Temporal consistency, compute cost |
| **Code** | Discrete tokens with strict syntax | Autoregressive Transformer | Copilot, Codex, Claude, DeepSeek | Syntactic/semantic correctness |

### Text Generation

Data representation: Sequences of discrete tokens from a vocabulary of 32K-128K entries. Each word or subword maps to an integer ID.

Architecture: Decoder-only Transformers (GPT family) dominate. The model predicts P(token_t | token_1, ..., token_{t-1}) at each step.

Generation: Autoregressive -- one token at a time, left to right. Sampling strategies include greedy, top-k, top-p (nucleus sampling), and temperature scaling.

Scale: GPT-4 has an estimated 1.8 trillion parameters. Training uses trillions of tokens from web text, books, and code.

### Image Generation

Data representation: 2D grids of pixel values. For efficiency, diffusion models work in a compressed latent space (e.g., Stable Diffusion encodes 512x512 images into 64x64 latent maps using a VAE).

Architecture: Diffusion models (iterative denoising) have replaced GANs as the dominant approach. The U-Net or Transformer-based denoiser runs 20-50 steps to convert noise into an image.

Generation: Start with Gaussian noise, iteratively predict and remove noise. Text conditioning via cross-attention with CLIP text embeddings.

Key innovation: Latent diffusion -- working in compressed space reduces compute by ~64x compared to pixel-space diffusion.

### Audio Generation

Data representation: Raw waveforms (1D signal at 16-48kHz) or compressed representations like mel spectrograms (2D time-frequency), discrete audio tokens (via neural audio codecs like EnCodec), or latent representations.

Architecture: Multiple approaches coexist. WaveNet uses autoregressive convolutions. MusicGen uses autoregressive Transformers over audio tokens. Bark combines text-to-semantic, semantic-to-coarse, and coarse-to-fine stages.

Generation: Varies by architecture -- autoregressive for token-based, iterative for diffusion-based.

Challenge: Audio has structure at multiple timescales: individual samples (microseconds), phonemes (milliseconds), words (hundreds of ms), sentences (seconds), musical phrases (seconds to minutes).

### Video Generation

Data representation: Sequences of image frames. A 10-second 1080p 30fps video is 300 frames of 1920x1080x3 = ~1.9 billion values.

Architecture: Extended diffusion models with temporal attention layers. Sora uses a "diffusion transformer" (DiT) that processes spatiotemporal patches.

Generation: Similar to image diffusion but with an additional temporal dimension. Models must denoise across both space and time.

Challenge: Temporal consistency -- objects must move physically, lighting must stay consistent, new content entering the frame must be coherent with existing content.

### Code Generation

Data representation: Source code as token sequences, similar to text but with important structural differences: indentation matters, variable names have scope, brackets must balance, and type systems impose constraints.

Architecture: Same autoregressive Transformers as text, but trained (or fine-tuned) on large code corpora (e.g., GitHub public repositories).

Generation: Same autoregressive process as text, but evaluation is binary -- code either compiles and passes tests, or it does not.

Unique property: Code is the only modality where generation quality can be objectively verified through execution.

### Multimodal Systems

The frontier of GenAI is **multimodal models** that span multiple modalities:
- **GPT-4o**: Text + image + audio input and output
- **Gemini**: Text + image + audio + video understanding
- **Meta ImageBind**: Learns a shared embedding across 6 modalities

These systems typically convert all modalities into a shared token/embedding space, then use a unified Transformer to process them.

## How

### Calling Different Modality APIs

```python
# TEXT generation (OpenAI API)
from openai import OpenAI
client = OpenAI()

text_response = client.chat.completions.create(
    model="gpt-4",
    messages=[{"role": "user", "content": "Explain quantum computing in one paragraph"}]
)
print(text_response.choices[0].message.content)

# IMAGE generation (OpenAI DALL-E API)
image_response = client.images.generate(
    model="dall-e-3",
    prompt="A serene mountain lake at sunset, photorealistic",
    size="1024x1024"
)
print(image_response.data[0].url)

# CODE generation (via chat API with system prompt)
code_response = client.chat.completions.create(
    model="gpt-4",
    messages=[
        {"role": "system", "content": "You are a Python expert. Return only code."},
        {"role": "user", "content": "Write a function to find the longest common subsequence"}
    ]
)
print(code_response.choices[0].message.content)
```

### Local Image Generation with Diffusion

```python
from diffusers import StableDiffusionPipeline
import torch

pipe = StableDiffusionPipeline.from_pretrained(
    "stabilityai/stable-diffusion-2-1",
    torch_dtype=torch.float16
)
pipe = pipe.to("cuda")

# Generate an image from text
image = pipe("A robot painting on a canvas in a studio", num_inference_steps=30).images[0]
image.save("robot_artist.png")
```

### Audio Generation with Bark

```python
from transformers import AutoProcessor, BarkModel
import scipy

processor = AutoProcessor.from_pretrained("suno/bark")
model = BarkModel.from_pretrained("suno/bark")

inputs = processor("Hello, this is a demonstration of AI speech synthesis.")
audio_array = model.generate(**inputs)
audio_array = audio_array.cpu().numpy().squeeze()

scipy.io.wavfile.write("speech.wav", rate=24000, data=audio_array)
```

Each modality requires a different model, different preprocessing, different generation parameters, and different output handling. This is why modality-aware thinking is essential for any GenAI practitioner.
