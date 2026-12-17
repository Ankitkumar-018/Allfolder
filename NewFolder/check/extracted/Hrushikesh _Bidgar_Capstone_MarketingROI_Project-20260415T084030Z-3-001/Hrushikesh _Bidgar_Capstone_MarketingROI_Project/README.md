# 📊 Customer Churn Prediction & Analytics Pipeline

## Project Overview

This project builds an end-to-end **data analytics and machine learning pipeline** to analyze user behavior and predict customer churn.
The goal is to identify users who are likely to stop using the service and help the business take proactive retention actions.

The project covers the complete analytics workflow:

Raw Data → ETL Pipeline → Feature Engineering → Data Analysis → Machine Learning Model → Executive Dashboard

---

## 🎯 Business Objective

Customer churn significantly impacts revenue.
This project aims to:

* Identify patterns in user engagement and payments
* Build a churn prediction model
* Provide insights through analytics and dashboards
* Support data-driven retention strategies

---

## 🗂 Project Structure

```
project/
│
├── data/
│   ├── dim_users_enriched.csv
│   ├── fact_user_weekly.csv
│   └── model_churn_dataset.csv
│
├── etl/
│   └── etl_pipeline.py
│
├── analysis/
│   └── analysis.ipynb
│
├── models/
│   ├── train_model.py
│   └── churn_model.pkl
│
├── dashboard/
│   └── executive_dashboard.xlsx
│
├── raw_data/
│   ├── users.csv
│   ├── usage_daily.csv
│   └── payments.csv
│
└── README.md
```

---

## ⚙️ ETL Pipeline

The ETL pipeline performs the following tasks:

1. Extract raw datasets

   * users
   * daily usage
   * payments

2. Data Cleaning

   * Remove duplicates
   * Convert date fields
   * Handle missing values

3. Feature Engineering

   * Last active date
   * Total usage days
   * Total revenue
   * User tenure

4. Create curated dataset

Output file:

```
data/dim_users_enriched.csv
```

Run ETL pipeline:

```
python etl/etl_pipeline.py
```

---

## 📈 Data Analysis

The notebook performs:

* Exploratory Data Analysis (EDA)
* User behavior analysis
* KPI exploration
* Churn insights

Notebook:

```
analysis/analysis.ipynb
```

---

## 🤖 Machine Learning Model

A **Random Forest classifier** is used to predict customer churn.

### Model Features

Examples include:

* user tenure
* usage activity
* payment behavior
* engagement metrics

### Model Evaluation Metrics

* Accuracy
* ROC AUC
* Classification Report

### Train the Model

```
python models/train_model.py
```

Output:

```
models/churn_model.pkl
```

---

## 📊 Executive Dashboard

The dashboard provides business insights including:

* user engagement trends
* churn indicators
* revenue metrics
* behavioral segmentation

File:

```
dashboard/executive_dashboard.xlsx
```

---

## 🛠 Technologies Used

* Python
* Pandas
* Scikit-learn
* Jupyter Notebook
* Excel Dashboard
* Joblib

---

## 📊 Project Workflow

```
Raw Data
   ↓
ETL Pipeline
   ↓
Feature Engineering
   ↓
Exploratory Data Analysis
   ↓
Churn Prediction Model
   ↓
Business Dashboard
```

---

## 🚀 Key Outcomes

* Built a reproducible **ETL pipeline**
* Engineered behavioral features for churn prediction
* Trained a **machine learning model**
* Generated insights through **data analysis**
* Presented findings using an **executive dashboard**

---

## 📌 Future Improvements

* Add model hyperparameter tuning
* Deploy model using API
* Create interactive dashboard (Power BI / Tableau)
* Implement real-time prediction pipeline

---

## 👨‍💻 Author

Hrushikesh Bidgar
Business Analytics | Data Analytics Enthusiast
