

# **Pandas Basics: Working with DataFrames and Series**

## **What is Pandas?**

**Definition:**
Pandas is an open-source Python library used for data manipulation and analysis. It provides data structures like **DataFrame** and **Series** that make it easier to handle structured data, such as data in spreadsheets or SQL tables. Pandas allows you to clean, filter, transform, and analyze your data efficiently.

---

## **1. Creating and Printing a DataFrame in Pandas**

### **Definition:**

A **DataFrame** is a two-dimensional table, similar to a spreadsheet, with rows and columns. It is the most commonly used data structure in Pandas. You can think of it like a table in a database, an Excel spreadsheet, or a dictionary in Python.

### **Example:**

```python
import pandas as pd

# Creating a DataFrame using a dictionary
data = {
    "student": ["Ankit", "Aakash", "Yogesh"],
    "marks": [10, 20, 30]
}

# Convert the dictionary to a DataFrame
df = pd.DataFrame(data)

# Print the DataFrame
print(df)
```

**Output:**

```
  student  marks
0  Ankit     10
1  Aakash    20
2  Yogesh    30
```

**Explanation:**

* A DataFrame is created from the dictionary `data`, with two columns: `student` and `marks`.
* Each key-value pair in the dictionary becomes a column in the DataFrame.

---

## **2. Accessing Rows and Columns in a DataFrame**

### **Definition:**

* **Rows** in a DataFrame are labeled using an index, and **columns** are labeled by their column names.
* You can access specific rows, columns, or individual elements using `loc[]` (for label-based indexing) or `iloc[]` (for position-based indexing).

### **Example:**

```python
# Creating a DataFrame with custom index labels
data = {
    "student": ["Ankit", "Aakash", "Yogesh"],
    "marks": [10, 20, 30]
}

df = pd.DataFrame(data, index=["rank1", "rank2", "rank3"])

# Print the DataFrame
print(df)

# Accessing specific rows and columns using loc
print(df.loc["rank1", "student"], df.loc["rank1", "marks"])
print(df.loc["rank2", "student"], df.loc["rank2", "marks"])
print(df.loc["rank3", "student"], df.loc["rank3", "marks"])
```

**Output:**

```
       student  marks
rank1   Ankit     10
rank2   Aakash    20
rank3   Yogesh    30

Ankit 10
Aakash 20
Yogesh 30
```

**Explanation:**

* The index is customized to represent ranks (rank1, rank2, rank3).
* We access data in specific rows and columns using the `loc[]` function.

---

## **3. Working with Pandas Series**

### **Definition:**

A **Series** is a one-dimensional labeled array in Pandas. It is like a single column of a DataFrame, and it can hold any data type (integers, floats, strings, etc.).

### **Example:**

```python
import pandas as pd

# Creating a simple Series
data = pd.Series([10, 20, 30, 40, 50])

# Print the Series
print(data)

# Creating a Series with custom index labels
data1 = pd.Series([19, 30, 40, 50, 10], index=["age1", "age2", "age3", "age4", "age5"])

# Print the Series with index labels
print(data1)
```

**Output:**

```
0    10
1    20
2    30
3    40
4    50
dtype: int64

age1    19
age2    30
age3    40
age4    50
age5    10
dtype: int64
```

**Explanation:**

* The first Series is simply a list of numbers.
* The second Series has custom index labels (`age1`, `age2`, etc.).

---

## **4. Reading Data from a CSV File**

### **Definition:**

Pandas allows you to read data from various file formats such as CSV, Excel, and SQL databases. The `read_csv()` function is commonly used to read data from CSV files into a DataFrame.

### **Example:**

```python
import pandas as pd

# Reading data from a CSV file
pf = pd.read_csv("Movie_Data.csv")

# Print the first 5 rows of the DataFrame
print(pf.head())

# Print the last 5 rows of the DataFrame
print(pf.tail())

# Print the first 10 rows
print(pf.iloc[:10])

# Print the first 10 rows with only the first 3 columns
print(pf.iloc[:10, :3])

# Print data from rows 2 to 10 and columns 1 to 3
print(pf.iloc[2:10, 1:3])

# Accessing a specific element at row 4, column 2
print(pf.iloc[4, 2])
```

**Explanation:**

* `read_csv()` loads the data from a CSV file into a DataFrame.
* `head()` and `tail()` are used to view the first and last 5 rows, respectively.
* `iloc[]` allows you to access specific rows and columns by their positions.

---

## **5. Using Conditional Selection in Pandas**

### **Definition:**

You can filter data in a DataFrame based on conditions. For example, you can select rows where a column meets a certain condition (e.g., rating > 9).

### **Example:**

```python
# Filter rows where the 'rating' column is greater than 9
filtered_df = pf.loc[pf["rating"] > 9, ['rating', 'title']]

# Print the filtered DataFrame
print(filtered_df)
```

**Explanation:**

* `loc[]` is used to filter the rows based on the condition (`rating > 9`).
* It returns the `rating` and `title` columns for rows where the condition is met.

---

## **Key Functions in Pandas**

1. **`head()`**: Returns the first 5 rows of a DataFrame.
2. **`tail()`**: Returns the last 5 rows of a DataFrame.
3. **`iloc[]`**: Access rows and columns by position.
4. **`loc[]`**: Access rows and columns by label.
5. **Conditional selection**: Filters data based on conditions (e.g., `rating > 9`).

---

## **Conclusion**

In this guide, we covered the basics of using Pandas:

* **DataFrame** and **Series**: Two fundamental data structures.
* **Accessing Data**: Using `loc[]`, `iloc[]`, and other functions to access rows, columns, and specific elements.
* **Reading Data**: Loading data from CSV files.
* **Conditional Filtering**: Filtering data based on conditions.

Pandas is a powerful tool for data manipulation and analysis, and with these basics, you are well on your way to analyzing data efficiently!


