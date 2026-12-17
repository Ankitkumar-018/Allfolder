# Business Analytics and Machine Learning Project

## Project Overview

You are working as a Business Analyst/Data Analyst for a company that wants to use data-driven decision-making to improve customer retention, customer segmentation, marketing efficiency, sales performance, and product recommendations.

This project is divided into multiple independent parts. Each part focuses on a different business problem and must be submitted separately.

Each part should be treated as a separate project.

You must complete each part independently and submit a separate public GitHub repository link for each part.

---

# Dataset Folder

Use the datasets provided in the Google Drive folder below.

**Dataset Folder Link:** [https://drive.google.com/drive/folders/1XC-00liRViTlyeFaig3mYTkQcBrheph6?usp=sharing](https://drive.google.com/drive/folders/1XC-00liRViTlyeFaig3mYTkQcBrheph6?usp=sharing)

Each part has a separate dataset file. Use only the dataset relevant to that part.

---

# Part 1: E-Commerce Customer Segmentation using RFM and Clustering

## Business Context

An e-commerce company wants to understand its customers better so that it can design targeted marketing campaigns, improve customer retention, and identify high-value customer groups.

The company has transaction-level purchase data containing invoice details, product details, quantities, prices, dates, customers, and countries. However, the raw data may contain missing values, cancelled orders, invalid quantities, and inconsistent records.

Your task is to analyze the transaction data, create customer-level features, and segment customers using clustering.

---

## Dataset

Use the dataset provided for Part 1 from the dataset folder.

**Dataset Folder Link:** [https://drive.google.com/drive/folders/1XC-00liRViTlyeFaig3mYTkQcBrheph6?usp=sharing](https://drive.google.com/drive/folders/1XC-00liRViTlyeFaig3mYTkQcBrheph6?usp=sharing)

Expected dataset type: E-commerce transaction dataset.

The dataset may contain columns such as:

- Invoice number
- Stock code or product ID
- Product description
- Quantity
- Invoice date
- Unit price
- Customer ID
- Country

---

## Tasks

## 1. Data Understanding

Explain the dataset clearly.

You should cover:

- What each column represents
- What a single row represents
- What type of business this dataset belongs to
- What kind of customer or sales analysis can be done using this dataset
- What business questions can be answered using this dataset
- What business questions cannot be answered because of missing information

Example: If cost price is not available, profit cannot be calculated accurately.

---

## 2. Data Cleaning

Clean the dataset before analysis.

You should check and handle:

- Missing customer IDs
- Missing product descriptions
- Negative quantities
- Zero or negative quantities
- Zero or negative unit prices
- Cancelled or returned invoices
- Duplicate records
- Incorrect data types
- Invalid customer or transaction records

Clearly explain every cleaning step.

---

## 3. Feature Engineering

Create customer-level features from transaction-level data.

You should create features such as:

- Total revenue per customer
- Total number of purchases
- Total quantity purchased
- Average order value
- Recency of last purchase
- Frequency of purchases
- Monetary value
- Number of unique products purchased
- Country of customer

Create an RFM table using:

- Recency
- Frequency
- Monetary value

---

## 4. Exploratory Data Analysis

Perform EDA to understand customer and sales behavior.

Answer questions such as:

- Which countries generate the highest sales?
- Which products are sold the most?
- Which products generate the highest revenue?
- What is the distribution of customer purchase frequency?
- What is the distribution of order value?
- Are there outliers in quantity, price, or revenue?
- How do customer purchase patterns vary across countries?
- Which customers appear to be high-value customers?

Use suitable visualizations such as:

- Bar charts
- Histograms
- Box plots
- Line charts
- Heatmaps, if applicable

Each chart should have a short interpretation.

---

## 5. Customer Segmentation using K-Means

Apply K-Means clustering on customer-level data.

You must:

- Select relevant features for clustering
- Normalize or scale the data
- Use the elbow method to choose a suitable number of clusters
- Train the K-Means model
- Assign cluster labels to customers
- Analyze each cluster

---

## 6. Cluster Interpretation

For each cluster, explain:

- Customer behavior
- Spending pattern
- Purchase frequency
- Recency pattern
- Possible customer type
- Business value of the segment

You may name clusters such as:

- High Value Loyal Customers
- Recent Low-Spend Customers
- Inactive Customers
- Bulk Buyers
- Occasional Buyers
- At-Risk Customers

---

## 7. Business Recommendations

Provide actionable business recommendations for each customer segment.

Examples:

- Loyalty rewards for high-value customers
- Re-engagement campaigns for inactive customers
- Personalized offers for frequent buyers
- Product recommendations for bulk buyers
- Country-specific marketing strategies
- Special discounts for customers with declining activity

Your recommendations must be directly connected to your analysis.

---

## Expected Output

Your GitHub repository should include:

```
README.md
notebook.ipynb or main.py
requirements.txt
dataset_source.md
/images or /outputs
```

Your README should include:

- Project title
- Business problem
- Dataset description
- Data cleaning summary
- Feature engineering summary
- EDA insights
- Clustering approach
- Cluster interpretation
- Final business recommendations
- How to run the project

---

# Part 2: Market Basket Analysis and Product Recommendation

## Business Context

A retail company wants to improve product placement, cross-selling, upselling, and promotional bundling.

The company wants to understand which products are frequently purchased together so that it can make better product recommendations and design better offers.

Your task is to perform Market Basket Analysis using transaction data and generate association rules.

---

## Dataset

Use the dataset provided for Part 2 from the dataset folder.

**Dataset Folder Link:** [https://drive.google.com/drive/folders/1XC-00liRViTlyeFaig3mYTkQcBrheph6?usp=sharing](https://drive.google.com/drive/folders/1XC-00liRViTlyeFaig3mYTkQcBrheph6?usp=sharing)

Expected dataset type: Retail transaction basket dataset.

The dataset may contain columns such as:

- Transaction ID or invoice number
- Product name or product ID
- Quantity
- Customer ID, if available
- Invoice date, if available

---

## Tasks

## 1. Data Understanding

Explain the dataset clearly.

You should cover:

- What a transaction means
- What an item means
- What each row represents
- Why Market Basket Analysis is useful for the business
- How product associations can help in cross-selling and upselling

---

## 2. Data Cleaning

Clean the dataset before creating baskets.

You should check and handle:

- Cancelled transactions
- Missing product names
- Invalid quantities
- Duplicate transaction-product records
- Rare or invalid products, if required
- Incorrect data types

Clearly explain the cleaning process.

---

## 3. Transaction Basket Preparation

Convert the data into a suitable basket format.

Each transaction should show whether a product was purchased or not.

Example format:

| Transaction ID | Product A | Product B | Product C |
| --- | --- | --- | --- |
| T001 | 1 | 0 | 1 |
| T002 | 0 | 1 | 1 |

You should clearly explain how the raw transaction data was converted into this format.

---

## 4. Frequent Itemset Generation

Generate frequent itemsets using either:

- Apriori algorithm
or
- FP-Growth algorithm

You must:

- Try different minimum support values
- Observe how the number of itemsets changes
- Choose a reasonable support value
- Explain why you chose that value

---

## 5. Association Rule Generation

Generate association rules using:

- Support
- Confidence
- Lift

Explain the meaning of each metric in your own words.

You should explain:

- What support tells us
- What confidence tells us
- What lift tells us
- Why lift greater than 1 is generally useful

---

## 6. Rule Filtering and Interpretation

Filter rules based on meaningful thresholds.

For example:

- Minimum support
- Minimum confidence
- Minimum lift

Interpret at least 10 useful association rules.

For each selected rule, explain:

- Antecedent
- Consequent
- Support
- Confidence
- Lift
- Business meaning of the rule

Example interpretation:

```
If customers buy Product A, they are also likely to buy Product B. Since the lift is greater than 1, this relationship is stronger than random chance.
```

---

## 7. Business Recommendations

Provide practical recommendations such as:

- Which products should be bundled together?
- Which products can be placed near each other?
- Which products can be used for cross-selling?
- Which products can be used in promotional campaigns?
- Which rules should be ignored despite high confidence or support?
- How can these insights improve sales or customer experience?

Your recommendations must be linked to the association rules you generated.

---

## Expected Output

Your GitHub repository should include:

```
README.md
notebook.ipynb or main.py
requirements.txt
dataset_source.md
/images or /outputs
```

Your README should include:

- Project title
- Business problem
- Dataset description
- Data cleaning summary
- Basket preparation method
- Frequent itemsets summary
- Association rules summary
- Top rules with interpretation
- Final business recommendations
- How to run the project

---

# Part 3: Customer Churn Prediction and Retention Strategy

## Business Context

A telecom or subscription-based company is facing customer churn.

Churn means customers are leaving the company’s service.

Acquiring new customers is expensive, so the company wants to identify customers who are likely to churn and take preventive action.

Your task is to build a classification model that predicts whether a customer is likely to churn and recommend retention strategies.

---

## Dataset

Use the dataset provided for Part 3 from the dataset folder.

**Dataset Folder Link:** [https://drive.google.com/drive/folders/1XC-00liRViTlyeFaig3mYTkQcBrheph6?usp=sharing](https://drive.google.com/drive/folders/1XC-00liRViTlyeFaig3mYTkQcBrheph6?usp=sharing)

Expected dataset type: Customer churn dataset.

The dataset may contain columns such as:

- Customer ID
- Gender
- Senior citizen status
- Partner status
- Dependent status
- Tenure
- Contract type
- Internet service
- Phone service
- Payment method
- Monthly charges
- Total charges
- Churn status

The dataset must contain a target column that indicates whether the customer churned or not.

---

## Tasks

## 1. Business Problem Understanding

Explain the business problem.

You should cover:

- What churn means
- Why churn is a business problem
- Why predicting churn is useful
- Why customer retention is important
- Why false negatives may be more costly than false positives in churn prediction

---

## 2. Data Understanding

Explain the dataset clearly.

You should cover:

- What each important column represents
- Which columns are numerical
- Which columns are categorical
- Which column is the target variable
- Whether the problem is classification or regression
- Why this is a supervised learning problem

---

## 3. Data Cleaning and Preprocessing

Perform preprocessing steps such as:

- Handling missing values
- Correcting data types
- Encoding categorical variables
- Removing irrelevant columns such as customer ID
- Scaling numerical columns, if required
- Splitting data into training and testing sets

Clearly explain each preprocessing step.

---

## 4. Exploratory Data Analysis

Analyze churn patterns using visualizations.

You should explore:

- Overall churn rate
- Churn by contract type
- Churn by tenure
- Churn by monthly charges
- Churn by payment method
- Churn by internet service type
- Churn by senior citizen status
- Relationship between tenure, charges, and churn

Each chart should include a short business interpretation.

---

## 5. Model Building

Build at least two classification models.

You may use:

- Logistic Regression
- Decision Tree
- K-Nearest Neighbors
- Support Vector Machine

Train the models and generate predictions on the test data.

---

## 6. Model Evaluation

Evaluate each model using:

- Accuracy
- Confusion matrix
- Precision
- Recall
- F1 score

Explain the business meaning of:

- True Positive
- True Negative
- False Positive
- False Negative

Compare the models and choose the most suitable one for the business problem.

Your final model choice should not be based only on accuracy. You should explain which metric matters most for churn prediction and why.

---

## 7. Churn Risk Interpretation

Use the model output to identify:

- High-risk customers
- Medium-risk customers
- Low-risk customers

Explain what type of customers are most likely to churn.

For example:

- Short-tenure customers
- Month-to-month contract customers
- High monthly charge customers
- Customers using specific payment methods
- Customers with fewer subscribed services

---

## 8. Retention Recommendations

Provide business recommendations such as:

- Discounts for high-risk customers
- Contract upgrade offers
- Better support for specific customer groups
- Payment method interventions
- Loyalty benefits for long-term customers
- Early engagement for new customers

Your recommendations must be connected to your model and EDA findings.

---

## Expected Output

Your GitHub repository should include:

```
README.md
notebook.ipynb or main.py
requirements.txt
dataset_source.md
/images or /outputs
```

Your README should include:

- Project title
- Business problem
- Dataset description
- Data cleaning and preprocessing summary
- EDA insights
- Models used
- Model evaluation results
- Confusion matrix
- Final model selection
- Retention strategy
- How to run the project

---

# Part 4: Marketing Budget Optimization using Linear Regression

## Business Context

A company spends money on different marketing channels such as TV, radio, social media, and digital ads.

The leadership team wants to understand which marketing channel is giving the best return and how future marketing budgets should be allocated.

Your task is to analyze marketing spend data, build a regression model, and recommend how the company should optimize its marketing budget.

---

## Dataset

Use the dataset provided for Part 4 from the dataset folder.

**Dataset Folder Link:** `https://drive.google.com/drive/folders/1XC-00liRViTlyeFaig3mYTkQcBrheph6?usp=sharing`

Expected dataset type: Marketing or advertising spend dataset.

The dataset may contain columns such as:

- TV spend
- Radio spend
- Social media spend
- Digital ad spend
- Sales
- Revenue

The dataset must have numerical marketing spend columns and a numerical sales/revenue target column.

---

## Tasks

## 1. Business Problem Understanding

Explain the business problem.

You should cover:

- Why marketing budget optimization is important
- What the company wants to predict
- Which columns are independent variables
- Which column is the dependent variable
- Why this is a regression problem
- How regression can help in business decision-making

---

## 2. Data Understanding and Cleaning

Perform:

- Dataset overview
- Missing value check
- Duplicate check
- Data type correction
- Outlier identification
- Summary statistics

Clearly explain the quality of the data before modeling.

---

## 3. Exploratory Data Analysis

Analyze relationships between marketing channels and sales.

You should include:

- Distribution of each marketing spend channel
- Distribution of sales or revenue
- Scatter plot of each channel vs sales
- Correlation heatmap
- Channel-wise impact discussion

Each visualization should include a short interpretation.

---

## 4. Model Building

Build a multiple linear regression model using marketing spend as input variables and sales/revenue as the target variable.

You must:

- Split data into training and testing sets
- Train the regression model
- Predict sales or revenue
- Interpret model coefficients

Explain what each coefficient means in business terms.

Example:

```
If the coefficient of radio spend is high and positive, it means radio spend has a strong positive relationship with sales.
```

---

## 5. Model Evaluation

Evaluate the model using suitable regression metrics such as:

- Mean Absolute Error
- Mean Squared Error
- Root Mean Squared Error
- R² Score

Explain what the evaluation results mean in business terms.

---

## 6. ROI or ROAS Analysis

Calculate and interpret marketing effectiveness.

You may calculate:

- Revenue generated per channel
- Return on Ad Spend
- Relative impact of each channel
- Channel efficiency based on model coefficients

Explain which channels appear more efficient and which appear less efficient.

---

## 7. Budget Recommendation

Based on your analysis, recommend:

- Which channel should receive more budget
- Which channel should receive less budget
- Whether any channel appears ineffective
- What additional data would improve the analysis
- What risks should the company consider before changing budgets

Your recommendation should be specific and supported by your analysis.

---

## Expected Output

Your GitHub repository should include:

```
README.md
notebook.ipynb or main.py
requirements.txt
dataset_source.md
/images or /outputs
```

Your README should include:

- Project title
- Business problem
- Dataset description
- Data cleaning summary
- EDA insights
- Regression model summary
- Model evaluation
- Coefficient interpretation
- Budget recommendation
- How to run the project

---

# Part 5: Customer Lifetime Value Analysis and Future Spending Prediction

## Business Context

A company wants to increase revenue from existing customers instead of spending heavily on acquiring new customers.

To do this, the company wants to understand customer value and predict which customers are likely to spend more in the future.

Your task is to analyze customer behavior, estimate customer value, segment customers, and build a model to predict future spending.

---

## Dataset

Use the dataset provided for Part 5 from the dataset folder.

**Dataset Folder Link:** [https://drive.google.com/drive/folders/1XC-00liRViTlyeFaig3mYTkQcBrheph6?usp=sharing](https://drive.google.com/drive/folders/1XC-00liRViTlyeFaig3mYTkQcBrheph6?usp=sharing)

Expected dataset type: Customer behavior and future spending dataset.

The dataset may contain columns such as:

- Customer ID
- Age
- Income
- Website visits
- Previous spending
- Number of orders
- Average order value
- Active days
- Return rate
- Cancellation rate
- Future spending
- Customer value score

The dataset must contain a numerical target variable representing future customer spending or customer value.

---

## Tasks

## 1. Business Problem Understanding

Explain the business problem.

You should cover:

- What Customer Lifetime Value means
- Why increasing LTV is important
- How LTV is different from one-time sales
- Why targeting existing customers can be more efficient than acquiring new ones
- How future spending prediction can help the business

---

## 2. Data Understanding

Explain the dataset clearly.

You should cover:

- What each important column means
- Which columns represent customer behavior
- Which columns represent customer value
- Which columns may influence future spending
- Which column will be used as the target variable
- Why this is a regression problem

---

## 3. Data Cleaning and Feature Engineering

Perform:

- Missing value handling
- Duplicate handling
- Data type correction
- Outlier analysis
- Creation of customer-level features

Possible features include:

- Total orders
- Average order value
- Total previous spending
- Visit frequency
- Recency
- Return rate
- Cancellation rate
- Engagement score
- Spending growth

Clearly explain the features you created and why they are useful.

---

## 4. Exploratory Data Analysis

Analyze customer value and spending behavior.

You should explore:

- Distribution of customer spending
- Relationship between income and spending
- Relationship between website visits and spending
- Relationship between previous spending and future spending
- Relationship between order count and future spending
- Correlation between numerical features
- Outliers in customer value

Use suitable visualizations and provide interpretations.

---

## 5. Customer Segmentation

Segment customers into meaningful groups such as:

- High-value customers
- Medium-value customers
- Low-value customers
- High-potential customers
- Low-engagement customers
- At-risk valuable customers

You may use:

- Business rules
or
- Clustering

Explain the logic behind your segmentation.

---

## 6. Future Spending Prediction

Build a regression model to predict future spending.

You may use:

- Linear Regression
- Decision Tree Regressor
- Random Forest Regressor, if you want to explore beyond the syllabus

Evaluate the model using suitable regression metrics such as:

- Mean Absolute Error
- Mean Squared Error
- Root Mean Squared Error
- R² Score

Explain the model performance in business terms.

---

## 7. Business Recommendations

Provide recommendations such as:

- Which customers should receive premium offers?
- Which customers should receive discounts?
- Which customers should be targeted for upselling?
- Which customers need re-engagement?
- Which customers should not receive expensive offers?
- How can the company increase LTV?

Your recommendations must be connected to your analysis and model output.

---

## Expected Output

Your GitHub repository should include:

```
README.md
notebook.ipynb or main.py
requirements.txt
dataset_source.md
/images or /outputs
```

Your README should include:

- Project title
- Business problem
- Dataset description
- Data cleaning and feature engineering summary
- EDA insights
- Customer segmentation summary
- Regression model summary
- Model evaluation
- Final LTV growth strategy
- How to run the project

---

# Common GitHub Repository Requirements

Each part must be submitted as a separate public GitHub repository.

Do not combine multiple parts in one repository.

Each repository must contain:

```
README.md
notebook.ipynb or main.py
requirements.txt
dataset_source.md
/images or /outputs
```

---

## README.md Requirements

Each README file must include:

```
1. Project Title
2. Business Problem
3. Dataset Source
4. Dataset Description
5. Tools and Libraries Used
6. Steps Performed
7. Data Cleaning Summary
8. Key EDA Insights
9. Model/Analysis Summary
10. Final Business Recommendations
11. How to Run the Project
```

---

## Dataset Source Format

In the README, mention the dataset source as:

```
Dataset Source: Provided academic project dataset.
Dataset Folder Link: https://drive.google.com/drive/folders/1XC-00liRViTlyeFaig3mYTkQcBrheph6?usp=sharing
```

---

## Code Requirements

Your notebook or code should be clear and readable.

Use proper section headings such as:

```
1. Import Libraries
2. Load Dataset
3. Data Understanding
4. Data Cleaning
5. Exploratory Data Analysis
6. Feature Engineering
7. Model Building / Analysis
8. Evaluation
9. Business Insights
10. Final Recommendations
```

---

## Visualization Requirements

Include relevant charts wherever required.

Charts should have:

- Proper title
- X-axis label
- Y-axis label
- Clear interpretation below the chart

Do not add charts without explanation.

---

## Business Recommendation Requirements

Recommendations should be practical and connected to your analysis.

Avoid generic recommendations such as:

```
The company should improve marketing.
The company should focus on customers.
The company should increase sales.
```

Instead, write specific recommendations such as:

```
Customers in Cluster 2 have high monetary value but low recent activity. The company should target them with personalized reactivation offers.
```

---

# Submission Guidelines

Submit only the public GitHub repository link.

No ZIP files.

No PDF files.

No Google Drive links as final submission.

No screenshots as final submission.

One repository per part.

Each repository must be public.

Do not submit multiple parts in the same repository.

Each submitted repository must contain a complete README file and executable notebook/code.