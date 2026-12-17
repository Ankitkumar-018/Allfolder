# Lecture Script: 49.49.4 — Compare open-source and proprietary LLM ecosystems

## Why

One of the most consequential decisions an AI team makes is whether to build on open-source or proprietary LLMs. This is not merely a technical choice — it determines data privacy posture, vendor lock-in risk, cost trajectory, deployment flexibility, and even regulatory compliance. Getting it wrong can cost millions of dollars and months of engineering time.

Consider two real scenarios. A European fintech startup initially built its customer service automation on GPT-4 via the OpenAI API. Six months later, GDPR regulators questioned whether sending customer financial data to a US-based API constituted adequate data protection. The company had to re-architect around a self-hosted Llama model, essentially starting over. Conversely, a small marketing agency tried to self-host Llama 2 70B for content generation, spent three months on infrastructure, and discovered that the quality gap versus GPT-4 required extensive prompt engineering and fine-tuning that exceeded their expertise. They switched to the OpenAI API and shipped their product in two weeks.

Neither approach is universally better. The skill is knowing which is right for a given context, and this requires understanding the tradeoffs systematically.

## What

**Proprietary LLMs** are models where the weights, training data, and architecture details are controlled by a single company. Users access them through APIs. Key examples:

- **OpenAI GPT-4 / GPT-4o**: Highest benchmark scores on many tasks. API-only access. Pricing per token. No weight access.
- **Anthropic Claude 3.5**: Strong reasoning, 200K context window, emphasis on safety. API-only.
- **Google Gemini 1.5**: 1M+ token context window, multimodal. Integrated with Google Cloud.

**Open-source (or open-weight) LLMs** provide downloadable model weights that can be run locally. Key examples:

- **Meta Llama 3 (8B, 70B, 405B)**: Permissive license for most commercial use. State-of-the-art open model.
- **Mistral (7B, 8x7B Mixtral, Large)**: European company; strong efficiency. Apache 2.0 license for smaller models.
- **Google Gemma (2B, 7B, 27B)**: Lightweight models derived from Gemini research.
- **Qwen, DeepSeek, Yi**: Chinese open-source models competitive at various scales.

**Key distinction**: "Open-source" in the LLM world often means "open-weight" — the trained model weights are available, but the training data and full training recipe may not be disclosed. True open-source (weights + data + code + training recipe) is rarer; examples include OLMo from AI2 and Pythia from EleutherAI.

**Comparison framework:**

| Dimension | Proprietary (API) | Open-Source (Self-Hosted) |
|-----------|-------------------|--------------------------|
| **Quality (frontier)** | Highest (GPT-4, Claude 3.5) | Close but usually 6-12 months behind |
| **Cost structure** | Per-token; scales linearly with usage | Fixed infrastructure; amortizes with volume |
| **Data privacy** | Data sent to third party | Data stays on your infrastructure |
| **Customization** | Prompt engineering, some fine-tuning | Full fine-tuning, LoRA, architecture changes |
| **Deployment speed** | Hours (API key) | Weeks-months (infra setup) |
| **Vendor lock-in** | High | Low |
| **Compliance** | Depends on provider's certifications | Full control over compliance |
| **Maintenance** | Provider handles updates | Your team handles everything |

**The cost crossover point** is critical. API pricing (e.g., $10-30 per million output tokens for GPT-4) is cheap at low volume but expensive at high volume. Self-hosting a Llama 70B model on an 8xA100 server costs roughly $15,000-25,000/month, which breaks even with API costs at approximately 50-100 million tokens per month. Below that volume, APIs are cheaper. Above it, self-hosting wins.

## How

Let us demonstrate both approaches for the same task — sentiment analysis of customer reviews.

**Proprietary approach (OpenAI API):**

```python
from openai import OpenAI
client = OpenAI()  # Uses OPENAI_API_KEY env variable

def analyze_sentiment_api(review: str) -> str:
    response = client.chat.completions.create(
        model="gpt-4",
        messages=[{
            "role": "system",
            "content": "Classify the sentiment as POSITIVE, NEGATIVE, or NEUTRAL. "
                       "Respond with only the label."
        }, {
            "role": "user",
            "content": review
        }],
        temperature=0,
        max_tokens=10
    )
    return response.choices[0].message.content.strip()

# Cost: ~$0.001 per review (GPT-4 pricing)
# Deployment time: 5 minutes
# Data: Sent to OpenAI servers
```

**Open-source approach (Llama 3 self-hosted):**

```python
from transformers import AutoTokenizer, AutoModelForCausalLM
import torch

model_name = "meta-llama/Meta-Llama-3-8B-Instruct"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(
    model_name, torch_dtype=torch.float16, device_map="auto"
)

def analyze_sentiment_local(review: str) -> str:
    prompt = (f"<|begin_of_text|><|start_header_id|>system<|end_header_id|>\n"
              f"Classify the sentiment as POSITIVE, NEGATIVE, or NEUTRAL. "
              f"Respond with only the label.<|eot_id|>"
              f"<|start_header_id|>user<|end_header_id|>\n{review}<|eot_id|>"
              f"<|start_header_id|>assistant<|end_header_id|>\n")
    inputs = tokenizer(prompt, return_tensors="pt").to("cuda")
    outputs = model.generate(**inputs, max_new_tokens=10, temperature=0.01)
    return tokenizer.decode(outputs[0][inputs.input_ids.shape[1]:],
                          skip_special_tokens=True).strip()

# Cost: ~$0.0001 per review (amortized GPU cost)
# Deployment time: Days-weeks (GPU provisioning, serving infra)
# Data: Never leaves your infrastructure
```

**Decision framework for students:**

1. **Start with APIs** if you are prototyping, have low volume (<1M tokens/day), need frontier quality, or lack GPU infrastructure expertise.
2. **Move to open-source** when you hit cost ceilings, need data sovereignty, require deep customization (domain fine-tuning), or face regulatory constraints.
3. **Hybrid approach**: Many production systems use APIs for complex reasoning tasks and self-hosted models for high-volume, simpler tasks (classification, extraction, summarization).

The proprietary vs. open-source decision is not permanent — it is a spectrum, and the optimal point shifts as your volume, requirements, and team capabilities evolve.
