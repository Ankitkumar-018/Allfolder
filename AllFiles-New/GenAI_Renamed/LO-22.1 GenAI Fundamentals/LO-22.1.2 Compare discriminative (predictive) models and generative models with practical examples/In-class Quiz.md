# In-class Quiz: 49.47.2 — Compare discriminative (predictive) models and generative models with practical examples

### Question 1
What is the fundamental difference between discriminative and generative models in terms of the probability distributions they learn?

A) Discriminative models learn the joint probability P(X, Y), while generative models learn the conditional probability P(Y | X)
B) Discriminative models learn the conditional probability P(Y | X), while generative models learn the joint probability P(X, Y) or the data distribution P(X)
C) Discriminative models generate new data samples, while generative models classify existing data
D) Discriminative models require unsupervised learning, while generative models require supervised learning

**Answer:** B
**Explanation:** Discriminative models directly learn the decision boundary P(Y | X) -- the probability of a label given the input -- without modeling how the data itself is distributed. Generative models learn the joint distribution P(X, Y) or the data distribution P(X), which allows them to understand the structure of the data and generate new samples from it. This distinction is foundational: discriminative models answer "which class?" while generative models can answer "what does data from this class look like?"

### Question 2
Which of the following correctly pairs each model with its category?

A) Logistic Regression -- Generative; Naive Bayes -- Discriminative
B) Support Vector Machine -- Discriminative; Generative Adversarial Network -- Generative
C) Random Forest -- Generative; Variational Autoencoder -- Discriminative
D) Neural Machine Translation (seq2seq) -- Generative; GPT -- Discriminative

**Answer:** B
**Explanation:** Support Vector Machines learn a decision boundary to separate classes, making them discriminative. GANs learn the underlying data distribution to produce new samples, making them generative. Logistic Regression is discriminative (not generative), and Naive Bayes is actually generative (it models class-conditional likelihoods P(X | Y) and priors P(Y) via Bayes' theorem). Random Forests are discriminative classifiers. GPT is a generative model that learns to model the probability distribution over token sequences.

### Question 3
A hospital wants to build two AI systems: (1) a system that flags chest X-rays as "pneumonia" or "normal," and (2) a system that generates realistic synthetic chest X-rays to augment their limited training dataset. Which modeling approaches are most appropriate for each task?

A) A generative model for both tasks, since it can learn the full data distribution needed for classification and synthesis
B) A discriminative model for Task 1 and a generative model for Task 2, since classification requires learning decision boundaries while synthesis requires learning data distributions
C) A discriminative model for both tasks, since discriminative models are always more accurate
D) A generative model for Task 1 and a discriminative model for Task 2, since generative models handle medical imaging better

**Answer:** B
**Explanation:** Task 1 (classification) is best served by a discriminative model such as a CNN classifier, which learns P(pneumonia | X-ray) -- the boundary between normal and abnormal images. Task 2 (data synthesis) requires a generative model such as a GAN or diffusion model that learns the distribution of realistic X-ray images P(X) and can sample new ones from it. While a generative model could theoretically also perform classification via Bayes' rule, discriminative models typically achieve higher classification accuracy because they focus all modeling capacity on the decision boundary rather than spending capacity on modeling the full data distribution.
