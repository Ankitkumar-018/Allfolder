# Lecture Script: 49.49.1 — Trace the evolution of Generative AI from rule-based systems to foundation models

## Why

Every time a student opens ChatGPT, uses GitHub Copilot, or generates an image with Midjourney, they interact with the latest point on a sixty-year evolutionary arc. Without understanding where generative AI came from, it is impossible to understand why today's systems are designed the way they are, what their real limitations are, and where the next breakthroughs will emerge.

Consider this: GPT-4 generates fluent text, but it hallucinates facts. Why? Because it descends from a lineage of statistical language models that predict probable next tokens rather than retrieve verified information. That design choice traces back to the 1990s shift from rule-based to statistical NLP. Knowing the history is not academic nostalgia; it is the prerequisite for diagnosing real engineering problems.

Furthermore, the AI job market increasingly demands that practitioners can articulate not just how to use a tool, but why a particular architecture was chosen over alternatives. When a hiring manager asks, "Why do we use Transformers instead of LSTMs for this task?" the answer is embedded in this evolutionary timeline.

## What

The evolution of generative AI can be organized into five distinct eras:

**Era 1: Rule-Based Systems (1950s-1980s).** ELIZA (1966) used pattern-matching rules to simulate conversation. SHRDLU (1970) could manipulate blocks in a virtual world using hand-coded grammar rules. Expert systems like MYCIN diagnosed infections using if-then rules. The common thread: every behavior was explicitly programmed. Generative capability was limited to recombining pre-specified templates.

**Era 2: Statistical Models (1990s-2000s).** N-gram models, Hidden Markov Models, and statistical machine translation replaced hard rules with probability distributions learned from data. IBM's statistical MT models could translate between languages by computing alignment probabilities from parallel corpora. The key insight: let the data define the patterns, not the programmer. Limitations included the inability to capture long-range dependencies (an n-gram model with n=5 cannot model relationships spanning 50 words) and reliance on hand-crafted features.

**Era 3: Deep Learning (2012-2017).** Three architectures defined this era:
- **RNNs/LSTMs** processed sequences token-by-token, maintaining hidden states. They enabled the first neural machine translation systems and text generators.
- **GANs** (2014) trained a generator and discriminator adversarially, producing photorealistic images.
- **VAEs** (2013) learned latent distributions for structured generation.

The critical enablers were GPU acceleration (AlexNet, 2012), large datasets (ImageNet), and the backpropagation-through-time algorithm for training recurrent networks.

**Era 4: The Transformer Revolution (2017-2020).** The Transformer architecture replaced recurrence with self-attention, enabling parallel processing of entire sequences. This solved the vanishing gradient problem that plagued RNNs and allowed models to scale to billions of parameters. Key milestones:
- Transformer paper (Vaswani et al., 2017)
- GPT-1 (2018): 117M parameters, decoder-only, generative pre-training
- BERT (2018): 340M parameters, encoder-only, bidirectional understanding
- GPT-2 (2019): 1.5B parameters, first model withheld for safety concerns
- GPT-3 (2020): 175B parameters, emergent few-shot learning

**Era 5: Foundation Models (2020-present).** Foundation models are characterized by three properties: (1) massive scale in parameters and training data, (2) pre-training on broad, general-purpose data, and (3) adaptation to downstream tasks via fine-tuning, prompting, or RLHF. Examples span modalities: GPT-4 and Claude for text, DALL-E 3 and Stable Diffusion for images, Whisper for speech, and multimodal models like Gemini that process text, image, audio, and video simultaneously.

## How

Let us trace this evolution concretely using text generation as the running example.

**Rule-based generation (ELIZA-style):**

```python
import re

rules = [
    (r'I feel (.*)', "Why do you feel {0}?"),
    (r'I am (.*)',   "How long have you been {0}?"),
    (r'(.*)',        "Tell me more about that.")
]

def eliza_respond(user_input):
    for pattern, response_template in rules:
        match = re.match(pattern, user_input, re.IGNORECASE)
        if match:
            return response_template.format(*match.groups())

print(eliza_respond("I feel anxious about exams"))
# Output: "Why do you feel anxious about exams?"
```

This generates text, but only through pre-defined templates. There is zero generalization.

**Statistical generation (bigram model):**

```python
import random
from collections import defaultdict

def build_bigram_model(corpus):
    model = defaultdict(list)
    words = corpus.split()
    for i in range(len(words) - 1):
        model[words[i]].append(words[i + 1])
    return model

def generate_text(model, start_word, length=10):
    current = start_word
    result = [current]
    for _ in range(length):
        next_words = model.get(current, None)
        if not next_words:
            break
        current = random.choice(next_words)
        result.append(current)
    return ' '.join(result)

corpus = "the cat sat on the mat the cat ate the fish the dog sat on the rug"
model = build_bigram_model(corpus)
print(generate_text(model, "the", 8))
# Possible output: "the cat ate the fish the dog sat"
```

This generates novel sequences by sampling from learned distributions, but it captures only one-word context.

**Transformer-based generation (using Hugging Face):**

```python
from transformers import pipeline

generator = pipeline('text-generation', model='gpt2')
output = generator(
    "The evolution of artificial intelligence began with",
    max_length=60,
    temperature=0.7,
    do_sample=True
)
print(output[0]['generated_text'])
```

This model captures long-range context, generates coherent paragraphs, and can be prompted for diverse tasks without retraining. The leap from bigram models to Transformers is not merely quantitative (more parameters); it is qualitative. Self-attention allows every token to attend to every other token, enabling the model to maintain coherence over hundreds of tokens.

**Key takeaway for practitioners:** The progression from rules to statistics to deep learning to Transformers follows a consistent pattern: each era reduces the amount of human-specified structure and increases the amount of structure learned from data. Understanding this trend helps predict where the field is heading: toward systems that require even less human specification and learn even more from raw experience.
