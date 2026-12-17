

**Question 1:**
What will be the output of the following code snippet?

```python
def thrive(n):
    if n % 15 == 0:
        print("thrive", end=" ")
    elif n % 3 != 0 and n % 5 != 0:
        print("neither", end=" ")
    elif n % 3 == 0:
        print("three", end=" ")
    elif n % 5 == 0:
        print("five", end=" ")

thrive(35)
thrive(56)
thrive(15)
thrive(39)
```

a) five neither thrive three
b) thrive three five neither
c) neither five thrive three
d) three thrive neither five

**Answer:** a) five neither thrive three

**Explanation:**

* `thrive(35)` → 35 is divisible by 5 but not by 3 → prints **"five"**
* `thrive(56)` → 56 is divisible by neither 3 nor 5 → prints **"neither"**
* `thrive(15)` → 15 is divisible by 15 → prints **"thrive"**
* `thrive(39)` → 39 is divisible by 3 but not by 5 → prints **"three"**

Final output:

```
five neither thrive three
```

---



---
**Question 2:**
What will be the output of the following code snippet?

```python
print(3 * 'abc')
```

a) abcabcabcabc
b) abcabc
c) abcabcabc
d) Error: cannot multiply sequence by non-int of type ‘str’

**Answer:** c) abcabcabc

**Explanation:** The expression `3 * 'abc'` repeats the string `'abc'` three times, resulting in `'abcabcabc'`.

---


**Question 3:**
Which of the following is **NOT** a valid way to comment out multiple lines of code in Python?

a) Using triple single quotes (`''' '''`)
b) Using triple double quotes (`""" """`)
c) Using the pound sign (`#`) at the beginning of each line
d) Using the semicolon (`;`) at the end of each line

**Answer:** d) Using the semicolon (`;`) at the end of each line

**Explanation:** Python allows multiple-line comments using triple single quotes, triple double quotes, or by placing `#` at the start of each line. A semicolon (`;`) only separates multiple statements on a single line, but it does not comment out code. Hence, option **d** is not valid.

---

**Question 4:**
Which of the following is **NOT** a valid data type in Python?

a) tuple
b) array
c) set
d) dictionary

**Answer:** b) array

**Explanation:** In Python, `tuple`, `set`, and `dictionary` are built-in data types. However, `array` is not a built-in data type; it requires external libraries like `array` module or NumPy for implementation.

---


**Question 5:**
Which of the following is the correct way to define a function in Python?

a) `def function_name:`
b) `function function_name():`
c) `define function_name():`
d) `def function_name():`

**Answer:** d) `def function_name():`

**Explanation:** In Python, functions are defined using the `def` keyword followed by the function name, parentheses `()`, and a colon `:`.

---


**Question 6:**
What will be the output of the following pseudocode?

```
Initialize x as 10;
If x is of type int,
    print "Integer"
else
    print "Not Integer"
```

a) Integer
b) Not Integer
c) Error
d) None

**Answer:** a) Integer

**Explanation:** The variable `x` is initialized with the value `10`, which is an integer. Hence, the condition `x is of type int` evaluates to true, and `"Integer"` is printed.

---

**Question 7:**
Evaluate this pseudocode:

```
Set x = [1, 2, 3];
If x is a list, print length of x, 
else print "Not a list"
```

a) 3
b) Not a list
c) Error
d) 0

**Answer:** a) 3

**Explanation:** The variable `x` is assigned the list `[1, 2, 3]`. Since `x` is indeed a list, the length of the list is calculated using `len(x)`, which equals **3**. Hence, the output is `3`.

---

**Question 8:**
What will be the result of the following code?

```python
d = {'a': 1, 'b': 2}
d['c'] = 3
print(len(d))
```

a) 2
b) 3
c) Error
d) 1

**Answer:** b) 3

**Explanation:** The dictionary `d` initially has two elements. When `'c': 3` is added, the dictionary now has three key-value pairs. Hence, `len(d)` returns **3**.

---


**Question 9:**
The input and output of image processing are?

a) signal and image
b) signal only
c) image only
d) depends on input

**Answer:** c) image only

**Explanation:**
Image processing deals with **image-to-image transformations**, meaning both the input and output are images. While signals can be used in processing, the focus of image processing is on images themselves.

* Options a, b, d are incorrect because they either involve signals or are ambiguous.

---




**Question 10:**
What will this list comprehension produce?

```python
[x**2 for x in range(5)]
```

a) \[0, 1, 2, 3, 4]
b) \[1, 4, 9, 16, 25]
c) \[0, 1, 4, 9, 16]
d) \[1, 2, 3, 4, 5]

**Answer:** c) \[0, 1, 4, 9, 16]

**Explanation:** The list comprehension `[x**2 for x in range(5)]` iterates over numbers 0 through 4 (`range(5)`) and squares each number. Therefore, the resulting list is `[0, 1, 4, 9, 16]`.

---



**Question 11:**
Given a pandas series `s = pd.Series([10, 20, 30, 40])`, what does

```python
s.iloc[1:3]
```

return?

a) 20 and 30
b) A series with values 20 and 30
c) A series with values 10, 20, 30
d) A series with values 20, 30, 40

**Answer:** b) A series with values 20 and 30

**Explanation:** `s.iloc[1:3]` selects rows from index 1 up to (but not including) index 3. Therefore, it returns a **pandas Series** containing the values at index 1 and 2, which are **20 and 30**.

---


**Question 12:**
Consider the nested list comprehension:

```python
print([[i*j for j in range(1,4)] for i in range(1,4)])
```

What is the output?

a) \[\[1, 2, 3], \[2, 4, 6], \[3, 6, 9]]
b) \[1, 2, 3, 2, 4, 6, 3, 6, 9]
c) \[1, 2, 3, 4, 6, 9]
d) Error

**Answer:** a) \[\[1, 2, 3], \[2, 4, 6], \[3, 6, 9]]

**Explanation:** The outer list comprehension iterates over `i` from 1 to 3, and for each `i`, the inner comprehension iterates over `j` from 1 to 3, multiplying `i*j`. This produces a list of lists:

```
i=1 → [1*1, 1*2, 1*3] → [1, 2, 3]
i=2 → [2*1, 2*2, 2*3] → [2, 4, 6]
i=3 → [3*1, 3*2, 3*3] → [3, 6, 9]
```

Hence, the final output is `[[1, 2, 3], [2, 4, 6], [3, 6, 9]]`.

---

**Question 13:**
Given the tuple `t = (5, 10, 15)`, what is the result of

```python
t[1:]
```

a) (5, 10)
b) (10, 15)
c) (5, 15)
d) Error

**Answer:** b) (10, 15)

**Explanation:** `t[1:]` slices the tuple from index 1 to the end. Index 1 corresponds to `10` and index 2 to `15`, so the resulting tuple is `(10, 15)`.

---


**Question 14:**
Which of the following codes will give an error?

a)

```python
a1 = np.array([1,2,3])
a2 = np.array([0,4,9])
a1.dot(a2)
```

b)

```python
a1 = np.array([1,2,3,3])
a2 = np.array([0,4,9])
np.add(a1, a2)
```

c)

```python
a = np.array([[1,3,5],[4,6,8]])
np.sum(a)
```

d) All the above

**Answer:** b)

**Explanation:**

* **Option a:** `a1.dot(a2)` works because both arrays have the same size (3), so the dot product is valid.
* **Option b:** `np.add(a1, a2)` gives an error because the arrays have different shapes (`a1` has 4 elements, `a2` has 3), so element-wise addition is not possible.
* **Option c:** `np.sum(a)` works correctly and returns the sum of all elements in the 2D array.

Hence, only **option b** produces an error.

---


**Question 15:**
Which of the following codes will give an error?

a)

```python
a = np.array([(1,2,3),(4,5,6)])
a[(0,1)]
```

b)

```python
a = np.array([(1,2,3),(4,5,6)])
a.reshape(2,4)
```

c)

```python
a = np.array([(1,2,3),(4,5,6)])
a[np.arange(1), :]
```

d) All the above

**Answer:** b)

**Explanation:**

* **Option a:** `a[(0,1)]` works and selects the element at row 0, column 1 → valid.
* **Option b:** `a.reshape(2,4)` gives an error because the original array has 6 elements, which cannot be reshaped into shape `(2,4)` (requires 8 elements).
* **Option c:** `a[np.arange(1), :]` works correctly and selects the first row → valid.

Hence, only **option b** produces an error.

---

**Question 16:**
How can missing values be handled in Exploratory Data Analysis (EDA)?

a) Ignoring them completely
b) Replacing them with a fixed value or using imputation techniques
c) Deleting the entire dataset
d) Randomly assigning new values

**Answer:** b) Replacing them with a fixed value or using imputation techniques

**Explanation:** Missing values should be handled carefully to prevent biased or misleading results. Common strategies include:

* **Removing** rows or columns with missing values if they are few.
* **Imputation**, such as replacing missing values with mean, median, mode, or using predictive models.
* **Predicting** missing values based on other related features.

Options a, c, and d are generally poor practices:

* Ignoring them can lead to incorrect analysis.
* Deleting the entire dataset is extreme.
* Randomly assigning values may introduce noise or bias.

---

**Question 17:**
Which of the following is **NOT** a type of Exploratory Data Analysis (EDA)?

a) Univariate Analysis
b) Bivariate Analysis
c) Multivariate Analysis
d) Predictive Analysis

**Answer:** d) Predictive Analysis

**Explanation:**
Exploratory Data Analysis (EDA) focuses on **analyzing and visualizing existing data** to understand patterns, trends, and relationships. Common types include:

* **Univariate Analysis:** Analysis of a single variable.
* **Bivariate Analysis:** Analysis of the relationship between two variables.
* **Multivariate Analysis:** Analysis involving more than two variables.

**Predictive Analysis** is **not part of EDA**; it is used to make future predictions using statistical or machine learning models.

---


**Question 18:**
Which Seaborn function is best suited for visualizing the **probability density** of a continuous variable?

a) `sns.boxplot()`
b) `sns.kdeplot()`
c) `sns.countplot()`
d) `sns.pointplot()`

**Answer:** b) `sns.kdeplot()`

**Explanation:**
The `sns.kdeplot()` function in Seaborn is used to **estimate and visualize the probability density function** of a continuous variable. It provides a smooth curve representing the distribution, unlike `boxplot()` (summary statistics), `countplot()` (categorical counts), or `pointplot()` (aggregated point estimates).

---

**Question 19:**
Which Seaborn plot is best for showing the **frequency of occurrences** for each category in a categorical variable?

a) Count Plot
b) Line plot
c) Rug plot
d) Pair plot

**Answer:** a) Count Plot

**Explanation:**
A **count plot** in Seaborn (`sns.countplot()`) is specifically designed to show the **number of occurrences of each category** in a dataset. It is essentially a bar plot where the height of each bar represents the frequency of that category.

* **Line plot:** Shows trends over continuous variables.
* **Rug plot:** Shows individual data points along an axis.
* **Pair plot:** Shows pairwise relationships in a dataset.

Hence, **count plot** is the most suitable choice for categorical frequency visualization.

---


**Question 20:**
What will be the output of the following code?

```python
for i in range(3):
    print("Outer loop", i)
    for j in range(2):
        print(" Inner loop", j)
```

a) Outer loop 0 Inner loop 0 Inner loop 1 Outer loop 1 Inner loop 0 Inner loop 1 Outer loop 2 Inner loop 0 Inner loop 1
b) Outer loop 0 Outer loop 1 Outer loop 2
c) Outer loop 0 Inner loop 1 Outer loop 1 Inner loop 2
d) Outer loop 1 Inner loop 0 Inner loop 1 Outer loop 2

**Answer:** a) Outer loop 0 Inner loop 0 Inner loop 1 Outer loop 1 Inner loop 0 Inner loop 1 Outer loop 2 Inner loop 0 Inner loop 1

**Explanation:**
The outer loop runs for `i = 0, 1, 2`. For each iteration of the outer loop, the inner loop runs for `j = 0, 1`.

* i = 0 → Inner loop prints 0 and 1
* i = 1 → Inner loop prints 0 and 1
* i = 2 → Inner loop prints 0 and 1

Hence, the output is:

```
Outer loop 0
 Inner loop 0
 Inner loop 1
Outer loop 1
 Inner loop 0
 Inner loop 1
Outer loop 2
 Inner loop 0
 Inner loop 1
```

---


**Question 21:**
What is the output of the following code?

```python
i = 0
while i < 3:
    print(i)
    i += 1
else:
    print("Else block")
```

a) 0 1 2
b) 0 1 2 Else block
c) 1 2 3 Else block
d) Else block

**Answer:** b) 0 1 2 Else block

**Explanation:**

* The `while` loop runs while `i < 3`.
* Values of `i` printed are 0, 1, and 2.
* After the loop condition becomes false (`i = 3`), the `else` block executes and prints `"Else block"`.

Hence, the complete output is:

```
0
1
2
Else block
```


---

**Question 22:**
How can you add a **colorbar** to a Matplotlib plot?

a) `add_colorbar()` method
b) `create_colorbar()` method
c) `colorbar()` method
d) `set_colorbar()` method

**Answer:** c) `colorbar()` method

**Explanation:**
In Matplotlib, the `plt.colorbar()` function (or `ax.colorbar()` for an axes object) is used to add a colorbar to a plot. It visually represents the mapping of data values to colors in plots like `imshow()`, `scatter()`, or `pcolormesh()`.

* Options a, b, d are **incorrect method names** and do not exist in Matplotlib.

---


**Question 23:**
How do you plot a **simple line graph** using Matplotlib in Python?

a) `plot(x_values, y_values)`
b) `lineplot(x_values, y_values)`
c) `draw_line(x_values, y_values)`
d) `create_line_graph(x_values, y_values)`

**Answer:** a) `plot(x_values, y_values)`

**Explanation:**
In Matplotlib, the `plt.plot(x_values, y_values)` function is used to create a **simple line graph**. It plots `y_values` against `x_values` on a 2D plot.

* Options b, c, d are **incorrect function names** and do not exist in Matplotlib.
* The `lineplot()` function exists in **Seaborn**, not Matplotlib.

---

**Question 24:**
What is the purpose of the `triplot()` function in Matplotlib?

a) Plot a triangular grid
b) Set triangle colors
c) Create a 3D triangular surface plot
d) Set triangle labels

**Answer:** a) Plot a triangular grid

**Explanation:**
The `matplotlib.pyplot.triplot()` function is used to plot a **triangular grid** based on a set of points and triangles. It is commonly used for **triangulations** in 2D space.

* Options b, c, and d are incorrect:

  * b) Does not set colors.
  * c) 3D triangular surfaces are plotted using other functions like `plot_trisurf()`.
  * d) There is no functionality to set triangle labels with `triplot()`.

---



**Question 25:**
Which of the following is **not an image filter** used in OpenCV?

a) Box Filter
b) Bilateral Filter
c) Blue Blur
d) Build Pyramid

**Answer:** c) Blue Blur

**Explanation:**
OpenCV provides several image filters for smoothing, blurring, and edge detection, such as:

* **Bilateral Filter**
* **Box Filter**
* **Blur / Gaussian Blur**
* **Median Blur**
* **Build Pyramid**, **Dilate**, **Erode**, **Filter2D**, **Laplacian**, **Gabor Kernels**, etc.

**Blue Blur** is **not an OpenCV filter**; it is an invalid or fictitious term.

---



