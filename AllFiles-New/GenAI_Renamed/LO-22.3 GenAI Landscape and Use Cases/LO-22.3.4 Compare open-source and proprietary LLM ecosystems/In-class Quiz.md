# In-class Quiz: 49.49.4 — Compare open-source and proprietary LLM ecosystems

### Question 1

A financial services company processes millions of customer documents daily and is subject to strict regulatory requirements that prohibit sending customer data to third-party servers. Which LLM deployment strategy is most appropriate?

A) Use GPT-4 via OpenAI's API with a data processing agreement and encryption in transit.

B) Deploy an open-weight model like Llama 3 on the company's own infrastructure, keeping all data within the corporate network.

C) Use a smaller proprietary model like GPT-3.5 Turbo, since its lower cost offsets the compliance risk.

D) Avoid using LLMs entirely, since no current model can satisfy financial regulatory requirements.

**Answer:** B

**Explanation:** When regulatory requirements prohibit sending customer data to third-party servers, self-hosting an open-weight model is the appropriate strategy. Deploying Llama 3 (or similar open-weight models) on the company's own infrastructure ensures that no customer data leaves the corporate network, satisfying data sovereignty requirements. Option A still sends data to OpenAI's servers, regardless of encryption or contractual agreements. Option C has the same third-party data transmission issue. Option D is overly conservative; open-weight models make LLM deployment fully compatible with data residency requirements.

---

### Question 2

Which of the following is a key distinction between "open-source" and "open-weight" in the context of LLMs?

A) There is no meaningful difference; both terms describe models whose weights are publicly available for download.

B) Open-source models release weights, training code, data, and the full training recipe, while open-weight models release only the trained model weights without full training reproducibility.

C) Open-weight models are free to use, while open-source models require licensing fees.

D) Open-source refers to models with fewer than 10 billion parameters, while open-weight refers to larger models.

**Answer:** B

**Explanation:** The distinction is about the completeness of what is released. True open-source models (like AI2's OLMo) release everything needed to reproduce the model: weights, training code, dataset descriptions, and the full training recipe. Most popular "open" models (Llama, Mistral, Falcon) are more precisely described as open-weight: they release the trained model weights for download and use, but the training data, preprocessing pipelines, and exact training procedures remain proprietary. This distinction matters because open-weight models can be used and fine-tuned but cannot be fully reproduced or audited at the training level.

---

### Question 3

A startup is building a customer support chatbot and needs to decide between using Claude via API and self-hosting Mistral 7B. The startup has two engineers, processes 50,000 messages per month, and has no GPU infrastructure. Which factor most strongly favors the proprietary API approach in this scenario?

A) Claude has a larger context window than Mistral 7B.

B) The startup lacks the MLOps expertise and GPU infrastructure required to self-host, and at 50,000 messages per month, API costs are manageable.

C) Proprietary models always produce higher-quality outputs than open-weight models regardless of the task.

D) Open-weight models cannot be used for commercial applications due to licensing restrictions.

**Answer:** B

**Explanation:** The decisive factors are operational capability and scale. Self-hosting requires GPU procurement (or cloud GPU rental), model serving infrastructure (vLLM, TGI), monitoring, scaling, and ongoing maintenance, all of which demand MLOps expertise the two-person startup lacks. At 50,000 messages per month, API costs are modest (likely under $500/month), making the per-token pricing model economically reasonable. If the startup scaled to millions of messages, the cost calculus would shift toward self-hosting. Option A is a secondary consideration. Option C is incorrect; open-weight models can match proprietary quality for many tasks. Option D is incorrect; models like Mistral 7B use the Apache 2.0 license, which explicitly permits commercial use.
