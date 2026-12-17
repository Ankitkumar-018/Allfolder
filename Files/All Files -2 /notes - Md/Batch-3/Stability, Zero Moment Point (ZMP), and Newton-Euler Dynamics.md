
## 📘 **pre read : Stability, ZMP, and Newton-Euler Dynamics**

### 🔹 **1. Support Polygon and Stability**

* **Support Polygon**: The area on the ground bounded by all points of contact between a robot and the surface (e.g., feet of a biped robot).
* A system is **statically stable** if its **Center of Mass (CoM)** projection lies **within the support polygon**.
* The larger the support polygon, the better the stability.
* Stability types:

  * **Static Stability**: CoM inside support polygon, robot remains still.
  * **Dynamic Stability**: Requires consideration of velocity and inertia; CoM can be outside the polygon briefly if motion compensates.

---

### 🔹 **2. Zero Moment Point (ZMP)**

* **ZMP**: A point on the ground where the total horizontal moment due to gravity and inertia is zero.
* For dynamic walking or running robots, ZMP is a key metric for **balance control**.
* If ZMP lies within the support polygon → system is dynamically stable.
* If ZMP moves outside → tipping or falling likely.
* Common in **humanoid robotics**, ZMP-based control helps ensure balance during motion.

---

### 🔹 **3. Newton-Euler Dynamics**

* A method to compute the **forces and torques** on a robot using:

  * **Newton's Second Law**: $F = ma$ – linear motion
  * **Euler's Equations**: $\tau = I\alpha$ – rotational motion
* Applied recursively for **multi-body systems** like robotic arms or legs.
* Useful in modeling and controlling **robot motion, balance, and dynamics**.

---

## 🎯 **Learning Objectives (LOs)**

By the end of this lecture, students should be able to:

1. Understand the concept of **support polygon** and how it relates to **robotic stability**.
2. Explain the **Zero Moment Point (ZMP)** and its role in **dynamic balance**.
3. Analyze robot balance by **evaluating the position of CoM** relative to the support polygon.
4. Apply **Newton-Euler equations** to model the **dynamics of robotic systems**.
5. Recognize the **conditions for static and dynamic stability** in robots.
6. Interpret **ZMP trajectories** for humanoid robot walking or balancing tasks.

