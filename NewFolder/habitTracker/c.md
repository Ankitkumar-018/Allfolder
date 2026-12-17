# Case Study 1: SmartCompose for Customer Support Chat

A large e-commerce platform wants to add **auto-completion** to its customer support chat system.

Example:

Agent starts typing:
> "Please restart your rou…"

Model suggests:
- "ter and check the LED indicators."
- "ter, then reconnect to Wi-Fi."
- "ter before attempting another reset."

To build this feature, the ML team:

1. Collects a corpus of **2 million historical support chat messages**.
2. Experiments with:
   - **n-gram language models** (bigram, trigram)
   - A **neural autoregressive model** for next-token prediction
3. Uses different **tokenisation schemes**:
   - Pure word-level
   - Subword tokenisation
4. Restricts the **vocabulary** to the top 25k most frequent tokens; everything else becomes `<UNK>`.
5. Evaluates models using **perplexity** on a held-out test set of chat messages.

---

## Q1

Initially, the team represented the typed prefix using a bag-of-words vector and tried to predict the next word, but the results were poor.

**Why is a sequence model more suitable here?**

- (A) Because sequence models remove all dependence on token order.
- (B) Because next token depends strongly on the ordered context of earlier tokens.
- (C) Because bag-of-words models always require more training data than sequence models.
- (D) Because sequence models do not need a vocabulary.

**Answer:** **(B)**

**Explanation:**
In auto-completion, **order matters**:

- "restart your …" → likely "router", "device"
- "check the …" → likely "connection", "status", "cable"

A bag-of-words representation ignores the token sequence and loses crucial contextual information. A sequence model uses the **ordered history** to predict the next token.

---

## Q2

The neural language model is trained **autoregressively** on token sequence $x_1, x_2, \dots, x_T$.

Which factorisation is correct?

- (A) $P(x_1, \dots, x_T) = \prod_{t=1}^{T} P(x_t)$
- (B) $P(x_1, \dots, x_T) = \prod_{t=1}^{T} P(x_t \mid x_1, \dots, x_{t-1})$
- (C) $P(x_1, \dots, x_T) = P(x_T)$
- (D) $P(x_1, \dots, x_T) = \prod_{t=1}^{T} P(x_t \mid x_{t+1})$

**Answer:** **(B)**

**Explanation:**
An autoregressive language model predicts each token from the **previous tokens**:

$$P(x_1, \dots, x_T) = \prod_{t=1}^{T} P(x_t \mid x_1, \dots, x_{t-1})$$

This is the standard formulation used for next-token prediction.

---

## Q3

The team trains a **bigram** language model for customer support messages.

What context does a bigram model use to predict token $x_t$?

- (A) All earlier tokens $x_1, \dots, x_{t-1}$
- (B) $x_{t-1}, x_{t-2}$
- (C) Only $x_{t-1}$
- (D) No previous tokens at all

**Answer:** **(C)**

**Explanation:**
A **bigram** model approximates:

$$P(x_t \mid x_1, \dots, x_{t-1}) \approx P(x_t \mid x_{t-1})$$

So it uses only the **immediately previous token** as context.

---

## Q4

The team notices many rare tokens such as order IDs, product model numbers, and tracking codes. They consider replacing pure word-level tokenisation with **subword tokenisation**.

Which trade-off is most accurate?

- (A) Subword tokenisation can reduce OOV (out of vocabulary) issues while preserving recurring fragments of rare words.
- (B) Subword tokenisation guarantees zero training cost.
- (C) Subword tokenisation removes the need for context modeling.
- (D) Subword tokenisation makes frequent words impossible to represent.

**Answer:** **(A)**

**Explanation:**
Subword tokenisation helps when rare words share reusable pieces such as prefixes, suffixes, or product strings. It can reduce vocabulary blow-up and handle unseen words better. It does **not** eliminate the need for context modeling, and frequent words can still be represented.

---

## Q5

On the held-out chat test set, the team gets:

- model A: **perplexity = 12**
- model B: **perplexity = 7**

What is the correct interpretation?

- (A) model A is better because higher perplexity means more expressive predictions.
- (B) model B is better because lower perplexity indicates better predictive fit.
- (C) The two models are not comparable under perplexity at all.
- (D) model A must have a larger vocabulary.

**Answer:** **(B)**

**Explanation:**
Lower perplexity means the model assigns **higher probability** to the true test sequences on average. Therefore, model B fits the held-out data better than model A.

---

# Case Study 2: PodcastNote – Transcript Tagging and Summarization

A podcast platform wants to build **PodcastNote**, a system that:

1. **Transcribes** episodes into text (with Automatic Speech Recognition).
2. **Tags** spans as "intro", "story", "argument", "example", or "summary".
3. **Highlights important sentences** for listeners.
4. **Generates short summaries** after each segment.

The input is a **sequence of tokens** in temporal order.

The ML team experiments with:

- **Vanilla RNNs**, **GRUs**, and **LSTMs**
- **Deep RNNs** for richer hierarchical features
- **Bi-directional RNNs** for offline processing
- **Transformers** for long-context summarization

They also encounter **vanishing gradients** on long episodes.

### Q1

To train the RNN across many time steps, the team uses **Backpropagation Through Time (BPTT)**.

Which description is most accurate?

- (A) It trains each time step independently with separate parameters the sequence of hidden states.
- (B) It unrolls the RNN over time and backpropagates gradients through the sequence of hidden states.
- (C) It updates only the output layer and ignores recurrent connections.
- (D) It works only for feedforward networks.

**Answer:** **(B)**

**Explanation:**
BPTT treats the recurrent network as an **unrolled computation graph across time** and propagates gradients backward through the hidden states. Since the same weights are reused at each time step, learning depends on these time-unrolled gradients.

---

### Q2

The model struggles to use information from the start of a 90-minute podcast when predicting labels near the end.

This is most likely due to:

- (A) Vanishing gradients
- (B) Tokenization failure
- (C) Too few classes in the output layer
- (D) The transcript being in natural language

**Answer:** **(A)**

**Explanation:**
In long sequences, gradients can shrink as they are propagated backward through many time steps. This **vanishing gradient problem** makes it difficult for vanilla RNNs to learn long-range dependencies.

---

### Q3

To improve long-range modeling, the team replaces the vanilla RNN with a **GRU**.

Which statement about GRUs is correct?

- (A) GRUs use update and reset gates to control information flow.
- (B) GRUs cannot process variable-length sequences.
- (C) GRUs always have more parameters than LSTMs with the same hidden size.
- (D) GRUs remove the need for BPTT.

**Answer:** **(A)**

**Explanation:**
A GRU uses **update** and **reset** gates to decide what information to keep, overwrite, or ignore. This gated structure helps with long-term dependency learning. GRUs still use BPTT and can process variable-length sequences.

---

### Q4

The team now experiments with **LSTMs**.

Which gate in an LSTM primarily controls **how much of the previous cell state is retained**?

- (A) Input gate
- (B) Output gate
- (C) Forget gate
- (D) Reset gate

**Answer:** **(C)**

**Explanation:**
The **forget gate** scales the previous cell state and determines how much past memory is preserved. This is one of the main reasons LSTMs handle long-range dependencies better than basic RNNs.

---

### Q5

Which is the **most appropriate use** of a BiRNN in this system?

- (A) Real-time next-word prediction during a live stream
- (B) Online speech decoding with only past context
- (C) Streaming generation where future words are unavailable
- (D) Offline tagging of a completed podcast episode

**Answer:** **(D)**

**Explanation:**
A BiRNN uses both **left and right context**, so it is best suited to **offline tasks** where the full sequence is already available. It is not ideal for strictly real-time applications where future tokens are unknown.

---

# Case Study 3: ForumShield-SSL – Moderation with Limited Labels

A large online education forum launches **ForumShield-SSL**, an NLP system that must:

1. Classify posts as **helpful**, **off-topic**, **spam**, or **abusive**.
2. Use only a **small labeled dataset** of manually reviewed posts.
3. Exploit a **much larger unlabeled dataset** of forum messages.

The team has:

- **4,000 labeled posts**
- **150,000 unlabeled posts**
- A **graph** linking users, threads, and replies

They explore:

- SSL assumptions (smoothness, cluster, low-density separation)
- **Self-training** and **co-training**
- **Π-models** and **Ladder Networks**
- **Graph-based SSL** such as label propagation and GNNs

### Q1

Why is **semi-supervised learning** suitable in this setting?

- (A) SSL can leverage abundant unlabeled data along with limited labeled data.
- (B) SSL eliminates the need for any labeled data.
- (C) SSL uses only unlabeled data and ignores labels.
- (D) SSL is only valid for image tasks.

**Answer:** **(A)**

**Explanation:**
SSL is useful when labels are **scarce or expensive**, but unlabeled examples are plentiful. It tries to use the structure of the unlabeled data to improve generalization while still relying on some labeled data.

---

### Q2

Suppose the unlabeled posts include a large amount of content from a **new language style** that differs sharply from the labeled training set.

What can happen?

- (A) Unlabeled data can never hurt performance as they cannot impact training.
- (B) Performance may degrade if SSL assumptions are violated.
- (C) The model automatically solves domain shift.
- (D) The effect is guaranteed to be zero.

**Answer:** **(B)**

**Explanation:**
If the unlabeled data comes from a very different distribution, the model may learn misleading structure. SSL can help, but it can also **hurt** if assumptions such as cluster structure or smoothness do not hold in the new domain.

---

### Q3

The team combines a supervised classification loss with an unlabeled-data regularization term.

Which objective is the standard conceptual form?

- (A) $L_{\text{total}} = L_{\text{sup}}$
- (B) $L_{\text{total}} = L_{\text{unsup}}$
- (C) $L_{\text{total}} = L_{\text{sup}} + \lambda L_{\text{unsup}}$
- (D) $L_{\text{total}} = \lambda L_{\text{sup}} L_{\text{unsup}}$

**Answer:** **(C)**

**Explanation:**
Most SSL methods use a **supervised loss** on labeled examples plus an **unsupervised or consistency-based loss** on unlabeled examples, weighted by a hyperparameter $\lambda$.

---

### Q4

In **self-training**, the model first predicts labels for unlabeled posts and then retrains using the most confident pseudo-labels.

What is a key risk?

- (A) Incorrect pseudo-labels may reinforce the model's own mistakes.
- (B) Self-training cannot use confidence scores for pseudo labeling.
- (C) Self-training requires no model at all.
- (D) Self-training only works for regression.

**Answer:** **(A)**

**Explanation:**
If the model is confidently wrong, its pseudo-labels can introduce errors back into training. This **error amplification** is a classic weakness of self-training.

---

### Q5

In a reply-graph over posts and users, **label propagation** assumes that:

- (A) Graph edges are irrelevant to SSL.
- (B) Labels must alternate across neighboring nodes.
- (C) Only isolated nodes should be labeled.
- (D) Connected nodes tend to share similar labels.

**Answer:** **(D)**

**Explanation:**
Graph-based SSL relies on **label smoothness over the graph**. If two nodes are strongly connected, the method often assumes they are more likely to have related labels.

---

## Case Study 4: "PaperMatch" – Research Paper Search and Semantic Matching

A digital library builds **PaperMatch**, an NLP system to:

1. **Rank research papers** for a user query.
2. **Cluster abstracts** by topic.
3. **Find semantically similar papers** even when they use different wording.
4. Support future expansion into specialized domains like medicine and law.

They experiment with:

- **TF-IDF** representations of titles and abstracts
- **Cosine similarity** for query–document and document–document matching
- **Pre-trained word embeddings**
- Average embeddings vs TF-IDF-weighted embeddings
- Domain adaptation for specialized vocabulary

> **Important:** Each question is **multi-select**.
> There may be **one or more correct options** out of exactly **six** (A–F).

---

## Q1

For PaperMatch's initial retrieval baseline, the team uses **TF-IDF** vectors.

Which statements about **TF-IDF** are correct?

- (A) TF-IDF down-weights words that are common across many documents.
- (B) TF-IDF gives high weight to terms that are frequent in a document but rare across the corpus.
- (C) TF-IDF is typically a sparse high-dimensional representation.
- (D) TF-IDF inherently captures the exact order of words in a sentence.
- (E) TF-IDF can be combined with cosine similarity for document ranking.
- (F) TF-IDF is learned by backpropagation in a neural network.

**Correct options:** **(A), (B), (C), (E)**

**Explanation:**

- **(A)** True – IDF reduces the weight of globally common words.
- **(B)** True – distinctive terms get larger weights.
- **(C)** True – TF-IDF usually has one dimension per vocabulary term, making it sparse and high-dimensional.
- **(D)** False – TF-IDF is bag-of-words based and does not inherently model order.
- **(E)** True – cosine similarity is a standard way to compare TF-IDF vectors.
- **(F)** False – TF-IDF is a deterministic weighting scheme, not a neural embedding learned by gradient descent.

---

## Q2

The team compares **TF-IDF** with **word embeddings**.

Which statements are correct?

- (A) Embeddings are usually dense low-dimensional vectors.
- (B) TF-IDF only captures exact token overlap, while embeddings can capture semantic similarity.
- (C) TF-IDF always outperforms embeddings in semantic retrieval.
- (D) TF-IDF naturally captures analogies like "doctor - man + woman ≈ doctor".
- (E) Embeddings can place synonyms closer together in vector space.
- (F) Pre-trained embeddings can be reused across tasks.

**Correct options:** **(A), (B), (E), (F)**

**Explanation:**

- **(A)** True – embeddings are usually compact dense vectors.
- **(B)** True – TF-IDF relies on token frequency, whereas embeddings can capture semantic relatedness.
- **(C)** False – performance depends on the task and setup.
- **(D)** False – analogy structure is associated with embedding spaces, not TF-IDF.
- **(E)** True – synonyms can become close in embedding space.
- **(F)** True – pre-trained embeddings are widely reused and fine-tuned.

---

## Q3

PaperMatch expands into the biomedical domain, where terms like "angioplasty", "stent", and "echocardiogram" are frequent.

Which statements about **domain mismatch and OOV handling** are correct?

- (A) Generic pre-trained embeddings may represent domain-specific words poorly.
- (B) Fine-tuning embeddings on in-domain text can improve domain fit.
- (C) Out-of-vocabulary problems disappear automatically when using TF-IDF alone.
- (D) Subword-based methods can help with unseen or rare biomedical terms.
- (E) Training new embeddings on a sufficiently large in-domain corpus is a valid strategy.
- (F) Unknown words should always be discarded because they carry no information.

**Correct options:** **(A), (B), (D), (E)**

**Explanation:**

- **(A)** True – generic embeddings may not capture specialized language well.
- **(B)** True – in-domain fine-tuning is a common adaptation strategy.
- **(C)** False – TF-IDF can still suffer from vocabulary mismatch at inference time.
- **(D)** True – subword modeling helps with rare or unseen words.
- **(E)** True – training from scratch is possible when enough domain text is available.
- **(F)** False – unknown words may still carry important information.

---

## Q4

The team compares **cosine similarity**, **dot product**, and **Euclidean distance** for comparing embeddings.

Which statements are correct?

- (A) Cosine similarity depends on the angle between vectors rather than their absolute magnitude.
- (B) Dot product is sensitive to both alignment and vector norm.
- (C) A cosine similarity of 1 indicates that two vectors point in the same direction.
- (D) Euclidean distance can be used as a dissimilarity measure.
- (E) Cosine similarity is identical to exact token overlap.
- (F) A cosine similarity of 0 means the vectors are orthogonal, not maximally similar.

**Correct options:** **(A), (B), (C), (D), (F)**

**Explanation:**

- **(A)** True – cosine focuses on vector direction.
- **(B)** True – dot product depends on both angle and norm.
- **(C)** True – cosine 1 means perfect directional alignment.
- **(D)** True – smaller Euclidean distance often indicates more similar vectors.
- **(E)** False – cosine similarity operates on vectors, not exact lexical overlap.
- **(F)** True – cosine 0 means orthogonality.

---

## Case Study 5: "QueryMart NLP Engine"

An online marketplace is building an NLP engine called **QueryMart** to improve:

1. **Search auto-complete** – predicting the next word in user queries.
2. **Search ranking** – matching user queries with relevant product descriptions.
3. **Similar item recommendations** – finding products with similar reviews and descriptions.

They use:

- **n-gram language models** and **perplexity** for query modeling
- **TF-IDF** for lexical retrieval
- **Word embeddings** for semantic matching
- **Cosine similarity** for vector comparison

# Numerical Answer–Type Questions

## Q1

Review text:
`"Fast charger, strong cable; fast adapter!"`
Using the tokenization rule **lowercase + split on whitespace + remove punctuation**, how many tokens are produced?

- **Answer:** **6**

**Explanation:**

After lowercasing and removing punctuation:

`fast charger strong cable fast adapter`

Tokens are:
- fast
- charger
- strong
- cable
- fast
- adapter

So the total number of tokens is **6**.

---

## Q2

A language model assigns the following probabilities to the correct next tokens in a 3-token evaluation:

$p_1 = 0.25,\; p_2 = 0.5,\; p_3 = 0.25$

Compute the **perplexity**.
(Use natural logarithms (base $e$), keep your answer rounded off to **2 decimal places**)

- **Answer:** **3.17**
- **Answer range:** $3.16 < x < 3.18$

**Explanation:**

Perplexity is:

$$\text{PPL} = \exp\left(-\frac{1}{3}\sum_{i=1}^{3} \ln p_i\right)$$

Product of probabilities:

$$0.25 \cdot 0.5 \cdot 0.25 = 0.03125 = \frac{1}{32}$$

Average negative log-likelihood:

$$-\frac{1}{3}\ln\left(\frac{1}{32}\right) = \frac{1}{3}\ln(32)$$

$$\ln(32) \approx 3.466$$

$$\frac{3.466}{3} \approx 1.155$$

$$\exp(1.155) \approx 3.17$$

---

## Q3

You have a query embedding $q = (1, 2)$. Candidate embeddings are:

1. $a = (2, 4)$
2. $b = (2, 1)$
3. $c = (0, 3)$

Which candidate has the **highest cosine similarity** with $q$?
Indicate your answer as a single integer using the **index (1/2/3)**.

- **Answer:** **1**

**Explanation:**

For candidate 1:

$$\cos(q,a) = \frac{1\cdot2 + 2\cdot4}{\sqrt{1^2+2^2}\sqrt{2^2+4^2}} = \frac{10}{\sqrt{5}\sqrt{20}} = 1$$

For candidate 2:

$$\cos(q,b) = \frac{1\cdot2 + 2\cdot1}{\sqrt{5}\sqrt{5}} = \frac{4}{5} = 0.8$$

For candidate 3:

$$\cos(q,c) = \frac{1\cdot0 + 2\cdot3}{\sqrt{5}\cdot3} = \frac{6}{3\sqrt{5}} = \frac{2}{\sqrt{5}} \approx 0.894$$

The highest cosine similarity is for candidate **1**.

---

## Q4

You have a corpus of $N = 6$ documents. For the term `battery`, the document frequency is:

- $\text{df}(\texttt{battery}) = 2$

In a particular document $D$, `battery` occurs **3 times**.

Compute $\text{TF-IDF}(\texttt{battery}, D)$ using natural logarithms (base $e$).
Round your answer to **2 decimal places**.

- **Answer:** **3.30**
- **Answer range:** $3.29 < x < 3.31$

**Explanation:**

$$\text{IDF}(\texttt{battery}) = \ln\left(\frac{6}{2}\right) = \ln(3) \approx 1.0986$$

$$\text{TF-IDF}(\texttt{battery}, D) = 3 \times 1.0986 = 3.2958$$

Rounded to two decimal places, this is **3.30**.

---

# Case Study 6: "ClinicNote AI" – Clinical Dictation and Sequence Modeling

A hospital is building **ClinicNote AI**, an NLP system that:

1. **Classifies** clinical notes as urgent vs non-urgent.
2. Performs **next-word prediction** for doctor note auto-complete.
3. Supports **speech recognition** for dictated notes.
4. Uses **RNNs, GRUs, LSTMs, and Transformer attention** models.

# Numerical Answer–Type Questions

## Q1

A vanilla (basic) RNN has:

- input size $d = 12$
- hidden size $h = 10$
- output size $o = 4$

What is the **total weight parameter count** of the vanilla RNN?
(Ignore all biases while computing.)

**Answer:** **260**

**Explanation:**

Weight parameters are:
- $W_{xh}$ of shape $(h \times d)$
- $W_{hh}$ of shape $(h \times h)$
- $W_{hy}$ of shape $(o \times h)$

So,

$$W_{xh} = 10 \times 12 = 120$$

$$W_{hh} = 10 \times 10 = 100$$

$$W_{hy} = 4 \times 10 = 40$$

Total:

$$120 + 100 + 40 = 260$$

---

## Q2

A single-layer **GRU** is used in place of a basic RNN for a sequence modeling task.
The GRU has:

- input size $d = 14$
- hidden size $h = 8$

Ignore all biases and any output layer.
How many **trainable weight parameters** does the GRU have?

**Answer:** **528**

**Explanation:**

A GRU has **3 gates/components**, and for each one the weight parameters are:

$$hd + h^2$$

Substituting the values:

$$hd + h^2 = 8 \times 14 + 8 \times 8$$

$$= 112 + 64 = 176$$

Since a GRU has **3** such sets of weights:

$$\text{Total GRU parameters} = 3 \times 176 = 528$$

So, the total number of trainable weight parameters is $\boxed{528}$.

---

## Q3

For a speech recognition task, the reference transcript length is **12 words**.
The ASR output has:

- Substitutions $S = 2$
- Deletions $D = 1$
- Insertions $I = 3$

Compute the **Word Error Rate (WER)**.

**Answer:** **0.5**

**Answer range:** $0.49 < x < 0.51$

**Explanation:**

$$\text{WER} = \frac{S + D + I}{N}$$

where $N = 12$.

So,

$$\text{WER} = \frac{2 + 1 + 3}{12} = \frac{6}{12} = 0.5$$

---

## Q4

In a Transformer-based summarizer, the model uses:

- Batch size: $B = 3$
- Sequence length: $n = 40$
- Number of heads: $h = 6$

Each head computes an $n \times n$ self-attention score matrix per example.

Compute the **total number of attention scores** over all batches and heads.

**Answer:** **28800**

**Explanation:**

Each head computes:

$$40 \times 40 = 1600$$

For 6 heads:

$$6 \times 1600 = 9600$$

For batch size 3:

$$3 \times 9600 = 28800$$

So the total number of attention scores is **28800**.
