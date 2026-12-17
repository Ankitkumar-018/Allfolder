

### **1. TF-IDF (Term Frequency – Inverse Document Frequency)**

* **Purpose:** It helps to find how important a word is in a document **compared to all other documents**.
* **TF (Term Frequency):**
  How often a word appears in a document.
  Example: If "AI" appears 5 times in a document of 100 words → TF = 5/100 = 0.05
* **IDF (Inverse Document Frequency):**
  Measures how rare the word is across all documents.
  Rare words get **higher** scores.
* **Formula:**
  `TF-IDF = TF × IDF`
* **Use Case:** Helps search engines or machine learning models focus on **unique and meaningful words**, not common ones like "the", "is", etc.

---

### **2. RNNs to Handle Varying Length Input and Output**

* **RNN (Recurrent Neural Network)** is a type of neural network good for **sequence data** (like text, speech, time series).
* **Why RNN?**

  * Traditional neural networks can’t handle varying-length inputs/outputs.
  * RNN keeps **memory** of previous inputs (like context in a sentence).
* **Examples of varying lengths:**

  * **Input: sentence → Output: sentiment** (short input, fixed output)
  * **Input: sentence → Output: translated sentence** (both variable length)

---

### **3. Training RNNs**

* **Backpropagation Through Time (BPTT):**
  Special version of backpropagation used to train RNNs by unrolling the network through time.
* **Challenges:**

  * **Vanishing gradients:** Makes learning long-term patterns hard.
  * **Exploding gradients:** Makes training unstable.
* **Solutions:**

  * Use **LSTM (Long Short-Term Memory)** or **GRU (Gated Recurrent Unit)** instead of simple RNNs.
  * Use techniques like **gradient clipping**.
* **Input Format:** Sequences like `[word1, word2, ..., wordN]` are fed one by one.
* **Loss Function:** Often uses **cross-entropy loss** in classification tasks.

