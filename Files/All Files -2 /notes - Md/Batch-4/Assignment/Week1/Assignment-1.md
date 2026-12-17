# NLP Practical Assignment: Tokenization and Sequence Data


This assignment contains 15 questions based on the concepts of tokenization and sequence data, derived from provided documents. It includes 9 Multiple Choice Questions (MCQs), 3 Multiple Select Questions (MSQs), and 3 Numerical Questions. The questions are designed to reflect practical applications, such as analyzing customer feedback for a power company or modeling sequential data patterns. Each question includes an explanatory solution to reinforce understanding.


## Multiple Choice Questions (MCQs)


1. **As a data analyst at a power company, you need to process customer feedback like "The service was great!" for sentiment analysis. What is the first step to prepare this text for machine learning?**  

   a) Translate the text to another language  

   b) Break the text into tokens  

   c) Convert the text directly to numerical vectors  

   d) Remove all punctuation  

   **Answer**: b  

   **Solution**: The first step in processing text for machine learning tasks like sentiment analysis is tokenization, which involves breaking the text into smaller, meaningful units (tokens) such as words or sentences. This structures the text for further processing, such as converting tokens to numerical representations. Translating, converting directly to vectors, or removing punctuation comes later or may not be necessary.  

   **Difficulty**: Easy  


2. **You are analyzing customer comments like "Power was out for hours." Which level of tokenization would help you separate this comment from others in a feedback document?**  

   a) Word Level  

   b) Sentence Level  

   c) Character Level  

   d) Subword Level  

   **Answer**: b  

   **Solution**: Sentence-level tokenization splits text into individual sentences, which is ideal for separating comments like "Power was out for hours." from other feedback in a document. This allows each comment to be analyzed independently, for example, to determine its sentiment.  

   **Difficulty**: Easy  


3. **You are using NLTK to tokenize customer feedback in a Google Colab notebook. Which command must you run before using `sent_tokenize` for sentence tokenization?**  

   a) `nltk.download('wordnet')`  

   b) `nltk.download('punkt')`  

   c) `nltk.download('stopwords')`  

   d) `!pip install spacy`  

   **Answer**: b  

   **Solution**: The `punkt` resource is required for NLTK's sentence tokenization (`sent_tokenize`) as it provides pre-trained models for sentence boundary detection. `wordnet` is for lexical analysis, `stopwords` is for filtering common words, and installing `spacy` is unrelated to NLTK.  

   **Difficulty**: Easy  


4. **You run the following NLTK code to process a customer complaint: `word_tokenize("Service is slow.")` What is the expected output?**  

   a) ["Service", "is", "slow"]  

   b) ["Service", "is", "slow", "."]  

   c) ["Service is slow."]  

   d) ["Service", "is", "slow", "!"]  

   **Answer**: b  

   **Solution**: NLTK's `word_tokenize` splits text into words and punctuation, treating punctuation like periods as separate tokens. For "Service is slow.", the output is ["Service", "is", "slow", "."]. The period is included as a token, and the exclamation mark is not present in the input.  

   **Difficulty**: Easy  


5. **Why do you need to convert tokenized customer feedback into numerical data for sentiment analysis?**  

   a) To make the text easier to read  

   b) To enable mathematical operations in machine learning models  

   c) To reduce the file size of the feedback  

   d) To translate the feedback into another language  

   **Answer**: b  

   **Solution**: Machine learning models, such as those for sentiment analysis, rely on numerical data for mathematical and statistical operations. Tokenized text (e.g., words or sentences) must be converted to numerical representations (e.g., vectors) to enable these computations, as models cannot directly process plain text.  

   **Difficulty**: Easy  


6. **You are building a system to predict daily customer complaint trends based on historical complaint data. Which type of data is this?**  

   a) Unordered data  

   b) Sequence data  

   c) Static data  

   d) Image data  

   **Answer**: b  

   **Solution**: Daily customer complaint trends form sequence data because the order of complaints over time matters. The sequence of complaints on previous days influences predictions for future days, unlike unordered data (e.g., a list of names) or static data (e.g., a single snapshot).  

   **Difficulty**: Easy  


7. **You are developing a chatbot that responds to customer queries like "The power is out." Why is the order of words in this query important?**  

   a) It determines the file size of the text  

   b) It affects the meaning of the query  

   c) It simplifies tokenization  

   d) It is irrelevant to the chatbot’s response  

   **Answer**: b  

   **Solution**: In language processing, the order of words is critical because it determines the meaning of the sentence. For example, "The power is out." conveys a specific issue, while reordering to "Is the power out?" changes it to a question. This is a key property of sequence data in NLP.  

   **Difficulty**: Easy  


8. **You are tasked with building a system to summarize customer feedback reports into concise summaries. What type of sequence model task is this?**  

   a) Sequence-to-One  

   b) One-to-Sequence  

   c) Sequence-to-Sequence  

   d) Non-Sequential  

   **Answer**: c  

   **Solution**: Summarizing customer feedback involves taking a sequence of text (the full report) as input and producing a shorter sequence of text (the summary) as output. This is a sequence-to-sequence task, as both input and output are sequential, unlike sequence-to-one (e.g., sentiment classification) or one-to-sequence (e.g., image captioning).  

   **Difficulty**: Medium  


9. **You are modeling customer complaint patterns using a Markov model. What does the model consider when predicting the next complaint based on the current one?**  

   a) The entire history of complaints  

   b) Only the immediately previous complaint  

   c) Future complaints  

   d) Randomly selected complaints  

   **Answer**: b  

   **Solution**: Markov models are memory-limited and predict the next state (e.g., the next complaint) based only on the immediately previous state. This simplifies computation but limits the model’s ability to capture long-term dependencies, unlike more advanced sequence models.  

   **Difficulty**: Medium  


## Multiple Select Questions (MSQs)


10. **You are analyzing customer feedback for a power company. Which levels of tokenization could you apply to break down comments like "The service was great! Power was restored quickly."? (Select all that apply)**  

    a) Sentence Level  

    b) Image Level  

    c) Word Level  

    d) Character Level  

    **Answer**: a, c, d  

    **Solution**: Tokenization can be applied at multiple levels depending on the task. Sentence-level tokenization splits the feedback into sentences (e.g., "The service was great!" and "Power was restored quickly."). Word-level tokenization breaks it into words (e.g., "The", "service", etc.). Character-level tokenization splits into individual characters (e.g., "T", "h", "e"). Image level is not a valid tokenization level for text.  

    **Difficulty**: Easy  


11. **You are building a system to analyze patterns in customer data. Which of the following datasets represent sequence data? (Select all that apply)**  

    a) A list of customer names and addresses  

    b) Daily customer complaint counts over a month  

    c) A customer feedback sentence: "The outage was frustrating."  

    d) A single customer’s account balance  

    **Answer**: b, c  

    **Solution**: Sequence data is characterized by the importance of order. Daily complaint counts over a month (b) form a sequence where the order of days matters for trend analysis. A feedback sentence (c) is sequence data because word order affects meaning. A list of names and addresses (a) is unordered, and a single account balance (d) is a single data point, not a sequence.  

    **Difficulty**: Medium  


12. **You are choosing a Markov model to predict the next word in a customer query. Which of the following are advantages of using a Markov model for this task? (Select all that apply)**  

    a) It can capture long-term dependencies  

    b) It is computationally efficient  

    c) It is simple to implement  

    d) It requires less training data  

    **Answer**: b, c, d  

    **Solution**: Markov models are advantageous because they are computationally efficient (b), simple to implement (c), and require less training data (d) due to their reliance on only the previous state. However, they cannot capture long-term dependencies (a), as they only consider the immediately previous state, which is a limitation for complex tasks.  

    **Difficulty**: Medium  


## Numerical Questions


13. **You are processing a customer complaint: "The power is out!" How many tokens are produced when this text is tokenized at the word level using NLTK? (Include punctuation as tokens.)**  

    **Answer**: 5  

    **Solution**: Using NLTK’s `word_tokenize`, the text "The power is out!" is split into: ["The", "power", "is", "out", "!"]. This results in 5 tokens, including the exclamation mark as a separate token. Punctuation is treated as a token in word-level tokenization with NLTK.  

    **Difficulty**: Easy  


14. **You are analyzing a feedback document with the text: "The service was great. Power was restored quickly! I am satisfied." How many sentences are produced when this text is tokenized at the sentence level using NLTK?**  

    **Answer**: 3  

    **Solution**: Using NLTK’s `sent_tokenize`, the text is split into three sentences: ["The service was great.", "Power was restored quickly!", "I am satisfied."]. NLTK’s `punkt` model correctly identifies sentence boundaries based on punctuation, resulting in 3 sentences.  

    **Difficulty**: Easy  


15. **You are modeling customer complaint frequency using the Fibonacci sequence as a simplified analogy, where each day’s complaints are the sum of the two previous days’ complaints. Given the sequence of complaints for the first 7 days: 0, 1, 1, 2, 3, 5, 8, what is the number of complaints on the 8th day?**  

    **Answer**: 13  

    **Solution**: In the Fibonacci sequence, each number is the sum of the two preceding ones. The given sequence is 0, 1, 1, 2, 3, 5, 8. The 7th day has 8 complaints, and the 6th day has 5 complaints. The number of complaints on the 8th day is 5 + 8 = 13.  

    **Difficulty**: Medium