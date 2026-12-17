# In-class Quiz: 49.49.6 — Evaluate model selection criteria including cost, latency, context length, and deployment constraints

### Question 1

A healthcare company needs an LLM-powered system that summarizes patient records containing protected health information (PHI) subject to HIPAA regulations. The system must respond within 2 seconds, process documents up to 50,000 tokens, and stay within a $500/month inference budget. Which combination of selection criteria should dominate their decision, and which deployment option best satisfies all constraints?

A) Cost should dominate; they should use the cheapest API provider regardless of other factors, since $500/month is a tight budget.

B) Latency should dominate; they should use the fastest model regardless of where the data is processed or how much it costs.

C) Data privacy and regulatory compliance must be the primary constraint, requiring on-premises or private-cloud deployment; within that constraint, they should select an open-weight model (e.g., Llama) deployed on local GPU infrastructure, which can meet the 50K-token context length and 2-second latency requirements while keeping all data on-site.

D) Context length should dominate; they should select whichever model supports the longest context window, since 50,000 tokens is a hard requirement that only frontier API models can meet.

**Answer:** C

**Explanation:** In healthcare applications involving PHI, regulatory compliance (HIPAA) is a non-negotiable constraint that overrides all others. Sending PHI to third-party APIs creates compliance risk, making on-premises or private-cloud deployment essential. Within that constraint, open-weight models like Llama can be deployed locally, providing full data sovereignty. Modern open-weight models support 50K+ token contexts and can achieve sub-2-second latency on appropriate GPU hardware, while the one-time hardware investment plus electricity often stays within budget compared to API costs at scale. Option A ignores regulatory requirements. Option B also ignores privacy. Option D overstates the difficulty -- many models now support well beyond 50K tokens.

---

### Question 2

A company runs 10 million LLM inference calls per month, each averaging 500 input tokens and 200 output tokens. Model A charges $10 per million input tokens and $30 per million output tokens. Model B charges $3 per million input tokens and $15 per million output tokens but scores 5% lower on internal quality benchmarks. What is the monthly cost difference, and when might Model B be the better choice despite lower benchmark scores?

A) Model A costs $110,000/month and Model B costs $45,000/month; Model B is never acceptable because quality should always take priority over cost.

B) Model A costs $350,000/month and Model B costs $180,000/month; Model B is better only if the task is non-critical.

C) Model A costs $110,000/month and Model B costs $45,000/month (saving $65,000/month); Model B may be the superior choice for tasks like classification, extraction, or summarization where a 5% benchmark gap often does not meaningfully impact production outcomes, and the $780,000 annual savings could fund prompt engineering or fine-tuning that closes the quality gap.

D) The cost difference is negligible at this scale, so the company should always choose Model A for its higher quality.

**Answer:** C

**Explanation:** The cost calculation: 10M calls at 500 input tokens = 5 billion input tokens; 10M calls at 200 output tokens = 2 billion output tokens. Model A: (5,000 million x $10/M) + (2,000 million x $30/M) = $50,000 + $60,000 = $110,000/month. Model B: (5,000 million x $3/M) + (2,000 million x $15/M) = $15,000 + $30,000 = $45,000/month. The $65,000/month difference ($780K/year) is substantial. For many production tasks, a 5% benchmark gap is within the noise of prompt optimization -- a well-prompted smaller model often matches a larger model's raw performance. The savings can fund fine-tuning, better evaluation pipelines, or human review that delivers higher end-to-end quality.

---

### Question 3

An engineering team is choosing between three deployment options for an internal code-review assistant. Their codebase contains trade secrets, they process approximately 50 million tokens of input per month, and developers need responses within 1 second.

- **Option 1:** Frontier API model -- highest quality, 200ms latency, $20/million input tokens, data leaves the network.
- **Option 2:** Mid-tier API model -- good quality, 100ms latency, $2/million input tokens, data leaves the network.
- **Option 3:** Self-hosted open-weight 70B model on 2x A100 GPUs -- good quality, 500ms latency, ~$3,000/month fixed cost, data stays on-premises.

Which option is most appropriate?

A) Option 1, because the highest quality model always produces the best code reviews, and 200ms latency is well within the requirement.

B) Option 2, because it has the lowest latency and lowest per-token cost, making it optimal on both dimensions.

C) Option 3, because trade secrets make data sovereignty the binding constraint; 500ms latency is within the 1-second requirement; and at 50M tokens/month, the $3,000 fixed cost is far cheaper than Option 1 ($1,000,000/month) and Option 2 ($100,000/month), while keeping all proprietary code on-premises.

D) All three options are equivalent because the quality differences between modern LLMs are negligible for code review tasks.

**Answer:** C

**Explanation:** This question requires evaluating multiple criteria simultaneously. The trade secret constraint makes data sovereignty critical, immediately favoring on-premises deployment. Option 3's 500ms latency satisfies the 1-second requirement. The cost analysis is decisive: Option 1 at $20/M tokens x 50M tokens = $1,000,000/month is prohibitive. Option 2 at $2/M x 50M = $100,000/month is cheaper but still sends proprietary code externally. Option 3's $3,000/month fixed cost is dramatically lower than both API options and keeps all data internal. A 70B parameter open-weight model provides sufficient quality for code review, especially when fine-tuned on internal coding standards. This illustrates how deployment constraints and cost at scale can make self-hosting the clearly dominant strategy.
