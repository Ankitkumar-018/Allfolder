# Capstone 5: Medical Appointment No-Show Prediction

> See [00_common_guidelines.md](00_common_guidelines.md) for tools, deliverables, and evaluation criteria shared across all 7 capstones.

**Domain:** Healthcare | **ML Task:** Classification | **Difficulty:** Easy–Intermediate | **Duration:** 10 Days

---

## 1. Business Context

A hospital loses time and money when patients book an appointment but don't show up. They want to
predict which patients are likely to miss their appointment so staff can send extra reminders.

## 2. Problem Statement

Predict whether a patient will show up for their appointment (`No-show`: Yes/No) using age, scheduling
gap, and health conditions.

## 3. Dataset

- **Name:** Medical Appointment No Shows
- **Link:** https://www.kaggle.com/datasets/joniarroba/noshowappointments
- **Target:** `No-show` (Yes/No)
- **Key columns:** `Age`, `Gender`, `ScheduledDay`, `AppointmentDay`, `SMS_received`, `Hipertension`, `Diabetes`, `No-show`

## 4. SQL Questions (5, including one subquery)

1. Count of `No-show` (Yes/No) grouped by `Gender`.
2. Average `Age` grouped by `No-show`.
3. No-show count grouped by `SMS_received` (0 or 1).
4. Count of appointments grouped by `Hipertension` and `No-show`.
5. List patients whose `Age` is above the overall average age of no-show patients using a subquery: `WHERE Age > (SELECT AVG(Age) FROM appointments WHERE "No-show" = 'Yes')`.

## 5. EDA with Seaborn (6–7 charts)

1. `countplot` of `No-show`
2. `countplot` of `No-show` by `SMS_received` (`hue`)
3. `histplot` of `Age` split by `hue=No-show`
4. `boxplot` of `Age` by `No-show`
5. `countplot` of `No-show` by `Gender`
6. Correlation `heatmap` of numeric/flag columns
7. (Optional) `boxplot` of `WaitingDays` by `No-show`

Write 1–2 lines of observation under each chart.

## 6. Feature Engineering

- Compute `WaitingDays = AppointmentDay - ScheduledDay`.
- Encode `No-show`, `Gender` as 0/1.
- Drop ID-like columns (`PatientId`, `AppointmentID`).
- **Derived feature:** bucket `Age` into `AgeGroup` (Child/Adult/Senior) to make the relationship with no-shows easier to read and to give the tree models a useful categorical split.

## 7. Models (3)

1. **Logistic Regression** (baseline)
2. **Decision Tree Classifier**
3. **Random Forest Classifier**

**Metrics:** Accuracy, Precision, Recall, F1-score, Confusion Matrix.

## 8. Business Insights

1. Do SMS reminders reduce no-shows?
2. Does a longer waiting gap between booking and appointment increase no-shows?
3. One simple recommendation for the hospital (e.g., more reminders for long-wait bookings).

## 9. Prototype

Write a Python function `predict_noshow(age, gender, waiting_days, sms_received)` that returns
"Likely to Show" or "Likely to No-show" plus a probability, using the best of the 3 models. A small
Streamlit app for clinic staff is encouraged but optional.

## 10. Optional Add-ons (only if time allows)

- Feature importance chart from the Random Forest model.
- Ask an LLM to draft a short reminder-message strategy based on your findings.
