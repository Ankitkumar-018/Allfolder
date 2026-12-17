# Lecture Notes: 49.49.2 — Define foundation models and their role in the AI ecosystem

## Definition

A **foundation model** (Bommasani et al., 2021) is an AI model that satisfies three criteria:
1. **Scale**: Billions of parameters, trained on terabytes of data
2. **Generality**: Pre-trained on broad, diverse, general-purpose data
3. **Adaptability**: Designed to be specialized for many downstream tasks

The analogy: Foundation models are to AI applications what operating systems are to software. Windows does not solve any specific business problem, but it provides the platform on which all business software runs.

## Pre-training Objectives

| Objective | Description | Model Family | Modality |
|-----------|-------------|-------------|----------|
| Autoregressive LM | Predict next token | GPT, Llama, Claude | Text |
| Masked LM | Predict masked tokens | BERT, RoBERTa | Text |
| Denoising | Reconstruct corrupted input | T5, UL2 | Text |
| Contrastive | Match paired modalities | CLIP, SigLIP | Image+Text |
| Diffusion | Reverse noise process | Stable Diffusion, DALL-E | Image |
| Autoregressive (multimodal) | Predict next token across modalities | Gemini, GPT-4V | Text+Image+Audio |

## Ecosystem Stack (5 Layers)

### Layer 1: Data
- **Web crawls**: Common Crawl (~250 billion pages)
- **Curated datasets**: The Pile (825 GB), RedPajama (1.2 trillion tokens)
- **Specialized**: StarCoder (code), PubMed (biomedical), mC4 (multilingual)
- Key challenges: quality filtering, deduplication, copyright, bias

### Layer 2: Compute
- Training GPT-4 estimated at $100M+ in compute costs
- Hardware: NVIDIA H100/A100 GPUs, Google TPU v4/v5, custom ASICs (AWS Trainium)
- Distributed training: model parallelism, data parallelism, pipeline parallelism

### Layer 3: Model Providers
- **Proprietary**: OpenAI (GPT-4), Anthropic (Claude), Google (Gemini)
- **Open-weight**: Meta (Llama), Mistral, Alibaba (Qwen), DeepSeek
- **Open-source**: EleutherAI (Pythia), Stability AI, BLOOM

### Layer 4: Tooling
- **Serving**: vLLM, TGI, Ollama, TensorRT-LLM
- **Adaptation**: Hugging Face PEFT, LoRA, QLoRA
- **Orchestration**: LangChain, LlamaIndex, Semantic Kernel
- **Vector stores**: Pinecone, Weaviate, Chroma, pgvector
- **Evaluation**: HELM, lm-eval-harness, MMLU

### Layer 5: Applications
- **Code**: GitHub Copilot, Cursor, Replit
- **Enterprise**: Salesforce Einstein, Microsoft 365 Copilot
- **Legal**: Harvey, CoCounsel
- **Healthcare**: Google Med-PaLM, Hippocratic AI
- **Search**: Perplexity, Google SGE

## Adaptation Mechanisms

### Prompting (No Training Required)
```python
# Zero-shot
prompt = "Translate to French: Hello, how are you?"

# Few-shot
prompt = """Translate to French:
Hello -> Bonjour
Goodbye -> Au revoir
Thank you -> """
```

### Fine-Tuning (Task-Specific Training)
- **Full fine-tuning**: Update all parameters (expensive, risk of catastrophic forgetting)
- **LoRA**: Inject small trainable matrices into frozen layers
  - Original: W (frozen) -> Output
  - LoRA: W (frozen) + A*B (trainable, rank r) -> Output
  - Reduces trainable params by 99%+

```python
from peft import LoraConfig, get_peft_model

config = LoraConfig(r=16, lora_alpha=32, target_modules=["q_proj", "v_proj"])
model = get_peft_model(base_model, config)
# Only 0.1% of parameters are trainable
```

### RLHF (Alignment)
1. Supervised fine-tuning on demonstration data
2. Train a reward model on human preference comparisons
3. Optimize policy using PPO against the reward model

### RAG (External Knowledge)
1. Index documents into a vector database
2. At query time, retrieve top-k relevant documents
3. Concatenate retrieved context with the user query
4. Foundation model generates answer grounded in retrieved facts

## Emergent Capabilities

Properties that appear at scale without explicit training:
- **In-context learning**: Task performance from prompt examples
- **Chain-of-thought**: Step-by-step reasoning when prompted with "Let's think step by step"
- **Instruction following**: Executing novel natural language instructions
- **Tool use**: Calling calculators, APIs, search engines when needed

## Systemic Risks

- **Homogenization**: If most applications use the same 3-4 foundation models, biases and errors propagate everywhere
- **Supply chain dependency**: API pricing changes or outages affect thousands of applications
- **Data provenance**: Training on copyrighted data creates unresolved legal liability
- **Alignment**: Foundation model misalignment scales to all downstream uses

## Key Comparisons

| Aspect | Pre-Foundation Era | Foundation Model Era |
|--------|-------------------|---------------------|
| Model per task | One per task | One for many tasks |
| Data requirement | Large labeled datasets per task | Small adaptation data |
| Development time | Months | Days to weeks |
| Cost to build | $50K-500K per model | $5K-50K to adapt |
| Expertise needed | ML engineers | Prompt engineers + ML engineers |
| Risk profile | Isolated failures | Correlated failures |

## Study Checklist

- [ ] Can define foundation model using three properties
- [ ] Can name the five ecosystem layers and give examples of each
- [ ] Can explain four adaptation mechanisms (prompting, fine-tuning, RLHF, RAG)
- [ ] Can describe at least two emergent capabilities
- [ ] Can identify systemic risks of foundation model centralization
