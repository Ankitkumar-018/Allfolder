# Pre Read: 49.48.8 — Classify different types of hallucinations (factual, logical, fabricated citations) and examine their root causes

In 2023, a New York attorney submitted a legal brief to federal court citing six prior cases to support his argument. The brief was well-written, the citations were properly formatted, and the legal reasoning seemed sound. There was one problem: none of the cases existed. The attorney had used ChatGPT to draft the brief, and the model had fabricated case names, docket numbers, and judicial opinions out of thin air. The attorney was sanctioned, and the incident became a landmark example of LLM hallucination in a high-stakes professional context.

This was not a rare failure mode. LLM hallucination -- generating content that is fluent and confident but factually wrong, logically inconsistent, or entirely fabricated -- is one of the most critical challenges in deploying these systems. Understanding the different types of hallucinations and their root causes is essential for anyone building or using LLM-powered applications.

## What Is Hallucination?

In the context of LLMs, **hallucination** refers to the generation of content that is not grounded in the input context, the model's training data, or reality. The term is borrowed from psychology, where hallucination means perceiving something that does not exist. For LLMs, it means generating text that reads as authoritative and correct but is partially or entirely wrong.

Hallucinations are not random errors. They are a direct consequence of how LLMs work: the model generates whatever token sequence has the highest probability under its learned distribution, regardless of whether that sequence is factually true. A well-trained model can produce a perfectly formatted academic citation that looks real because it has learned the statistical pattern of what citations look like -- without any mechanism to verify whether a specific citation actually exists.

## Three Categories of Hallucination

**Factual hallucinations** occur when the model states something that contradicts established facts. "Albert Einstein was born in 1885" (he was born in 1879). "The Great Wall of China is visible from space with the naked eye" (it is not). These happen because the model's training data contains both correct and incorrect information, and the model cannot distinguish truth from popular misconception.

**Logical hallucinations** occur when the model produces internally inconsistent reasoning. For example, a model might state "All mammals are warm-blooded. Whales are mammals. Therefore, whales are cold-blooded." Each premise is correct, but the conclusion contradicts the premises. Logical hallucinations arise because the model generates token by token and does not maintain a global consistency check across its output.

**Fabricated citations and references** are among the most dangerous hallucinations in professional settings. The model generates author names, paper titles, journal names, DOIs, and even page numbers that look completely authentic but correspond to no real publication. This happens because the model has learned the format of academic citations from its training data and can generate formatically perfect but contentually fabricated references.

## Why Should This Concern You?

Hallucinations are not a fixable bug -- they are an inherent property of probabilistic text generation. While techniques like Retrieval-Augmented Generation (RAG), grounding, and improved training reduce hallucination rates, they cannot eliminate them entirely. Any system that deploys an LLM in a context where accuracy matters -- medicine, law, finance, education, journalism -- must account for hallucination risk. Understanding the taxonomy of hallucinations is the first step toward building appropriate safeguards.
