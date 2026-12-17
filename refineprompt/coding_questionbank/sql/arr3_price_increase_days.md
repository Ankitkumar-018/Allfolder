---
title: Days With a Price Increase
type: SQL
dialect: SQLite
difficulty: Medium
topics: [self-join, dates, order-by]
style: plain
---

## Context
Priya runs a kirana shop in Delhi. Every day she notes the price of 1 kg of tomatoes in rupees. She wants to find the days on which the price went up compared with the day just before, and by how much.

## Description
Given the `prices` table, find every day on which the price was higher than the price on the day just before it. Return the date, the price, and the increase.

## Key Terms
- **increase**: how much the price went up: today's price minus the price of the day before. If 100 becomes 105, the increase is 5.

## Tables
### prices
| Column | Type | Meaning |
|---|---|---|
| id | INTEGER | unique row number |
| trade_date | TEXT | the day, written as YYYY-MM-DD |
| price | INTEGER | the price of 1 kg of tomatoes on that day, in rupees |

## Output Description
- Columns, in order: `trade_date`, `price`, `increase`
- Sorting: `increase` high to low, then `trade_date` early to late.
- `trade_date` is shown exactly as stored, in YYYY-MM-DD form.
- Only compare a day with the day right before it. If there is no row for the day before, skip that day.
- A price that stays the same is not an increase.

## Examples
### Example 1
**Input:**
`prices` table:
| id | trade_date | price |
|---|---|---|
| 1 | 2025-03-01 | 100 |
| 2 | 2025-03-02 | 105 |
| 3 | 2025-03-03 | 103 |
| 4 | 2025-03-04 | 110 |
| 5 | 2025-03-06 | 120 |
| 6 | 2025-03-07 | 125 |
| 7 | 2025-03-08 | 125 |

**Output:**
| trade_date | price | increase |
|---|---|---|
| 2025-03-04 | 110 | 7 |
| 2025-03-02 | 105 | 5 |
| 2025-03-07 | 125 | 5 |

**Explanation:** On 2 March 2025 the price went from 100 to 105, an increase of 5. On 3 March it went down, so it is not returned. On 4 March it went from 103 to 110, an increase of 7. There is no row for 5 March, so 6 March has no day before it and is skipped. On 7 March it went from 120 to 125, an increase of 5. On 8 March the price is the same, so it is not returned. The rows are sorted by increase, and the two increases of 5 are sorted by date.

### Example 2
**Input:**
`prices` table:
| id | trade_date | price |
|---|---|---|
| 1 | 2025-04-01 | 50 |
| 2 | 2025-04-02 | 60 |
| 3 | 2025-04-03 | 70 |
| 4 | 2025-04-04 | 65 |

**Output:**
| trade_date | price | increase |
|---|---|---|
| 2025-04-02 | 60 | 10 |
| 2025-04-03 | 70 | 10 |

**Explanation:** The price goes up by 10 on 2 April 2025 and again by 10 on 3 April. On 4 April it goes down, so it is not returned. Both increases are 10, so they are sorted by date, and 2 April comes first.

## Solution
```sql
SELECT t.trade_date AS trade_date,
       t.price AS price,
       t.price - p.price AS increase
FROM prices t
JOIN prices p ON p.trade_date = date(t.trade_date, '-1 day')
WHERE t.price > p.price
ORDER BY increase DESC, t.trade_date ASC;
```

## Solution Explanation
**Step 1: Match each day with the day before.** The table is used twice: `t` is the day, `p` is the day before. `JOIN prices p ON p.trade_date = date(t.trade_date, '-1 day')` joins each row to the row whose date is exactly 1 day earlier. A day with no row before it finds no match, so it is skipped.

**Step 2: Keep only the increases.** `WHERE t.price > p.price` keeps a day only when its price is higher than the day before.

**Step 3: Find the increase.** `t.price - p.price AS increase` is today's price minus the price of the day before.

**Step 4: Sort.** `ORDER BY increase DESC, t.trade_date ASC` puts the biggest increase first and sorts equal increases by date.

**Dry run with Example 2:**

| t.trade_date | p.trade_date | t.price | p.price | kept? | increase |
|---|---|---|---|---|---|
| 2025-04-01 | no row before | 50 | - | no match, skipped | - |
| 2025-04-02 | 2025-04-01 | 60 | 50 | yes | 10 |
| 2025-04-03 | 2025-04-02 | 70 | 60 | yes | 10 |
| 2025-04-04 | 2025-04-03 | 65 | 70 | no, price went down | - |

Both kept rows have an increase of 10, so they are sorted by date: 2 April, then 3 April.
