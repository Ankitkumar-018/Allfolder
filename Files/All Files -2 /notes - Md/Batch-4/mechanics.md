# 📘 Physics Essentials: Motion & Vectors in 3D Space

---

## 🧪 1. SI Units, Position & Displacement

### 📏 SI Units Recap
| Quantity        | SI Unit | Symbol |
|----------------|---------|--------|
| Length          | meter   | m      |
| Time            | second  | s      |
| Mass            | kilogram| kg     |
| Velocity        | m/s     | v      |
| Acceleration    | m/s²    | a      |

### 📍 Position Vector (**r**)
Describes location of an object in space.
> 🧠 Example:  
> `r = xi + yj + zk`  
> If `r = 2i + 3j + 0k`, the object is at (2, 3, 0).

### 🔁 Displacement Vector (**Δr**)
Change in position = `r₂ - r₁`
> 🧠 If object moves from (1,2,0) to (4,5,0):  
> Δr = (4−1)i + (5−2)j = `3i + 3j`

---

## 🏃 2. Velocity & Acceleration in 3D

### 🚀 Velocity (**v**)
Rate of change of position:  
`v = dr/dt = vx i + vy j + vz k`

> 🧠 Ex: If `r(t) = 2t i + 3t² j`,  
> `v(t) = 2 i + 6t j`

### 💨 Acceleration (**a**)
Rate of change of velocity:  
`a = dv/dt = ax i + ay j + az k`

> 🧠 Ex: From above,  
> `a(t) = 0 i + 6 j`

---

## 🧮 3. Vector Operations & Transformations

### ➕ Vector Operations
- **Addition/Subtraction**: Component-wise  
  `A + B = (Ax + Bx)i + (Ay + By)j + (Az + Bz)k`
- **Dot Product**:  
  `A · B = |A||B|cosθ = AxBx + AyBy + AzBz`
- **Cross Product**:  
  `A × B = (AyBz − AzBy)i − (AxBz − AzBx)j + (AxBy − AyBx)k`

### 🔄 Coordinate Frame Transformations
Used to switch between frames of reference (like ground frame ↔ robot frame)

> 💡 Transform a point `P` using rotation matrix `R` and translation vector `T`:
>  
> `P_new = R * P + T`

---

## 🧑‍💻 4. Hands-on Demo (Colab / GeoGebra)

### 🔗 Tools
- **GeoGebra 3D Calculator**: Visualize vectors, coordinate frames.
  - Plot `A = (2,3,1)`, `B = (5,6,2)`, draw `A→B`
- **Google Colab**: Use NumPy for vector math

### 🧪 Example: Vector Addition in Colab
```python
import numpy as np

A = np.array([2, 3, 1])
B = np.array([5, 6, 2])
C = A + B

print("Vector A:", A)
print("Vector B:", B)
print("A + B =", C)