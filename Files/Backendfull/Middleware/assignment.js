// # 🎯 Assignment — Lecture 2 (Middlewares)

// ---

// ### Setup:
// ```
// project/
//   ├── index.js
//   ├── db.json
//   ├── logs.txt      (empty file)
//   └── routes/
//        ├── product.router.js
//        └── order.router.js
// ```

// `db.json`:
// ```json
// {
//     "products": [
//         { "name": "Laptop", "price": 50000, "category": "electronics" },
//         { "name": "Chair", "price": 5000, "category": "furniture" }
//     ],
//     "orders": []
// }
// ```

// ---

// ## Tasks:

// **Level 1 — Custom Middlewares 🔥**

// 1. **Logger Middleware** — Har request ka `method + url + timestamp` `logs.txt` mein save ho
//    ```
//    GET /products - 2024-01-15T10:30:00
//    POST /orders/addorder - 2024-01-15T10:31:00
//    ```

// 2. **TimeLogger Middleware** — Har request kitne `ms` mein complete hui — terminal mein print ho

// **Level 2 — WatchMan Middleware 💪**

// 3. Ek **AuthMiddleware** banao — agar request ke body/headers mein `{ "role": "admin" }` hai tabhi `/products` routes kaam karen, warna `"Access Denied!"` return ho

// **Level 3 — Router 😈**

// 4. `product.router.js` banao jisme ye routes hon:
//    - `GET /products` — Saare products
//    - `POST /products/add` — Naya product add karo
//    - `DELETE /products/delete/:name` — Product delete karo

// 5. `order.router.js` banao jisme ye routes hon:
//    - `GET /orders` — Saare orders
//    - `POST /orders/place` — Naya order place karo — **lekin** ek middleware bhi lagao is route pe jo automatically `req.body` mein `{ "status": "pending", "orderId": Math.random() }` add kare

// 6. Dono routers ko `index.js` mein properly connect karo

// ---

// ### Rules:
// - ✅ Saare middlewares **alag variables** mein likho — inline mat likho
// - ✅ Logger har route pe kaam kare
// - ✅ Router wali folder structure sahi banao
// - ❌ Copy paste nahi!

// ---

// **Kar ke code share karna — main review karunga! 💪🔥**