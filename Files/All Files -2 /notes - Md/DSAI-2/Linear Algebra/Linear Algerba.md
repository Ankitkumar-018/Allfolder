# *Assignment: Solving Systems of Linear Equations using REF and RREF*

*Topic:* Linear Algebra – Row Echelon Form (REF), Reduced Row Echelon Form (RREF), Gaussian and Gauss-Jordan Elimination
*Total Questions:* 15
*Difficulty Distribution:* Easy (8), Moderate (5), Hard (2)

---

## *Easy Questions (8 Questions, MCQ / MSQ / NAT)*

1. *Define a linear equation.*

2. *Which of the following are true about a system of linear equations?*

   * (a) All variables have power exactly one
   * (b) Variables can be multiplied together
   * (c) Coefficients are constants
   * (d) System can be written as A * X = B
    

3. For the system of equations:

   
   x + 2y = 5
   3x - y = 4
   

   Write the coefficient matrix *A. *(NAT)

4. In Gaussian elimination, what is the first step?

   * (a) Back substitution
   * (b) Identify pivot elements
   * (c) Normalize pivots to 1
   * (d) Swap rows arbitrarily
    

5. What is an augmented matrix for a system A * X = B?

6. Which of the following are valid row operations?

   * (a) Swap two rows
   * (b) Multiply a row by a scalar
   * (c) Add a multiple of one row to another
   * (d) Multiply a column by a scalar
     

7. True or False: In REF, all elements *above* a pivot must be zero. 

8. Which elimination method directly gives the solution without back substitution? 

---

## *Moderate Questions (5 Questions, Implementation / Subjective)*

9. Consider the system:

   
   x + y + z = 6  
   2x + 3y + z = 10  
   x + 2y + 3z = 13
   

   (a) Form the augmented matrix.
   (b) Apply Gaussian elimination to reduce it to REF.

10. Solve the system using Gauss-Jordan elimination:

    
    x + 2y - z = 3  
    2x - y + 3z = 9  
    3x + y + 2z = 10
    

    Write the RREF and solution vector X.


12. For the system:

    
    2x + y - z = 1  
    x - y + 2z = 3  
    3x + 2y + z = 7
    

    (a) Write coefficient matrix and augmented matrix.
    (b) Perform Gaussian elimination to REF and solve by back substitution.

13. Explain the difference between REF and RREF. Give one example where converting to RREF is beneficial over just REF.

---

## *Hard Questions (2 Questions, Application & Synthesis)*

14. You are given the following system representing a small network of flows:

    
    x + y + z = 6  
    2x - y + z = 3  
    x + 3y - 2z = 2
    

    (a) Write the augmented matrix.
    (b) Use Gaussian elimination to get REF.
    (c) Convert REF to RREF using Gauss-Jordan elimination.
    (d) Interpret the solution in context: if x, y, z represent units of resources assigned to three tasks, what are the allocations?

15. Consider a 4x4 system:

    
    x + y + z + w = 10  
    2x - y + z + 2w = 12  
    x + 3y - z + w = 8  
    3x + y + 2z - w = 11
    

    (a) Form the augmented matrix.
    (b) Reduce to RREF and determine the solution vector.
    (c) Discuss whether the solution is unique or not and why.

---