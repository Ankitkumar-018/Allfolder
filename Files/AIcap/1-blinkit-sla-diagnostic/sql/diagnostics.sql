-- Blinkit SLA Diagnostic — core SQL
-- Fill in table/column names to match your loaded data.

-- 1. On-time rate by city and hour
-- SELECT city, strftime('%H', order_time) AS order_hour,
--        AVG(CASE WHEN delivery_minutes <= promised_minutes THEN 1.0 ELSE 0.0 END) AS on_time_rate,
--        COUNT(*) AS n_orders
-- FROM orders
-- GROUP BY city, order_hour
-- ORDER BY city, order_hour;

-- 2. Store-level on-time ranking (window function)
-- SELECT store_id, city,
--        AVG(CASE WHEN delivery_minutes <= promised_minutes THEN 1.0 ELSE 0.0 END) AS on_time_rate,
--        RANK() OVER (PARTITION BY city ORDER BY AVG(CASE WHEN delivery_minutes <= promised_minutes THEN 1.0 ELSE 0.0 END) ASC) AS worst_to_best
-- FROM orders
-- GROUP BY store_id, city;

-- 3. Hourly compliance trend (CTE)
-- WITH hourly AS (
--   SELECT city, date(order_time) AS order_date, strftime('%H', order_time) AS order_hour,
--          AVG(CASE WHEN delivery_minutes <= promised_minutes THEN 1.0 ELSE 0.0 END) AS on_time_rate
--   FROM orders
--   GROUP BY city, order_date, order_hour
-- )
-- SELECT * FROM hourly ORDER BY city, order_date, order_hour;
