# Pre Read: 49.48.11 — Evaluate limitations of LLMs including reasoning gaps, bias, and context constraints

In March 2023, GPT-4 was released and immediately passed the bar exam, scored in the 90th percentile on the SAT, and demonstrated impressive performance across dozens of academic benchmarks. Headlines declared that artificial general intelligence was near. Yet that same model could not reliably tell you how many r's are in "strawberry," would sometimes claim that 7 is larger than 9 billion, and could produce text that reinforced harmful stereotypes about race, gender, and religion.

This contrast reveals something fundamental: LLMs have specific, well-characterized limitations that persist even as models grow larger and more capable. These limitations are not random bugs -- they are structural consequences of how the models are built, trained, and deployed. Understanding them is essential for responsible use.

## Reasoning Gaps

LLMs produce text that often *looks like* reasoning but operates through fundamentally different mechanisms than human logical thought. They excel at tasks where the reasoning pattern is well-represented in training data (standard math word problems, common logical arguments) but fail on novel reasoning challenges that require genuine step-by-step deduction. Multi-step planning, counterfactual reasoning ("What would have happened if..."), and tasks requiring working memory beyond what fits in the attention window all expose significant gaps.

A well-known example: LLMs struggle with puzzles that have simple solutions but unusual structure. "I have a rooster. I put it on top of a sloped roof. Which way does the egg roll?" Many models will analyze wind direction and roof angle instead of recognizing that roosters do not lay eggs. The model pattern-matches on "egg + roof + slope" rather than reasoning about biological facts.

## Bias and Fairness

LLMs absorb the biases present in their training data. The internet is not a neutral record of human knowledge -- it overrepresents certain perspectives, languages, cultures, and demographics while underrepresenting others. Consequently, LLMs can:

- Associate certain professions with specific genders (e.g., "nurse" with female, "engineer" with male)
- Produce more detailed and accurate responses about Western history than about African or Asian history
- Generate text that perpetuates stereotypes about racial, ethnic, or religious groups
- Show performance differences across languages (English is far better represented than most other languages)

These biases are not opinions the model holds -- the model has no opinions. They are statistical patterns in the training data that the model faithfully reproduces. Addressing bias requires deliberate interventions: curated training data, bias evaluation benchmarks, and post-training alignment.

## Context Constraints

Every LLM has a finite context window -- the maximum number of tokens it can process at once. While context windows have grown dramatically (from 2K tokens in GPT-2 to over 1M tokens in some recent models), even large windows create constraints. The model's ability to accurately retrieve and reason about information degrades as context length increases. Research has shown a "lost in the middle" effect: information placed in the middle of a long context is less likely to be correctly used than information at the beginning or end.

Additionally, LLMs have no persistent memory across conversations (unless explicitly engineered). Each conversation starts from a blank slate, and the model has no way to learn from past interactions or update its knowledge based on corrections.

These three categories of limitations -- reasoning gaps, bias, and context constraints -- define the boundaries of what LLMs can responsibly be used for today and where human oversight remains essential.
