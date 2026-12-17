/**
 * Canonical 45-day curriculum: Month 1-3 of "Machine Learning to Deep Learning & Transformers",
 * compressed into a 45-day sprint. Cloned into per-user LearningTopic docs when a plan starts.
 *
 * Sequencing respects prerequisites: Python -> math -> NumPy -> Pandas -> Matplotlib -> Phase 1
 * projects -> classical ML workflow -> models -> evaluation -> unsupervised -> Phase 2 projects ->
 * neural net theory -> PyTorch -> optimization -> CNNs -> Phase 3 projects -> revision -> capstone.
 *
 * Deliberately excludes NLP/RNN/LSTM/Seq2Seq/Attention/Transformers/fine-tuning/RAG — those are
 * Month 4-6 in the original roadmap and out of scope for this sprint.
 */
export const ROADMAP_NAME = 'Machine Learning to Deep Learning & Transformers (Month 1-3, 45-day sprint)';

const FOUNDATIONS = 'FOUNDATIONS';
const CLASSICAL_ML = 'CLASSICAL_ML';
const DEEP_LEARNING = 'DEEP_LEARNING';

export const CURRICULUM = [
  // ---- Phase 1: Foundations + Mathematics (Days 1-15) ----
  { day: 1, phase: FOUNDATIONS, title: 'Python Basics I', subtopics: ['Variables', 'Data types', 'Conditions', 'Loops'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 150 },
  { day: 2, phase: FOUNDATIONS, title: 'Python Basics II', subtopics: ['Functions', 'Modules', 'Lists', 'Dictionaries'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 150 },
  { day: 3, phase: FOUNDATIONS, title: 'Python Basics III', subtopics: ['Tuples', 'Sets', 'Basic OOP'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 150 },
  { day: 4, phase: FOUNDATIONS, title: 'Python Basics IV', subtopics: ['File handling', 'Exceptions', 'Virtual environments', 'Package installation', 'Jupyter Notebook', 'Git/GitHub basics'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 150 },
  { day: 5, phase: FOUNDATIONS, title: 'Math I — Linear Algebra Basics', subtopics: ['Vectors', 'Matrices', 'Dot products', 'Matrix multiplication'], type: 'CONCEPT', hasMath: true, estimatedMinutes: 150 },
  { day: 6, phase: FOUNDATIONS, title: 'Math II — Linear Algebra Intuition', subtopics: ['Linear transformations', 'Basis', 'Orthogonality', 'Eigenvalues/eigenvectors intuition', 'SVD intuition'], type: 'CONCEPT', hasMath: true, estimatedMinutes: 150 },
  { day: 7, phase: FOUNDATIONS, title: 'Math III — Calculus for ML', subtopics: ['Derivatives', 'Partial derivatives', 'Chain rule', 'Gradients', 'Gradient descent'], type: 'CONCEPT', hasMath: true, estimatedMinutes: 150 },
  { day: 8, phase: FOUNDATIONS, title: 'Math IV — Probability & Statistics', subtopics: ['Mean', 'Median', 'Variance', 'Standard deviation', 'Covariance', 'Correlation', 'Probability basics'], type: 'CONCEPT', hasMath: true, estimatedMinutes: 150 },
  { day: 9, phase: FOUNDATIONS, title: 'NumPy', subtopics: ['Arrays', 'Shapes', 'Indexing', 'Broadcasting', 'Vectorization', 'Matrix multiplication'], type: 'CONCEPT', hasMath: true, estimatedMinutes: 160 },
  { day: 10, phase: FOUNDATIONS, title: 'Pandas I', subtopics: ['DataFrames', 'Filtering', 'Joins', 'Grouping'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 150 },
  { day: 11, phase: FOUNDATIONS, title: 'Pandas II', subtopics: ['Missing values', 'Time-series basics'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 140 },
  { day: 12, phase: FOUNDATIONS, title: 'Matplotlib & scikit-learn Intro', subtopics: ['Line plots', 'Histograms', 'Scatter plots', 'Model diagnostics', 'sklearn estimator API', 'Preprocessing basics'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 150 },
  { day: 13, phase: FOUNDATIONS, title: 'Project — EDA Notebook', subtopics: ['Data cleaning', 'Univariate/bivariate analysis', 'Visualization', 'Summary insights'], type: 'PROJECT', hasMath: false, estimatedMinutes: 160 },
  { day: 14, phase: FOUNDATIONS, title: 'Project — Linear Regression from Scratch', subtopics: ['Cost function (MSE)', 'Gradient descent derivation', 'NumPy implementation', 'Compare with scikit-learn'], type: 'PROJECT', hasMath: true, estimatedMinutes: 170 },
  { day: 15, phase: FOUNDATIONS, title: 'Project — Logistic Regression from Scratch', subtopics: ['Sigmoid function', 'Binary cross-entropy', 'Gradient descent', 'NumPy implementation', 'Compare with scikit-learn'], type: 'PROJECT', hasMath: true, estimatedMinutes: 170 },

  // ---- Phase 2: Classical Machine Learning (Days 16-30) ----
  { day: 16, phase: CLASSICAL_ML, title: 'The ML Workflow', subtopics: ['Raw data to deployment pipeline', 'Overfitting', 'Underfitting', 'Bias-variance tradeoff'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 150 },
  { day: 17, phase: CLASSICAL_ML, title: 'Regression Deep Dive', subtopics: ['Residuals', 'MSE', 'Ridge (L2)', 'Lasso (L1)', 'Regularization'], type: 'CONCEPT', hasMath: true, estimatedMinutes: 150 },
  { day: 18, phase: CLASSICAL_ML, title: 'Regression Evaluation', subtopics: ['MAE', 'MSE', 'RMSE', 'R²', 'Cross-validation'], type: 'CONCEPT', hasMath: true, estimatedMinutes: 140 },
  { day: 19, phase: CLASSICAL_ML, title: 'Classification I — Logistic Regression', subtopics: ['Sigmoid', 'Binary classification', 'Multiclass classification'], type: 'CONCEPT', hasMath: true, estimatedMinutes: 150 },
  { day: 20, phase: CLASSICAL_ML, title: 'Classification II — KNN & Naive Bayes', subtopics: ['K-Nearest Neighbors', 'Naive Bayes'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 150 },
  { day: 21, phase: CLASSICAL_ML, title: 'Classification III — Decision Trees', subtopics: ['Splits', 'Impurity measures', 'Tree depth', 'Pruning'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 150 },
  { day: 22, phase: CLASSICAL_ML, title: 'Classification IV — Random Forest', subtopics: ['Bagging', 'Random Forest', 'Feature importance'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 150 },
  { day: 23, phase: CLASSICAL_ML, title: 'Classification Evaluation', subtopics: ['Accuracy', 'Precision', 'Recall', 'F1', 'Confusion Matrix', 'ROC-AUC', 'Class imbalance'], type: 'CONCEPT', hasMath: true, estimatedMinutes: 150 },
  { day: 24, phase: CLASSICAL_ML, title: 'Boosting', subtopics: ['Gradient Boosting', 'XGBoost', 'LightGBM', 'CatBoost'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 160 },
  { day: 25, phase: CLASSICAL_ML, title: 'Feature Engineering', subtopics: ['Missing values', 'Categorical encoding', 'Scaling', 'Outlier handling', 'Feature selection/creation', 'Pipeline', 'ColumnTransformer'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 160 },
  { day: 26, phase: CLASSICAL_ML, title: 'Model Selection & Tuning', subtopics: ['GridSearchCV', 'RandomizedSearchCV', 'Hyperparameter tuning', 'Data leakage'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 150 },
  { day: 27, phase: CLASSICAL_ML, title: 'Unsupervised I — Clustering', subtopics: ['K-Means', 'Hierarchical clustering', 'DBSCAN'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 150 },
  { day: 28, phase: CLASSICAL_ML, title: 'Unsupervised II — Dimensionality Reduction', subtopics: ['PCA', 't-SNE/UMAP intuition'], type: 'CONCEPT', hasMath: true, estimatedMinutes: 150 },
  { day: 29, phase: CLASSICAL_ML, title: 'Project — Customer Churn Classifier', subtopics: ['EDA', 'Feature engineering', 'Model comparison', 'Evaluation'], type: 'PROJECT', hasMath: false, estimatedMinutes: 170 },
  { day: 30, phase: CLASSICAL_ML, title: 'Project — Random Forest / Gradient Boosting', subtopics: ['Full pipeline', 'Hyperparameter tuning', 'Feature importance analysis'], type: 'PROJECT', hasMath: false, estimatedMinutes: 170 },

  // ---- Phase 3: Deep Learning (Days 31-45) ----
  { day: 31, phase: DEEP_LEARNING, title: 'Neural Network Foundations', subtopics: ['Input/hidden/output layers', 'Weights', 'Biases', 'Weighted sum', 'Forward propagation'], type: 'CONCEPT', hasMath: true, estimatedMinutes: 150 },
  { day: 32, phase: DEEP_LEARNING, title: 'Activation Functions', subtopics: ['ReLU', 'Leaky ReLU', 'Sigmoid', 'Tanh', 'GELU', 'Softmax'], type: 'CONCEPT', hasMath: true, estimatedMinutes: 140 },
  { day: 33, phase: DEEP_LEARNING, title: 'Loss Functions', subtopics: ['MSE', 'Binary Cross-Entropy', 'Categorical Cross-Entropy'], type: 'CONCEPT', hasMath: true, estimatedMinutes: 140 },
  { day: 34, phase: DEEP_LEARNING, title: 'Backpropagation', subtopics: ['Forward pass', 'Loss', 'Backpropagation', 'Gradients', 'Weight update', 'Chain rule intuition'], type: 'CONCEPT', hasMath: true, estimatedMinutes: 160 },
  { day: 35, phase: DEEP_LEARNING, title: 'Project — Neural Network from Scratch', subtopics: ['NumPy implementation', 'Manual backprop', '1-2 hidden layers'], type: 'PROJECT', hasMath: true, estimatedMinutes: 180 },
  { day: 36, phase: DEEP_LEARNING, title: 'PyTorch Fundamentals', subtopics: ['Tensors', 'Shapes', 'Device movement', 'Autograd'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 150 },
  { day: 37, phase: DEEP_LEARNING, title: 'PyTorch Training Loop', subtopics: ['Dataset', 'DataLoader', 'nn.Module', 'Loss functions', 'Optimizers', 'Training/validation loops'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 160 },
  { day: 38, phase: DEEP_LEARNING, title: 'Optimization I', subtopics: ['SGD', 'Momentum', 'Adam', 'AdamW', 'Learning-rate scheduling', 'Weight initialization'], type: 'CONCEPT', hasMath: true, estimatedMinutes: 150 },
  { day: 39, phase: DEEP_LEARNING, title: 'Optimization II', subtopics: ['Batch Normalization', 'Layer Normalization', 'Dropout', 'Early stopping', 'Gradient clipping', 'Vanishing/exploding gradients'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 150 },
  { day: 40, phase: DEEP_LEARNING, title: 'Project — MNIST Classifier (PyTorch)', subtopics: ['Data loading', 'Model definition', 'Training loop', 'Checkpointing'], type: 'PROJECT', hasMath: false, estimatedMinutes: 180 },
  { day: 41, phase: DEEP_LEARNING, title: 'CNN Foundations', subtopics: ['Convolution', 'Kernels/filters', 'Stride', 'Padding', 'Pooling', 'Channels', 'Feature maps', 'Receptive fields'], type: 'CONCEPT', hasMath: true, estimatedMinutes: 160 },
  { day: 42, phase: DEEP_LEARNING, title: 'CNN Architectures', subtopics: ['LeNet', 'AlexNet', 'VGG', 'ResNet — why they work'], type: 'CONCEPT', hasMath: false, estimatedMinutes: 150 },
  { day: 43, phase: DEEP_LEARNING, title: 'Project — CNN Image Classifier', subtopics: ['Build CNN in PyTorch', 'Train and validate', 'Evaluate accuracy'], type: 'PROJECT', hasMath: false, estimatedMinutes: 180 },
  { day: 44, phase: DEEP_LEARNING, title: 'Revision — Weak Topics', subtopics: ['Revisit lowest-confidence topics', 'Redo NEEDS_REVISION items', 'Re-explain in own words'], type: 'REVISION', hasMath: false, estimatedMinutes: 150 },
  { day: 45, phase: DEEP_LEARNING, title: 'Capstone Consolidation', subtopics: ['Polish CNN project', 'Optional: CIFAR-10 or transfer learning', 'End-to-end explanation of the full pipeline'], type: 'PROJECT', hasMath: false, estimatedMinutes: 180 },
];
