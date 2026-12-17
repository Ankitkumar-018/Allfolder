# Lecture Notes: 49.49.6 — Evaluate model selection criteria including cost, latency, context length, and deployment constraints

<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772461089001-6f4b7e9c646d.png" alt="LO-22.3.6.png" />

## The Four Selection Dimensions

Model selection is a constraint satisfaction problem, not a "pick the best benchmark score" problem. Four dimensions determine viability.

## Dimension 1: Cost

### API Pricing (per million tokens, approximate 2025 rates)

| Model | Input Cost | Output Cost | Best For |
|---|---|---|---|
| GPT-4o | $2.50 | $10.00 | High-quality general tasks |
| GPT-4o-mini | $0.15 | $0.60 | High-volume simple tasks |
| Claude 3.5 Sonnet | $3.00 | $15.00 | Long-context analysis |
| Claude 3.5 Haiku | $0.25 | $1.25 | Fast, cheap tasks |
| Gemini 1.5 Flash | $0.075 | $0.30 | Ultra-cheap high-volume |
| Gemini 1.5 Pro | $1.25 | $5.00 | Long-context multimodal |

### Self-Hosted Cost (monthly cloud infrastructure)

| Setup | GPUs | Monthly Cost | Models Supported |
|---|---|---|---|
| 1x A100 80GB | 1 | ~$2,500 | Llama 3 8B, Mistral 7B |
| 2x A100 80GB | 2 | ~$5,000 | Llama 3 70B (quantized) |
| 4x A100 80GB | 4 | ~$10,000 | Llama 3 70B (full precision) |
| 8x A100 80GB | 8 | ~$20,000 | Llama 3 405B (quantized) |

### Cost Crossover Formula

```
Monthly API cost = daily_tokens x 30 x price_per_token
Monthly self-host cost = GPU_count x hourly_rate x 24 x 30

Self-hosting wins when: API_cost > self_host_cost
```

- **Rule of thumb**: Self-hosting breaks even at ~30-100M tokens/day for output-heavy workloads

### Cost Optimization: Model Tiering

```
User Query → Complexity Router (tiny classifier)
  ├── Simple (70% of queries) → GPT-4o-mini ($0.60/M output)
  └── Complex (30% of queries) → GPT-4o ($10.00/M output)

Effective blended cost: 0.7 x $0.60 + 0.3 x $10.00 = $3.42/M output
Savings vs. all GPT-4o: 66% cost reduction
```

## Dimension 2: Latency

### Key Metrics

- **Time to First Token (TTFT)**: Delay before first token appears. Critical for interactive UX.
  - Fast: <300ms (small models, warm cache)
  - Acceptable: 300ms-2s (frontier models, typical API)
  - Slow: >2s (large models, cold start, long context)
- **Tokens Per Second (TPS)**: Generation speed after first token
  - 7B model: 80-120 TPS on single GPU
  - 70B model: 20-50 TPS on 4 GPUs
  - API models: 30-80 TPS typical

### Latency Reduction Techniques

| Technique | Speedup | Quality Impact |
|---|---|---|
| INT8 quantization | 1.5-2x | Minimal (<1%) |
| INT4 quantization | 2-4x | Small (1-3%) |
| Speculative decoding | 1.5-3x | None (exact match) |
| Flash Attention | 2-4x on long contexts | None |
| KV-cache | Variable | None |
| Streaming | Perceived latency reduction | None |

### Latency Budget Calculation

```
Total response time = TTFT + (output_tokens / TPS)

Example: 200-token response with TTFT=500ms, 40 TPS:
Total = 500ms + (200/40 x 1000)ms = 500ms + 5000ms = 5.5 seconds
```

## Dimension 3: Context Length

### Context Length Requirements by Use Case

| Use Case | Tokens Needed | Recommended Models |
|---|---|---|
| Chatbot (single turn) | 1K-4K | Any model |
| Multi-turn conversation | 4K-16K | Any modern model |
| Document summarization | 10K-50K | Most frontier models |
| Legal contract analysis | 50K-200K | Claude, Gemini, GPT-4 Turbo |
| Codebase analysis | 100K-500K | Gemini 1.5 Pro |
| Multi-document analysis | 200K-1M+ | Gemini 1.5 Pro only |

### Token Estimation Rules

- English text: ~1.3 tokens per word, ~400 words per page
- Code: ~2-3 tokens per line, ~30 lines per screen
- 1 page of text = ~520 tokens
- 100-page document = ~52,000 tokens

### Long Context vs. RAG Tradeoff

| Dimension | Long Context | RAG (Retrieval-Augmented Generation) |
|---|---|---|
| Accuracy on cross-references | Better (sees full document) | Worse (may miss distant references) |
| Cost | Higher (all tokens in context) | Lower (only relevant chunks) |
| Latency | Higher (quadratic attention) | Lower (small context per query) |
| Implementation complexity | Simple (send full document) | Complex (embedding, indexing, retrieval) |
| Works with structured data | Yes | Sometimes |

## Dimension 4: Deployment Constraints

### Decision Tree

```
Can data leave your infrastructure?
  NO → Must self-host
    ├── Have GPU infrastructure? → Llama 3, Mistral, Gemma
    └── No GPUs? → Cloud GPU rental in approved region
  YES → API-based options available
    ├── Need specific cloud? → Check provider partnerships
    ├── Need on-device? → Gemini Nano, Phi-3, quantized small models
    └── General cloud OK? → All API providers viable
```

### Deployment Pattern Comparison

| Pattern | Data Privacy | Latency | Cost | Maintenance |
|---|---|---|---|---|
| Cloud API | Low (third-party) | Medium | Pay-per-use | Zero |
| Self-hosted cloud | High | Low-medium | Fixed | High |
| On-premises | Highest | Lowest | Capital expense | Highest |
| Edge/mobile | Highest | Lowest | Hardware cost | Medium |
| Hybrid (API + local) | Mixed | Variable | Optimized | Medium |

## Model Selection Checklist

1. **Identify hard constraints** (deployment, compliance, context length)
2. **Eliminate non-viable models** based on hard constraints
3. **Estimate cost** at projected volume for remaining candidates
4. **Check latency** against UX requirements
5. **Evaluate quality** on your specific task (not generic benchmarks)
6. **Plan for scaling** — will the choice still work at 10x volume?
7. **Consider hybrid** — can you tier models for cost optimization?

## Key Formulas

```python
# Monthly API cost
monthly_cost = (input_tokens_per_day * 30 * input_price_per_M / 1e6) + \
               (output_tokens_per_day * 30 * output_price_per_M / 1e6)

# Response latency
latency_seconds = ttft_seconds + (output_tokens / tokens_per_second)

# Context utilization
context_utilization = (input_tokens + output_tokens) / max_context_length
# Keep below 80% for safety margin
```
