# Pre Read: Categorizing Generative AI by Modality

## What Is a Modality?

In AI, a **modality** refers to the type of data a system processes or produces. The five primary modalities in Generative AI are **text, image, audio, video, and code**. Each modality has distinct characteristics that influence which architectures work best, how data is represented, and what challenges arise during generation.

Understanding modalities matters because the choice of modality determines everything downstream: the data representation, the model architecture, the training strategy, the evaluation metrics, and the deployment constraints.

## The Five Modalities

### Text Generation
Text is sequential and discrete -- it consists of tokens drawn from a fixed vocabulary. Language models like GPT-4, Claude, and LLaMA generate text one token at a time, predicting each next token based on all previous tokens. Text generation powers chatbots, content writing, translation, summarization, and question answering. The dominant architecture is the autoregressive Transformer, trained with next-token prediction (maximum likelihood).

### Image Generation
Images are 2D grids of continuous pixel values. Unlike text, images have strong spatial structure -- nearby pixels are highly correlated, and objects have consistent shapes regardless of position. Image generators like Stable Diffusion, DALL-E 3, and Midjourney produce images either through iterative denoising (diffusion models) or through latent space decoding (VAEs, GANs). A key challenge is resolution: generating a 1024x1024 image means producing over 3 million values (1024 x 1024 x 3 color channels).

### Audio Generation
Audio is a 1D continuous signal sampled at high rates (typically 16,000-48,000 samples per second). A 10-second clip at 44.1kHz contains 441,000 values. Audio generation includes speech synthesis (text-to-speech), music composition, and sound effect creation. Systems like Bark, MusicGen, and WaveNet must capture both local patterns (individual sound waves) and long-range structure (melody, rhythm, sentence prosody). Audio can be generated directly as waveforms or in compressed representations like spectrograms or audio tokens.

### Video Generation
Video combines spatial (image) and temporal (sequence) structure -- it is a sequence of image frames, typically 24-60 per second. This makes it the most data-intensive modality. A single 10-second 1080p video contains roughly 750 million pixel values. Systems like Sora and Runway Gen-2 must maintain both spatial coherence (each frame looks realistic) and temporal coherence (objects move smoothly, physics are respected). Video generation is the frontier of Generative AI as of 2025-2026.

### Code Generation
Code is text with strict syntactic and semantic constraints. Unlike natural language, code must be **executable** -- a single misplaced character can cause a program to fail. Code generators like GitHub Copilot, Codex, and Claude's code capabilities are typically fine-tuned language models trained on source code repositories. They must respect programming language grammars, variable scoping rules, type systems, and logical correctness. Evaluation is uniquely objective: generated code either passes tests or it does not.

## Multimodal Systems

The most advanced GenAI systems are **multimodal** -- they process and generate across multiple modalities. GPT-4 accepts both text and images as input. Gemini handles text, images, audio, and video. These systems use shared internal representations that bridge modalities, often by converting all inputs into a common token or embedding space.

## Why Modality Matters for Architecture

The nature of the data dictates the architecture:
- **Sequential data** (text, audio, code) favors autoregressive models (Transformers, RNNs)
- **Spatial data** (images) favors convolutional architectures and diffusion models
- **Spatiotemporal data** (video) requires architectures that handle both dimensions
- **Structured data** (code) benefits from tree/graph-aware architectures or constrained decoding

A single Transformer architecture has been adapted for all five modalities, but the data representation, tokenization strategy, and training objective differ significantly between them.
