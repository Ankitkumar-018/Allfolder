## 📘 **Pre-Read: TFLite Model Inference & Performance (Colab)**

**Topic**: Creating, Quantizing & Testing an ML Model on ESP32

---

### 🧠 What Will You Learn?

In this session, you’ll explore how to:

1. **Build an ML model** using the classic **Iris dataset**.
2. **Quantize** the model to make it smaller and faster for low-power devices.
3. **Deploy** the model on an **ESP32 microcontroller**.
4. **Test the model’s speed and memory use** through inferences.

Let’s break it down 👇

---

### 🌸 1. Creating an Iris Model

* **Iris dataset** is one of the simplest datasets in machine learning, used to classify types of flowers based on petal and sepal measurements.
* You’ll:

  * Use Python and TensorFlow to build a small classification model.
  * Train the model in Google Colab.
  * Save it in `.tflite` (TensorFlow Lite) format for lightweight deployment.

🔧 *Tools used*: Python, TensorFlow, Google Colab

---

### 📉 2. Quantizing the Model

* **Quantization** means converting a model from 32-bit float to a smaller format like 8-bit integer.
* Why do it?

  * Saves **memory**
  * Speeds up **inference**
  * Reduces **power usage**
* Colab will help you do this easily using TensorFlow Lite tools.

🔍 Outcome: A tiny version of your model that still works almost as well!

---

### 📲 3. Deploying on ESP32 & Checking Inference

* **ESP32** is a low-cost, low-power microcontroller with Wi-Fi/Bluetooth.
* You’ll:

  * Upload the `.tflite` model to the device.
  * Run **real-time predictions (inferences)** on it.
  * Measure how much **memory and time** each prediction takes.

📏 You will observe:

* How fast the model runs
* How much RAM/Flash it consumes

---

### 📌 Before the Session – Recommended Prep

1. ✅ Basic understanding of machine learning
2. ✅ Familiarity with Python and Google Colab
3. ✅ Some exposure to microcontrollers (optional, but helpful)

---

### 📦 Why This Matters

In real-world IoT or embedded AI, devices have limited resources.
This process teaches how to **optimize and deploy ML models** to work on tiny hardware — a skill that’s highly valuable in Edge AI development.

---