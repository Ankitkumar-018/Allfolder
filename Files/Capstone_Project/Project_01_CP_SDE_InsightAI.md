
# InsightAI — AI-Powered CSV Analytics Platform

**Track:** Software Development with AI
**Duration:** 10 Days

---

##  Problem Statement

Small businesses collect data in spreadsheets and CSVs but have no easy way to analyze it.

**InsightAI** is a full-stack AI-powered analytics app where users can:

- Upload a CSV and ask questions about their data in plain English
- Get instant charts and data summaries
- Run a machine learning model on their data and see predictions
- View results on a clean dashboard

---

## 🛠️ Tools & Technologies

### Frontend
| Tool | Purpose |
|---|---|
| React 18 | UI framework (Frontend Masterclass) |
| CSS / TailwindCSS | Styling and responsive layouts (Frontend Masterclass) |
| Recharts | Data visualizations (Frontend Masterclass) |
| Axios | HTTP requests and API integration (Frontend Masterclass) |

### Backend
| Tool | Purpose |
|---|---|
| Node.js + Express.js | REST API server (Backend Masterclass) |
| pg (node-postgres) | PostgreSQL client, raw SQL queries (Backend Masterclass + Week 4) |
| jsonwebtoken | JWT authentication (Backend Masterclass) |
| bcrypt | Password hashing (Backend Masterclass) |
| multer | File upload handling (Backend Masterclass) |

### AI / ML
| Tool | Purpose |
|---|---|
| OpenAI API (GPT-3.5) | NL→SQL generation via prompt engineering (Week 7) |
| scikit-learn | ML model — churn or sales prediction (Week 5) |
| Pandas + NumPy | Data processing and feature engineering (Week 5) |

### Database
| Tool | Purpose |
|---|---|
| PostgreSQL | Primary database with SQL queries (Week 4 + Backend Masterclass) |

### Deployment (optional)
| Tool | Purpose |
|---|---|
| Railway / Render | Cloud deployment (Backend Masterclass) |

---

##  Core Features

### 1. Authentication
- Register and login with JWT
- Passwords hashed with bcrypt
- Protected routes for logged-in users only

### 2. CSV Upload & Natural Language Query
- User uploads a CSV file via the frontend
- User types a question in plain English (e.g. "What are the top 5 products by revenue?")
- Node.js backend sends the question + CSV schema to OpenAI API using prompt engineering
- OpenAI returns a SQL query — backend runs it on PostgreSQL and returns results
- Frontend displays results as a table and a bar/line chart

### 3. ML Prediction (Python Notebook)
- A separate `notebook.ipynb` trains one classification model (e.g. churn prediction) using scikit-learn
- Notebook covers: data cleaning, feature engineering, model training, evaluation (accuracy, precision, recall, F1)
- Trained model is saved as a `.pkl` file
- Node.js backend loads and runs predictions via a simple Python script called using `child_process`

### 4. Dashboard
- Summary cards: total uploads, total queries run, last ML accuracy score
- One chart showing recent query activity

---

##  Database Schema

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE datasets (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  name VARCHAR(255),
  file_path VARCHAR(255),
  uploaded_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE queries (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  dataset_id INT REFERENCES datasets(id),
  nl_query TEXT,
  generated_sql TEXT,
  result_json TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

##  API Overview

```
POST   /api/auth/register
POST   /api/auth/login

POST   /api/datasets/upload
GET    /api/datasets

POST   /api/queries
GET    /api/queries

POST   /api/ml/predict

GET    /api/dashboard/summary
```

---

##  Frontend Pages

| Page | What It Does |
|---|---|
| `/login` `/register` | Auth forms with validation |
| `/dashboard` | Summary cards and recent activity chart |
| `/query` | Upload CSV, type a question, see table + chart |
| `/ml` | Enter input values, run prediction, see result |

---

##  Repository Structure

```
insightai/
├── backend/
│   ├── routes/
│   │   ├── auth.js
│   │   ├── datasets.js
│   │   ├── queries.js
│   │   └── ml.js
│   ├── middleware/
│   │   └── auth.js
│   ├── db/
│   │   └── index.js
│   ├── uploads/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   └── pages/
│   └── package.json
├── ml/
│   ├── notebook.ipynb
│   ├── predict.py
│   └── model.pkl
├── .env.example
└── README.md
```

---

##  Evaluation Rubric (100 Marks)

| Area | Marks |
|---|---|
| Backend & API (Express routes, middleware, error handling) | 25 |
| Database schema & SQL (tables, relationships, JOIN queries) | 15 |
| NL→SQL engine (prompt engineering + working query + chart) | 20 |
| ML notebook (data cleaning, model training, evaluation metrics) | 20 |
| Frontend (all 4 pages, charts, responsive, API integration) | 15 |
| README and setup instructions | 5 |
| **Total** | **100** |

---

## How to Run

```bash
# 1. Clone the repo
git clone https://github.com/your-username/insightai

# 2. Set up environment variables
cp .env.example .env
# Add your OpenAI API key and PostgreSQL connection string

# 3. Start the backend
cd backend
npm install
node server.js

# 4. Start the frontend
cd frontend
npm install
npm run dev

# 5. Run the ML notebook
cd ml
pip install -r requirements.txt
jupyter notebook notebook.ipynb
```

---

##  GitHub Repository Must Include

```
README.md
.env.example
/backend
/frontend
/ml/notebook.ipynb
```

---

## 🎤 Submission Checklist

- [ ] Public GitHub repository
- [ ] README with setup instructions
- [ ] NL→SQL returns results for at least 3 sample questions
- [ ] ML notebook runs end-to-end with evaluation metrics shown
- [ ] All 4 frontend pages working
- [ ] 3-minute demo video (YouTube or Loom)
