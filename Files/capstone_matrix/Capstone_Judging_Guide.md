# The Analytics Capstone — Judging Guide (AI-Powered Coding and Analytics Programme)

**Format:** Presentation + repo/dashboard walkthrough per project (in-person, in front of professor(s)/panel)
**Total marks:** 50
**Criteria:** 5 (10 marks each) — see [capstone_grading_matrix.csv](capstone_grading_matrix.csv) for the fill-in sheet
**Projects:** Blinkit, Mamaearth, CRED, NoBroker, DeHaat (or an approved custom project of equivalent grade)
**Outcome:** Marks from this sheet feed into the final tally; top 3 (1st / 2nd / 3rd) will be announced after all judges' sheets are compiled.

This guide explains what each score band means (so multiple panellists score consistently) and gives a bank of questions the panel can ask to probe each criterion.

---

## Scoring bands (apply to every criterion, 0–10)

| Band | Marks | Meaning |
|---|---|---|
| Excellent | 9–10 | Standout — depth, honesty, and clear judgment beyond the baseline pipeline |
| Good | 7–8 | Strong — real analytical work, decisions documented and justified |
| Average | 5–6 | Solid — full pipeline present, done simply and correctly |
| Below Average | 3–4 | Significant gaps; parts of the pipeline missing or claims not backed up |
| Poor | 0–2 | Missing, non-functional, or not demonstrated |

---

## Criterion 1 — Problem Understanding & Real-World Relevance (10)
Is there a named decision owner who would act on the answer, and is the question correctly scoped?
- **9–10:** Sharp, well-scoped business question; decision owner and their real need are obvious from the framing; scope bounds (city/timeframe/one model) respected and justified.
- **7–8:** Clear problem with good context; minor gaps in justifying scope or decision owner.
- **5–6:** Problem stated but generic or thinly connected to a real decision.
- **3–4:** Vague or borrowed problem statement; scope not respected (too broad/shallow).
- **0–2:** No clear problem definition shown.

## Criterion 2 — Data Analysis / Methodology / Insight Quality (10)
Covers the SQL (joins, GROUP BY, window functions, CTEs), the cleaning (missing values, duplicates, impossible values, documented decisions), and the exploration (distributions, relationships, outliers).
- **9–10:** SQL does real analytical work and is structured for another analyst to extend; every cleaning decision documented with reasoning, plus a data-quality note; exploration findings visibly shaped the features or the question.
- **7–8:** Window functions/CTEs used correctly; cleaning decisions documented; charts explore relationships and outliers, each making one point.
- **5–6:** Joins/GROUP BY answer the first questions and the script runs cleanly; missing values/duplicates/impossible values handled; distributions and summary stats establish the problem's shape.
- **3–4:** Queries run but don't fully answer the obvious first questions; cleaning incomplete; exploration shallow or generic.
- **0–2:** No working SQL or credible analysis shown.

## Criterion 3 — Results / Evaluation / Impact (10)
Covers the model (train-test split, honest evaluation, overfitting check) and whether the dashboard/memo translate it into real decision impact.
- **9–10:** Honest failure analysis — where the model breaks, why, and what data would fix it; dashboard answers the project's question at a glance; impact is credible and specific.
- **7–8:** Confusion matrix or error reported in real units; overfitting checked; coefficients explained in plain words; dashboard built around the decision owner's questions.
- **5–6:** One model on a proper train-test split with error reported; dashboard published and shows the key findings.
- **3–4:** Model built but no proper split or error reporting; dashboard incomplete or unpublished.
- **0–2:** No credible model or results demonstrated.

## Criterion 4 — Presentation & Communication (10)
Covers the README, the memo, and the live walkthrough/Q&A.
- **9–10:** Memo is prioritised, states trade-offs, and is actionable without follow-up questions; presenter sounds like an analyst — confident and honest about limits — and handles Q&A well.
- **7–8:** Memo gives a specific recommendation with evidence; README/talk leads with business impact (question → answer → so-what).
- **5–6:** Findings summarised clearly on one page; README is clear; walkthrough covers the basics within time.
- **3–4:** Memo vague or missing evidence; hard to follow or poorly timed presentation.
- **0–2:** No memo/README, or presenter cannot communicate the project coherently.

## Criterion 5 — Innovation & Scalability (10)
Covers the AI Workflow Appendix (this is an AI-driven project — how the student used AI is itself graded) and whether the approach could extend beyond its scope bounds.
- **9–10:** A short note shows real judgment — where AI was trusted and where it wasn't, with at least one confidently-wrong AI moment caught and corrected; clear, credible sense of what would need to change to scale the approach (more cities, more months, more mandis, etc.).
- **7–8:** At least one confidently-wrong AI moment identified and explained, on top of a maintained prompt log.
- **5–6:** Prompt log kept throughout; some awareness of how the project could extend.
- **3–4:** Prompt log incomplete; no real reflection on AI's role or on scaling.
- **0–2:** No AI appendix; no innovation or scalability thinking evident.

---

## Panel Questions

Use these to probe beyond what's on the slide. Pick 2–3 per criterion depending on time; the AI-appendix and limitations questions are the ones most likely to expose a shallow project.

### Problem Understanding & Real-World Relevance
1. Who exactly would act on this answer, and what would they do differently on Monday morning?
2. Why did you scope it this way (this city / this timeframe / this one commodity)? What would break if you widened it?
3. What was the original, messier version of this question, and how did you narrow it down?

### Data Analysis / Methodology / Insight Quality
4. Walk me through one window function or CTE in your SQL — why did a simple GROUP BY not answer that question?
5. Show me one impossible value you found in the raw data. How did you decide it was impossible, and what did you do with it?
6. Which chart in your exploration changed your mind about something, or changed a feature you engineered?
7. If I handed this SQL script to another analyst tomorrow, could they extend it without asking you questions?

### Results / Evaluation / Impact
8. Your model has an error/accuracy of X — is that good enough for the decision it's supporting? Good enough by what standard?
9. Show me a case where your model gets it wrong. Why does it fail there, and what data would fix it?
10. How did you check this wasn't overfitting?
11. Open your dashboard cold — can I answer the project's core question in 10 seconds, without you explaining it?

### Presentation & Communication
12. If your decision owner only reads the first line of your memo, what should it say?
13. What's the one thing in your README a non-technical reader would get wrong if you hadn't clarified it?
14. What's the biggest trade-off in your recommendation that you're not fully confident about?

### Innovation & Scalability (AI usage)
15. Give me a specific moment the AI was confidently wrong. How did you catch it — what tipped you off?
16. Where in this project did you deliberately *not* trust the AI's suggestion, and why?
17. If you had two more weeks, would you spend them on more data, a better model, or better communication — and why?
18. What would have to be true about the data for this approach to scale to [another city / another commodity / another brand]?

### Ethics / judgment (where relevant)
19. *(Mamaearth — churn)* Where does a personalised retention offer stop helping the customer and start taking advantage of them? Where did you draw that line?
20. *(NoBroker / CRED / DeHaat)* Whose interests could be hurt if this model or dashboard were used exactly as built, without oversight?

### Project-specific probes

**Blinkit — The Quick-Commerce SLA Diagnostic**
1. Which specific hours or stores turned out to be the biggest bottleneck, and how did you rule out other explanations (e.g., order size, distance) before blaming that hour or store?
2. You had to handle negative delivery minutes — how did you decide those were data errors rather than real anomalies, and what did you actually do with them?
3. Walk me through your CTE for the hourly compliance trend — why not just a GROUP BY?
4. Your logistic regression flags orders as at-risk — what's the cost of a false negative (a late order the model misses) versus a false positive here, and did that shape your threshold?
5. Why Mumbai and Bengaluru specifically, and just one month — what would change if you added a third city or a second month?
6. If the ops director acted on your top-3 bottlenecks tomorrow, what's the first thing they'd change, and how would they know it worked?
7. Is "distance band" really driving lateness, or could it be masking something else, like a specific dark store's staffing?
8. What does your model consistently miss — what kind of at-risk order slips through?

**Mamaearth — The D2C Churn Predictor**
1. Why this exact "days since last order" threshold as your churn definition, and what happens to your results if you move it two weeks either way?
2. How did you treat one-time buyers in your RFM profile — churned from day one, or excluded entirely, and why?
3. Since churners are likely a minority class, how did you make sure your model isn't just predicting "not churned" for everyone and still looking accurate?
4. Which RFM feature had the strongest coefficient, and what does that mean in plain English for the growth team?
5. Where exactly did you draw the line in your ethics paragraph — between a helpful retention offer and one that takes advantage of the customer?
6. What would your model do with a customer who returns most of their orders — flag them as churn risk, or something else entirely?
7. If the growth team ran a retention campaign on your top segment tomorrow, how would you know in 30 days whether it worked?
8. What in the data surprised you most when you were deciding what counts as a "repeat customer"?

**CRED — The UPI Growth Story**
1. Naming and format changed across the monthly NPCI files — give me one concrete example of what you had to reconcile, and how.
2. Is the market broadening or concentrating — what's the single strongest number in your data backing that conclusion?
3. Your linear regression projects next quarter's volume — what event is most likely to break that projection, and did you account for it at all?
4. Why window functions for market share instead of just recomputing shares per month with a GROUP BY?
5. How did you handle the "long tail" of small apps — bucketed together, or dropped? What does that decision hide?
6. What's your projection's error, and is it small enough for CRED's strategy team to actually act on it?
7. Festive-month spikes show up in the data — how did you make sure your regression isn't just fitting seasonality as if it were a trend?
8. If CRED is a challenger, what does your concentration finding actually mean for their strategy — be specific, not generic.

**NoBroker — The Rent Radar**
1. Walk me through one listing you decided was a typo rather than a real outlier — what made you confident it wasn't a genuine penthouse?
2. Your model's error is reported in rupees — is that error small enough for a tenant to actually trust the number, or is it more of a ballpark?
3. Which feature carries the most weight in predicting rent, and does that match what you'd expect from someone who's rented in this city?
4. Where does your model price badly, and what's your best guess why — a data gap, or a genuinely harder segment?
5. How did you build your locality attributes table (zone, metro access, tech-park proximity) — what source did you enrich from, and how confident are you in it?
6. "25k" vs "25000" — how did you catch every format inconsistency, and could some have slipped through unnoticed?
7. If NoBroker's pricing team flagged a listing as mispriced based on your model, what should they check before trusting it?
8. What single piece of additional data would most improve this model?

**DeHaat — The Mandi Price Watch**
1. Which mandis and which commodity did you choose, and why those specifically?
2. You found gaps and duplicate reporting days — how did you decide which duplicate to keep, and could that decision have biased your seasonal pattern?
3. Your regression says arrivals depress price — by how much, in terms a farmer would actually understand?
4. Which months genuinely pay more, according to your model, and is that consistent across all your mandis or does it vary?
5. Name one real event in your data window (a policy change, an MSP announcement) — does it show up as an outlier your model can't explain?
6. If a farmer producer organisation acted on your selling-window recommendation and it went wrong, what's the most likely reason?
7. How did you reconcile unit inconsistencies across mandis reporting the same commodity differently?
8. Why 2–3 years of data and not just the most recent season — what would you lose with less, and what would you lose with more?

---

### Project-specific probes (Hinglish)

**Blinkit — The Quick-Commerce SLA Diagnostic**
1. Sabse zyada late deliveries kis hour ya store mein ho rahi thi, aur aapne kaise confirm kiya ki wajah wahi hai, na ki order size ya distance jaisi koi aur cheez?
2. Data mein negative delivery minutes bhi the — aapne kaise decide kiya ki yeh error hai, real cheez nahi, aur unko handle kaise kiya?
3. Hourly compliance trend ke liye CTE kyun use kiya, simple GROUP BY se kaam kyun nahi chal jaata?
4. Aapka logistic regression at-risk orders flag karta hai — false negative (jo late order miss ho gaya) aur false positive, dono mein zyada costly kaunsa hai, aur isse threshold kaise decide hua?
5. Sirf Mumbai aur Bengaluru, aur sirf ek mahina — agar teesra city ya ek aur mahina add karte to kya change hota?
6. Agar ops director aapke top-3 bottlenecks pe kal hi action le, to sabse pehle kya badlega, aur unko kaise pata chalega ki kaam kar gaya?
7. Kya "distance band" waqai lateness ki wajah hai, ya ho sakta hai koi specific dark store ka staffing issue chhup raha ho?
8. Aapka model kis type ke at-risk order ko baar-baar miss kar deta hai?

**Mamaearth — The D2C Churn Predictor**
1. Yehi specific "days since last order" threshold hi churn definition kyun banaya — do hafte aage-peeche karte to result kaise badalta?
2. One-time buyers ko RFM profile mein kaise treat kiya — pehle din se hi churned maan liya, ya bilkul exclude kar diya, aur kyun?
3. Agar churners minority class hain, to yeh kaise confirm kiya ki model sirf "not churned" predict karke hi accurate nahi dikh raha?
4. Kaunsa RFM feature ka coefficient sabse strong tha, aur growth team ke liye iska simple matlab kya hai?
5. Ethics wale paragraph mein line kahan draw ki — helpful retention offer aur customer ko exploit karne wale offer ke beech?
6. Jo customer zyada returns karta hai, uske saath model kya karega — usko churn risk maanega ya kuch aur?
7. Agar growth team kal hi top segment pe retention campaign chalaye, to 30 din mein kaise pata chalega ki kaam kiya ya nahi?
8. "Repeat customer" define karte waqt data mein sabse zyada surprising kya laga?

**CRED — The UPI Growth Story**
1. Monthly NPCI files mein naming aur format alag-alag tha — ek concrete example do jo reconcile karna pada, aur kaise kiya?
2. Market broaden ho raha hai ya concentrate — aapke data ka sabse strong number kaunsa hai jo yeh baat prove karta hai?
3. Aapka linear regression agle quarter ka volume project karta hai — kaunsa event yeh projection sabse zyada bigaad sakta hai, aur kya usko account kiya?
4. Market share ke liye window functions kyun, sirf GROUP BY se monthly share recompute kyun nahi kiya?
5. Chhoti apps ka "long tail" kaise handle kiya — sabko ek bucket mein daala, ya drop kar diya? Is decision se kya chhup jaata hai?
6. Aapki projection ka error kitna hai, aur kya CRED ki strategy team uspe bharosa karke action le sakti hai?
7. Festive-month spikes data mein dikhte hain — regression kahin seasonality ko trend samajh ke fit to nahi kar raha, yeh kaise confirm kiya?
8. CRED agar challenger hai, to aapka concentration wala finding unki strategy ke liye specifically kya matlab rakhta hai?

**NoBroker — The Rent Radar**
1. Ek listing dikhao jise aapne typo maana, real outlier nahi — aapko kaise pata chala ki woh genuine penthouse nahi hai?
2. Aapke model ka error rupees mein report hua hai — kya yeh itna chhota hai ki ek tenant is number pe bharosa kar sake, ya sirf ballpark hai?
3. Rent predict karne mein kaunsa feature sabse zyada weight rakhta hai, aur kya yeh usse match karta hai jo is city mein rehne wale kisi ko expect hoga?
4. Model kahan galat price deta hai, aur aapka best guess kya hai — data ki kami, ya genuinely tough segment?
5. Locality attributes table (zone, metro access, tech-park proximity) kaise banaya — kis source se enrich kiya, aur usmein kitna confidence hai?
6. "25k" vs "25000" jaisi format inconsistencies kaise pakdi, kya kuch chhoot bhi sakti thi?
7. Agar NoBroker ki pricing team ko koi listing mispriced flag ho, to trust karne se pehle unhe kya check karna chahiye?
8. Ek aur data agar mil jaaye, to model sabse zyada kaunsa improve hoga?

**DeHaat — The Mandi Price Watch**
1. Kaunse mandis aur kaunsi commodity choose ki, aur specifically wahi kyun?
2. Data mein gaps aur duplicate reporting days the — kaunsa duplicate rakha, aur kya is decision se seasonal pattern bias ho sakta tha?
3. Aapka regression kehta hai ki arrivals price ko dabate hain — kitna, ek farmer ki language mein samjhao?
4. Kaunse mahine genuinely zyada price dete hain, model ke hisaab se — aur kya yeh sab mandis mein consistent hai ya vary karta hai?
5. Apne data window mein koi real event bolo (policy change, MSP announcement) — kya woh model mein aisa outlier lagta hai jo explain nahi hota?
6. Agar farmer producer organisation aapki selling-window recommendation pe action le aur galat ho jaye, to sabse likely wajah kya hogi?
7. Alag-alag mandis mein same commodity ke units alag report hote the — unko kaise reconcile kiya?
8. 2-3 saal ka data kyun liya, sirf latest season kyun nahi — kam data se kya lose hota, zyada data se kya lose hota?

---

## Using this guide
- Score each project against [capstone_grading_matrix.csv](capstone_grading_matrix.csv) — one row per project, 5 columns of 10 marks each, Total (50).
- "Judge Remarks" is free text — note which panel questions were asked and how well they were answered; this is what separates a 6 from an 8 on a criterion when the rubric band is ambiguous.
- Leave "Rank (Top 3)" blank during judging; fill in 1 / 2 / 3 only after all projects have presented and scores are compared.
