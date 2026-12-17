# Lecture Script: 49.49.6 — Evaluate model selection criteria including cost, latency, context length, and deployment constraints

## Why

Here is a scenario that plays out at companies every week. A team builds a demo using GPT-4 — the most capable model — and it works beautifully. The demo impresses leadership, who approves production deployment. Then reality hits: GPT-4 costs $30 per million output tokens, the application generates 50 million tokens per day, and the monthly bill is $45,000. The response latency is 3-5 seconds per query, but the product requires sub-second responses for user experience. And legal discovers that customer data is being sent to an external API in violation of the company's data processing agreement.

Every one of these problems was avoidable with proper model selection criteria applied before building the demo. The goal of this lecture is to provide a systematic framework for evaluating models across four dimensions — cost, latency, context length, and deployment constraints — so that the model chosen for the demo is also viable for production.

## What

### Criterion 1: Cost

LLM costs follow two fundamentally different models:

**Per-token pricing (API models):**
- Cost = (input_tokens x input_price) + (output_tokens x output_price)
- GPT-4o: $2.50 / $10.00 per million input/output tokens
- GPT-4o-mini: $0.15 / $0.60 per million input/output tokens
- Claude 3.5 Sonnet: $3.00 / $15.00 per million input/output tokens
- Gemini 1.5 Flash: $0.075 / $0.30 per million input/output tokens

**Fixed infrastructure (self-hosted):**
- 1x A100 80GB GPU: ~$2-3/hour cloud, ~$15,000 purchase
- Llama 3 8B: runs on 1 GPU, ~$2,000/month cloud
- Llama 3 70B: requires 2-4 GPUs, ~$8,000-15,000/month cloud

**Cost crossover calculation:** If your application processes N tokens/month, compare: N x API_price vs. monthly_infrastructure_cost. For GPT-4o output pricing, the crossover with a self-hosted Llama 70B setup (~$12,000/month) occurs at approximately 1.2 billion output tokens/month (about 40 million tokens/day).

### Criterion 2: Latency

Two metrics matter:

**Time to First Token (TTFT):** How long before the first token appears. Critical for streaming chat interfaces. Ranges from 100ms (small models, optimized serving) to 2-5 seconds (large models, cold start).

**Generation throughput (tokens/second):** How fast subsequent tokens arrive. Depends on model size, hardware, batch size, and quantization:
- 7B model, 1 GPU, FP16: ~80-120 tok/s
- 70B model, 4 GPUs, FP16: ~30-50 tok/s
- 70B model, 1 GPU, 4-bit quantized: ~15-25 tok/s

**Latency optimization techniques:**
- **Quantization**: Reduce precision from FP16 to INT8 or INT4 (1.5-4x speedup, 1-5% quality loss)
- **Speculative decoding**: Use a small draft model to propose tokens, large model to verify (1.5-3x speedup)
- **KV-cache optimization**: Reuse key-value computations across tokens (reduces redundant computation)
- **Batching**: Process multiple requests simultaneously (improves throughput, slightly increases per-request latency)

### Criterion 3: Context Length

Context length determines what is possible in a single model call:

| Context Needed | Use Case | Minimum Model Requirement |
|---|---|---|
| 1K-4K tokens | Simple Q&A, classification | Any model |
| 8K-32K tokens | Multi-turn conversations, short documents | Most modern models |
| 32K-128K tokens | Long documents, codebases | GPT-4 Turbo, Llama 3, Claude |
| 128K-200K tokens | Book-length analysis | Claude 3.5 |
| 200K-1M+ tokens | Multiple books, video transcripts | Gemini 1.5 Pro |

**The context-cost tradeoff:** Longer contexts increase cost linearly (more input tokens) and increase latency quadratically in standard attention (though optimizations like Flash Attention reduce this). A 100K-token input is not just 25x more expensive than a 4K-token input — it may also be 5-10x slower.

**Alternative to long context: RAG.** Retrieval-Augmented Generation retrieves only the relevant chunks from a large document store, keeping the context window small. RAG trades context length for retrieval quality — it is cheaper and faster but may miss information that is only apparent when reading the full document.

### Criterion 4: Deployment Constraints

| Constraint | Implication | Model Options |
|---|---|---|
| Data privacy (GDPR, HIPAA) | No external API calls with PII | Self-hosted: Llama, Mistral, Gemma |
| Air-gapped environment | No internet access | Self-hosted on local hardware |
| Mobile/edge | Limited memory and compute | Gemini Nano, Phi-3, Llama 3 8B quantized |
| Multi-cloud | Avoid single-cloud dependency | Open-weight models via any cloud |
| Low-bandwidth regions | Minimize data transfer | On-device or local models |

## How

Here is a practical model selection workflow implemented as a decision function:

```python
def select_model(
    task_complexity: str,     # "simple", "moderate", "complex"
    daily_token_volume: int,  # total tokens per day
    max_latency_ms: int,      # maximum acceptable latency
    context_needed: int,      # tokens of context required
    data_sensitivity: str,    # "public", "internal", "regulated"
    deployment: str           # "cloud_api", "self_hosted", "edge"
) -> str:

    # Constraint 1: Deployment eliminates options
    if data_sensitivity == "regulated" or deployment == "self_hosted":
        candidates = ["llama3-70b", "llama3-8b", "mistral-7b", "mixtral-8x7b"]
    elif deployment == "edge":
        candidates = ["gemini-nano", "llama3-8b-q4", "phi-3-mini"]
    else:
        candidates = ["gpt-4o", "gpt-4o-mini", "claude-3.5-sonnet",
                      "gemini-1.5-pro", "gemini-1.5-flash"]

    # Constraint 2: Context length filters
    if context_needed > 200_000:
        candidates = [m for m in candidates if m in ["gemini-1.5-pro"]]
    elif context_needed > 128_000:
        candidates = [m for m in candidates if m in
                     ["claude-3.5-sonnet", "gemini-1.5-pro"]]

    # Constraint 3: Latency filters
    if max_latency_ms < 500:
        # Remove large/slow models
        candidates = [m for m in candidates
                     if "70b" not in m and "4o" not in m.replace("mini","")]

    # Constraint 4: Cost optimization
    monthly_cost_api = daily_token_volume * 30 * 10 / 1_000_000  # rough GPT-4o cost
    if monthly_cost_api > 10_000 and "llama3-70b" in candidates:
        return "llama3-70b"  # Self-host to save money

    # Constraint 5: Quality matching
    if task_complexity == "simple":
        preferred = ["gpt-4o-mini", "gemini-1.5-flash", "llama3-8b", "mistral-7b"]
    else:
        preferred = ["gpt-4o", "claude-3.5-sonnet", "gemini-1.5-pro", "llama3-70b"]

    for model in preferred:
        if model in candidates:
            return model

    return candidates[0] if candidates else "no_suitable_model"

# Example usage
model = select_model(
    task_complexity="complex",
    daily_token_volume=1_000_000,
    max_latency_ms=5000,
    context_needed=50_000,
    data_sensitivity="regulated",
    deployment="self_hosted"
)
print(f"Recommended model: {model}")  # Output: llama3-70b
```

**Key takeaway:** Model selection is constraint satisfaction, not capability maximization. Start with the hardest constraints (deployment, compliance), eliminate non-viable options, then optimize for cost and quality within the remaining candidates. This systematic approach prevents the common mistake of choosing the "best" model only to discover it cannot be deployed in the target environment.
