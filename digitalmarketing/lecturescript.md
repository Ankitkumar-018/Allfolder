# **Lecture Script: EDA & APIs: Concepts and Practical Revision**

**Format:** facilitator-facing live script | **Duration:** 90 minutes | **Level:** Beginner – learners with basic Python, Pandas, and data analysis knowledge

## **Lecture Flow at a Glance**

| Block     | Topic                                             | Time       |
| --------- | ------------------------------------------------- | ---------- |
| Block 1   | Business Problem and Revision Context             | 5 min      |
| Block 2   | Data Grain and Column Profiling                   | 10 min     |
| Block 3   | Distributions and Outlier Detection using IQR     | 15 min     |
| Block 4   | Correlation Analysis and EDA Checklist            | 10 min     |
| Block 5   | Understanding APIs and GET Requests               | 10 min     |
| Block 6   | POST Requests, Query Parameters and Status Codes  | 15 min     |
| Block 7   | JSON and Converting Nested JSON into DataFrames   | 15 min     |
| Block 8   | API Ethics and Usage Limits                       | 3 min      |
| Block 9   | Integrated Practical Exercise and Knowledge Check | 7 min      |
| **Total** |                                                   | **90 min** |

## **Learning Objectives**

1. Revises the key concepts from EDA and APIs through practical examples. Students will identify data grain, profile columns, analyse distributions, detect outliers using the IQR method, interpret correlations, and apply a systematic EDA checklist.
2. They will also revise how APIs work, make GET and POST requests using Python's `requests` library, work with query parameters and JSON responses, convert nested JSON into tabular data, interpret HTTP status codes, and understand basic API usage ethics and Terms of Service.

## **Session spine (facilitator only — not spoken)**

The entire session follows one business scenario: FreshMart, an online grocery delivery company, wants to understand its order data and improve delivery operations. The company has an orders dataset containing order IDs, customer IDs, order amounts, delivery times, and customer ratings. The team first investigates the existing data using EDA. It then needs additional information, such as weather conditions, from external services. The team uses APIs to retrieve this information, processes JSON responses into tabular data, and ensures that external data is used responsibly.

## **Block 1 — Business Problem and Revision Context**

**Time:** 5 minutes

### **Problem**

FreshMart is an online grocery delivery company. Management has noticed that some deliveries are late, some orders have unusually high amounts, and customer ratings are declining.

The company has thousands of order records but does not know where the problems are coming from.

### **Why Does This Matter?**

> 🎯 **Instructor Note:** Start with a quick question: "If an online grocery company receives 10,000 orders every day, how can it identify unusual orders and delayed deliveries?"

**[Script:]**

"Imagine you order groceries through an online delivery application. Your order is supposed to arrive in 30 minutes, but it takes 90 minutes.

Now imagine this happens to hundreds of customers.

The company has thousands of records. Looking at every order individually is not practical.

It needs a systematic way to understand its data. This is where Exploratory Data Analysis, or EDA, becomes useful.

But what if the company also wants to know whether it was raining when deliveries were delayed? That information may not exist in its current dataset.

This is where APIs become useful.

Today, we will connect these two concepts using one business problem."

### **Explain — EDA and APIs**

| EDA                                    | APIs                                  |
| -------------------------------------- | ------------------------------------- |
| Helps understand existing data         | Helps retrieve external data          |
| Identifies patterns and unusual values | Connects different applications       |
| Checks data quality                    | Retrieves fresh information           |
| Supports business decisions            | Makes external information accessible |

### **Recap of Block 1 before moving on:**

- EDA helps us understand existing datasets.
- APIs help us retrieve information from external services.
- Both are useful for solving real-world business problems.

## **Block 2 — Data Grain and Column Profiling**

**Time:** 10 minutes

**Learning objective:** Revises the key concepts from EDA and APIs through practical examples. Students will identify data grain, profile columns, analyse distributions, detect outliers using the IQR method, interpret correlations, and apply a systematic EDA checklist.

### **Problem**

FreshMart has collected thousands of order records.

Before analysing them, the team needs to understand what each row represents. Some datasets contain one row per order, while others contain one row per product within an order.

If the team misunderstands this, its calculations may be incorrect.

### **Explain — What Is Data Grain?**

**Official definition:** Data grain refers to the level of detail represented by each row in a dataset.

**In simple words:** It tells us what one row represents.

**[Script:]**

"Suppose we have a grocery order containing milk, bread, and rice.

If our dataset contains one row for the complete order, the grain is one order.

But if our dataset contains three separate rows for milk, bread, and rice, the grain is one order item.

Understanding this difference is important because counting rows and counting unique orders will give different results."

### **Walkthrough — Understanding Data Grain**

| order_id | product | quantity |
| -------- | ------- | -------- |
| 101      | Milk    | 2        |
| 101      | Bread   | 1        |
| 101      | Rice    | 3        |
| 102      | Eggs    | 2        |

**Question:** What does one row represent?

Expected answer: One product entry within an order.

### **Explain — What Is Column Profiling?**

Column profiling means examining individual columns to understand their structure and quality.

Important things to check:

- Data types
- Minimum and maximum values
- Missing values
- Unique values
- Whether values make sense

**[Script:]**

"Suppose FreshMart has a delivery_time column.

We need to understand whether it contains numerical values, whether any values are missing, and whether the delivery times fall within a reasonable range.

This process is called column profiling."

### **Demo 1 — Profiling a Dataset Using Pandas**

**Predict before running: What will happen?**

🎯 **Instructor Note:** Expected answer: The code will display dataset information, statistical summaries, and missing-value counts.

```
import pandas as pddf = pd.DataFrame({    "order_amount": [450, 700, 300, 1200, 550],    "delivery_time": [32, 45, 28, 90, None],    "rating": [5, 4, 5, 2, 4]})print(df.info())print(df.describe())print(df.isnull().sum())
```

**[Script:] Explain every line**

- `import pandas as pd`: Imports Pandas.
- `pd.DataFrame(...)`: Creates a dataset containing order amounts, delivery times, and ratings.
- `df.info()`: Displays column names, data types, and non-missing value counts.
- `df.describe()`: Displays statistical information such as mean, minimum, maximum, and quartiles.
- `df.isnull().sum()`: Counts missing values in each column.

### **How Do We Apply It?**

For any new dataset:

1. Identify what one row represents.
2. Check the data types.
3. Calculate summary statistics.
4. Identify missing values.
5. Investigate unexpected values.

***Pause:*** Give learners a few seconds to identify which column in the example contains a missing value.

### **Recap of Block 2 before moving on:**

- Data grain explains what one row represents.
- Column profiling helps understand individual columns.
- `info()`, `describe()`, and `isnull().sum()` are useful Pandas methods.

## **Block 3 — Distributions and Outlier Detection Using IQR**

**Time:** 15 minutes

**Learning objective:** Revises the key concepts from EDA and APIs through practical examples. Students will identify data grain, profile columns, analyse distributions, detect outliers using the IQR method, interpret correlations, and apply a systematic EDA checklist.

### **Problem**

FreshMart notices that most customers spend between ₹300 and ₹1,200.

However, one order has an amount of ₹15,000.

Management wants to understand whether this is a genuine large order or an unusual entry that needs investigation.

### **Explain — What Is a Distribution?**

**Official definition:** A distribution describes how values of a variable are spread across different ranges.

**In simple words:** It tells us how frequently different values appear.

**[Script:]**

"Imagine that most FreshMart customers spend between ₹300 and ₹1,000.

Only a few customers spend more than ₹10,000.

Understanding how these values are spread helps the company understand customer purchasing behaviour."

### **Walkthrough — Understanding a Distribution**

| Order amount  | Number of orders |
| ------------- | ---------------- |
| ₹0–₹500       | 40               |
| ₹501–₹1,000   | 35               |
| ₹1,001–₹1,500 | 15               |
| ₹1,501–₹2,000 | 7                |
| Above ₹2,000  | 3                |

Explain that most orders fall within the first two ranges, while fewer orders have higher amounts.

### **Explain — What Is an Outlier?**

**Official definition:** An outlier is an observation that is unusually far from the majority of observations.

**In simple words:** It is a value that is very different from most other values.

Examples:

- Delivery time of 500 minutes when most deliveries take 20–60 minutes.
- Order amount of ₹50,000 when most orders are below ₹2,000.
- Rating of 50 when the rating scale is 1–5.

**[Script:]**

"An outlier does not always mean the data is incorrect.

A customer might genuinely place an order worth ₹50,000.

We should investigate unusual values before deciding whether to remove them."

### **Explain — Interquartile Range (IQR)**

IQR helps us identify potential outliers by looking at the middle 50% of the data.

Important terms:

- Q1: First quartile or 25th percentile.
- Q2: Second quartile or median.
- Q3: Third quartile or 75th percentile.
- IQR: Difference between Q3 and Q1.

Formulas:

\\[ IQR = Q3 - Q1 \\]

\\[ Lower = Q1 - 1.5 \times IQR \\]

\\[ Upper = Q3 + 1.5 \times IQR \\]

Values below the lower boundary or above the upper boundary are potential outliers.

### **Walkthrough — Numerical Example**

Consider these delivery times:

`20, 22, 24, 25, 26, 28, 30, 32, 35, 100`

Using the median-of-halves method:

- Q1 = 24
- Q3 = 32
- IQR = 32 - 24 = 8

Calculate the boundaries:

\\[ Lower = 24 - (1.5 \times 8) = 12 \\]

\\[ Upper = 32 + (1.5 \times 8) = 44 \\]

Therefore:

- Lower boundary = 12
- Upper boundary = 44
- 100 is a potential outlier.

### **Demo 1 — Detecting Outliers Using Python**

**Predict before running: What will happen?**

🎯 **Instructor Note:** Expected answer: The code will calculate Q1, Q3, IQR, and identify values outside the calculated boundaries.

```
import pandas as pdtime = pd.Series([20, 22, 24, 25, 26, 28, 30, 32, 35, 100])q1 = time.quantile(0.25)q3 = time.quantile(0.75)iqr = q3 - q1lower, upper = q1 - 1.5 * iqr, q3 + 1.5 * iqrprint(time[(time < lower) | (time > upper)])
```

**[Script:] Explain every line**

- `import pandas as pd`: Imports Pandas.
- `time = pd.Series(...)`: Creates a series of delivery times.
- `time.quantile(0.25)`: Calculates Q1.
- `time.quantile(0.75)`: Calculates Q3.
- `q3 - q1`: Calculates IQR.
- `lower, upper = ...`: Calculates the outlier boundaries.
- `print(...)`: Displays values outside those boundaries.

**Explain the result:** The value 100 is identified as a potential outlier.

*Facilitator note:* Pandas uses interpolation for quartile calculations, so exact values can differ from the manual median-of-halves calculation.

### **Demo 2 — Visualising a Distribution**

**Predict before running: What will happen?**

🎯 **Instructor Note:** Expected answer: A histogram will display how frequently delivery times fall within different ranges.

```
import matplotlib.pyplot as plttime = [20, 22, 24, 25, 26, 28, 30, 32, 35, 100]plt.hist(time, bins=5)plt.xlabel("Delivery Time")plt.ylabel("Frequency")plt.show()
```

**[Script:] Explain every line**

- `import matplotlib.pyplot as plt`: Imports Matplotlib.
- `time = [...]`: Stores delivery times.
- `plt.hist(time, bins=5)`: Creates a histogram with five bins.
- `plt.xlabel(...)`: Names the horizontal axis.
- `plt.ylabel(...)`: Names the vertical axis.
- `plt.show()`: Displays the histogram.

### **Practical Exercise**

Learners independently calculate whether 80 is an outlier in:

`10, 12, 13, 14, 15, 16, 18, 20, 80`

Expected answer using the median-of-halves method:

- Q1 = 12
- Q3 = 20
- IQR = 8
- Lower boundary = 0
- Upper boundary = 32
- 80 is a potential outlier.

### **Recap of Block 3 before moving on:**

- A distribution shows how values are spread.
- Histograms help visualise distributions.
- IQR uses Q1, Q3, and 1.5 times IQR.
- Outliers should be investigated before removal.

## **Block 4 — Correlation Analysis and EDA Checklist**

**Time:** 10 minutes

**Learning objective:** Revises the key concepts from EDA and APIs through practical examples. Students will identify data grain, profile columns, analyse distributions, detect outliers using the IQR method, interpret correlations, and apply a systematic EDA checklist.

### **Problem**

FreshMart has identified some unusually long delivery times.

Management now wants to understand whether longer delivery times are associated with lower customer ratings.

### **Explain — What Is Correlation?**

**Official definition:** Correlation measures the strength and direction of the relationship between two numerical variables.

**In simple words:** It tells us whether two things tend to increase or decrease together.

The correlation coefficient ranges from -1 to +1.

| Correlation | Meaning                      |
| ----------- | ---------------------------- |
| +1          | Perfect positive correlation |
| 0           | No linear correlation        |
| -1          | Perfect negative correlation |

**[Script:]**

"Suppose delivery time increases and customer ratings decrease.

We may observe a negative correlation.

This means the two variables tend to move in opposite directions.

However, correlation does not prove that one variable causes the other."

### **Walkthrough — Reading Correlation Values**

| Correlation | Interpretation                    |
| ----------- | --------------------------------- |
| +0.90       | Strong positive relationship      |
| +0.65       | Moderate positive relationship    |
| +0.05       | Very weak linear relationship     |
| -0.70       | Strong negative relationship      |
| -0.95       | Very strong negative relationship |

### **Demo 1 — Correlation Using Pandas**

**Predict before running: What will happen?**

🎯 **Instructor Note:** Expected answer: The code will display a correlation matrix showing a negative relationship between delivery time and rating.

```
import pandas as pddf = pd.DataFrame({    "delivery_time": [20, 30, 40, 50, 60],    "rating": [5, 5, 4, 3, 2]})print(df.corr())
```

**[Script:] Explain every line**

- `import pandas as pd`: Imports Pandas.
- `pd.DataFrame(...)`: Creates a dataset containing delivery times and ratings.
- `df.corr()`: Calculates pairwise numerical correlations.
- `print(df.corr())`: Displays the correlation matrix.

### **Common Mistakes**

- Correlation does not mean causation.
- Zero correlation does not rule out every possible relationship; it indicates no linear relationship is measured.
- A strong correlation does not prove that one variable causes another.

### **Explain — What Is an EDA Checklist?**

An EDA checklist is a reusable sequence of steps followed when exploring a dataset.

### **Walkthrough — FreshMart EDA Checklist**

| Step | What to Check         | Example                      |
| ---- | --------------------- | ---------------------------- |
| 1    | Understand data grain | One row represents one order |
| 2    | Check structure       | `df.info()`                  |
| 3    | Profile columns       | `df.describe()`              |
| 4    | Check distributions   | Histogram                    |
| 5    | Detect outliers       | IQR                          |
| 6    | Check relationships   | Correlation                  |
| 7    | Document findings     | EDA report                   |

**[Script:]**

"Imagine that you receive a completely new dataset every week.

Instead of randomly creating charts, follow the same checklist every time.

First understand the data, then check its quality, distributions, outliers, and relationships.

This makes your analysis more systematic and reliable."

### **Practical Exercise**

Learners independently write five checks they would perform on a dataset containing:

`order_id, customer_id, order_amount, delivery_time, rating, order_date`

Expected answer:

1. Identify the data grain.
2. Check data types and structure.
3. Identify missing values.
4. Examine distributions and outliers.
5. Investigate relationships between numerical columns.

### **Recap of Block 4 before moving on:**

- Correlation measures the strength and direction of a linear relationship.
- Correlation ranges from -1 to +1.
- Correlation does not establish causation.
- An EDA checklist provides a repeatable approach to data exploration.

## **Block 5 — Understanding APIs and GET Requests**

**Time:** 10 minutes

**Learning objective:** They will also revise how APIs work, make GET and POST requests using Python's `requests` library, work with query parameters and JSON responses, convert nested JSON into tabular data, interpret HTTP status codes, and understand basic API usage ethics and Terms of Service.

### **Problem**

FreshMart has analysed its existing delivery data.

However, the company also wants to know whether weather conditions are related to delivery delays.

Weather information is not available in its current dataset, so the team needs to retrieve it from an external service.

### **Why Does This Matter?**

> 🎯 **Instructor Note:** Ask learners: "When you open a weather application on your phone, where does the weather information come from?"

**[Script:]**

"When you open a weather application, you see temperature, rainfall, and weather conditions.

That information may come from an external service.

Similarly, FreshMart can retrieve weather information from an external service instead of collecting everything manually.

Applications communicate with each other using APIs."

### **Explain — What Is an API?**

**Official definition:** An Application Programming Interface (API) is a defined way for two software systems to communicate and exchange information.

**In simple words:** An API acts like a messenger between two applications.

**Real-world example:**

Think about ordering food at a restaurant:

1. You place an order.
2. The waiter communicates it to the kitchen.
3. The kitchen prepares the food.
4. The waiter brings the response back.

An API works similarly: one application sends a request, and another system returns a response.

### **Walkthrough — How Does a Web API Call Work?**

1. A client sends a request.
2. The API receives the request.
3. The server processes it.
4. The server returns a response.
5. The client uses the returned information.

FreshMart example:

- Client: Python application.
- API: Weather service.
- Request: Retrieve weather information.
- Response: Temperature and weather conditions.

### **Explain — What Is a GET Request?**

**Official definition:** GET is an HTTP method used to retrieve information from a server.

**In simple words:** GET means asking another system to give us information.

Examples:

- Getting weather information.
- Retrieving customer details.
- Fetching product information.

### **Demo 1 — Making a GET Request**

**Predict before running: What will happen?**

🎯 **Instructor Note:** Expected answer: Python will send a GET request and print the returned JSON response.

```
import requestsurl = "https://jsonplaceholder.typicode.com/posts/1"response = requests.get(url)print(response.status_code)print(response.json())
```

**[Script:] Explain every line**

- `import requests`: Imports the library used for API requests.
- `url = ...`: Stores the API endpoint.
- `requests.get(url)`: Sends a GET request.
- `response.status_code`: Displays the HTTP status code.
- `response.json()`: Converts the JSON response into Python data.

**Explain the result:**

The API returns information about a sample post, including its ID, title, body, and user ID.

### **Recap of Block 5 before moving on:**

- APIs allow applications to communicate.
- GET retrieves information.
- Python's `requests` library helps us send API requests.

## **Block 6 — POST Requests, Query Parameters and Status Codes**

**Time:** 15 minutes

**Learning objective:** They will also revise how APIs work, make GET and POST requests using Python's `requests` library, work with query parameters and JSON responses, convert nested JSON into tabular data, interpret HTTP status codes, and understand basic API usage ethics and Terms of Service.

### **Problem**

FreshMart can now retrieve external information.

However, the company also needs to send information to another application when a new order is placed.

The team needs to understand how to submit data and interpret the server's response.

### **Explain — What Is a POST Request?**

**Official definition:** POST is an HTTP method used to submit data to a server for processing.

**In simple words:** POST means sending information to another system.

Examples:

- Creating a new order.
- Submitting a registration form.
- Sending customer details to a service.

### **Walkthrough — GET vs POST**

| GET                                   | POST                                      |
| ------------------------------------- | ----------------------------------------- |
| Retrieves information                 | Submits information                       |
| Parameters commonly appear in the URL | Data is commonly sent in the request body |
| Used for fetching records             | Used for submitting or creating records   |

**[Script:]**

"Think of GET as asking a shopkeeper for a product's price.

Think of POST as submitting an order form to the shopkeeper.

One retrieves information, while the other submits information."

### **Demo 1 — Making a POST Request**

**Predict before running: What will happen?**

🎯 **Instructor Note:** Expected answer: The API will receive the submitted data and return a response containing the submitted information and a generated ID.

```
import requestsurl = "https://jsonplaceholder.typicode.com/posts"data = {"title": "FreshMart Order", "body": "Order placed", "userId": 1}response = requests.post(url, json=data)print(response.status_code)print(response.json())
```

**[Script:] Explain every line**

- `import requests`: Imports the requests library.
- `url = ...`: Stores the API endpoint.
- `data = {...}`: Creates the information we want to submit.
- `requests.post(url, json=data)`: Sends the data in JSON format.
- `response.status_code`: Displays the response status.
- `response.json()`: Displays the returned response.

**Explain the result:**

The test API returns the submitted information and a generated ID. This is a simulated operation; it does not permanently create a real FreshMart order.

### **Explain — What Are Query Parameters?**

Query parameters are additional values sent through a URL to filter or customise the information returned by an API.

Example:

```
https://api.example.com/orders?customer_id=C01
```

- `?` starts the query parameters.
- `customer_id` is the parameter name.
- `C01` is its value.

**[Script:]**

"Suppose FreshMart has one lakh orders, but we only want orders belonging to customer C01.

Instead of retrieving every order and filtering manually, we can send a query parameter to request relevant information."

### **Demo 2 — Using Query Parameters**

**Predict before running: What will happen?**

🎯 **Instructor Note:** Expected answer: The API will return records matching the specified user ID.

```
import requestsurl = "https://jsonplaceholder.typicode.com/posts"params = {"userId": 1}response = requests.get(url, params=params)print(response.url)print(response.json())
```

**[Script:] Explain every line**

- `import requests`: Imports the requests library.
- `url = ...`: Stores the API endpoint.
- `params = {...}`: Defines the query parameter.
- `requests.get(url, params=params)`: Sends the GET request with the parameter.
- `response.url`: Displays the final URL.
- `response.json()`: Displays the returned information.

### **Explain — What Are HTTP Status Codes?**

An HTTP status code tells us what happened when the server received our request.

| Status Code | Meaning               | Example                              |
| ----------- | --------------------- | ------------------------------------ |
| 200         | OK                    | Information retrieved successfully   |
| 201         | Created               | A new resource was created           |
| 400         | Bad Request           | Request contains invalid information |
| 401         | Unauthorized          | Authentication is missing or invalid |
| 403         | Forbidden             | Access is not permitted              |
| 404         | Not Found             | Requested resource does not exist    |
| 500         | Internal Server Error | Server encountered an error          |

**[Script:]**

"Imagine FreshMart requests an order that does not exist.

The server may return 404, meaning that the requested information was not found.

These codes help us understand whether our request was successful or something went wrong."

### **Practical Exercise**

Learners independently match each situation with its status code.

| Situation                             | Expected Answer |
| ------------------------------------- | --------------- |
| Information retrieved successfully    | 200             |
| New order created successfully        | 201             |
| Invalid request sent                  | 400             |
| Requested customer does not exist     | 404             |
| Server encounters an internal problem | 500             |

### **Recap of Block 6 before moving on:**

- POST submits information to a server.
- Query parameters filter or customise API requests.
- HTTP status codes communicate request outcomes.

## **Block 7 — JSON and Converting Nested JSON into DataFrames**

**Time:** 15 minutes

**Learning objective:** They will also revise how APIs work, make GET and POST requests using Python's `requests` library, work with query parameters and JSON responses, convert nested JSON into tabular data, interpret HTTP status codes, and understand basic API usage ethics and Terms of Service.

### **Problem**

FreshMart has retrieved order information from an external delivery service.

However, the response contains customer details and product details inside nested structures.

The analysis team cannot directly use this response as a clean table.

It needs to understand the structure and convert the information into rows and columns.

### **Explain — What Is JSON?**

**Official definition:** JSON (JavaScript Object Notation) is a lightweight data format used to exchange information between applications.

**In simple words:** JSON stores information using labels and values.

Example:

```
{
  "order_id": 101,
  "customer": "C01",
  "amount": 450
}
```

Explain:

- `order_id` is a label.
- `101` is its value.
- `customer` is another label.
- `C01` is its value.

**[Script:]**

"Whenever one application sends information to another, the receiving application needs a format it can understand.

JSON is one of the most commonly used formats for exchanging information through APIs."

### **Explain — What Is Nested JSON?**

Sometimes JSON contains information inside other objects or lists.

Example:

```
{
  "order_id": 101,
  "customer": {
    "customer_id": "C01",
    "city": "Bengaluru"
  },
  "items": [
    {"product": "Milk", "quantity": 2},
    {"product": "Bread", "quantity": 1}
  ]
}
```

Explain the structure:

- `order_id` is a top-level field.
- `customer` is a nested object.
- `items` is a list containing multiple objects.
- Each item has its own product and quantity.

**[Script:]**

"A delivery application may return order details, customer details, and product information in one JSON response.

Before converting it into a table, we need to understand where each piece of information is stored."

### **Demo 1 — Accessing Nested JSON**

**Predict before running: What will happen?**

🎯 **Instructor Note:** Expected answer: The code will display Bengaluru and Milk.

```
data = {    "order_id": 101,    "customer": {"customer_id": "C01", "city": "Bengaluru"},    "items": [{"product": "Milk", "quantity": 2},              {"product": "Bread", "quantity": 1}]}print(data["customer"]["city"])print(data["items"][0]["product"])
```

**[Script:] Explain every line**

- `data = {...}`: Creates a nested dictionary containing order information.
- `print(data["customer"]["city"])`: Accesses the customer object and retrieves the city.
- `print(data["items"][0]["product"])`: Accesses the first item in the list and retrieves its product name.

### **Explain — Converting JSON into a DataFrame**

A DataFrame is a tabular structure containing rows and columns.

Pandas provides `pd.json_normalize()` to flatten nested JSON objects into columns.

### **Demo 2 — Converting Nested JSON into a Table**

**Predict before running: What will happen?**

🎯 **Instructor Note:** Expected answer: The nested customer details will become separate columns in a DataFrame.

```
import pandas as pddata = [    {"order_id": 101, "customer": {"city": "Bengaluru", "id": "C01"}},    {"order_id": 102, "customer": {"city": "Mumbai", "id": "C02"}}]df = pd.json_normalize(data)print(df)
```

**[Script:] Explain every line**

- `import pandas as pd`: Imports Pandas.
- `data = [...]`: Creates a list of dictionaries containing nested customer details.
- `pd.json_normalize(data)`: Converts nested JSON objects into a flat tabular structure.
- `print(df)`: Displays the resulting DataFrame.

**Explain the result:**

| order_id | customer.city | customer.id |
| -------- | ------------- | ----------- |
| 101      | Bengaluru     | C01         |
| 102      | Mumbai        | C02         |

Explain that lists of nested objects, such as multiple products in one order, may require additional flattening depending on the required table structure.

### **How Do We Apply It?**

1. Understand the JSON structure.
2. Identify top-level fields.
3. Identify nested objects and lists.
4. Access the required values.
5. Convert the required information into a DataFrame.

### **Recap of Block 7 before moving on:**

- JSON is a common format for exchanging information.
- Nested JSON contains objects or lists inside other objects.
- Python dictionaries help access JSON data.
- `pd.json_normalize()` converts nested objects into tabular data.

## **Block 8 — API Ethics and Usage Limits**

**Time:** 3 minutes

**Learning objective:** They will also revise how APIs work, make GET and POST requests using Python's `requests` library, work with query parameters and JSON responses, convert nested JSON into tabular data, interpret HTTP status codes, and understand basic API usage ethics and Terms of Service.

### **Problem**

FreshMart has successfully retrieved weather and delivery information through external APIs.

However, the company starts sending thousands of requests every minute.

The external service may restrict access or block the requests.

### **Explain — Responsible API Usage**

Three important considerations:

**1. Terms of Service (ToS)**

Terms of Service explain the conditions under which an API can be used.

**2. Usage Limits**

APIs may restrict the number of requests within a particular period.

For example, an API may allow 1,000 requests per day.

**3. Purpose of Data Usage**

Information should be used according to the purpose and permissions under which it was collected.

**[Script:]**

"Just because we can retrieve information from an API does not mean we can use it in any way we want.

Before using an external service, we should understand its Terms of Service, usage limits, and restrictions.

Responsible data usage is just as important as writing correct code."

### **Quick Knowledge Check**

Learners independently classify these situations:

| Situation                                                              | Answer        |
| ---------------------------------------------------------------------- | ------------- |
| Checking API rules before using it                                     | Responsible   |
| Sending requests beyond permitted limits                               | Irresponsible |
| Using customer information for an unrelated purpose without permission | Irresponsible |
| Following the provider's permitted usage rules                         | Responsible   |

### **Recap of Block 8 before moving on:**

- Check Terms of Service before using an API.
- Respect API usage limits.
- Use external data responsibly and for permitted purposes.

## **Block 9 — Integrated Practical Exercise and Knowledge Check**

**Time:** 7 minutes

### **Problem**

FreshMart's management wants a short analysis of its orders and wants to understand how external information can support better decisions.

The analysis team must explain what patterns exist in the orders, whether delivery times are unusual, and how external weather information can be retrieved and processed.

### **Practical Exercise — EDA**

Learners independently answer:

1. What does data grain mean?
2. Which Pandas method helps identify missing values?
3. What does a histogram represent?
4. What is the formula for IQR?
5. What does a negative correlation indicate?

**Expected answers:**

1. The level of detail represented by each row.
2. `isnull().sum()`.
3. The distribution of numerical values.
4. Q3 - Q1.
5. Two variables tend to move in opposite directions.

### **Practical Exercise — APIs**

Learners independently answer:

1. Which HTTP method retrieves information?
2. Which HTTP method submits information?
3. What is the purpose of query parameters?
4. What does status code 404 mean?
5. Which Pandas function helps flatten nested JSON?
6. What should we check before using an external API?

**Expected answers:**

1. GET.
2. POST.
3. To filter or customise API requests.
4. The requested resource was not found.
5. `pd.json_normalize()`.
6. Terms of Service, usage limits, and permitted data usage.

### **Final Discussion**

**[Script:]**

"Let's connect everything we have explored.

FreshMart first examined its existing orders dataset.

The team understood what each row represented, checked missing values, studied distributions, identified potential outliers, and examined correlations.

Then the company needed additional information from external services.

It used APIs to retrieve information, understood GET and POST requests, worked with query parameters, interpreted status codes, and converted JSON responses into tables.

Finally, the team considered the rules and responsibilities involved in using external data.

This is how data analysis works in a real business environment: understanding existing information, retrieving additional information when needed, and using everything responsibly to make better decisions."

### **Recap of Block 9:**

- EDA provides a systematic approach to understanding datasets.
- APIs allow applications to retrieve and exchange information.
- JSON helps applications exchange structured information.
- Responsible API usage is essential when working with external data.

## **Lecture Summary**

- **EDA and data understanding:** Learners can identify data grain, profile columns, examine distributions, detect potential outliers using the IQR method, interpret correlations, and follow a reusable EDA checklist.
- **APIs and external data retrieval:** Learners can explain how APIs work and use Python's `requests` library to make GET and POST requests.
- **Query parameters and HTTP status codes:** Learners can customise API requests using query parameters and interpret common HTTP status codes.
- **JSON and tabular data:** Learners can understand JSON responses, access nested objects and lists, and convert nested JSON into tabular data using Pandas.
- **API ethics and responsible usage:** Learners can explain Terms of Service, usage limits, and the importance of using external data only for permitted purposes.
- **Practical value:** These skills help learners investigate business problems using existing datasets, retrieve additional information from external services, prepare data for analysis, and make more informed business decisions.