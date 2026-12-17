Q-1 5 Marks 

**Note** -> Solve this question over google colab and submit your code here


**Problem Statement:**

Write a Python function `compress_string(s: str) → str` that takes a string `s` and returns a compressed version of the string using the following rule:

* For each group of consecutive repeating characters, replace the group with the character followed by the number of repetitions.
* If the compressed string is not shorter than the original string, return the original string.

**Example:**


Input: compress_string("aaabbc")  
Output: "a3b2c1"

Input: compress_string("abcd")  
Output: "abcd"


**Note:** You may assume the input string contains only lowercase alphabets.



Q-2 10 Marks

**Note** -> Solve this question over google colab and submit your code here



### **Question : Business Scenario**

A company is trying to flag very high-earning employees using a simple rule-based approach. They want to evaluate the performance of this rule by comparing it to manually defined ground-truth labels.

**Definitions:**

* **Predicted label (system rule):**
  – If salary in usd > 200,000, then Predicted = 1 (Very High Earner)
  – Otherwise, Predicted = 0

* **Actual label (HR rule):**
  – If experience level is SE (Senior) or EX (Executive) and salary in usd > 150,000, then Actual = 1
  – Otherwise, Actual = 0

**Tasks:**

1. Create two new columns:
  
   • actual: Using the HR rule above

   • predicted: Using the company’s rule

2. Generate the confusion matrix comparing actual and predicted values. Show the counts for:
   
   • True Positives (TP)
  
   • False Positives (FP)
  
    • True Negatives (TN)
   
    • False Negatives (FN)

3. Calculate the accuracy of the prediction.

**Dataset Link:**
[https://drive.google.com/drive/folders/1Phey6pWCuvLcqF6pBeHzSRn8tnIRD3EO?usp=sharing](https://drive.google.com/drive/folders/1Phey6pWCuvLcqF6pBeHzSRn8tnIRD3EO?usp=sharing)



Q-3 10 Marks




### 📌 Assignment: Sales Data Analysis

**Note:** Solve this question in Google Colab and submit your solution file (Colab `.ipynb`) here.

---

### 🔧 Dataset Generation

Use the following Python code snippet to generate the dataset:

```python
import pandas as pd
import numpy as np

np.random.seed(42)
dates = pd.date_range(start="2023-01-01", end="2023-12-31", freq="D")
categories = ["Electronics", "Clothing", "Furniture"]
data = {
    "Date": np.tile(dates, 1),
    "Product_Category": np.random.choice(categories, len(dates)),
    "Revenue": np.random.randint(500, 5000, len(dates)),
    "Discount": np.random.uniform(0.05, 0.25, len(dates)),
    "Units_Sold": np.random.randint(1, 20, len(dates)),
}
sales_data = pd.DataFrame(data)
sales_data.to_csv("sales_data.csv", index=False)
print(sales_data.head())
```

---

### ✅ Tasks

Perform the following analysis on the generated dataset:

**(a)** Calculate the **average revenue per product category**.
**(b)** Identify the **best-performing product category** in terms of **total revenue**.
**(c)** Generate a **time series plot of revenue over the year** for each product category.
**(d)** Create a **scatter plot of Units Sold vs. Revenue**, colored by Product Category.
**(e)** Generate a **heatmap** showing the **correlation between Revenue, Units Sold, and Discount**.

---



Q-4 25 Marks 


**Note** - Solve this question at google colab and submit your solution here

## **Car Dataset Analysis**

You are provided with the following datasets:

* 📄 **yt car main**: Contains car details including **Retail Price** and **Invoice Price**
* 📄 **yt car info**: Contains specifications like **Horsepower**, **Cylinders**, and **Highway Fuel Efficiency**
* 📄 **yt car used prices**: Contains **Used Car Prices**

### 🔗 Dataset Links:

* [yt car main](https://drive.google.com/file/d/1VaelRviuAnm4v-FJAIeDHEFRGVCMDGJu/view?usp=sharing)
* [yt car used prices](https://drive.google.com/file/d/1ctYUQ7dwN4o9Lt0nB4HAArWcbb40Tnw-/view?usp=sharing)
* [yt car info](https://drive.google.com/file/d/1qKLXJjf4bZ9cAmPCgdgi-5sKvmD7YTXQ/view?usp=sharing)

---


### 🔍 **Questions**

#### 1. **Average Retail Price**

Find the average **Retail Price** for each **Make** and **Model** for the years **2023 and 2024**, where:

* `Trim = 'Premium'`
* `Horsepower > 400`

---

#### 2. **Invoice Price Ranking**

Create a new column in `yt car main` named `Invoice_Rank` that ranks each car based on **Invoice Price** in **descending** order (1 = highest price).

---

#### 3. **Aggregate by Model with Highway FE Filter**

For all **Models** where **Highway Fuel Efficiency < 34 mpg**, display the following per **Model**:

* **Total Retail Price**
* **Average Used Price**
* **Average Cylinders**
* **Average Horsepower**

---

#### 4. **Retail Price Category and Pivot Table**

* Create a new column categorizing each car based on **Retail Price**:

  * `< $50,000`
  * `$50,000–$100,000`
  * `> $100,000`
* Then, create a **pivot table** showing the **count of cars per Make** and **Price Category**

---

#### 5. **Handling NULL Used Prices**

In `yt car main`, for records with **NULL Used Price**, create a new column that fills in the missing value using the **average used price for that Make** (from `yt car used prices`).


Q-5 25 Marks 

Note -> Solve this question over google colab and submit your code here



## 📊 **Student Survey and Stock Market Analysis Assignment**

You will work with real-world datasets and perform **data wrangling**, **statistical analysis**, and **visualization** using Python libraries such as `pandas`, `scipy`, and `matplotlib`.

---

### 📥 Dataset Links:

* [Student Survey 2015 CSV](https://drive.google.com/file/d/1idhTdYvw9xntZ_fqYEnsbfbQARM2xwKZ/view?usp=sharing)
* [Student Survey 2018 CSV](https://drive.google.com/file/d/10v8FJZNj0JwcbG58YLxMTXavvaLg8R8a/view?usp=sharing)

---

### 🧹 Part 1: Student Survey Data Wrangling

#### 1. **Download and Load the Data**

* Download both 2015 and 2018 datasets in CSV format.
* Import the CSVs as `pandas` DataFrames.
* Inspect the datasets (using `head()`, `info()`, etc.).
* Note that the two datasets are formatted differently.

---

#### 2. **Wrangling the 2015 Dataset**

* Convert all **Y/N** values to Boolean **True/False**

---

#### 3. **Wrangling the 2018 Dataset**

* Drop the columns: `Timestamp`, `Graduate program and advisor`
* Rename the remaining columns to match the 2015 dataset structure.
* Convert all **Yes/No** values to Boolean **True/False**
* Convert the categorical values:

  * `None` → 0
  * `Some` → 1
  * `Moderate` → 2
  * `Experienced` → 3

---

### 📊 Part 2: Statistical Analysis

#### 1. **Mac vs. Windows Usage Comparison**

* In both datasets, students use either Mac or Windows.
* In **2018**, multiple OSs may be listed:

  * `SDNT6`, `SDNT10` → **Windows**
  * `SDNT7` → **Mac**
* **Objective:** Test the hypothesis that the proportions of Mac and Windows users are **the same** in 2015 and 2018.

---

#### 2. **T-Test on Score Columns**

* Identify 5 common **score columns** in both datasets.
* For each:

  * Perform a **two-sample t-test** to determine if mean values differ significantly between 2015 and 2018.


from scipy import stats




### 📈 Part 3: Stock Data Analysis

#### 1. **Download Historical Stock Data**

* Use `pandas-datareader` to get 3 years of historical data for:

  * A stock of your choice (e.g., **QCOM**)
  * The **S\&P 500 Index** (`SPY`)

#### 2. **Data Preprocessing**

* Convert the index to `datetime` using `pd.to_datetime()`.

---

#### 3. **Analysis and Visualization**

* Calculate:

  * **52-week High** and **Low** prices for both the selected stock and SPY.
* Plot **closing prices** for both stock and SPY on the same graph using **dual y-axes** (`twinx`) with `matplotlib`.
* Compute **percent change** in price from 3 years ago to now for both stock and SPY.

---

#### 4. **Interpretation**

* Comment on how your stock performed **relative to the S\&P 500** over the 3-year period.
