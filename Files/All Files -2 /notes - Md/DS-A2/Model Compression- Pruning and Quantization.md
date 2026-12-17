# 📘 Pre-Read: Model Compression – Pruning and Quantization

### 🧠 Why Do We Need Model Compression?

AI models are like big machines with lots of parts (called parameters). These models can get very **large** and **slow**, especially when used on mobile phones or small devices.

**Model Compression** is like **shrinking the size of these machines** without changing what they do too much. It helps models:

* Use **less memory**
* Work **faster**
* Run on **smaller devices**

---

## 🔧 Methods for Model Compression

There are many ways to compress a model. Two popular and simple ones are:

### 1. **Pruning**

* Think of pruning like **cutting off the extra branches from a tree**.
* In a model, we remove the **less important connections** that don’t help much.
* The model still works, but with **fewer parts**.

### 2. **Quantization**

* Quantization means **reducing the precision** of numbers in the model.
* For example, instead of storing values like **3.14159**, we store it as **3.14**.
* This makes the model **smaller and faster**.

Both methods **keep the important parts** and **cut down the size**.

---

## 🏗️ Example: Compressing LeNet-5

**LeNet-5** is a simple image classification model (used on digit images like in the MNIST dataset).

Here's how we can compress it:

1. **First**, train the full model on the data.
2. **Then**, apply **pruning** to remove unnecessary weights.
3. **Next**, apply **quantization** to store numbers in simpler form.
4. **Finally**, test the new model to check its accuracy.

This compressed version:

* Uses **less storage**
* Runs **faster**
* Is **almost as accurate**

---

## ⚖️ Accuracy vs Compression: The Trade-off

Compression is helpful — but it comes with a **balance**:

* If we **compress too much**, we may **lose accuracy**.
* If we **compress just right**, we save space and still keep the model smart.

### 🎯 The goal is:

> **Shrink the model as much as possible, but still keep it good enough at its job.**

---

## ✅ Summary

| Concept          | Meaning                                             |
| ---------------- | --------------------------------------------------- |
| **Pruning**      | Removing unimportant parts of a model               |
| **Quantization** | Using smaller/simpler numbers in the model          |
| **LeNet-5**      | A small, popular model used for image recognition   |
| **Trade-off**    | More compression = smaller model, but less accurate |

---