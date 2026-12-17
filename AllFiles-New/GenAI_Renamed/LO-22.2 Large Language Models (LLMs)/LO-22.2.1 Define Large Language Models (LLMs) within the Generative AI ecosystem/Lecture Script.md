# Lecture Script: 49.48.1 — Define Large Language Models (LLMs) within the Generative AI ecosystem

## Why

Every few decades, a technology appears that reshapes entire industries simultaneously. The printing press transformed publishing, education, and governance. The internet did the same for communication, commerce, and entertainment. Large Language Models are doing this right now for any field that depends on language — which is nearly every field.

Consider the scale of change: before 2020, building a question-answering system for medical records required a specialized NLP team, domain-specific labeled data, and months of engineering. Today, a general-purpose LLM can be prompted to answer medical questions, draft legal briefs, write marketing copy, and generate code — all with a single model. Companies like Google, Microsoft, and Anthropic have each invested billions of dollars into LLM development because these models represent a new computing paradigm — one where the interface is natural language itself.

For students entering the AI field, LLMs are not optional knowledge. They are the most commercially significant class of generative model today. Whether your career takes you into research, product development, policy, or entrepreneurship, you need a precise understanding of what LLMs are, how they relate to other generative systems, and what distinguishes them from earlier NLP approaches. This lecture establishes that foundational vocabulary.

## What

### Definition

A **Large Language Model (LLM)** is a neural network, typically based on the Transformer architecture, trained on large-scale text corpora to model the probability distribution over sequences of tokens. Formally, given a sequence of tokens $x_1, x_2, \ldots, x_{t-1}$, the model estimates $P(x_t \mid x_1, \ldots, x_{t-1})$ — the probability of the next token given all preceding tokens.

Three properties define an LLM:

1. **Scale.** The model contains hundreds of millions to trillions of trainable parameters, organized into dozens or hundreds of Transformer layers.
2. **Generality.** Unlike task-specific models (e.g., a sentiment classifier), an LLM is trained on a broad text distribution and can be applied to many downstream tasks without retraining.
3. **Generative capability.** The model produces new text by sampling from its learned distribution, making it a generative model rather than a purely discriminative one.

### The Generative AI Taxonomy

Generative AI is the family of techniques that learn to create new data resembling a training distribution. The taxonomy has two natural axes:

| Modality | Example Technique | Example Model |
|----------|------------------|---------------|
| Text | Autoregressive LM | GPT-4, Claude, Llama 3 |
| Image | Diffusion | Stable Diffusion, DALL-E 3 |
| Audio | Autoregressive + diffusion | MusicLM, Bark |
| Video | Diffusion + temporal | Sora, Runway Gen-3 |
| 3D | NeRF / Gaussian splatting | DreamFusion |
| Code | Autoregressive LM | Codex, StarCoder |

LLMs are the **text-generative** branch. They share the core generative principle — learning a distribution and sampling from it — with image and audio models, but they operate autoregressively (left-to-right, one token at a time) rather than through the iterative denoising process used by diffusion models.

### Key Terminology

- **Token**: The basic unit the model reads and generates. Typically a subword piece (e.g., "un", "believe", "able" for "unbelievable").
- **Context window**: The maximum number of tokens the model can process at once (e.g., 4K, 128K, or 1M tokens).
- **Parameters**: The learned weights inside the network. GPT-3 has 175B; Llama 3 70B has 70B; Mixtral 8x7B has roughly 47B active per forward pass.
- **Pretraining**: The initial phase where the model learns from a massive, unlabeled text corpus.
- **Fine-tuning**: A subsequent phase where the model is adapted to specific tasks or behaviors using smaller, curated datasets.

### Where LLMs Sit Historically

The evolution toward LLMs followed a clear trajectory:

1. **Rule-based NLP** (1960s-1990s): Hand-crafted grammars and dictionaries.
2. **Statistical NLP** (1990s-2010s): n-gram models, SVMs, CRFs trained on features.
3. **Neural NLP** (2013-2017): Word2Vec, LSTMs, seq2seq models — task-specific.
4. **Pretrained Transformers** (2018-2019): BERT, GPT-2 — general representations, fine-tuned per task.
5. **Large Language Models** (2020-present): GPT-3, PaLM, Claude, Llama — general-purpose generation via prompting.

The critical shift at stage 5 was the discovery that scaling model size and data jointly produces emergent capabilities — abilities that smaller models simply do not exhibit.

## How

### Hands-On: Exploring an LLM as a Generative System

The most direct way to understand that an LLM is generative is to observe it producing novel text. Here is a minimal Python example using the Hugging Face `transformers` library:

```python
from transformers import AutoModelForCausalLM, AutoTokenizer

# Load a small, open-source LLM
model_name = "meta-llama/Llama-3.2-1B"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(model_name)

# Provide a prompt
prompt = "Large Language Models are generative because"
inputs = tokenizer(prompt, return_tensors="pt")

# Generate new tokens autoregressively
outputs = model.generate(**inputs, max_new_tokens=100, temperature=0.7)
generated_text = tokenizer.decode(outputs[0], skip_special_tokens=True)
print(generated_text)
```

Key observations for students:

1. **`AutoModelForCausalLM`** — the model class is "causal language model," meaning it generates left to right.
2. **`model.generate()`** — the model creates new tokens that did not exist in the prompt. This is the generative act.
3. **`temperature=0.7`** — this parameter controls randomness. Higher values produce more diverse (but riskier) outputs; lower values produce more deterministic text. This is a knob on the generative distribution.

### Classroom Demonstration

Run the code above with three different prompts and compare outputs:

- Prompt 1: "Explain photosynthesis in simple terms:"
- Prompt 2: "Write a haiku about machine learning:"
- Prompt 3: "Translate the following English sentence to French: 'The cat sat on the mat.'"

The fact that a single model handles explanation, creative writing, and translation — without any task-specific retraining — demonstrates both its generative nature and its generality. This is what separates LLMs from earlier NLP systems that required separate models for each task.

### Mapping LLMs to the Generative AI Ecosystem

Ask students to fill in a comparison table during class:

| Property | LLM (e.g., GPT-4) | Image Gen (e.g., DALL-E 3) | Audio Gen (e.g., MusicLM) |
|----------|-------------------|----------------------------|---------------------------|
| Input modality | Text | Text (prompt) | Text (prompt) |
| Output modality | Text | Image | Audio |
| Generation method | Autoregressive | Diffusion | Autoregressive + diffusion |
| Training data | Text corpora | Image-text pairs | Audio-text pairs |
| Core training signal | Next-token prediction | Denoising | Reconstruction |

This exercise reinforces that LLMs are one species within the generative AI genus — sharing the principle of learning to generate new data, but specialized for the text modality and autoregressive generation method.
