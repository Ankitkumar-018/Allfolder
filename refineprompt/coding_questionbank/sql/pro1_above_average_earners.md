---
title: Employees Earning Above Their Department Average
type: SQL
dialect: SQLite
difficulty: Medium
topics: [join, subquery, group-by, avg]
style: plain
---

## Context
A software company in Bengaluru has a few departments, such as Sales and Engineering. Every employee gets a monthly salary in rupees. The HR team wants to find the employees who earn more than the average salary of their own department.

## Description
Given the `employees` and `departments` tables, find every employee who earns more than the average salary of their own department. Return the employee name, the department name, the salary, and the average salary of that department rounded to 2 decimal places.

## Key Terms
- **average**: add all the values and divide by how many there are. The average of 2, 4 and 9 is 5.
- **NULL**: a missing value. An employee with no salary has `salary` set to NULL, which is not the same as 0.

## Tables
### departments
| Column | Type | Meaning |
|---|---|---|
| id | INTEGER | unique department number |
| name | TEXT | department name |

### employees
| Column | Type | Meaning |
|---|---|---|
| id | INTEGER | unique employee number |
| name | TEXT | employee name |
| department_id | INTEGER | the department the employee works in (matches `departments.id`) |
| salary | INTEGER | monthly salary in rupees, or NULL if not set |

## Output Description
- Columns, in order: `employee_name`, `department_name`, `salary`, `department_avg`
- Sorting: `department_name` A to Z, then `salary` high to low, then employee `id` low to high.
- `salary` is shown exactly as stored, in rupees. `department_avg` is rounded to 2 decimal places.
- An employee who earns exactly the department average is not returned.
- An employee with a NULL salary is not counted in the average, and is never returned.

## Examples
### Example 1
**Input:**
`departments` table:
| id | name |
|---|---|
| 1 | Sales |
| 2 | Engineering |
| 3 | HR |

`employees` table:
| id | name | department_id | salary |
|---|---|---|---|
| 1 | Asha | 1 | 50000 |
| 2 | Rohan | 1 | 70000 |
| 3 | Meera | 1 | 65000 |
| 4 | Divya | 2 | 90000 |
| 5 | Imran | 2 | 110000 |
| 6 | Farah | 2 | 100000 |
| 7 | Gopal | 3 | 45000 |
| 8 | Hema | 3 | NULL |

**Output:**
| employee_name | department_name | salary | department_avg |
|---|---|---|---|
| Imran | Engineering | 110000 | 100000.0 |
| Rohan | Sales | 70000 | 61666.67 |
| Meera | Sales | 65000 | 61666.67 |

**Explanation:** The Sales average is (50000 + 70000 + 65000) / 3 = 61666.67, so Rohan and Meera earn more. The Engineering average is 100000, so only Imran earns more. Farah earns exactly 100000, which is not more than the average. In HR, Hema's NULL salary is ignored, so the average is 45000 and Gopal earns exactly that. Nobody in HR is above it. Rows are sorted by department name, then by salary from high to low.

### Example 2
**Input:**
`departments` table:
| id | name |
|---|---|
| 1 | Support |
| 2 | Finance |

`employees` table:
| id | name | department_id | salary |
|---|---|---|---|
| 1 | Isha | 1 | 40000 |
| 2 | Jatin | 1 | 40000 |
| 3 | Kavya | 2 | 80000 |
| 4 | Lakshmi | 2 | 95000 |
| 5 | Manoj | 2 | 95000 |

**Output:**
| employee_name | department_name | salary | department_avg |
|---|---|---|---|
| Lakshmi | Finance | 95000 | 90000.0 |
| Manoj | Finance | 95000 | 90000.0 |

**Explanation:** The Finance average is (80000 + 95000 + 95000) / 3 = 90000, so Lakshmi and Manoj earn more. They have the same salary, so they are sorted by `id`, and Lakshmi comes first. In Support, both employees earn exactly the average of 40000, so nobody from Support is returned.

## Solution
```sql
SELECT e.name AS employee_name,
       d.name AS department_name,
       e.salary AS salary,
       ROUND(a.avg_salary, 2) AS department_avg
FROM employees e
JOIN departments d ON d.id = e.department_id
JOIN (
    SELECT department_id, AVG(salary) AS avg_salary
    FROM employees
    GROUP BY department_id
) a ON a.department_id = e.department_id
WHERE e.salary > a.avg_salary
ORDER BY d.name ASC, e.salary DESC, e.id ASC;
```

## Solution Explanation
**Step 1: Find the average salary of each department.** The inner query `SELECT department_id, AVG(salary) AS avg_salary FROM employees GROUP BY department_id` gives one average for each department. `AVG` ignores NULL salaries.

**Step 2: Join the tables.** Each employee `e` is joined to their department `d` (to get the department name) and to the average `a` of their own department.

**Step 3: Keep the high earners.** `WHERE e.salary > a.avg_salary` keeps only the employees who earn more than the average. A NULL salary is never more than a number, so it is dropped.

**Step 4: Round and sort.** `ROUND(a.avg_salary, 2)` shows the average with 2 decimal places. `ORDER BY d.name ASC, e.salary DESC, e.id ASC` sorts by department name, then by salary from high to low, then by `id`.

**Dry run with Example 2:**

| Department | Salaries | Average | Employees above the average |
|---|---|---|---|
| Support | 40000, 40000 | 40000 | none, both earn exactly the average |
| Finance | 80000, 95000, 95000 | 90000 | Lakshmi (95000), Manoj (95000) |

Kavya earns 80000, which is below 90000, so she is dropped. Lakshmi and Manoj have the same salary, so `id` decides the order. The result has two rows: Lakshmi, then Manoj.
