# Pre Read: 49.49.6 — Evaluate model selection criteria including cost, latency, context length, and deployment constraints

Choosing an LLM for a production application is not about picking the "best" model on a leaderboard. It is a multi-dimensional optimization problem where cost, latency, context length, quality, and deployment constraints interact in ways that make the right answer highly context-dependent. A model that is perfect for one application can be catastrophically wrong for another.

## The Four Critical Selection Dimensions

**Cost.** LLM costs come in two forms. API-based models charge per token — typically $0.15 to $30 per million tokens depending on the model tier. Self-hosted models have fixed infrastructure costs (GPU servers at $5,000-25,000/month) that amortize over usage volume. The crossover point — where self-hosting becomes cheaper than APIs — depends on usage volume. At 10,000 requests per day, APIs are usually cheaper. At 1 million requests per day, self-hosting almost always wins. Cost optimization also involves model tiering: using a cheap, fast model (GPT-4o-mini, Gemini Flash) for simple tasks and routing only complex queries to expensive frontier models.

**Latency.** Latency in LLM applications has two components: time-to-first-token (TTFT) and tokens-per-second (TPS) during generation. For chatbots, TTFT under 500ms feels responsive. For batch processing (analyzing 10,000 documents overnight), latency is irrelevant — throughput matters instead. Latency depends on model size, hardware, quantization level, and serving infrastructure. A quantized 7B model on a single GPU can generate 100+ tokens/second, while a full-precision 70B model on the same GPU might manage 10-15 tokens/second.

**Context Length.** The context window determines how much input a model can process at once. For simple chatbot conversations, 4K-8K tokens suffice. For document analysis, 100K+ tokens are necessary. For processing entire codebases or book-length documents, 200K-1M+ tokens are required. Context length is not free — processing longer contexts increases latency and cost quadratically (due to attention mechanisms), though recent architectural innovations (grouped query attention, sliding window attention) have reduced this overhead.

**Deployment Constraints.** Where can the model run? Cloud APIs require internet connectivity and send data to third parties. On-premises deployment keeps data internal but requires GPU infrastructure. Edge deployment (mobile, IoT) demands highly compressed models (1-3B parameters, quantized to 4-bit). Regulatory requirements (GDPR, HIPAA, SOC 2) may mandate specific deployment patterns regardless of other preferences.

## The Model Tiering Strategy

Production systems rarely use a single model. Instead, they implement a tiering strategy:

- **Tier 1 (Router)**: A tiny classifier or rules engine determines query complexity
- **Tier 2 (Fast/Cheap)**: Simple queries go to GPT-4o-mini, Gemini Flash, or Mistral 7B (~$0.15/M tokens, <200ms latency)
- **Tier 3 (Frontier)**: Complex queries route to GPT-4o, Claude 3.5 Sonnet, or Gemini Pro (~$10-30/M tokens, 1-5s latency)

This tiering can reduce costs by 60-80% compared to routing everything to a frontier model, with minimal quality degradation since most production queries are simple enough for a smaller model.

## Why This Matters

Engineers who select models based solely on benchmark scores will overspend, underperform on latency, or deploy architectures that violate compliance requirements. The skill of model selection — balancing cost, speed, capability, and constraints — is what separates a prototype from a production system.
