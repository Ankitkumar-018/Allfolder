-- NoBroker Rent Radar — core SQL
-- Fill in table/column names to match your loaded data.
-- Assumes: listings(listing_id, locality, rent, size_sqft, ...)
--          locality_attributes(locality, zone, metro_distance_km, tech_park_nearby)

-- 1. Median rent by locality, ranked (join listings + locality_attributes)
-- SELECT l.locality, la.zone,
--        AVG(l.rent) AS avg_rent,  -- swap for a median UDF/window if your engine supports it
--        RANK() OVER (ORDER BY AVG(l.rent) DESC) AS rent_rank
-- FROM listings l
-- JOIN locality_attributes la ON l.locality = la.locality
-- GROUP BY l.locality, la.zone
-- ORDER BY rent_rank;

-- 2. Price-per-sqft by locality (window function)
-- SELECT locality, listing_id, rent, size_sqft,
--        rent * 1.0 / size_sqft AS price_per_sqft,
--        AVG(rent * 1.0 / size_sqft) OVER (PARTITION BY locality) AS locality_avg_price_per_sqft
-- FROM listings
-- WHERE size_sqft > 0;
