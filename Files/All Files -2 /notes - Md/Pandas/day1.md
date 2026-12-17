

### **Easy Level:**

1. **Create a Pandas Series from the following list: `[10, 20, 30, 40, 50]` and print it.**

2. **Write a Python function to calculate the sum of all elements in a given Pandas Series.**

   ```python
   import pandas as pd
   def series_sum(s):
       # Your code here
   ```

3. **Create a Pandas Series with the numbers `1, 2, 3, 4` and index as `['a', 'b', 'c', 'd']`. Access the value at index 'c'.**

### **Medium Level:**

4. **Given the following DataFrame, find the total marks of each student by summing the values across the columns:**

   ```python
   import pandas as pd
   data = {
       'Math': [78, 85, 90],
       'English': [80, 88, 92],
       'Science': [85, 87, 90]
   }
   df = pd.DataFrame(data, index=['Student1', 'Student2', 'Student3'])
   # Your code here
   ```

5. **Write a function to replace all the negative values in a Pandas DataFrame with zero.**

   ```python
   def replace_negatives(df):
       # Your code here
   ```

6. **Given a Pandas DataFrame, find and print all rows where the value in the 'Age' column is greater than 25.**

### **Hard Level:**

7. **Given the DataFrame below, group by 'Department' and calculate the average 'Salary' for each department.**

   ```python
   import pandas as pd
   data = {
       'Name': ['John', 'Sara', 'Mike', 'Anna'],
       'Department': ['HR', 'Finance', 'Finance', 'HR'],
       'Salary': [50000, 60000, 65000, 55000]
   }
   df = pd.DataFrame(data)
   # Your code here
   ```

8. **You have a time-series dataset with a 'Date' column. Write code to fill missing dates between the first and last available date, and assign them a value of NaN.**

9. **Write a Python function to merge two DataFrames on a common 'ID' column. Ensure that all rows from both DataFrames are included in the result.**

   ```python
   import pandas as pd
   df1 = pd.DataFrame({'ID': [1, 2, 3], 'Name': ['John', 'Sara', 'Mike']})
   df2 = pd.DataFrame({'ID': [3, 4], 'Age': [29, 25]})
   # Your code here
   ```

10. **Given a Pandas DataFrame, find the top 3 rows with the highest values in the 'Sales' column.**

    ```python
    import pandas as pd
    data = {
        'Product': ['A', 'B', 'C', 'D', 'E'],
        'Sales': [200, 350, 150, 400, 250]
    }
    df = pd.DataFrame(data)
    # Your code here
    ```

