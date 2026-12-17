# Pre-Read — Session 4.2
## MasterClass: The Data and Intelligence Landscape

Read before class (10–15 minutes). This session is conceptual — no coding — so come ready to discuss, not just recall syntax.

---

### The information lifecycle

**Definition:** The stages data passes through — generated, stored, processed, and consumed — from creation to the moment it drives a decision.

- **Generated:** created by an action — a click, a sensor reading, a transaction
- **Stored:** lands somewhere durable — a database, a data lake — so it isn't lost
- **Processed:** cleaned, combined, and summarized into something usable (this is most of what a data analyst does)
- **Consumed:** reaches a person or system that acts on it — a dashboard, a report, a model's automatic decision

**Try this yourself:** think of one everyday digital action (ordering food, streaming a show, a fitness app tracking a run) and write one sentence for each of the four stages.

---

### Structured, semi-structured, and unstructured data

**Definition:** Data is classified by how rigidly it fits a predefined structure, which affects how it can be stored and analyzed.

| Type | What it looks like | Example |
|---|---|---|
| Structured | Fixed rows and columns, known schema | A SQL table like `orders` |
| Semi-structured | Some organization, but flexible shape | JSON from an app log or API |
| Unstructured | No predefined structure | Photos, audio, free-text reviews |

```json
{
  "order_id": 21,
  "customer": {"name": "Rohan Gupta", "city": "Chennai"},
  "items": [
    {"product": "Wireless Mouse", "qty": 2}
  ]
}
```
This is semi-structured — there's clear structure, but it's flexible enough that you can't drop it straight into a SQL table without reshaping it first.

---

### The modern AI and analytics ecosystem

**Definition (conceptual):** A rough map of the roles and tools that turn raw data into decisions.

```
Raw Data → Data Engineering → Data Analysis → Data Science / ML → Decision / Product
```

- **Data engineers** build the pipelines and storage that hand analysts queryable data
- **Data analysts** (where this course is training you) use SQL and Python to find and explain what's happening
- **Data scientists** build on analysts' findings to train models that scale a decision automatically
- The **decision** ships as a report, a dashboard, or a feature in a product

---

### Why machine learning emerged

**Definition (conceptual):** Machine learning is a shift from writing explicit rules by hand to giving a computer many labeled examples and letting it learn the pattern itself.

Traditional software: a programmer writes `if / then` rules directly. This breaks down for problems too complex to enumerate by hand — like recognizing a cat in a photo, or predicting which customers will churn. Machine learning instead learns the pattern statistically from examples, producing a model that predicts on new data.

**Why this matters for you specifically:** every model built later in this course is only as good as the data that trained it — and finding, cleaning, and understanding that data is exactly the analyst work you're building toward right now.

---

### Come to class ready to discuss:

1. Pick one everyday app. Where in its data lifecycle do you think the most value gets created — and where's the most risk of something going wrong?
2. Give one real example each of structured, semi-structured, and unstructured data you've personally generated this week.
3. Why might "the model failed" often actually mean "the data feeding the model was the problem"?
