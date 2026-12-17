# <font color='#1d4ed8'>Lecture Script: No-code Automation Your First Workflow</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Read a task as trigger and actions | Describe a trigger-action workflow as an event source followed by a sequence of steps | 20 |
| 2 | Build form-to-email in Make | Build a trigger-action workflow connecting two applications | 40 |
| 3 | Connect the accounts | Configure an application credential so a workflow node authenticates successfully | 25 |
| 4 | Weigh the limits | Describe the constraints of a no-code or GenAI platform, including quotas, rate limits and lock-in | 25 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: Topic 2 is hands-on. Build the form before the class to save time.

---

## <font color='blue'>Scenario</font>

An Urban Company-style home service gets booking requests through a Google Form. A coordinator reads the sheet twice a day and types a confirmation email to each customer.

| Form field | Sample value |
|:--|:--|
| Name | Asha |
| Email | asha@example.com |
| Service | Deep cleaning |
| Date | 14 January |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting; the data is invented. Use only your own email address while testing.

---

## <font color='blue'>Problem Statement</font>

A request arrives at 9 at night. The coordinator sees it the next afternoon. The customer has already booked someone else.

> <font color='purple'>**How do we send the confirmation without a person copying anything?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "Can a free plan run this all month for 300 requests? Yes / No / It depends." Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

| Term | Plain meaning |
|:--|:--|
| **Trigger** | The event that starts the flow |
| **Action** | A step done after the trigger |
| **Scenario** | Make's name for one workflow |
| **Connection** | Saved permission to use your account in an app |
| **Credit** | The unit a plan counts as you run steps |

---

## <font color='blue'>How: Walking Through the Booking Request</font>

```mermaid
flowchart LR
    A["Topic 1<br>Trigger and action"] --> B["Topic 2<br>Build it"]
    B --> C["Topic 3<br>Connect"]
    C --> D["Topic 4<br>Limits"]
    D --> E["Closing<br>Choose a tool"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: Trigger and Actions</font> `20 min`

> <font color='purple'>**What happens, and what must follow?**</font>

### <font color='green'>Example: the booking flow</font>

> <font color='purple'>**Which part is the event and which parts are steps?**</font>

```mermaid
flowchart LR
    T["Trigger<br>New form response"] --> A1["Action<br>Send confirmation email"]
```

#### <font color='#c2410c'>Logic Explanation</font>

- The **event source** is the form. Nothing runs until a response arrives.
- The steps run **in order**, and each can use data from earlier ones.

> <font color='green'>**Result**</font> One trigger and one action describe the whole job.

### <font color='green'>Extending it: add a step</font>

> <font color='purple'>**What if the coordinator also wants a log?**</font>

| Order | Step | Type |
|:-:|:--|:--|
| 1 | New form response | Trigger |
| 2 | Add a row to a sheet | Action |
| 3 | Send confirmation email | Action |

> <font color="red">**🎯 Instructor Note**</font> Ask learners to post one task from their day as "When X happens, do Y".

> <font color='green'>**Result**</font> A longer flow is still one event followed by ordered steps.

### <font color='purple'>Quiz 1</font>

**Question:** In "when a payment fails, message the owner", what is the trigger?

**Options:**
- A) Messaging the owner
- B) The failed payment
- C) The owner
- D) The message text

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: that is the action.
- **B)** Correct: the event starts the flow.
- **C)** Wrong: the owner receives the result.
- **D)** Wrong: it is data used by the action.

---

## <font color='blue'>Topic 2: Building It in Make</font> `40 min`

> <font color='purple'>**How do we turn the diagram into a running scenario?**</font>

### <font color='green'>Example: two modules</font>

> <font color='purple'>**What do we add, and in which order?**</font>

1. Create a new scenario.
2. Add the **Google Forms** module that watches for responses.
3. Add the **Email** or **Gmail** module that sends a message.
4. Fill To, Subject and Content with fields from the trigger.
5. Submit a test response and click **Run once**.

```text
Subject: We got your [Service] request
Body: Hi [Name], you asked for [Date]. We will confirm soon.
```

> <font color="red">**🎯 Instructor Note**</font> In Make you pick fields from a panel; the square brackets above only show where they go. Menu names can change.

> <font color='green'>**Result**</font> One test response produces one email with the customer's own details.

### <font color='green'>Extending it: test a blank field</font>

> <font color='purple'>**What if Date is empty?**</font>

**Predict before running: What will happen?**

> <font color="red">**🎯 Instructor Note**</font> The email may send with a gap. Fix: make the question required in the form.

> <font color='green'>**Result**</font> A flow does exactly what you mapped, including sending gaps.

> <font color='#b45309'>**Common mistake**</font> Typing the customer's name as fixed text. Map the field instead.

### <font color='purple'>Quiz 2</font>

**Question:** Every email says "Hi Asha". What is the likely cause?

**Options:**
- A) The form has too many questions
- B) The free plan is used up
- C) The name was typed as text instead of mapped
- D) Gmail changes names

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: question count does not set the greeting.
- **B)** Wrong: then nothing would send.
- **C)** Correct: fixed text repeats for everyone.
- **D)** Wrong: it sends what it receives.

---

## <font color='blue'>Topic 3: Connections and Permission</font> `25 min`

> <font color='purple'>**How is Make allowed to read the form and send mail?**</font>

### <font color='green'>Example: creating a connection</font>

> <font color='purple'>**What are we granting?**</font>

1. In the module, choose **Add** next to Connection.
2. Sign in to the correct Google account.
3. Read the permissions listed on the consent screen.
4. Allow, then confirm the module can list your form.

#### <font color='#c2410c'>Logic Explanation</font>

- You sign in on Google's page, so you do not type your password into a field of the scenario.
- A connection can be removed later from your Google account.
- Some Gmail accounts need extra setup. The plain **Email** module or a different account is a fallback.

> <font color='green'>**Result**</font> The step runs as you, so grant only what it needs.

### <font color='green'>Extending it: read the error</font>

> <font color='purple'>**The module says it cannot access the form. What do we check?**</font>

| Check | Why |
|:--|:--|
| Same Google account? | The form may belong to another account |
| Permission allowed? | A box may have been left unticked |
| Connection expired? | Reauthorise it |

> <font color="red">**🎯 Instructor Note**</font> Never share a connection screen that shows tokens or keys.

> <font color='green'>**Result**</font> Most failures here are about the account, not the flow.

### <font color='purple'>Quiz 3</font>

**Question:** The form list is empty after connecting. What should you check first?

**Options:**
- A) Whether you signed in with the account that owns the form
- B) The font of the form
- C) The email subject
- D) The customer's address

**Correct Answer:** A

**Explanation:**
- **A)** Correct: another account cannot see your form.
- **B)** Wrong: it does not affect access.
- **C)** Wrong: it is used later.
- **D)** Wrong: it is trigger data.

---

## <font color='blue'>Topic 4: Quotas, Rate Limits and Lock-in</font> `25 min`

> <font color='purple'>**It works once. Will it work for a month?**</font>

### <font color='green'>Example: counting credits</font>

> <font color='purple'>**How many credits do 300 requests need?**</font>

Assume each module run uses 1 credit, so one request uses 2.

$$300 \times 2 = 600 \text{ credits}$$

Now add scheduled checks. A check every 15 minutes is 96 a day.

$$96 \times 30 = 2880 \text{ checks a month}$$

#### <font color='#c2410c'>Logic Explanation</font>

- Make's free plan gives 1000 credits a month and 2 active scenarios that run every 15 minutes.
- If a check that finds nothing still uses a credit, the checks alone pass 1000.
- Confirm the current counting rule in Make's help pages before relying on a number.

> <font color='green'>**Result**</font> The 600 for emails is not the whole cost. Count the checks too.

### <font color='green'>Extending it: compare tools</font>

> <font color='purple'>**What limits each choice?**</font>

| Limit | What it means | Example |
|:--|:--|:--|
| Quota | A monthly cap | Zapier free: 100 tasks a month, single step |
| Rate limit | A cap on calls in a short time | An app refuses rapid sends |
| Lock-in | Moving elsewhere means rebuilding | A Make scenario does not open in another tool |

You rebuild this flow in n8n in the next session, which shows the rebuild cost directly.

> <font color="red">**🎯 Instructor Note**</font> Plans change often. Show the pricing page and its date.

> <font color='green'>**Result**</font> Choose a tool by its limits as well as its screens.

### <font color='purple'>Quiz 4</font>

**Question:** Your flow stops on the 20th of each month. What is the likely reason?

**Options:**
- A) Lock-in
- B) A wrong subject line
- C) The form theme
- D) The monthly quota ran out

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: lock-in affects moving, not stopping.
- **B)** Wrong: it would not depend on the date.
- **C)** Wrong: appearance has no effect.
- **D)** Correct: a monthly cap resets next month.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

> <font color='purple'>**1. What did we build? (Topic 1 to Topic 3)**</font>

A form trigger, a mapped email action and two connected accounts.

> <font color='purple'>**2. Can it run all month? (Topic 4)**</font>

Only after counting emails and checks against the plan.

### <font color='green'>Outcome</font>

| | By hand | Make scenario |
|:--|:-:|:-:|
| Reply time | Next day | At the next scheduled run |
| Copying errors | Likely | Fields mapped once |
| Limit | Staff hours | Credits and run interval |

> <font color='green'>**Therefore,**</font> automate the confirmation, and size the plan before going live.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: it depends on how checks and steps are counted.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Trigger-action | One event, then ordered steps |
| Build | Map fields from the trigger |
| Credentials | Right account, least permission |
| Constraints | Count quota, check rate limits, expect rebuilds |
| **Practical value** | You can remove a daily copy-and-send task from your work |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
