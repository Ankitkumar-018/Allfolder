-- CRED UPI Growth Story — core SQL
-- Fill in table/column names to match your loaded data.
-- Assumes: upi_monthly(app_or_bank, month, volume, value)

-- 1. Market share by month
-- SELECT month, app_or_bank, volume,
--        volume * 1.0 / SUM(volume) OVER (PARTITION BY month) AS market_share
-- FROM upi_monthly
-- ORDER BY month, market_share DESC;

-- 2. Month-on-month growth
-- SELECT month, app_or_bank, volume,
--        volume * 1.0 / LAG(volume) OVER (PARTITION BY app_or_bank ORDER BY month) - 1 AS mom_growth
-- FROM upi_monthly
-- ORDER BY app_or_bank, month;

-- 3. Concentration (HHI) per month
-- WITH shares AS (
--   SELECT month, app_or_bank,
--          volume * 1.0 / SUM(volume) OVER (PARTITION BY month) AS market_share
--   FROM upi_monthly
-- )
-- SELECT month, SUM(market_share * market_share) AS hhi
-- FROM shares
-- GROUP BY month
-- ORDER BY month;
