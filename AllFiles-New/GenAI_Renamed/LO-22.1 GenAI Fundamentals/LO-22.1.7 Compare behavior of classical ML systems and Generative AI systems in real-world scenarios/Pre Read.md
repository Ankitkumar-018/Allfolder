# Pre Read: Classical ML vs. Generative AI in Real-World Scenarios

## Two Paradigms, Two Behaviors

Classical machine learning and Generative AI solve different kinds of problems, and they behave very differently when deployed in the real world. Understanding these behavioral differences is critical for choosing the right tool for a given task and setting appropriate expectations.

## Classical ML: Structured Prediction on Structured Data

Classical ML systems are built for **well-defined prediction tasks** on structured, tabular, or feature-engineered data. A credit scoring model takes 20 numerical features (income, debt ratio, credit history length) and outputs a probability of default. A product recommendation engine takes user behavior data and outputs a ranked list of items. A medical diagnostic model takes lab values and outputs a disease probability.

These systems share common behavioral characteristics:
- **Deterministic output**: The same input always produces the same prediction
- **Narrow scope**: Each model solves exactly one task and cannot generalize outside it
- **Interpretable features**: Input features are human-defined and understandable
- **Fast inference**: Predictions typically take milliseconds
- **Measurable accuracy**: Performance is evaluated on held-out test sets with clear metrics (accuracy, AUC, F1)
- **Failure mode**: When they fail, they produce wrong predictions silently

## Generative AI: Open-Ended Creation from Unstructured Data

Generative AI systems produce **novel, variable-length, unstructured outputs** from diverse inputs. ChatGPT takes a natural language question and writes a multi-paragraph response. Stable Diffusion takes a text description and creates an image. Copilot takes a code comment and writes a function.

Their behavioral characteristics are different in every dimension:
- **Non-deterministic output**: The same input produces different outputs each time
- **Broad scope**: A single model handles thousands of different tasks via prompting
- **Learned features**: The model discovers its own internal representations from raw data
- **Slower inference**: Responses take hundreds of milliseconds to seconds
- **Subjective evaluation**: Output quality is often judged by human preference, not a single metric
- **Failure mode**: When they fail, they produce confident-sounding wrong outputs (hallucination)

## Where Each Excels

Classical ML excels when you have a specific, well-defined prediction task with clean labeled data and you need fast, reliable, consistent answers. Credit scoring, fraud detection, demand forecasting, and medical risk assessment are ideal applications.

Generative AI excels when you need creative, open-ended outputs, when the task is difficult to formalize into features and labels, or when a single system must handle many different types of requests. Content creation, code assistance, research exploration, and conversational interfaces are ideal applications.

## The Convergence

Increasingly, production systems combine both paradigms. A customer service platform might use a generative AI chatbot for open-ended conversation but route specific requests (refund eligibility, account status) to classical ML models that give precise, deterministic answers. Understanding the behavioral differences between the two paradigms is essential for designing these hybrid systems well.
