

### 📦 Dataset (Use This in MySQL)

```sql
CREATE DATABASE IF NOT EXISTS student_crossjoin_demo;
USE student_crossjoin_demo;

CREATE TABLE students (
    student_id        INT PRIMARY KEY,
    full_name         VARCHAR(60),
    gender            CHAR(1),
    age               INT,
    state             VARCHAR(30),
    join_date         DATE,
    fees_paid         INT,
    marks_percentage  DECIMAL(5,2)
);

INSERT INTO students VALUES
(1, 'Ankit Kumar',      'M', 24, 'Delhi',        '2025-06-10', 180000, 86.50),
(2, 'Bina Roy',         'F', 23, 'West Bengal',  '2025-06-10', 178000, 90.20),
(3, 'Chetan Sharma',    'M', 26, 'Punjab',       '2025-06-12', 182000, 72.30),
(4, 'Divya Verma',      'F', 25, 'Delhi',        '2025-06-11', 185000, 88.00),
(5, 'Esha Kulkarni',    'F', 22, 'Maharashtra',  '2025-06-10', 192000, 93.10);
```

---

### ❓ Assignment Questions

---

**Q1. All Possible Student Pairs**
Write a query to return all possible combinations of student pairs (including self-pairs).

* Show: `student1_id`, `student1_name`, `student2_id`, `student2_name`

---

**Q2. Student Pairs from Different States**
List student pairs who belong to different states.

* Show: `student_A`, `state_A`, `student_B`, `state_B`

---

**Q3. Higher Scoring Student First**
Return student pairs where the first student has a higher `marks_percentage` than the second.

* Show: `higher_scorer`, `higher_marks`, `lower_scorer`, `lower_marks`

---

**Q4. Same Joining Date but Different Students**
Find student pairs who joined on the same date but are not the same person.

* Show: `student1`, `join_date`, `student2`, `join_date`

---

**Q5. Same Gender, Different States**
List student pairs who have the same gender but are from different states.

* Show: `student_A`, `gender_A`, `state_A`, `student_B`, `gender_B`, `state_B`

---

**Q6. Count of All Student Pairs (excluding self-pairs)**
Write a query that counts all student pairs where `student_id` is not equal.

---

**Q7. Unique Student Pairs (no duplicate A-B and B-A)**
Return only unique student pairs by avoiding mirrored duplicates (e.g., A-B and B-A).

* Show: `student1`, `student2`

