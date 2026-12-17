# <font color='#1d4ed8'>Lecture Script: Rebuild Your Automation in n8n</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Rebuild the flow on the canvas | Build a trigger-action workflow connecting two applications | 30 |
| 2 | Map fields between nodes | Configure the field mapping between two connected services in a workflow | 30 |
| 3 | Test before going live | Test a workflow against sample data before enabling it on live events | 20 |
| 4 | Fix a failed run | Debug a failed workflow run using its execution log | 30 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: set up n8n Cloud accounts first. Keep Make open as a fallback.

---

## <font color='blue'>Scenario</font>

The Urban Company-style booking form from last session stays the same. This time the flow runs in n8n.

| Before | Now |
|:--|:--|
| Make scenario with two modules | n8n workflow with connected nodes |
| Form response to email | Sheet row to email |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting. Use a sheet linked to your test form and your own email.

---

## <font color='blue'>Problem Statement</font>

The coordinator switches on a new flow without testing. A customer receives "Hi , your service is on ." Nobody notices for two days.

> <font color='purple'>**How do we rebuild a flow, prove it works and fix it when it fails?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "If a run fails, where would you look first: the form, the log or the inbox?" Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

| Term | Plain meaning |
|:--|:--|
| **Canvas** | The drawing area where the flow is built |
| **Node** | One step on the canvas |
| **Connection** | The line passing data to the next node |
| **Execution** | One run of the workflow |
| **Mapping** | Putting a field from one node into a box in another |

---

## <font color='blue'>How: Walking Through the Rebuild</font>

```mermaid
flowchart LR
    A["Topic 1<br>Nodes"] --> B["Topic 2<br>Mapping"]
    B --> C["Topic 3<br>Testing"]
    C --> D["Topic 4<br>Debugging"]
    D --> E["Closing<br>Switch on"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: Building on the Canvas</font> `30 min`

> <font color='purple'>**What are the n8n parts that match our Make flow?**</font>

### <font color='green'>Example: two nodes</font>

> <font color='purple'>**What is the smallest working version?**</font>

1. Sign up for n8n Cloud and create a workflow.
2. Add a **Google Sheets Trigger** node for a new row.
3. Add a **Gmail** node that sends a message.
4. Drag a line from the first node to the second.
5. Create the credential for each node.

```mermaid
flowchart LR
    S["Google Sheets Trigger<br>row added"] --> G["Gmail<br>send message"]
```

> <font color="red">**🎯 Instructor Note**</font> Node names can change between versions. Demonstrate on your screen. Sheet checks run on a schedule you set.

> <font color='green'>**Result**</font> The trigger and action ideas carry over; only the screens differ.

### <font color='green'>Extending it: add a filter step</font>

> <font color='purple'>**Can we skip rows with no email address?**</font>

Add an **If** node between them: continue only when `Email` is not empty.

> <font color='green'>**Result**</font> A node in the middle can stop bad rows before they cause harm.

### <font color='purple'>Quiz 1</font>

**Question:** In n8n, what is a node?

**Options:**
- A) One step in the workflow
- B) A monthly price plan
- C) The whole workflow
- D) An error message

**Correct Answer:** A

**Explanation:**
- **A)** Correct: each node does one job.
- **B)** Wrong: plans are account settings.
- **C)** Wrong: a workflow holds many nodes.
- **D)** Wrong: errors appear on a node's run.

---

## <font color='blue'>Topic 2: Mapping Fields</font> `30 min`

> <font color='purple'>**The nodes are linked. How does the name reach the email?**</font>

### <font color='green'>Example: expressions</font>

> <font color='purple'>**What goes in each box?**</font>

| Gmail box | Value |
|:--|:--|
| To | `{{ $json.Email }}` |
| Subject | `Your {{ $json.Service }} request` |
| Message | `Hi {{ $json.Name }}, we noted {{ $json.Date }}.` |

#### <font color='#c2410c'>Logic Explanation</font>

- `$json` holds the fields of the item coming into this node.
- Field names must match the sheet headers exactly, including capital letters.
- Dragging a field from the input panel writes the expression for you.

> <font color='green'>**Result**</font> Each row fills its own email.

### <font color='green'>Extending it: rename a header</font>

> <font color='purple'>**Someone renames "Name" to "Full Name". What happens?**</font>

**Predict before running: What will happen?**

> <font color="red">**🎯 Instructor Note**</font> The greeting comes out empty or shows undefined. A header with a space is written `$json['Full Name']`.

> <font color='#b45309'>**Common mistake**</font> Editing sheet headers after building the flow. Check the mapping after any change.

> <font color='green'>**Result**</font> A mapping depends on exact field names.

### <font color='purple'>Quiz 2</font>

**Question:** The sheet column is `Email`. Which expression reads it?

**Options:**
- A) `{{ $json.email }}`
- B) `Email`
- C) `{{ $json.Email }}`
- D) `{{ $json.Name }}`

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: the capital letter differs.
- **B)** Wrong: this is fixed text.
- **C)** Correct: it matches the header.
- **D)** Wrong: it reads another column.

---

## <font color='blue'>Topic 3: Testing with Sample Data</font> `20 min`

> <font color='purple'>**Before real customers, which rows should we try?**</font>

### <font color='green'>Example: four test rows</font>

> <font color='purple'>**What should each row do?**</font>

Use your own address in every row.

| Row | Name | Email | Date | Expected |
|:-:|:--|:--|:--|:--|
| 1 | Asha | yours | 14 January | One email |
| 2 | (blank) | yours | 15 January | Greeting gap noticed |
| 3 | Ravi | (blank) | 16 January | Stopped by the If node |
| 4 | Meera | yours | (blank) | Date gap noticed |

#### <font color='#c2410c'>Logic Explanation</font>

- Write the expected result before running.
- Run with **Execute workflow** and open each node's output.
- Activate only after every row behaves as expected.

> <font color='green'>**Result**</font> Rows 2 and 4 show that the flow also needs required form questions.

### <font color='green'>Extending it: count the emails</font>

> <font color='purple'>**How many emails should the four rows send?**</font>

> <font color="red">**🎯 Instructor Note**</font> Answer: 3, from rows 1, 2 and 4. Ask learners whether rows 2 and 4 should send at all.

> <font color='green'>**Result**</font> A test can show that a rule is missing, not only that a step is broken.

### <font color='purple'>Quiz 3</font>

**Question:** When should you activate the workflow?

**Options:**
- A) As soon as the nodes are linked
- B) After sample rows give the expected results
- C) After the first customer complains
- D) Never

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: linked is not tested.
- **B)** Correct: test first, then go live.
- **C)** Wrong: the harm is already done.
- **D)** Wrong: a tested flow can run.

---

## <font color='blue'>Topic 4: Debugging from the Log</font> `30 min`

> <font color='purple'>**A run turns red. How do we find the cause?**</font>

### <font color='green'>Example: read the execution</font>

> <font color='purple'>**Which node failed, and with what input?**</font>

1. Open **Executions** and select the failed run.
2. Find the node marked in error.
3. Read its message, then look at its input data.
4. Change one thing and run the same item again.

A **sample** log reading, written for teaching:

```text
Node: Gmail
Message: Invalid "To" address
Input: Name = Ravi, Email = ravi@@example.com
```

> <font color='green'>**Result**</font> The Gmail node is fine; the input address has two @ signs.

### <font color='green'>Extending it: match symptom to cause</font>

> <font color='purple'>**Where is the fix?**</font>

| Symptom | Likely cause | Fix |
|:--|:--|:--|
| Credential error | Sign-in expired | Reconnect |
| Empty greeting | Header renamed | Remap the field |
| No run at all | Workflow inactive | Activate it |
| Invalid address | Bad input | Correct data, add form validation |

> <font color="red">**🎯 Instructor Note**</font> Make one learner flow fail on purpose and debug it together.

> <font color='#b45309'>**Common mistake**</font> Rebuilding everything after one error. Read the failing node first.

### <font color='purple'>Quiz 4</font>

**Question:** A run fails at the Gmail node with an invalid address. What do you inspect first?

**Options:**
- A) The canvas colour
- B) The pricing page
- C) The form title
- D) The input data of that node

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: it has no effect.
- **B)** Wrong: the message is about the address.
- **C)** Wrong: it is not sent as an address.
- **D)** Correct: the input shows what Gmail received.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

> <font color='purple'>**1. What did we rebuild? (Topic 1 and Topic 2)**</font>

The same job with n8n nodes and mapped fields.

> <font color='purple'>**2. How do we trust it? (Topic 3 and Topic 4)**</font>

Sample rows before activating, and the execution log after a failure.

### <font color='green'>Outcome</font>

| | Switched on untested | Tested |
|:--|:-:|:-:|
| Blank names | Reach customers | Caught on row 2 |
| Failures | Found by complaint | Read from the log |

> <font color='green'>**Therefore,**</font> build, test with sample rows, then activate and watch the first runs.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: the execution log shows the failing step and its input.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| Build | Trigger node, then action nodes |
| Mapping | Exact field names |
| Testing | Expected results written first |
| Debugging | Node, message, input |
| **Practical value** | You can fix your own automation instead of abandoning it |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
