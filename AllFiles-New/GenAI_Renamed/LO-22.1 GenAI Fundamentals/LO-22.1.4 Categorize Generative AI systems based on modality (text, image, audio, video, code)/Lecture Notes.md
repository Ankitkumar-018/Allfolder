# Lecture Notes: Categorizing Generative AI by Modality


<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772469645447-e19b12b762c6.png" alt="ChatGPT Image Mar 2, 2026, 10_10_32 PM.png" />

## The Five Primary Modalities

### 1. Text Generation

- **Data representation**: Discrete tokens from vocabulary (32K-128K tokens)
- **Architecture**: Decoder-only autoregressive Transformer
- **Key systems**: GPT-4, Claude, LLaMA, Gemini, Mistral
- **Training**: Next-token prediction on massive text corpora (trillions of tokens)
- **Generation**: Autoregressive (one token at a time, left to right)
- **Sampling strategies**: Greedy, top-k, top-p (nucleus), temperature scaling
- **Challenges**: Hallucination, factual accuracy, long-context coherence
- **Evaluation**: Perplexity, BLEU, ROUGE, human evaluation

### 2. Image Generation

- **Data representation**: 2D pixel grids (H x W x 3 channels) or compressed latent spaces
- **Architecture**: Latent diffusion models (U-Net or DiT denoiser + VAE encoder/decoder)
- **Key systems**: Stable Diffusion, DALL-E 3, Midjourney, Imagen
- **Training**: Noise prediction (learn to reverse a diffusion process)
- **Generation**: Iterative denoising (20-50 steps from pure noise to clean image)
- **Conditioning**: Text prompts via CLIP embeddings + cross-attention
- **Challenges**: Fine details (hands, text in images), spatial consistency
- **Evaluation**: FID, IS, CLIP score, human preference

### 3. Audio Generation

- **Data representation**: 1D waveform (16-48kHz) or mel spectrogram or discrete audio tokens
- **Architecture**: Autoregressive Transformers over audio tokens, or diffusion models
- **Key systems**: Bark (speech), MusicGen (music), Suno (music), WaveNet, VALL-E
- **Training**: Token prediction or spectrogram denoising
- **Sub-categories**:
  - Text-to-Speech (TTS): Natural voice synthesis
  - Music generation: Full compositions with instruments
  - Sound effects: Environmental and foley sounds
- **Challenges**: Long-range temporal structure, naturalness, speaker identity
- **Evaluation**: MOS (Mean Opinion Score), FAD (Frechet Audio Distance)

### 4. Video Generation

- **Data representation**: Sequence of image frames (T x H x W x 3), most compute-intensive
- **Architecture**: Diffusion Transformers with spatiotemporal attention
- **Key systems**: Sora (OpenAI), Runway Gen-2, Pika, Kling
- **Training**: Spatiotemporal noise prediction on video clips
- **Generation**: Denoise across both spatial and temporal dimensions
- **Challenges**: Temporal consistency (smooth motion), physics plausibility, compute cost
- **Scale**: 10s of 1080p video = ~1.9 billion values
- **Evaluation**: FVD (Frechet Video Distance), human preference, temporal coherence metrics

### 5. Code Generation

- **Data representation**: Token sequences (same as text, but with syntactic structure)
- **Architecture**: Autoregressive Transformers fine-tuned on code
- **Key systems**: GitHub Copilot, Codex, Claude, DeepSeek Coder, StarCoder
- **Training**: Next-token prediction on source code from public repositories
- **Generation**: Autoregressive, same as text
- **Unique property**: Output is objectively verifiable (does it compile? does it pass tests?)
- **Challenges**: Logical correctness, security vulnerabilities, license compliance
- **Evaluation**: pass@k (% of generated solutions passing unit tests), HumanEval benchmark

## Comparison Table

| Property | Text | Image | Audio | Video | Code |
|----------|------|-------|-------|-------|------|
| Data type | Discrete | Continuous | Continuous | Continuous | Discrete |
| Dimensionality | 1D (sequence) | 2D (spatial) | 1D (temporal) | 3D (spatiotemporal) | 1D (sequence) |
| Typical output size | ~500 tokens | ~3M values | ~500K values | ~2B values | ~500 tokens |
| Dominant architecture | Autoregressive Tx | Diffusion | Autoregressive/Diffusion | Diffusion Tx | Autoregressive Tx |
| Generation speed | Fast (~50 tok/s) | Moderate (2-10s) | Moderate (5-30s) | Slow (minutes) | Fast (~50 tok/s) |
| Objective eval possible? | Partially | No | Partially | No | Yes |

## Multimodal Systems

Modern systems increasingly span multiple modalities:

- **Input multimodal**: Accept text + image + audio (GPT-4o, Gemini)
- **Output multimodal**: Generate text + image + audio (GPT-4o)
- **Cross-modal**: Text-to-image (DALL-E), text-to-video (Sora), image-to-text (captioning)

**How multimodal works**: Convert all modalities to a shared token or embedding space, then process with a unified Transformer.

```
Text  --> Text Tokenizer  --> [tokens] --\
Image --> Image Encoder    --> [tokens] ----> Unified Transformer --> Output
Audio --> Audio Tokenizer  --> [tokens] --/
```

## Key Insight: Architecture Convergence

Despite the differences in data type, the **Transformer** architecture has been adapted for all five modalities. The key variations are:
- **Tokenization**: How raw data is converted to model inputs (BPE for text, patch embedding for images, neural codec for audio)
- **Attention pattern**: Causal (text/code), full 2D (images), spatiotemporal (video)
- **Generation mechanism**: Autoregressive (text/code/audio tokens) vs. iterative denoising (images/video)
