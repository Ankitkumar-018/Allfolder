# 📚 Pre-Class Notes: *Simultaneous Localization and Mapping (SLAM)*

---

## 📘 **Today’s Session Overview**

**ACM Mapping:** `IS.SL` – Simultaneous Localization and Mapping

### 🎯 **Session Theme: "How Robots Build Maps and Localize Themselves"**

- How can a robot map an unknown environment while figuring out where it is inside that map?
- What are the core challenges in simultaneously performing **localization** and **mapping**?
- In this session, we explore the key principles and techniques behind **SLAM**, one of the core problems in autonomous robotics.

---

## 📌 **What You’ll Learn**

### 🔹 SLAM Fundamentals  
- What is **Simultaneous Localization and Mapping (SLAM)**?  
- Understand the dual problem:  
  - Building a map of the environment.
  - Estimating the robot's own pose within that map.

### 🔸 Mapping & Localization  
- Understand the data sources:  
  - Odometry, IMU, Laser/LiDAR scans.
- How sensor fusion helps refine both localization and map-building.

### 🔸 SLAM Algorithms: Filters in Action  
- **Kalman Filter-based SLAM**  
  - Gaussian assumption, works well in low-noise, small-scale scenarios.
- **Particle Filter-based SLAM (Monte Carlo Localization)**  
  - Uses a set of weighted samples to approximate belief distributions.
  - More flexible for non-linear, non-Gaussian scenarios.

---

## 🧪 **Hands-On / Demo Activities**

- 🚀 **Run gmapping in ROS using a pre-recorded bag file**
  - Observe how laser scan data builds an occupancy grid map.
  - Visualize the robot’s estimated trajectory while mapping.
  - Use RViz to visualize map updates in real-time.

---

## 🚀 **Why Join?**

- **Core Autonomous Robotics Skill**: SLAM is essential for mobile robots, drones, and self-driving vehicles.
- **Visual Understanding**: See maps being built live from sensor data.
- **Algorithmic Intuition**: Understand why different filters are used for different SLAM challenges.

---

🧠 *Join us for a practical dive into how robots build and navigate their worlds.*  
🖊️ *Bring your laptops with ROS installed — we’ll run live mapping demos together!*