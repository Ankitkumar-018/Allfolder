---
title: Best Day to Buy and Sell
type: CODING
language: Python
difficulty: Easy
topics: [arrays]
style: plain
---

## Context
Rahul from Mumbai wants to earn money from the share market. He knows the price of one share, in rupees, for each day. He can buy the share on one day and sell it on a later day. He wants to know the best profit he can make from one buy and one sell.

## Description
Given a list `prices`, where `prices[k]` is the price of a share in rupees on day `k`, find the best profit from one trade. You can buy the share on one day and sell it on a later day. Return the largest profit you can make. If you cannot make any profit, return 0.

## Key Terms
- **profit**: the selling price minus the buying price. Buying at ₹2 and selling at ₹5 gives a profit of ₹3.
- **share**: a small part of a company that you can buy and sell. Its price changes every day.


## Input Description
- Line 1: `prices`, a list of whole numbers. `prices[k]` is the price of one share in rupees on day `k`.

## Output Description
One whole number: the largest profit you can make, in rupees. It is 0 if no profit is possible.



**Sample Input1:**
```
[7, 1, 5, 3, 6, 4]
```
**Sample Output1:**
```
5
```
**Explanation:** The lowest price is 1 on day 1. The highest price after it is 6 on day 4. Buying at 1 and selling at 6 gives a profit of 6 - 1 = 5. No other pair of days gives more.


**Sample Input2:**
```
[7, 6, 4, 3, 1]
```
**Sample Output2:**
```
0
```
**Explanation:** The price only goes down, so every sale would lose money. The best choice is not to trade, and the profit is 0.

## Constraints
- 1 <= len(prices) <= 100000
- 0 <= prices[k] <= 10000
- You must sell on a day after the day you buy.

## Solution
```python
def max_profit(prices: list[int]) -> int:
    lowest = prices[0]
    best = 0
    for price in prices[1:]:
        best = max(best, price - lowest)
        lowest = min(lowest, price)
    return best
```

## Solution Explanation
**Step 1: Set up the variables.**
- `lowest = prices[0]` keeps the lowest price seen so far. We start with day 0.
- `best = 0` keeps the best profit found so far. We start with 0, because doing nothing is allowed.

**Step 2: Run a for loop over the remaining days.** `for price in prices[1:]` visits every day after day 0, one by one. For each `price`:
1. `price - lowest` is the profit if we sell today after buying at the lowest price so far. `best = max(best, price - lowest)` keeps the larger profit.
2. `lowest = min(lowest, price)` updates the lowest price, so later days can use it.

**Step 3: Return the answer.** After the loop ends, `best` is the largest profit.

**Dry run with Example 1:** `prices = [7, 1, 5, 3, 6, 4]`. Before the loop, `lowest = 7` and `best = 0`.

| price | price - lowest | best | lowest |
|---|---|---|---|
| 1 | 1 - 7 = -6 | 0 | 1 |
| 5 | 5 - 1 = 4 | 4 | 1 |
| 3 | 3 - 1 = 2 | 4 | 1 |
| 6 | 6 - 1 = 5 | 5 | 1 |
| 4 | 4 - 1 = 3 | 5 | 1 |

The loop ends and the function returns `best = 5`.
