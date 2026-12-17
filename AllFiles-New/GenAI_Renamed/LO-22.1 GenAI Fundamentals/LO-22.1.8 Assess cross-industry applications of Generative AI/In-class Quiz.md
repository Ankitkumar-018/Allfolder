# In-class Quiz: 49.47.8 — Assess cross-industry applications of Generative AI

### Question 1

A pharmaceutical company wants to accelerate its early-stage drug discovery pipeline by generating novel molecular structures that satisfy specific binding affinity and toxicity constraints. Which generative AI approach is most appropriate for this task?

A) Using a large language model (LLM) to summarize existing drug literature
B) Using a diffusion-based molecular generator trained on known drug-target interaction data
C) Using a GAN to generate synthetic patient medical records for clinical trials
D) Using a text-to-image model to visualize molecular structures from textual descriptions

**Answer:** B

**Explanation:** Diffusion-based molecular generators (such as DiffSBDD) are specifically designed to propose novel 3D molecular structures conditioned on target protein binding sites, toxicity profiles, and synthesizability constraints. Option A addresses information retrieval, not molecular generation. Option C addresses data privacy, not drug design. Option D produces visual representations but not chemically valid molecular structures with the required property constraints.

---

### Question 2

A bank deploys a generative AI system to create synthetic transaction datasets for training its anti-money laundering (AML) detection model. Which of the following is the PRIMARY reason synthetic data is preferred over using real customer data in this scenario?

A) Synthetic data is always more accurate than real transaction data
B) Synthetic data preserves statistical properties while eliminating privacy and regulatory risks under GDPR and banking regulations
C) Generative models can only process synthetic data, not real-world data
D) Synthetic data eliminates the need for any human review of the AML model

**Answer:** B

**Explanation:** Financial institutions face strict privacy regulations (GDPR, banking secrecy laws) that restrict the use of real customer data for model development. GANs and VAEs can generate synthetic transaction datasets that preserve the statistical distributions, temporal patterns, and class ratios of real data without containing any actual customer information. Option A is incorrect because synthetic data approximates but does not exceed real data accuracy. Option C is factually wrong. Option D is incorrect because human oversight remains essential for AML compliance.

---

### Question 3

An automotive manufacturer uses Autodesk's generative design tools to optimize a structural bracket, resulting in a part that is 35% lighter while meeting all load-bearing requirements. This outcome best illustrates which cross-cutting theme of generative AI adoption?

A) Generative AI replaces the need for human engineers in the design process
B) Generative AI excels at exploring vast solution spaces under constraints, producing designs that humans would rarely conceive independently
C) Generative AI is only useful in manufacturing and has limited applicability in other industries
D) Generative AI always produces the single optimal solution to an engineering problem

**Answer:** B

**Explanation:** Generative design tools explore thousands or millions of possible geometries that satisfy specified constraints (material type, manufacturing method, load conditions, weight targets). The resulting organic-looking structures often outperform human-designed parts because the search space is far larger than what a human engineer could manually explore. Option A is incorrect because engineers still define constraints and validate results. Option C is wrong because generative AI has broad cross-industry applicability. Option D is incorrect because generative design typically produces multiple viable candidates, not a single "optimal" solution.
