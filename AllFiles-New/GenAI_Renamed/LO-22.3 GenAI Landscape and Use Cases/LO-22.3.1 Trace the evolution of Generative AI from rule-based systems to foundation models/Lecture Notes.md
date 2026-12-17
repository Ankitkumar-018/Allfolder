# Lecture Notes: 49.49.1 — Trace the evolution of Generative AI from rule-based systems to foundation models

<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772461089000-18c9ab178613.png" alt="LO-22.3.1.png" />

## Timeline of Generative AI Evolution

| Era | Period | Key Systems | Generation Mechanism | Limitations |
|-----|--------|------------|---------------------|-------------|
| Rule-Based | 1950s-1980s | ELIZA, SHRDLU, MYCIN | Pattern matching + templates | No generalization; every output must be pre-specified |
| Statistical | 1990s-2000s | N-grams, HMMs, IBM MT models | Probability distributions over data | Short context windows; hand-crafted features |
| Deep Learning | 2012-2017 | RNNs, LSTMs, GANs, VAEs | Learned representations via backpropagation | Vanishing gradients; sequential bottleneck; training instability (GANs) |
| Transformer | 2017-2020 | GPT-1/2/3, BERT, T5 | Self-attention over full sequences | Quadratic memory in sequence length; hallucination |
| Foundation Models | 2020-present | GPT-4, Claude, Gemini, Llama, DALL-E, Stable Diffusion | Pre-train at scale, then adapt | Cost, alignment, hallucination, data provenance |

## Era 1: Rule-Based Systems

- **Mechanism**: If-then rules, pattern matching, template filling
- **Example**: ELIZA matched regex patterns like `I feel (.*)` and filled response templates
- **Strengths**: Fully interpretable, deterministic, no training data needed
- **Weaknesses**: Cannot generalize; combinatorial explosion of rules for complex domains
- **Legacy in modern AI**: Rule-based guardrails and content filters still wrap LLM outputs

## Era 2: Statistical Models

- **Core idea**: Replace hand-coded rules with probability distributions estimated from data
- **N-gram language models**: P(word_n | word_{n-1}, ..., word_{n-k}) estimated from frequency counts
- **Statistical machine translation**: Align source and target sentences using Bayes' rule
- **Feature engineering**: Humans still designed which features the model should consider
- **Key limitation**: Context window fixed by n-gram order (typically 3-5 words)

## Era 3: Deep Learning

- **RNNs/LSTMs**: Process sequences token-by-token; hidden state carries context
  - Enabled neural machine translation (Sutskever et al., 2014)
  - Vanishing gradient problem limits practical context to ~100-200 tokens
- **GANs (2014)**: Generator G creates samples; Discriminator D classifies real vs. fake
  - Training objective: min_G max_D [log D(x) + log(1 - D(G(z)))]
  - Applications: image synthesis (StyleGAN), super-resolution, data augmentation
  - Challenge: mode collapse, training instability
- **VAEs (2013)**: Encoder maps input to latent distribution; decoder reconstructs
  - Loss = reconstruction error + KL divergence from prior
  - Produces smoother but blurrier outputs than GANs

## Era 4: The Transformer (2017)

- **Self-attention**: Each token computes weighted attention over all other tokens
  - Attention(Q, K, V) = softmax(QK^T / sqrt(d_k)) V
- **Parallelization**: Unlike RNNs, all positions processed simultaneously
- **Positional encoding**: Sine/cosine functions encode token order
- **Scaling law**: Performance improves predictably with more parameters and data (Kaplan et al., 2020)

### Key milestones:
1. **GPT-1 (2018)**: 117M params, proved generative pre-training works
2. **BERT (2018)**: 340M params, bidirectional encoder, dominated NLU benchmarks
3. **GPT-2 (2019)**: 1.5B params, withheld due to misuse concerns
4. **T5 (2019)**: Text-to-text framework, unified all NLP tasks
5. **GPT-3 (2020)**: 175B params, demonstrated emergent few-shot learning

## Era 5: Foundation Models

- **Definition (Bommasani et al., 2021)**: Models trained on broad data at scale that can be adapted to a wide range of downstream tasks
- **Three defining properties**:
  1. **Scale**: Billions of parameters, terabytes of training data
  2. **Generality**: Pre-trained on diverse, general-purpose data (not task-specific)
  3. **Adaptability**: Fine-tuning, prompting, RLHF, retrieval-augmented generation

### Modality expansion:
- **Text**: GPT-4, Claude, Llama, Mistral
- **Image**: DALL-E 3, Stable Diffusion, Midjourney
- **Audio**: Whisper (speech-to-text), MusicLM
- **Video**: Sora, Runway Gen-3
- **Multimodal**: Gemini, GPT-4V (text + image + audio)
- **Code**: Codex, StarCoder, GitHub Copilot

## Key Recurring Pattern

Each era reduces human-specified structure and increases learned structure:

```
Rules (100% human)  -->  Statistics (features human, weights learned)
  -->  Deep Learning (architecture human, features+weights learned)
    -->  Foundation Models (objective human, everything else learned)
```

## Code: Comparing Three Eras

```python
# Era 1: Rule-based
import re
def rule_gen(text):
    if re.match(r'translate (.*) to French', text):
        lookup = {"hello": "bonjour", "goodbye": "au revoir"}
        word = re.match(r'translate (.*) to French', text).group(1)
        return lookup.get(word, "unknown")

# Era 2: Statistical (bigram)
from collections import Counter
def bigram_gen(corpus, start, n=5):
    words = corpus.split()
    bigrams = [(words[i], words[i+1]) for i in range(len(words)-1)]
    result = [start]
    for _ in range(n):
        candidates = [b[1] for b in bigrams if b[0] == result[-1]]
        if not candidates: break
        result.append(Counter(candidates).most_common(1)[0][0])
    return ' '.join(result)

# Era 5: Foundation model
from transformers import pipeline
generator = pipeline('text-generation', model='gpt2')
result = generator("Translate hello to French:", max_length=20)
```

## Study Checklist

- [ ] Can name and date the five eras of generative AI evolution
- [ ] Can explain why self-attention replaced recurrence
- [ ] Can define "foundation model" using the three properties (scale, generality, adaptability)
- [ ] Can identify which era a given system belongs to (e.g., ELIZA = rule-based, GPT-3 = foundation model)
- [ ] Can explain the "less human specification, more learned structure" trend
