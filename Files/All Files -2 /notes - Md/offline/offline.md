## Case Study 1:

**“ZippyEats”—Smart Search & Navigation for a Multilingual Food-Delivery App**

ZippyEats operates across Indian metros. Users search in English, Hindi, and a lot of Hinglish (“jaldi spicy momos pls”), often with negations (“not spicy”), code-mixed spellings (“paneer”, “panneer”), and emojis. The team wants to:

- Improve **search autocomplete** and **query understanding** (catching word order & negation).
- Predict **next words** for on-device suggestions (tiny model, low latency).
- Model **in-app navigation** (Home → Search → Restaurant → Cart) to forecast drop-offs.
- Choose a **tokenization & vocabulary** strategy robust to code-mixing/OOV.
- Compare **language models** (n-gram vs small neural AR) using **perplexity** on held-out queries.

They will prototype: (1) an **autoregressive** next-word model, (2) a **Markov model** for screen transitions, (3) several **tokenizers** (word vs subword vs char), and (4) **n-gram** baselines with smoothing, selecting the model with the **lowest perplexity** for deployment.

---

## MCQs

### Q1.1

**Question:** 

For autocomplete, ZippyEats trains an **autoregressive** model. Which training objective is correct?

A. 

Maximize  $\prod_t p(x_t \mid x_{<t})$ 

B. 

Maximize  $p(x)$  by predicting all tokens simultaneously using future tokens

C. 

Minimize edit distance between predicted and gold sentences

D. 

Predict tokens in random order

**Answer:** A

**Explanation:** AR models predict the next token using **only the past prefix**.

---

### Q1.2

**Question:** 

Code-mixed queries (“jaldi momo pls”, “achha paratha”) cause heavy OOV with word-level tokens. Which tokenization/vocab choice best balances OOV robustness and efficiency?

A. Use a very large sized word-level vocab like 1M words

B. Subword tokens (BPE/WordPiece) with moderate vocab

C. Use Character-level vocabulary only

D. Stemming + stopword removal only

**Answer:** B

**Explanation:** Subwords compose rare/misspelled words from known pieces with shorter sequences than chars.

---

### Q1.3

**Question:** Held-out query **perplexity scores** are as follows: Bigram (78), Trigram + Kneser–Ney (55), Small LSTM-AR (62). If predictive quality matters most, which model should they pick?

A. Bigram (78)

B. Trigram + Kneser–Ney (55)

C. LSTM-AR (62)

D. All equal if trained longer

**Answer:** B

**Explanation:** **Lower perplexity** ⇒ better average predictive fit.

---

### Q1.4

**Question:** 

Markov chain for navigation:

 $P(\text{Search}\mid\text{Home})=0.5 ,  P(\text{Offers}\mid\text{Home})=0.3$ ;

 $P(\text{Cart}\mid\text{Search})=0.2$ ,  $P(\text{Cart}\mid\text{Offers})=0.1$ .

What’s  $P(\text{Cart in 2 steps}\mid\text{Home})$ ?

A. 0.10

B. 0.13

C. 0.20

D. 0.23

**Answer:** B

**Explanation:**  $0.5\cdot0.2 + 0.3\cdot0.1 = 0.10 + 0.03 = 0.13$ .

---

### Q1.5

**Question:** ZippyEats has two tasks: (A) Predict the **next app screen** given the **current screen**; (B) Predict the **next word** given the **typed prefix**. Which pairing of model and conditional form is most appropriate?

A. 

(A) Markov:  $P(S_{t+1}\mid S_t,\ldots,S_0)$ ; (B) AR:  $P(w_t\mid w_{t-1})$ 

B. 

(A) Markov:  $P(S_{t+1}\mid S_t)$ ; (B) AR:  $P(w_t\mid w_{<t})$ 

C. 

(A) AR:  $P(S_{t+1}\mid S_{\le t})$ ; (B) Markov:  $P(w_t\mid w_{t-1})$ 

D. 

Use the same first-order Markov model for both with  $P(X_{t+1}\mid X_t)$ 

**Answer:** B

**Explanation:** **Markov** (first-order) suits screen transitions  $P(S_{t+1}\mid S_t)$ . **AR** language modeling conditions on the **full prefix**  $P(w_t\mid w_{<t})$ .

---

## Case Study 2: “BazaarBridge” — Multilingual Marketplace Search & Reviews

BazaarBridge aggregates listings from small shops across Indian cities. Product titles and reviews arrive in English, Hindi, and code-mixed Hinglish (“achi quality wireless earbuds”, “masst bass but battery weak”). The team must:

- Build **search & recommendation** that understands synonyms (“earbuds” ≈ “earphones”) and code-mix.
- **Deduplicate** near-duplicate listings (minor spelling changes, different word order).
- Improve **query expansion** (“phone cover” → “case”, “back cover”).
- Cluster **reviews by theme** (battery, comfort, delivery).
- Keep models **small** for low-end devices.

They will compare **TF-IDF**, **Word2Vec (CBOW / Skip-gram)** and **GloVe**, experiment with **window size**, manage **OOV** with subword embeddings, and use **cosine similarity** for semantic search. They’ll pick the approach that gives the best offline retrieval quality and online CTR without exceeding memory targets.

---

## MCQs

### Q2.1

**Question:** 

For rare product tokens (e.g., niche brand names), which Word2Vec variant typically learns better embeddings?

A. CBOW with huge batch size

B. Skip-gram with negative sampling

C. Hierarchical softmax with CBOW only

D. GloVe with window size 2

**Answer:** B

**Explanation:** Skip-gram predicts context from a center word and tends to work better for **rare words**; negative sampling makes training efficient.

---

### Q2.2

**Question:** BazaarBridge wants embeddings that capture **global co-occurrence statistics** from the whole corpus (not just local windows). Which method aligns best?

A. Word2Vec Skip-gram

B. Word2Vec CBOW

C. GloVe (global vectors)

D. One-hot with TF-IDF reweighting

**Answer:** C

**Explanation:** **GloVe** optimizes a weighted least squares objective where the **dot product approximates  $\log X_{ij}$**  (global co-occurrence counts).

---

### Q2.3

**Question:** 

BazaarBridge updates the embedding vectors based on probabilities obtained from the co-occurence matrix using GloVe. It identifies that two words **power** and **battery** are similar. Which of the following best describes the learning process of similarities using GloVe ?

A.

  $P(\text{power}\mid\text{battery}) \ll P(\text{power}\mid\text{earbuds})$ 

B.

  $P(\text{power}\mid\text{battery}) = P(\text{power}\mid\text{earbuds})$ 

C.

 Both  $P(\text{power}\mid\text{battery})$  and  $P(\text{power}\mid\text{earbuds})$  are low

D.

  $P(\text{power}\mid\text{battery}) \gg P(\text{power}\mid\text{earbuds})$ 

**Answer:** D

**Explanation:** **GloVe** identifies similarities by comparing probability ratios using probe words from the vocabulary.

---

### Q2.4

**Question:** 

While trying to build TF-IDF based embeddings, it is noted that a particular token 'android' appears in all the documents of the training corpus. The IDF value for the token would be

A. 1

B. -1

C. 1000

D. 0

**Answer:** D

**Explanation:** If a token appears in all the documents, its IDF score will be  $\log(1)=0$ .

---

### Q2.5

**Question:** 

BazaarBridge wants to learn embeddings using Continuous Bag-of-words (CBOW) model of Word2Vec. It comes across a sentence in the corpus **"great phone worth the price"**. For this sentence, which of the following is a valid (context, center) pair? Assume that the context window size is 2.

A. 

$([great, phone, the, price], 'worth')$

B. 

$([great, phone, worth, the, price], 'worth')$

C. 

$([great, phone], 'price')$

D. 

$([great, worth], 'price')$

**Answer:** A

**Explanation:** Using context window size of 2, the CBOW model can make **worth** as the center word and remaining 4 words as context words (as they fall within the context window size).

---

## Case Study 3: “CityLink” — Multilingual comms for urban mobility

CityLink runs buses, metros, and cabs across Indian metros. They’re launching:

- **Sentiment classification** on rider/driver chat & support to auto-escalate harsh/urgent cases.
- **Next-word prediction** for in-app keyboard (EN/HI/Hinglish) with tiny on-device models.
- **Machine Translation** (hi↔en) for driver↔rider chat with entity-preserving decoding.
- **Speech Recognition** (ASR) for hands-free driver replies amid traffic noise.
- A new **Transformer stack** (encoder-decoder for MT, transducer/Conformer for ASR LM fusion, small decoder-only for keyboard) with **multi-head self-attention** and domain lexicons.

Constraints: code-mix, slang, noisy audio, low latency on budget phones, and privacy (on-device inference when possible).

---

## MCQs

### Q3.1

**Question:** During sentiment analysis, it was observed that ticket classes are 75% neutral, 20% negative, 5% positive. Which metric best reflects overall performance fairly?

A. Accuracy

B. Macro-F1

C. Micro-F1

D. Precision (negative) only

**Answer:** B

**Explanation:** Macro-F1 balances minority classes; accuracy/micro-F1 can be dominated by “neutral”.

---

### Q3.2

**Question:** Identify the correct combination of RNN architectures suited for practical NLP applications.

A. Text Summarization: Many-to-Many, Part of Speech tagging: Many-to-One, Fake news detection: Many-to-One

B. Text Summarization: Many-to-One, Part of Speech tagging: Many-to-One, Fake news detection: Many-to-One

C. Text Summarization: Many-to-Many, Part of Speech tagging: Many-to-Many, Fake news detection: Many-to-One

D. Text Summarization: Many-to-Many, Part of Speech tagging: Many-to-Many, Fake news detection: Many-to-Many

**Answer:** C

**Explanation:** Text summarization uses many-to-many with encoder-decoder; POS tagging also many-to-many (each word gets a tag); fake news detection is many-to-one classification.

---

### Q3.3

**Question:** 

Under Speech recognition task, it is noted that there were 7 substitutions $S=7$, 2 deletions $D=2$ and 3 insertions $I=3$ with respect to 100 reference words $N=100$. What is the word error rate (WER)?

A. 7%

B. 9%

C. 12%

D. 15%

**Answer:** C

**Explanation:**

$$
WER = \frac{S+D+I}{N} = \frac{7+2+3}{100} = 12\% 
$$

---

### Q3.4

**Question:** CityLink decides to use Multi-head attention. Main benefit of multiple heads is?

A. Reduces parameter count

B. Lets model attend to different subspaces/relations in parallel

C. Avoids need for positional encodings

D. Guarantees higher BLEU

**Answer:** B

**Explanation:** Multiple heads specialize in complementary relations.

---

### Q3.5

**Question:** 

In multi-head attention, $d_{\text{model}}=512$, $h=8$. What’s $d_k$ per head in a typical implementation?

A. 64

B. 32

C. 128

D. 512

**Answer:** A

**Explanation:**

$$
d_k = \frac{d_{\text{model}}}{h} = \frac{512}{8} = 64

$$

---

## Case Study 4 – Autonomous Taxi Service

A city has launched an autonomous taxi fleet that navigates passengers across different areas. Each taxi must decide:

- Where to move (North, South, East, West)
- When to pick up/drop off passengers
- How to avoid traffic congestion and accidents

The taxis receive rewards and penalties:

- +20 for completing a trip quickly and safely
- –10 for entering traffic jams
- –100 for accidents
- +5 for reaching pick-up zones

The company has collected simulation data and also built a partial model of traffic transitions, but in some areas, the model is incomplete. The goal is to train the taxis using reinforcement learning approaches that balance exploration and exploitation while ensuring safe behavior.

---

## MCQs

### Q4.1

**Question:** The taxi fleet needs to learn safe navigation strategies through trial-and-error interaction, receiving rewards and penalties for different outcomes (quick trips, traffic jams, accidents). Which learning paradigm best fits this approach?

A. Supervised Learning – training with labeled datasets of safe and unsafe routes

B. Unsupervised Learning – clustering traffic states without using rewards

C. Reinforcement Learning – learning through interaction and reward feedback

D. Dynamic Programming – computing the optimal strategy with a complete model

**Answer:** C

---

### Q4.2

**Question:** The city models the taxi problem as consisting of states (locations and traffic conditions), actions (move directions, pick-up/drop-off), transition probabilities (chance of reaching a destination or slipping into traffic), and rewards (trip completed, accident, congestion).

Which formalism best represents this problem?

A. Multi-Armed Bandit Problem – since actions have rewards but no state transitions

B. Markov Decision Process (MDP) – since the problem involves states, actions, transitions, and rewards

C. Temporal Difference Learning – since the agent updates values step-by-step

D. Monte Carlo Simulation – since the agent needs full episodes to update

**Answer:** B

---

### Q4.3

**Question:** In the early stages of training, taxis must sometimes try new routes (exploration) even if they are not yet proven, while still preferring known safe and fast routes (exploitation). Which strategy would allow this balance?

A. Greedy strategy – always choose the currently best route

B. Random strategy – choose routes randomly without using past data

C. Epsilon-Greedy strategy – mostly choose the best route but occasionally explore others

D. Policy Iteration – evaluate and improve a fixed policy using a known model

**Answer:** C

---

### Q4.4

**Question:** 

In areas of the city where the transition probabilities and rewards are fully known, the taxi company wants to pre-compute the optimal policy without trial-and-error learning. Which method is most appropriate in this case?

A. Monte Carlo Learning – updates only after full trips (episodes)

B. Value Iteration – uses the Bellman optimality principle with full model knowledge

C. Q-Learning – learns directly from interaction without needing a full model

D. SARSA – learns on-policy values by following the exploratory strategy

**Answer:** B

---

### Q4.5

**Question:** 

During real-world training, taxis use an $\epsilon$-greedy strategy to explore routes. The company wants the learned policy to reflect the actual exploratory behavior (including risky actions), ensuring safer decision-making during training.

Which algorithm should be chosen?

A. 

SARSA – learns from the actual $\epsilon$-greedy actions taken (on-policy), reflecting exploration

B. 

Q-Learning – learns as if the taxi always takes the best possible action (off-policy)

C. 

Monte Carlo Control – updates only after entire trips are completed

D. 

Upper Confidence Bound – balances exploration and exploitation for stateless problems

**Answer:** A

---

## Case Study 5: “SnapKart Live Onboarding” — Semi-Supervised Learning at Marketplace Scale

**Context.** SnapKart onboards thousands of new seller listings *per hour* (title, image, short description). Only ~1–2% arrive with verified category labels (e.g., *Electronics → Earbuds*). The rest stream in continuously and must be auto-categorized within seconds for search & ads, then refined later by humans.

**Constraints & signals**

- **Two views** per item: **text** (title/desc) and **image** (product photo).
- **Massive unlabeled stream** with shifting seller mix (weekday vs weekend campaigns).
- **Budget devices** need small models at the edge; datacenter models can be heavier.
- **Real-time feedback**: clicks & add-to-carts (implicit labels) trickle in with delay.

**Plan**

1. **SSL assumptions:** adopt **smoothness / cluster / manifold** assumptions to exploit unlabeled distribution $p(x)$.
2. **Consistency regularization:** deploy a $\Pi$-model (noisy vs clean/augmented views; KL/MSE consistency) for text and images separately.
3. **Ladder network** trial for text model to regularize intermediate representations with denoising objectives.
4. **Proxy labels:** short-latency **self-training** with cautious confidence thresholds; **co-training** between text and image models to exchange high-confidence pseudo-labels only when they **agree**.
5. **Graph-based SSL:** maintain a **dynamic kNN graph** over multi-modal embeddings (text/image fusion + co-click edges). Run **label propagation** in micro-batches every few minutes to improve tail categories.
6. **Risk controls:** class-balanced sampling, temperature calibration, EMA teacher (mean-teacher variant), and stop-conditions to curb confirmation bias.

---

## MSQ (Multiple Select) — Select **ALL** that apply

### Q5.1

**Question:** 

Which statements are core to semi-supervised learning working well?

A. 

Decision boundaries should pass through **low-density** regions of $p(x)$.

B. 

Unlabeled data helps even if labeled and unlabeled come from **different** $p(x)$.

C. 

SSL always requires **adversarial training** to be valid.

D. 

Points in the same **cluster** are likely to share labels.

E. 

Smoothness assumption: nearby points with similar $x$ should have similar labels $y$.

F. 

SSL methods are guaranteed to outperform supervised learning in **every** scenario.

**Answer:** A, D, E

**Explanation:**

- **A** Low-density separation is key.
- **B** Wrong — unlabeled must come from the same distribution.
- **C** Wrong — adversarial training is optional.
- **D** Clustering assumption is core.
- **E** Smoothness assumption is fundamental.
- **F** False — not guaranteed to outperform.

---

### Q5.2

**Question:** 

Which components are part of a typical Ladder network training loss?

A. Supervised cross-entropy on the **clean** path.

B. Layer-wise **denoising** reconstruction losses (noisy→clean) in the decoder.

C. Mandatory contrastive loss between items in different classes.

D. Noise injection (e.g., Gaussian) in the **encoder** activations.

E. Skip connections from encoder to decoder for aligning clean and noisy representations.

F. Regularization from reconstruction losses applied **only** at the output layer.

**Answer:** A, B, D, E

**Explanation:**

- **A** Cross-entropy loss on clean path.
- **B** Denoising reconstructions layer-wise.
- **C** Not required.
- **D** Noise injection is used.
- **E** Skip connections help alignment.
- **F** Wrong — losses at multiple layers.

---

### Q5.3

**Question:** 

Given tight inference budgets on phones, which are reasonable considerations?

A. 

$\Pi$-model adds **no** decoder at inference → cheaper on device.

B. 

Ladder’s denoising decoder is only used at **training**; inference cost equals encoder.

C. 

$\Pi$-model requires test-time augmentations to work.

D. 

Ladder always doubles inference time.

E. 

Knowledge distillation can shrink either $\Pi$-model or Ladder into lighter student networks.

F. 

Quantization and pruning are common techniques to further reduce mobile inference costs.

**Answer:** A, B, E, F

---

### Q5.4

**Question:** Co-training tends to work best when:

A. Two **conditionally independent** and **sufficient** views exist (e.g., text vs image).

B. Views are highly correlated with identical errors.

C. Each classifier labels unlabeled examples for the **other** view.

D. You gate pseudo-labels by **agreement** between views.

E. Each view alone is capable of training a reasonably accurate classifier.

F. Labeled data is extremely abundant and covers all classes fully.

**Answer:** A, C, D, E

**Explanation:**

- **A** Core assumption.
- **B** Wrong — identical errors reduce benefit.
- **C** Mechanism of co-training.
- **D** Agreement reduces error propagation.
- **E** Each view must be sufficient.
- **F** Wrong — SSL is useful under label scarcity.

---

## Case Study 6 – Smart Warehouse Robot

A large e-commerce warehouse deploys autonomous robots to fetch items from shelves and deliver them to packaging stations. Each robot must decide:

- Which path to take (short, long, or energy-efficient routes)
- How to avoid collisions in busy aisles
- When to recharge at docking stations

The system provides rewards and penalties:

- +15 for successfully delivering an item
- –5 for taking an unnecessarily long route
- –20 for collisions or deadlocks
- +2 for returning to the docking station with enough energy

Some parts of the warehouse are well-mapped, where transition probabilities and rewards are fully known. Other areas are dynamic, with frequent layout changes (like temporary storage blocks) and uncertain outcomes.

The warehouse management wants to train the robots using reinforcement learning strategies that adapt to mixed conditions:

- In known areas, planning-based methods should work.
- In dynamic zones, model-free learning must be applied.
- Exploration strategies are also required to test rarely used paths that might be more efficient.

---

## MSQs

### Q6.1

**Question:** The warehouse team debates which learning methods to apply in different situations. Consider the following statements:

A. Dynamic Programming can be applied in well-mapped areas since full transition probabilities and rewards are available.

B. Monte Carlo methods can update values step-by-step without waiting for the episode to end.

C. Temporal Difference methods are suitable for dynamic zones, since they don’t require the full model and can update online.

D. Monte Carlo methods are best suited for updating values after complete delivery runs (episodes).

E. Q-Learning requires full knowledge of the environment model before learning can start.

F. SARSA can be applied when we want the robot’s training to reflect its actual exploratory behavior.

**Answers:** A, C, D, F

---

### Q6.2

**Question:** 

Robots must balance exploitation of safe, known paths with exploration of rarely used aisles that may be faster. The team considers $\epsilon$-greedy and UCB strategies.

Which of the following statements are correct?

A. 

$\epsilon$-greedy ensures exploration by randomly choosing actions with probability $\epsilon$, regardless of uncertainty.

B. 

UCB explicitly prioritizes actions that are either high-reward or under-explored.

C. 

Greedy strategy guarantees long-term optimality by always choosing the best-known path.

D.

 $\epsilon$-greedy with a fixed $\epsilon > 0$ ensures that all possible paths will be tried infinitely often in the long run.

E. 

Random strategy is always superior since it guarantees fairness across all actions.

F. 

UCB completely ignores uncertainty once sufficient data is collected.

**Answers:** A, B, D

---

### Q6.3

**Question:** 

Robots sometimes need to take exploratory paths during training, which may include risky moves near crowded aisles. The management wants to compare SARSA and Q-Learning.

Which of the following statements are correct?

A. 

Q-Learning updates as if the robot always takes the best possible action, regardless of its actual move.

B. 

SARSA is generally safer in risky environments since it accounts for exploratory actions during training.

C. 

Q-Learning is always faster and safer than SARSA in every possible environment.

D. 

SARSA updates its values based on the actual exploratory actions taken under the current $\epsilon$-greedy policy.

E. 

SARSA is off-policy and ignores exploratory behavior during training.

F. 

Q-Learning is off-policy, learning the optimal greedy policy even while following an exploratory one.

**Answers:** A, B, D, F

---

### Q6.4

**Question:** 

The warehouse management wants to combine different RL methods for different zones of operation. Consider the following statements:

A. 

Dynamic Programming should be used in dynamic zones where the model is incomplete and uncertain.

B. 

Monte Carlo methods are useful for evaluating routes by averaging returns from full delivery runs.

C. 

Temporal Difference methods are efficient when robots must learn online without waiting for episodes to finish.

D. 

Multi-Armed Bandit strategies can be applied to decide between alternative docking stations when the problem has no state transitions.

E. 

Value Iteration is suitable for zones with complete transition and reward models.

F. 

Random action selection guarantees long-term convergence to the optimal policy.

**Answers:** B, C, D, E

---

## Case Study 7: “LiveLingo” — Real-time captions & highlights for sports streams

LiveLingo provides low-latency, multilingual **live captions** and **key-moment highlights** for cricket and football streams. Phones range from budget devices to flagships; networks fluctuate. The team explores:

- **Unidirectional RNN/GRU/LSTM** for streaming (low latency), vs **BiRNN** for better accuracy when a few seconds of look-ahead are allowed.
- **Deep stacked RNNs** to improve accuracy, but they fight **vanishing/exploding gradients** and RAM limits due to BPTT.
- **Truncated BPTT** for long audio/text sequences.
- **Transformers** for offline highlight generation (full-sequence access), trading $O(L^2)$ attention cost for accuracy.

---

## Numerical Answer Type

### Q7.1

**Question:** 

Livelingo uses Standard (tanh) RNN cell for training the model. If Input size $D=64$, hidden size $H=128$, how many weight parameters would the cell learn (ignore bias)? Count only recurrent cell params $(W_{xh}, W_{hh}, b_h)$.

**Answer:** 24,576

**Explanation:**

$$
D \cdot H + H \cdot H = 64 \cdot 128 + 128 \cdot 128 = 8192 + 16384 = 24,576 
$$

---

### Q7.2

**Question:** 

To effectively capture long range contexts, Livelingo replaces standard RNN with LSTM cell. What would be the weight parameter count (ignore bias)? Assume the same input and hidden size $D=64, H=128$.

**Answer:** 98,304

**Explanation:**

LSTM has 4 gates:

$$
4 \times 24,576 = 98,304 
$$

---

### Q7.3

**Question:** 

To consider both current and future contexts, Livelingo uses a **bidirectional** RNN with Standard RNN cell. What would be the weight parameter count per cell (ignore bias)? Assume the same input and hidden size $D=64, H=128$.

**Answer:** 49,152

**Explanation:**

Two directions:

$$
2 \times 24,576 = 49,152 
$$

---

### Q7.4

**Question:** 

At a particular stage of LSTM cell, the previous long term memory cell value is 3. The computed Candidate cell value in the current stage is 2. The output value of forget gate is 0 and of input gate is 1. What would be the long term memory cell value output of the current stage?

**Answer:** 2

**Explanation:**

Forget gate = 0 → erases previous memory.

Input gate = 1 → fully admits candidate cell.

$$
C_t = f_t \cdot C_{t-1} + i_t \cdot \tilde{C}_t = 0 \cdot 3 + 1 \cdot 2 = 2 
$$

---

## Case Study 8: “ShopSutra” — Multilingual product search, MT, and review understanding

ShopSutra is a cross-border marketplace. Titles and reviews arrive in English/Hindi/Hinglish (“acha bass but battery weak”), and machine-translated (MT) descriptions from sellers. The team:

- Trains **n-gram language models** to rank autocomplete candidates and compute **perplexity** for quality gates.
- Uses **Word2Vec / GloVe** embeddings for semantic search, deduplication, and query expansion.
- Evaluates MT quality for product descriptions with **BLEU** (1–4 grams) and brevity penalty.

---

## Numerical Answer Type

### Q8.1

**Question:** ShopSutra wants to learn embeddings using skip-gram model of Word2Vec. It comes across a sentence in the corpus **"great phone worth the price"**. For this sentence, how many (center, target) pairs would be generated for the skip-gram model? Assume that the context window size is 2.

**Answer:** 14

**Explanation:**

- “great” → 2 pairs
- “phone” → 3 pairs
- “worth” → 4 pairs
- “the” → 3 pairs
- “price” → 2 pairs
Total = 14.

---

### Q8.2

**Question:** 

Consider the sentence **"I want tea"**. Probabilities learnt from the model are:

$P(\text{I}\mid\langle s\rangle)=0.5, P(\text{want}\mid\text{I})=0.25, P(\text{tea}\mid\text{I want})=0.2$.

What is the perplexity score (rounded off to two decimal places)?

**Answer:** 3.42

**Answer Range:** 3.41 to 3.43

**Explanation:**

$$
\text{Perplexity} = (0.5 \times 0.25 \times 0.2)^{-1/3} = 0.025^{-1/3} = (40)^{1/3} \approx 3.42 
$$

---

### Q8.3

**Question:** 

Cosine similarity between $\mathbf{a}=(2,0,1)$ and $\mathbf{b}=(1,0,2)$ equals:

**Answer:** 0.8

**Answer Range:** 0.79 to 0.81

**Explanation:**

$$
\cos(\theta) = \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{a}\|\|\mathbf{b}\|} = \frac{2\cdot1+0\cdot0+1\cdot2}{\sqrt{2^2+0^2+1^2}\,\sqrt{1^2+0^2+2^2}} = \frac{4}{\sqrt{5}\cdot\sqrt{5}} = \frac{4}{5} = 0.8
$$

---

### Q8.4

**Question:** 

A sentence is translated from English to Hindi. The candidate output is compared with the expert reference output. If Candidate length $c=8$, reference length $r=10$. Unigram precision $p_1=\tfrac{6}{8}$, bigram precision $p_2=\tfrac{3}{7}$. What is the BLEU score (rounded off to 2 decimal places)? (Note: use natural logarithm for computation (ln)).

**Answer:** 0.44

**Answer Range:** 0.43 to 0.45

**Explanation:**

Brevity penalty:

$$
BP = \exp(1-r/c) = \exp(1-1.25) = e^{-0.25} \approx 0.779 
$$

Geometric mean:

$$
\exp\!\Big(\tfrac{1}{2}(\ln 0.75 + \ln 0.4286)\Big) \approx 0.567 
$$

Final BLEU:

$$
0.779 \times 0.567 \approx 0.441 
$$

---