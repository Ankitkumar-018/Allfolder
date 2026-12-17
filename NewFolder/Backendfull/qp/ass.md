

# 🎯 Assignment — Lecture 3 (Updated)

### Setup — `db.json` banao:

```json
{
    "movies": [
        { "name": "Batman", "director": "Christopher Nolan", "genre": "action" },
        { "name": "Avatar", "director": "James Cameron", "genre": "scifi" },
        { "name": "Titanic", "director": "James Cameron", "genre": "romance" }
    ]
}
```

---

## Part 1 — Query 🔥

1. `GET /movies/search` — Query se movie dhundho by name
   ```
   /movies/search?name=Batman → Batman ki details
   ```

2. `GET /movies/filter` — Genre se filter karo
   ```
   /movies/filter?genre=action → Sirf action movies
   ```

3. `GET /movies/find` — Director **aur** genre dono ek saath
   ```
   /movies/find?director=James Cameron&genre=scifi → Avatar
   ```

---

## Part 2 — Params 💪

4. `GET /movies/:name` — Param se movie dhundho
   ```
   /movies/Batman → Batman ki details
   ```

5. `GET /movies/director/:name` — Ek director ki saari movies
   ```
   /movies/director/James Cameron → Avatar + Titanic
   ```

---
