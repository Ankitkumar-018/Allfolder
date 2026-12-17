

### **1. Vanishing Gradients Problem**

* **What is it?**
  When training deep neural networks (especially RNNs), gradients (used to update weights) become very **small** as they are backpropagated through layers or time steps.

* **Why is it a problem?**

  * The network **stops learning** long-term dependencies.
  * Weights barely update → model doesn’t improve.
  * Mostly affects RNNs and deep networks during training.

* **Example:**
  In a long sentence, early words may not influence the output much because their gradients vanish.

* **Solutions:**

  * Use **LSTM** or **GRU** networks.
  * Use **ReLU** activation instead of sigmoid/tanh in deep networks.
  * Apply **gradient clipping**.

---

### **2. GRUs (Gated Recurrent Units)**

* **What is it?**
  A type of RNN designed to **solve the vanishing gradient problem** and **remember long-term dependencies** in sequences.

* **Main Idea:**
  GRUs use **gates** to control what information to keep and what to forget.

* **Key Components:**

  * **Update Gate (z):** Decides how much of the past info to keep.
  * **Reset Gate (r):** Decides how much past info to forget.

* **Why Use GRU?**

  * Simpler than LSTM (fewer gates).
  * Faster to train.
  * Works well for many sequence tasks like translation, sentiment analysis, etc.

* **When to use:**
  When you need a balance between model complexity and performance for sequential data.

