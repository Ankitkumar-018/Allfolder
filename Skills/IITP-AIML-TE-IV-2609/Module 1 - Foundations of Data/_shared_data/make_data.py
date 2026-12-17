"""Creates the practice files used by Module 1 lecture scripts.
Run once in the folder where you teach:  python make_data.py
"""
import csv
import json

restaurants = [
    ("R1", "Biryani House", "Pune", "Biryani", 4.2),
    ("R2", "Pizza Point", "Pune", "Pizza", 3.9),
    ("R3", "Dosa Corner", "Chennai", "South Indian", 4.5),
    ("R4", "Chai Stop", "Delhi", "Cafe", 4.0),
    ("R5", "Tandoor Tales", "Mumbai", "North Indian", 4.1),
    ("R6", "Green Bowl", "Bengaluru", "Healthy", 4.3),
]

customers = [
    ("C01", "Asha", "Pune", "Gold"),
    ("C02", "Ravi", "Delhi", "Silver"),
    ("C03", "Meera", "Chennai", "Gold"),
    ("C04", "Karan", "Mumbai", "Bronze"),
    ("C05", "Sana", "Pune", "Silver"),
    ("C06", "Dev", "Delhi", "Bronze"),
]

# order_id, restaurant_id, customer_id, item_count, amount, delivery_min, rating, order_date, status
# Deliberate problems: 999 and blank delivery_min, "NA" and blank rating,
# R9 is not in restaurants.csv, R6 has no orders, C07 is not in customers.csv.
orders = [
    (1001, "R1", "C01", 2, 640, 32, "5", "2026-09-01", "delivered"),
    (1002, "R2", "C05", 1, 420, 45, "4", "2026-09-01", "delivered"),
    (1003, "R3", "C03", 3, 360, 28, "5", "2026-09-02", "delivered"),
    (1004, "R4", "C02", 2, 180, 22, "4", "2026-09-02", "delivered"),
    (1005, "R5", "C04", 4, 1250, 55, "3", "2026-09-03", "delivered"),
    (1006, "R1", "C05", 1, 320, 999, "4", "2026-09-03", "delivered"),
    (1007, "R2", "C01", 2, 760, 38, "NA", "2026-09-04", "delivered"),
    (1008, "R3", "C03", 2, 280, 30, "5", "2026-09-04", "delivered"),
    (1009, "R4", "C06", 1, 90, 18, "", "2026-09-05", "delivered"),
    (1010, "R5", "C04", 3, 980, 60, "3", "2026-09-05", "cancelled"),
    (1011, "R1", "C02", 2, 700, 35, "4", "2026-09-06", "delivered"),
    (1012, "R9", "C01", 1, 300, 40, "4", "2026-09-06", "delivered"),
    (1013, "R2", "C06", 3, 1100, 52, "2", "2026-09-07", "delivered"),
    (1014, "R3", "C05", 1, 150, 25, "5", "2026-09-07", "delivered"),
    (1015, "R4", "C02", 2, 210, "", "4", "2026-09-08", "delivered"),
    (1016, "R5", "C03", 2, 800, 48, "NA", "2026-09-08", "delivered"),
    (1017, "R1", "C04", 5, 2400, 70, "3", "2026-09-09", "delivered"),
    (1018, "R9", "C06", 2, 450, 999, "4", "2026-09-09", "delivered"),
    (1019, "R3", "C01", 1, 220, 27, "5", "2026-09-10", "delivered"),
    (1020, "R2", "C07", 2, 540, 41, "4", "2026-09-10", "delivered"),
    (1021, "R4", "C05", 1, 120, 20, "5", "2026-09-11", "delivered"),
    (1022, "R1", "C03", 2, 660, 33, "4", "2026-09-11", "cancelled"),
    (1023, "R5", "C02", 1, 400, 50, "", "2026-09-12", "delivered"),
    (1024, "R3", "C04", 2, 310, 29, "4", "2026-09-12", "delivered"),
]

with open("restaurants.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["restaurant_id", "name", "city", "cuisine", "avg_rating"])
    w.writerows(restaurants)

with open("customers.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["customer_id", "name", "city", "tier"])
    w.writerows(customers)

with open("orders.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["order_id", "restaurant_id", "customer_id", "item_count", "amount",
                "delivery_min", "rating", "order_date", "status"])
    w.writerows(orders)

nested = [
    {"order_id": 1001, "customer": {"id": "C01", "name": "Asha"},
     "restaurant": {"id": "R1", "name": "Biryani House"},
     "items": [{"dish": "Chicken Biryani", "price": 320, "qty": 2}],
     "total": 640},
    {"order_id": 1002, "customer": {"id": "C05", "name": "Sana"},
     "restaurant": {"id": "R2", "name": "Pizza Point"},
     "items": [{"dish": "Margherita", "price": 420, "qty": 1}],
     "total": 420},
    {"order_id": 1003, "customer": {"id": "C03", "name": "Meera"},
     "restaurant": {"id": "R3", "name": "Dosa Corner"},
     "items": [{"dish": "Masala Dosa", "price": 90, "qty": 2},
               {"dish": "Filter Coffee", "price": 60, "qty": 3}],
     "total": 360},
]
with open("orders.json", "w") as f:
    json.dump(nested, f, indent=2)

with open("orders_broken.json", "w") as f:
    f.write('[{"order_id": 1001, "total": 640}, {"order_id": 1002, "total": ')

print("Created: restaurants.csv, customers.csv, orders.csv, orders.json, orders_broken.json")
