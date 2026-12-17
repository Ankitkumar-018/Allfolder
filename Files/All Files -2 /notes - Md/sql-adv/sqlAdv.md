
### 🔗 **Step 1: Create and Populate the Dataset**

```sql
CREATE DATABASE IF NOT EXISTS student_crossjoin_challenge;
USE student_crossjoin_challenge;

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
(1,  'Ankit Kumar',     'M', 24, 'Delhi',        '2025-06-10', 180000, 86.50),
(2,  'Bina Roy',        'F', 23, 'West Bengal',  '2025-06-10', 178000, 90.20),
(3,  'Chetan Sharma',   'M', 26, 'Punjab',       '2025-06-12', 182000, 72.30),
(4,  'Divya Verma',     'F', 25, 'Delhi',        '2025-06-11', 185000, 88.00),
(5,  'Esha Kulkarni',   'F', 22, 'Maharashtra',  '2025-06-10', 192000, 93.10),
(6,  'Farhan Ali',      'M', 24, 'Telangana',    '2025-06-14', 174000, 77.20),
(7,  'Gauri Desai',     'F', 26, 'Goa',          '2025-06-10', 190000, 85.40),
(8,  'Harsh Choudhary', 'M', 24, 'Rajasthan',    '2025-06-13', 181000, 88.50),
(9,  'Isha Gupta',      'F', 25, 'Punjab',       '2025-06-12', 183000, 84.25),
(10, 'Javed Ansari',    'M', 23, 'Delhi',        '2025-06-10', 176000, 75.30),
(11, 'Kiran Joshi',     'M', 22, 'Uttarakhand',  '2025-06-11', 179000, 92.60),
(12, 'Lavanya Rao',     'F', 23, 'Tamil Nadu',   '2025-06-14', 189000, 89.40),
(13, 'Manish Kumar',    'M', 27, 'Bihar',        '2025-06-13', 186000, 79.85),
(14, 'Nisha Das',       'F', 24, 'West Bengal',  '2025-06-10', 173000, 87.50),
(15, 'Omkar Shetty',    'M', 25, 'Karnataka',    '2025-06-08', 177000, 91.00),
(16, 'Pooja Shah',      'F', 26, 'Gujarat',      '2025-06-07', 188000, 90.80),
(17, 'Quasar Ahmed',    'M', 24, 'Delhi',        '2025-06-10', 180500, 73.65),
(18, 'Riya Kapoor',     'F', 23, 'Haryana',      '2025-06-12', 187000, 95.30),
(19, 'Sahil Mehta',     'M', 25, 'Punjab',       '2025-06-11', 183500, 82.90),
(20, 'Tanvi Iyer',      'F', 24, 'Tamil Nadu',   '2025-06-13', 190000, 86.75);
```

---

### 🧠 **Step 2: Assignment Questions (Complex)**

---

**Q1. Top 5 Unique Student Pairs with Max Score Difference**
Find top 5 **unique student pairs** (A-B, A ≠ B) with the **highest absolute difference in `marks_percentage`**.
Show: `student_A`, `student_B`, `score_diff`

---

**Q2. Pairs with Same Age but Different States**
Return student pairs who have the **same age** but are from **different states**.
Show: `student1`, `age`, `state1`, `student2`, `state2`
Exclude self-pairs.

---

**Q3. Female-Male Topper Matching (Different State)**
For each **female student**, find one **male student** from a different state who has scored **more than her**.
Show: `female_name`, `female_marks`, `male_name`, `male_marks`, `female_state`, `male_state`

---

**Q4. Same Join Date + Score Difference ≤ 2%**
Find student pairs who:

* Joined on the **same date**
* Are not the same person
* Have `marks_percentage` difference ≤ 2%
  Show: `student1`, `student2`, `join_date`, `marks1`, `marks2`, `score_diff`

---

**Q5. Avg Score Difference Between State Pairs**
Using cross join, compute the **average marks\_percentage difference** between each **unique pair of states**.
Show: `state_A`, `state_B`, `avg_score_diff`
Avoid same-state and mirrored duplicates.

---

**Q6. Same State, Same Join Date, Different Gender**
Return all student pairs from the **same state and join date** but with **different genders**.
Show: `student1`, `gender1`, `student2`, `gender2`, `state`, `join_date`

---

**Q7. Logical Cycle of Score Comparison (A > B > C > A)**
Find all 3-student combinations `(A, B, C)` such that:

* A scored more than B
* B scored more than C
* C scored more than A
  This forms a **non-transitive cycle**.

Show: `student_A`, `marks_A`, `student_B`, `marks_B`, `student_C`, `marks_C`

