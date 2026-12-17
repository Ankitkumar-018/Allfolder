-- DeHaat Mandi Price Watch — core SQL
-- Fill in table/column names to match your loaded data.
-- Assumes: daily_prices(mandi, commodity, date, arrivals_qty, modal_price)

-- 1. Rolling average price (7-day, per mandi)
-- SELECT mandi, date, modal_price,
--        AVG(modal_price) OVER (
--          PARTITION BY mandi ORDER BY date
--          ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
--        ) AS rolling_7d_avg_price
-- FROM daily_prices;

-- 2. Year-on-year comparison
-- SELECT mandi, strftime('%m-%d', date) AS month_day, strftime('%Y', date) AS year,
--        modal_price
-- FROM daily_prices
-- ORDER BY mandi, month_day, year;

-- 3. Seasonal pattern per market (CTE)
-- WITH monthly AS (
--   SELECT mandi, strftime('%m', date) AS month, AVG(modal_price) AS avg_price,
--          AVG(arrivals_qty) AS avg_arrivals
--   FROM daily_prices
--   GROUP BY mandi, month
-- )
-- SELECT * FROM monthly ORDER BY mandi, month;
