
## 📘 Pre-Read: Basics of SQL (Structured Query Language)

---

### ✅ 1. **What is SQL?**

**SQL (Structured Query Language)** is the standard language used to **store, retrieve, and manage data** in relational databases.

SQL helps us:

* Query data from tables
* Insert, update, or delete data
* Create and manage database structures

---

### 🏗️ 2. **What is a Database and Table?**

* **Database**: A collection of related data organized in tables.
* **Table**: A collection of rows and columns, like an Excel sheet.

Example table: `students`

| id | name  | age |
| -- | ----- | --- |
| 1  | Ankit | 20  |
| 2  | Riya  | 22  |

---

### 🔑 3. **Basic SQL Commands**

| Category   | Command        | Use Case                           |
| ---------- | -------------- | ---------------------------------- |
| **Read**   | `SELECT`       | Fetch data from one or more tables |
| **Insert** | `INSERT INTO`  | Add new data into a table          |
| **Update** | `UPDATE`       | Modify existing data               |
| **Delete** | `DELETE`       | Remove data                        |
| **Create** | `CREATE TABLE` | Make a new table                   |
| **Drop**   | `DROP TABLE`   | Delete a table                     |

---

### 🧪 4. **Common SQL Examples**

#### ✅ Select data

```sql
SELECT * FROM students;
```

#### ✅ Filter data

```sql
SELECT name FROM students WHERE age > 21;
```

#### ✅ Insert data

```sql
INSERT INTO students (id, name, age) VALUES (3, 'Neha', 23);
```

#### ✅ Update data

```sql
UPDATE students SET age = 24 WHERE name = 'Neha';
```

#### ✅ Delete data

```sql
DELETE FROM students WHERE id = 3;
```

---

### 🧠 5. **Important SQL Keywords**

| Keyword    | Meaning                         |
| ---------- | ------------------------------- |
| `WHERE`    | Filters rows based on condition |
| `AND/OR`   | Combines multiple conditions    |
| `ORDER BY` | Sorts the result (ASC/DESC)     |
| `LIMIT`    | Limits number of rows returned  |
| `DISTINCT` | Removes duplicate values        |

---

### 🎯 6. **Why Learn SQL?**

* Essential for **Data Analysis**, **Data Science**, and **Software Development**
* Helps communicate with databases directly
* Commonly used in tools like **MySQL**, **PostgreSQL**, **SQLite**, and **BigQuery**

---

### 📌 Summary

* SQL is used to interact with structured data
* Core commands: `SELECT`, `INSERT`, `UPDATE`, `DELETE`
* Practice on simple tables to get confident with querying

