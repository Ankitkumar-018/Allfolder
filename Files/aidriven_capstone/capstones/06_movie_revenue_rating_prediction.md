# Capstone 6: Movie Rating Prediction

> See [00_common_guidelines.md](00_common_guidelines.md) for tools, deliverables, and evaluation criteria shared across all 7 capstones.

**Domain:** Media & Entertainment | **ML Task:** Regression | **Difficulty:** Easy–Intermediate | **Duration:** 10 Days

---

## 1. Business Context

A streaming platform wants a rough sense of how well a movie will be rated by audiences, using
basic details like genre, budget, and runtime, to help with content planning.

## 2. Problem Statement

Predict a movie's average audience rating (`vote_average`) using its genre, budget, popularity, and
runtime.

## 3. Dataset

- **Name:** TMDB Movie Metadata
- **Link:** https://www.kaggle.com/datasets/tmdb/tmdb-movie-metadata
- **Target:** `vote_average` (continuous)
- **Key columns:** `budget`, `genres`, `popularity`, `runtime`, `revenue`, `vote_average`, `vote_count`

## 4. SQL Questions (5, including one subquery)

1. Average `vote_average` grouped by primary genre (if genre is flattened to one column) or a chosen top genre.
2. Count of movies grouped by release year (from `release_date`).
3. Average `budget` and `revenue` grouped by a chosen genre.
4. Movies where `revenue` > `budget` vs. movies where it isn't (simple WHERE + count).
5. List movies with `vote_average` above the overall average using a subquery: `WHERE vote_average > (SELECT AVG(vote_average) FROM movies)`.

## 5. EDA with Seaborn (6–7 charts)

1. `histplot` of `vote_average`
2. `scatterplot` of `budget` vs `revenue`
3. `boxplot` of `vote_average` by top genre
4. `scatterplot` of `runtime` vs `vote_average`
5. Correlation `heatmap` of `budget`, `popularity`, `runtime`, `revenue`, `vote_average`
6. `regplot` of `popularity` vs `vote_average`
7. (Optional) `pairplot` of `budget`, `popularity`, `runtime`, `vote_average`

Write 1–2 lines of observation under each chart.

## 6. Feature Engineering

- Extract a single primary genre from the `genres` field (it's often a list/JSON string — take the first genre).
- Handle missing/zero values in `budget` and `runtime`.
- One-hot encode the primary genre.
- **Derived feature:** create `profit_ratio = (revenue - budget) / (budget + 1)` — useful both as an insight and as a candidate feature.

## 7. Models (3)

1. **Linear Regression** (baseline)
2. **Decision Tree Regressor**
3. **Random Forest Regressor**

**Metrics:** R², MAE, RMSE. Plot predicted vs. actual for the best model.

## 8. Business Insights

1. Does a bigger budget mean a better rating? (usually not — a good talking point)
2. Which genre tends to rate the highest?
3. One simple recommendation for content planning.

## 9. Prototype

Write a Python function `predict_rating(budget, genre, runtime, popularity)` that returns an
estimated rating using the best of the 3 models. A small Streamlit "movie rating estimator" is
encouraged but optional.

## 10. Optional Add-ons (only if time allows)

- Compare `revenue` prediction instead of `vote_average` as a stretch variant.
- Feature importance chart from the Random Forest model.
- Ask an LLM to summarize which genre + budget combination performs best.
