# 🎯 Assignment — Lecture 4, 5 & 6

---

### Setup — Folder Structure:

```
project/
  ├── index.js
  ├── db.js
  └── models/
       └── product.model.js
```

---

### db.js banao:
```javascript
// MongoDB se connect karo
// Database naam: "shopDB"
```

### product.model.js banao:
```javascript
// Schema banao with these fields:
// name     → String
// price    → Number
// category → String
// inStock  → Boolean
```

---

## Tasks:

**Level 1 — Basic CRUD 🔥**

1. `POST /addproduct` — Naya product add karo MongoDB mein
2. `GET /products` — Saare products return karo

**Level 2 — Filtering 💪**

3. `GET /products?category=electronics` — Query se filter karo
4. `GET /products/:id` — ID se specific product dhundho
   ```
   Hint: UserModel.findById(id)
   ```

**Level 3 — Update & Delete 😈**

5. `PATCH /updateproduct/:id` — Product ka price update karo by ID
6. `DELETE /deleteproduct/:id` — Product delete karo by ID

**Level 4 — Boss Level 🚀**

7. `GET /products/expensive` — Sirf wo products jo price > 1000 hain
   ```
   Hint: UserModel.find({ price: { $gt: 1000 } })
   ```

---

### Rules:
- ✅ Mongoose use karna — `db.json` nahi!
- ✅ Har route mein `try/catch` lagana
- ✅ `async/await` use karna
- ✅ Thunder Client se test karna
- ❌ Copy paste nahi!

---

**Kar ke code share karna! 💪🔥**