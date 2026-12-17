

Hey! Student 👋 Great question.

The reason we say **2 > 0, 3 > 0, 4 > 0** is because we are using a **shortcut method** to check if the matrix is **positive definite** ✅.

Your matrix is:

$$
A = \begin{bmatrix}
2 & -1 & 0 \\
-1 & 2 & -1 \\
0 & -1 & 2
\end{bmatrix}
$$

Now instead of calculating eigenvalues (which can take time), we can just check if all **leading principal minors** (top-left submatrices) have **positive determinants**:

1. First minor (1×1):
   $\det([2]) = 2 > 0$

2. Second minor (2×2):
   $\det\left(\begin{bmatrix} 2 & -1 \\ -1 & 2 \end{bmatrix}\right) = 3 > 0$

3. Third minor (3×3):
   $\det(A) = 4 > 0$

Since all these are positive (**2 > 0, 3 > 0, 4 > 0**), we conclude the matrix is **positive definite**. ✅

This method is mentioned in the lecture PDF as the **alternate solution** – it’s a quick and reliable test when the matrix is symmetric.

