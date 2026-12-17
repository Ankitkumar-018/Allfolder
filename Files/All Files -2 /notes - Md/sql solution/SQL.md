


**Question 1**
Retrieve all the records from the students table.
**Solution 1**

```sql
SELECT * FROM students;
```

---

**Question 2**
Select only the name, age, and branch of all students.
**Solution 2**

```sql
SELECT name, age, branch FROM students;
```

---

**Question 3**
Find all students whose CGPA is greater than 9.
**Solution 3**

```sql
SELECT * FROM students WHERE cgpa > 9;
```

---

**Question 4**
List students from the CSE branch who are younger than 22.
**Solution 4**

```sql
SELECT * FROM students WHERE branch = 'CSE' AND age < 22;
```

---

**Question 5**
Count the number of students in each branch.
**Solution 5**

```sql
SELECT branch, COUNT(*) AS student_count FROM students GROUP BY branch;
```

---

**Question 6**
Find the average CGPA of students in each branch.
**Solution 6**

```sql
SELECT branch, AVG(cgpa) AS avg_cgpa FROM students GROUP BY branch;
```

---

**Question 7**
Display the total number of students in each hostel.
**Solution 7**

```sql
SELECT hostel, COUNT(*) AS total_students FROM students GROUP BY hostel;
```

---

**Question 8**
Show branches where the average CGPA is more than 8.5.
**Solution 8**

```sql
SELECT branch, AVG(cgpa) AS avg_cgpa FROM students GROUP BY branch HAVING AVG(cgpa) > 8.5;
```

---

**Question 9**
Find the hostels with more than 3 students.
**Solution 9**

```sql
SELECT hostel, COUNT(*) AS total_students FROM students GROUP BY hostel HAVING COUNT(*) > 3;
```

---

**Question 10**
Find the branch(es) that have exactly the same number of students as another branch.
**Solution 10**

```sql
SELECT s1.branch 
FROM students s1 
GROUP BY s1.branch 
HAVING COUNT(*) IN (
  SELECT COUNT(*) 
  FROM students s2 
  GROUP BY s2.branch 
  HAVING s2.branch <> s1.branch
);
```

---

**Question 11**
List the branch with the maximum number of students using a subquery.
**Solution 11**

```sql
SELECT branch 
FROM students 
GROUP BY branch 
ORDER BY COUNT(*) DESC 
LIMIT 1;
```

---

**Question 12**
Find the student(s) with the highest CGPA in each branch.
**Solution 12**

```sql
SELECT * 
FROM students s 
WHERE cgpa = (
  SELECT MAX(cgpa) 
  FROM students 
  WHERE branch = s.branch
);
```

---

**Question 13**
Display gender-wise average CGPA.
**Solution 13**

```sql
SELECT gender, AVG(cgpa) AS avg_cgpa FROM students GROUP BY gender;
```

---

**Question 14**
Which hostel has the highest average CGPA?
**Solution 14**

```sql
SELECT hostel 
FROM students 
GROUP BY hostel 
ORDER BY AVG(cgpa) DESC 
LIMIT 1;
```

---

**Question 15**
Show students who belong to a branch where the average CGPA is less than 7.
**Solution 15**

```sql
SELECT * 
FROM students 
WHERE branch IN (
  SELECT branch 
  FROM students 
  GROUP BY branch 
  HAVING AVG(cgpa) < 7
);
```

