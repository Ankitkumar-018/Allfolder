# In-class Quiz: 49.49.5 — Identify major LLM families (GPT, Claude, Gemini, Llama, Mistral) and their ecosystem positioning

### Question 1

A startup wants to deploy an LLM on its own servers to avoid sending proprietary customer data to third-party APIs. They need a high-quality model with permissive licensing that allows commercial use and modification. Which LLM family best fits their requirements, and why?

A) GPT-4 (OpenAI), because it is the highest-performing model and OpenAI allows customers to download and self-host the weights.

B) Llama (Meta), because it is released as an open-weight model with a license that permits commercial use, allowing the startup to host and fine-tune the model on their own infrastructure without sending data externally.

C) Gemini (Google), because Google Cloud offers the lowest hosting costs and allows weight downloads for all Gemini variants.

D) Claude (Anthropic), because Anthropic's focus on safety means the model is inherently more suitable for handling proprietary data.

**Answer:** B

**Explanation:** Meta's Llama family is released as open-weight models, meaning the trained parameters are publicly available for download. The Llama license permits commercial use (with conditions based on monthly active users), allowing organizations to deploy the model on-premises. This directly addresses the startup's requirement of keeping proprietary data off third-party servers. GPT-4 (A) and Claude (D) are only available through their respective APIs -- the weights are not publicly released. Gemini (C) has some open variants (Gemma) but the flagship Gemini models are API-only, and the claim about weight downloads for all variants is false.

---

### Question 2

Which of the following correctly characterizes the primary differentiating strategy of each LLM family?

A) GPT (OpenAI) prioritizes open-source community building; Claude (Anthropic) focuses on maximum parameter count; Gemini (Google) emphasizes low cost; Llama (Meta) targets API-only enterprise sales; Mistral focuses on safety research.

B) GPT (OpenAI) pioneered large-scale commercial LLMs with a broad API ecosystem and developer tools; Claude (Anthropic) emphasizes safety research and Constitutional AI with long-context capabilities; Gemini (Google) leverages deep integration with Google's infrastructure and native multimodal capabilities; Llama (Meta) drives open-weight democratization; Mistral positions as a European alternative with efficient, compact architectures.

C) All five families are essentially identical in capability and strategy, differing only in their pricing models and geographic headquarters.

D) GPT (OpenAI) is exclusively for text; Claude (Anthropic) is exclusively for code; Gemini (Google) is exclusively for images; Llama (Meta) is exclusively for translation; Mistral is exclusively for summarization.

**Answer:** B

**Explanation:** Each LLM family has carved out a distinct ecosystem position. OpenAI's GPT series pioneered the commercial LLM market and maintains a broad developer ecosystem (ChatGPT, API, plugins). Anthropic's Claude emphasizes AI safety through Constitutional AI and offers industry-leading context windows. Google's Gemini is natively multimodal and deeply integrated with Google Cloud, Search, and Workspace. Meta's Llama models democratize access through open weights, enabling the research community and companies to build on top of them. Mistral, a French AI company, produces efficient open-source models that perform competitively despite smaller parameter counts, representing European AI efforts in the LLM landscape.

---

### Question 3

An enterprise is evaluating LLMs and creates a comparison matrix. Which of the following statements about model access and licensing is INCORRECT?

A) Mistral releases several of its models under the Apache 2.0 license, which is one of the most permissive open-source licenses and places minimal restrictions on commercial use.

B) OpenAI's GPT-4 weights are publicly available for download, and anyone can fine-tune and redistribute the model without restrictions.

C) Anthropic's Claude models are accessible through an API and through partnerships with cloud providers like Amazon Web Services (Bedrock), but the model weights are not publicly released.

D) Meta's Llama models are open-weight, meaning the trained parameters are downloadable, but "open-weight" is distinct from "open-source" because the training data and full training pipeline are not released.

**Answer:** B

**Explanation:** Statement B is incorrect. OpenAI has never publicly released the weights for GPT-4 or any model in the GPT series since GPT-2. GPT-4 is a closed-weight, proprietary model accessible only through OpenAI's API. All other statements are accurate: Mistral does use Apache 2.0 for several models (A); Claude is API-only with cloud provider partnerships (C); and the distinction between "open-weight" and "open-source" in (D) is an important nuance -- Meta releases the model weights but not the training data, training code, or data processing pipeline, which is why "open-weight" is more precise than "open-source."
