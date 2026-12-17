# In-class Quiz: 49.49.7 — Analyze enterprise vs consumer GenAI applications

### Question 1

Which of the following best explains why enterprise GenAI applications require human-in-the-loop review workflows, while consumer applications like ChatGPT generally do not?

A) Enterprise LLMs are less accurate than consumer LLMs because they use smaller models to reduce costs.

B) Enterprise applications operate in high-stakes contexts (legal, financial, medical) where hallucinated outputs can cause material harm, requiring structured human oversight before outputs are finalized.

C) Consumer users are more technically sophisticated and can identify errors on their own, while enterprise users lack the expertise to evaluate LLM outputs.

D) Human-in-the-loop is a temporary measure that will be removed once enterprise LLMs achieve 100% accuracy.

**Answer:** B

**Explanation:** The fundamental difference is the consequence of errors. When ChatGPT produces an inaccurate response, the individual user can simply regenerate or verify the answer independently; the stakes are typically low. When an enterprise document processing system hallucinates a contract clause, misextracts a financial figure, or generates an incorrect medical recommendation, the consequences can include legal liability, financial loss, or patient harm. Human-in-the-loop workflows (review queues, confidence thresholds, escalation paths) are an architectural feature designed to catch these errors before they cause harm. This is not a temporary workaround but a permanent design pattern for high-stakes applications.

---

### Question 2

A company is evaluating whether to deploy a GenAI solution for automating customer support ticket responses. Which metric is most relevant for measuring the enterprise ROI of this deployment?

A) The number of daily active users interacting with the GenAI system.

B) The percentage reduction in average ticket resolution time and the corresponding reduction in customer support labor costs.

C) The model's score on the MMLU academic benchmark.

D) The number of tokens processed per second by the underlying LLM.

**Answer:** B

**Explanation:** Enterprise GenAI ROI is measured by business impact, not technical metrics. The relevant question is whether the GenAI solution delivers measurable value: faster resolution times reduce customer wait times (improving satisfaction), and labor cost reduction directly impacts the bottom line. Option A (daily active users) is a consumer engagement metric. Option C (MMLU score) is an academic benchmark that does not directly correlate with business value. Option D (throughput) is an infrastructure metric relevant to capacity planning but not to ROI calculation. Enterprise buyers justify GenAI investments through cost savings, efficiency gains, and quality improvements, all of which map to business outcomes rather than model performance on standardized tests.

---

### Question 3

What is the primary architectural difference between how consumer GenAI applications (like ChatGPT) and enterprise GenAI applications are typically deployed?

A) Consumer applications use larger models while enterprise applications use smaller, faster models.

B) Consumer applications are cloud-hosted SaaS with shared infrastructure, while enterprise applications often require isolated deployment options (private cloud, VPC, or on-premises) to satisfy security and compliance requirements.

C) Consumer applications run on GPUs while enterprise applications run exclusively on CPUs for cost efficiency.

D) Consumer applications use proprietary models while enterprise applications exclusively use open-source models.

**Answer:** B

**Explanation:** The deployment architecture differs primarily because of security and compliance requirements. Consumer GenAI runs on shared cloud infrastructure managed by the provider; users accept the provider's terms and data handling practices. Enterprise deployments must satisfy corporate security policies, regulatory requirements (HIPAA, GDPR, SOC 2), and data sovereignty mandates. This often requires isolated deployment: a dedicated instance within the provider's cloud (e.g., Azure OpenAI in a private endpoint), a self-hosted model in the organization's VPC, or a fully on-premises installation. The model size (Option A) and hardware type (Option C) are independent of the consumer/enterprise distinction. Option D is incorrect because enterprises use both proprietary and open-source models depending on their requirements.
