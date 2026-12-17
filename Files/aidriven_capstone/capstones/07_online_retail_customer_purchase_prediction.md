# Capstone 7: Online Retail Repeat Purchase Prediction

> See [00_common_guidelines.md](00_common_guidelines.md) for tools, deliverables, and evaluation criteria shared across all 7 capstones.

**Domain:** E-commerce | **ML Task:** Classification | **Difficulty:** Easy–Intermediate | **Duration:** 10 Days

---

## 1. Business Context

An online retailer wants to know which customers are likely to make a repeat purchase, so the
marketing team can target them with follow-up offers.

## 2. Problem Statement

Predict whether a customer will make a repeat purchase (more than 1 order) based on their first
order's value, quantity, and country.

## 3. Dataset

- **Name:** Online Retail Dataset
- **Link:** https://www.kaggle.com/datasets/vijayuv/onlineretail
- **Target (engineered):** `RepeatCustomer` (Yes/No) — built by checking if a `CustomerID` has more than 1 unique `InvoiceNo`
- **Key columns:** `InvoiceNo`, `CustomerID`, `Quantity`, `UnitPrice`, `Country`, `InvoiceDate`

## 4. SQL Questions (5, including one subquery)

1. Count of orders grouped by `Country`.
2. Total spend (`Quantity * UnitPrice`) grouped by `CustomerID`, top 10 highest.
3. Count of distinct `InvoiceNo` per `CustomerID` (to identify repeat vs. one-time customers).
4. Average order value grouped by `Country`.
5. List customers whose total spend is above the overall average customer spend using a subquery on the grouped totals.

## 5. EDA with Seaborn (6–7 charts)

1. `countplot` of `RepeatCustomer`
2. `countplot` of top 5 `Country` by order count
3. `histplot` of order value (`Quantity * UnitPrice`)
4. `boxplot` of order value by `RepeatCustomer`
5. Correlation `heatmap` of `Quantity`, `UnitPrice`, order value
6. `barplot` of repeat-customer rate by `Country` (top 5)
7. (Optional) `scatterplot` of `FirstOrderValue` vs `FirstOrderQuantity`, colored by `RepeatCustomer`

Write 1–2 lines of observation under each chart.

## 6. Feature Engineering

- Build `RepeatCustomer` label by grouping on `CustomerID` and counting unique `InvoiceNo`.
- Compute `FirstOrderValue` and `FirstOrderQuantity` per customer (from their earliest invoice).
- One-hot encode top 5 `Country` values, group the rest as "Other".
- Drop rows with missing `CustomerID` (can't label them).
- **Derived feature:** create `AvgItemPrice = FirstOrderValue / (FirstOrderQuantity + 1)` per customer's first order.

## 7. Models (3)

1. **Logistic Regression** (baseline)
2. **Decision Tree Classifier**
3. **Random Forest Classifier**

**Metrics:** Accuracy, Precision, Recall, F1-score, Confusion Matrix.

## 8. Business Insights

1. Does a higher first-order value predict repeat purchases?
2. Which countries have the highest repeat-customer rate?
3. One simple recommendation for marketing (e.g., target first-time buyers above a certain order value).

## 9. Prototype

Write a Python function `predict_repeat_customer(first_order_value, first_order_quantity, country)`
that returns "Likely Repeat Customer" or "Likely One-time Customer" plus a probability, using the
best of the 3 models. A small Streamlit app is encouraged but optional.

## 10. Optional Add-ons (only if time allows)

- Segment customers into 3 simple spend tiers (Low/Medium/High) and compare repeat rate.
- Feature importance chart from the Random Forest model.
- Ask an LLM to draft a short marketing message idea for the highest-potential customer segment.
