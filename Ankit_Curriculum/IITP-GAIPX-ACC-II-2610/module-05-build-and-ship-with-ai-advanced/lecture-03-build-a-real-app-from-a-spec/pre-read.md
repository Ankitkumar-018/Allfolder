# <span style="color:#2F7DDE">Build a Real App from a Spec</span>

---

### <span style="color:#2F7DDE">Mental Map</span>

```mermaid
flowchart LR
    A["<b>Course use case</b><br/>An order tracker built<br/>by describing it"]
    B["<b>Real-world example</b><br/>A tailor's order book<br/>with a measure slip"]
    C["<b>What you will explore</b><br/>Spec, screens, table<br/>and checking"]
    D["<b>The Big Question</b><br/>Does it do what<br/>you asked?"]
    A --> C
    B --> C
    C --> D
```

---

### <span style="color:#2F7DDE">What You'll Learn</span>

Have you ever asked for one thing and received a slightly different one?

By the end of this session, you will be able to:

- <span style="color:#D9660B">**Build**</span> a working app from a written specification.
- <span style="color:#D9660B">**Configure**</span> a data table behind create and read actions.
- <span style="color:#D9660B">**Diagnose**</span> a screen that does not match the requirement.
- <span style="color:#D9660B">**Validate**</span> the app's logic against the requirement before shipping.

> <span style="color:#2F7DDE">**Topics:**</span> Writing the spec, multi-screen app, data table, fixing a mismatch

Join the session to learn each of these in detail.

---

### <span style="color:#2F7DDE">Why You Are Learning This Topic</span>

A tailor writes each order in a book: name, item, price, quantity. The book must show a bill. Last week a total was wrong for a customer.

A <span style="color:#D9660B">**specification**</span> means a written list of what the app must do.

In this course, you will describe an app, let AI build it, then check it.

> <span style="color:#2F7DDE">**Think about it:**</span> What would you write in the order book rules?

---

### <span style="color:#2F7DDE">Order Book Puzzle</span>

Here are three orders in the tailor's book.

| Customer | Item | Price | Quantity | Bill |
|:----------:|:----------:|:----------:|:----------:|:----------:|
| Asha | Blouse | 400 | 2 | 800 |
| Ravi | Shirt | 600 | 1 | 600 |
| Neha | Kurta | 500 | 3 | 1,500 |

<span style="color:#D9660B">**What the tailor wishes for:**</span>

- A page to add a new order.
- A page to see all orders.
- A bill that is always price times quantity.

> <span style="color:#D9660B">**Wonder about this:**</span>
>
> - What if the app showed Neha's bill as 500?
> - How would you spot that quickly?

---

### <span style="color:#2F7DDE">Think It Through</span>

There is no wrong first try. Keep your guesses for the session.

**1. Which columns must the table hold?**
Hint: Read the header row.

**2. Write one rule about the bill.**
Hint: Multiply two columns.

**3. What would you test first once the app is built?**
Hint: Try the order with quantity 3.

---

### <span style="color:#2F7DDE">One Question to Carry Into the Session</span>

> <span style="color:#2F7DDE">**Who checks the app that AI builds for you?**</span>
>
> What would you test before sharing it?
