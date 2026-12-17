# In-class Quiz: 49.47.1 — Define Generative AI and distinguish it from traditional and classical Machine Learning paradigms

### Question 1

A data scientist trains a model that takes a product review as input and outputs a star rating (1-5). A colleague trains a different model that takes a topic keyword and generates a complete product review. Which statement best characterizes these two approaches?

A) Both are generative models because they both involve text.
B) The first is a discriminative/predictive model; the second is a generative model.
C) The first is a generative model because it generates a number; the second is discriminative because it uses a keyword.
D) Both are classical ML models because they use text features.

**Answer:** B

**Explanation:** The first model maps input (review text) to a label (star rating), which is a discriminative task — it learns P(Y|X). The second model generates new text data given a condition (topic keyword), which is a generative task — it learns P(X|C). The presence of text in both tasks does not make them both generative; what matters is whether the model *produces new data* or *predicts a label*.

---

### Question 2

Which of the following is the primary training paradigm that enables modern large-scale generative AI models like GPT-4?

A) Supervised learning with manually labeled datasets
B) Reinforcement learning with human feedback only
C) Self-supervised learning on large unlabeled corpora
D) Transfer learning from pre-trained classical ML models

**Answer:** C

**Explanation:** Modern generative models are primarily trained through self-supervised learning — for example, next-token prediction for language models or denoising for diffusion models. The data provides its own supervision signal (the next word in a sentence, the original unnoised image). While reinforcement learning from human feedback (RLHF) is used for alignment/fine-tuning, the foundational pretraining phase is self-supervised. Manual labeling at the scale required (billions of tokens) would be infeasible.

---

### Question 3

A hospital wants to use AI for two tasks: (1) classify X-ray images as "normal" or "pneumonia," and (2) generate synthetic X-ray images to augment their small training dataset. Which combination of approaches is most appropriate?

A) Use a generative model for both tasks, since generative models can also classify.
B) Use classical ML with hand-crafted features for classification, and a GAN for image generation.
C) Use a deep learning classifier (e.g., ResNet) for classification, and a generative model (e.g., diffusion model) for image synthesis.
D) Use a single transformer model for both tasks simultaneously.

**Answer:** C

**Explanation:** Task (1) is a discriminative classification problem — deep learning models like ResNet are well-suited and widely validated for medical image classification. Task (2) requires generating new images, which is fundamentally a generative task best handled by models like GANs or diffusion models. While generative models *can* theoretically classify (since they learn P(X)), specialized discriminative models typically achieve better classification performance. Option B is suboptimal because hand-crafted features for X-rays are less effective than learned CNN features.
