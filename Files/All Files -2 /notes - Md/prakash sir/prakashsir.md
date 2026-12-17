# Batch 4 - Module C End Exam  - Set 02


## Question 1 (MCQ) 
You train a Naive Bayes model on email classification:
"Meeting confirmed" → work
"Dinner tonight" → personal
"Project deadline" → work
"Happy birthday" → personal

Now test with:

```Python
["Project meeting tonight"]
```

**Options:**  
A) ['work']
B) ['personal']
C) ['neutral']
D) Raises error due to unseen words
 
**Correct Answer:** A

---

## Question 2 (MCQ) 

A wildlife researcher is building an AI model to identify bird species from audio recordings. The engineer first generates a spectrogram of the bird calls, but later switches to a Mel spectrogram.

Why?


**Options:**
A) Mel spectrograms are smaller in size
B) Mel spectrograms represent frequencies closer to human auditory perception
C) Spectrograms cannot be used for natural sounds
D) Mel spectrograms are just colorful versions

**Correct Answer:** B

---

## Question 3 (MCQ) 

In a travel planning app, a user types:
“Tomorrow morning I have a ___ at the airport.”

Identify the most probable missing word in the context of airport. 

**Options:**
A) Flight
B) Meeting
C) Concert
D) Movie

**Correct Answer:** A

---

## Question 4 (MCQ)

You’re building a chatbot that analyzes customer complaints. The model is:

```python
Embedding(vocab_size, 50)
SimpleRNN(64, return_sequences=True)
SimpleRNN(32)
Dense(1, activation='sigmoid')

```

**Options**
A) 50 layers
B) 1 layer with 64 units
C) 2 RNN layers (64 units and 32 units)
D) 32 layers with 1 unit each

** Correct Answer**: C

---

## Question 5 (MCQ)

In a banking chatbot, the sentence is:
“I want to transfer money but my account balance is low.”

What does the Query vector for "transfer" represent in self-attention?

**Options:**
A) What "transfer" looks for in other words
B) The fixed meaning of "transfer"
C) The position of "transfer" in the sentence
D) The final prediction of the chatbot

**Correct Answer**: A

---

## Question 6 (MCQ)

You run this code:

```python
from transformers import pipeline

summarizer = pipeline("summarization", model="facebook/bart-large-cnn")
text = "Deep learning models like transformers are widely used in NLP tasks such as translation, summarization, and text generation."

result = summarizer(text, max_length=20, min_length=5, do_sample=False)
print(result[0]['summary_text'])


summary = summarizer(text, max_length=50, min_length=20, do_sample=False)
print(summary[0]['summary_text'])
```

What will this program do?

**Options**
A) Generate a shorter version of the input text
B) Translate the text into another language that is asked
C) Classify the text into categories
D) Generate random variations of the text

** Correct Answers**: A

---

## Question 7 (MSQ)

You are building a medical translation app that converts English patient notes into Spanish. Why is attention important here?

**Options:**
A) It allows the decoder to focus on medically relevant words (e.g., symptoms, drugs)
B) It reduces the encoder output to a fixed vector, making translation simpler
C) It helps in handling long notes without forgetting earlier information
D) It eliminates the need for embeddings in the model

**Correct Answers:** A, C

---

## Question 8 (MSQ)

You compare three models for predictive typing in a messaging app: N-gram, RNN, Transformer. Which statements are correct?

**Options:**
A) N-gram predictions break down if the context goes beyond its fixed window
B) RNNs can capture longer context but may struggle with very long sequences
C) Transformers handle global context effectively using self-attention
D) Transformers always ignore earlier tokens once new ones are added

**Correct Answers:** A, B, C

---

## Question 9 (MSQ) 

You are training an RNN to generate song lyrics character by character. Which of the following are true about how RNNs process sequences?

**Options:** 
A) RNNs maintain a hidden state that carries information from previous steps
B) RNNs can suffer from vanishing gradients when processing long sequences
C) RNNs process all tokens in parallel during training
D) RNNs are well-suited for sequence data like text or time series

**Correct Answers:** A, B, D

---

## Question 10 (NAT)

A Transformer model uses multi-head attention with 8 heads.
If each head outputs a 64-dimensional vector, what is the combined output dimension before the final linear projection?

** Correct Answer**: 512

---



| Question Type            | Total Marks   | No. of Questions | Marks per Question |
| ------------------------ | ------------- | ---------------- | ------------------ |
| Section A - GCNs         | 25 Marks      | 4 (1 OR option)  | 5, 6, 6, 8         |
| Section B - RL           | 25 Marks      | 4 (1 OR option)  | 5, 8, 4, 7         |
| Section C - DDPMs        | 25 Marks      | 4 (1 OR option)  | 6, 7, 6, 6         |
| Section D - Transformers | 25 Marks      | 4 (1 OR option)  | 6, 9, 5, 5         |
| **Total**                | **100 Marks** | –                |               |
