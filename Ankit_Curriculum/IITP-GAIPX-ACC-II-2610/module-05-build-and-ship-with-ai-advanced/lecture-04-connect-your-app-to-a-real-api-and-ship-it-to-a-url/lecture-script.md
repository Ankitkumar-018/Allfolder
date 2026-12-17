# <font color='#1d4ed8'>Lecture Script: Connect Your App to a Real API and Ship It to a URL</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | What an API call is | Describe the client-server exchange that happens when a program calls a web API | 20 |
| 2 | Connect with a stored key | Configure an application credential so a workflow node authenticates successfully | 25 |
| 3 | Check what comes back | Validate an API response against the fields the downstream code requires | 20 |
| 4 | Test, then ship | Test an AI-built app for broken flows, missing input checks and keys left inside the app<br>Deploy a no-code application to a shareable URL and confirm a new user can use it | 45 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: Topic 4 is the longest. Open-Meteo may need no key; use the stored-key steps with any keyed API.

---

## <font color='blue'>Scenario</font>

A MakeMyTrip-style travel site wants a small page that shows the weather forecast for a traveller's city. The first version was built with an AI app builder.

| City asked | Reply fields | Needed by the app |
|:--|:--|:--|
| Goa | date, temperature, rain_chance | date, temperature, rain_chance, city |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting; the reply is a simplified example, not the real service's exact format.

---

## <font color='blue'>Problem Statement</font>

The first version shows an empty city, accepts a blank search and has the key pasted into the page code. A link was already shared.

> <font color='purple'>**How do we connect safely, check the data, and share only a working app?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "Is a key inside the page code safe if the link is only shared with friends?" Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

| Term | Plain meaning |
|:--|:--|
| **Client / server** | The asker / the answerer |
| **Request / response** | The question / the reply |
| **API key** | A secret token that identifies you |
| **Environment variable** | A stored secret kept outside the page code |
| **Deploy** | Publish the app to a web link |

---

## <font color='blue'>How: Walking Through the Weather App</font>

```mermaid
flowchart LR
    A["Topic 1<br>Call"] --> B["Topic 2<br>Key"]
    B --> C["Topic 3<br>Reply check"]
    C --> D["Topic 4<br>Test, ship"]
    D --> E["Closing<br>Share"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: What Happens in an API Call</font> `20 min`

> <font color='purple'>**What travels between the app and the weather service?**</font>

### <font color='green'>Example: request and response</font>

> <font color='purple'>**Who is the client and who is the server?**</font>

| Part | Example |
|:--|:--|
| Client | Our app |
| Server | The weather service |
| Request | "Forecast for Goa, 3 days" |
| Response | Data: dates, temperatures, rain chance |

> <font color='green'>**Result**</font> The client asks, the server answers, the app shows it.

### <font color='purple'>Quiz 1</font>

**Question:** Which is the response?

**Options:**
- A) The forecast data returned
- B) The city typed by the user
- C) The button clicked
- D) The page colour

**Correct Answer:** A

**Explanation:**
- **A)** Correct: the server's reply.
- **B)** Wrong: part of the request.
- **C)** Wrong: it triggers the request.
- **D)** Wrong: unrelated.

---

## <font color='blue'>Topic 2: Authenticate with a Stored Key</font> `25 min`

> <font color='purple'>**How does the service know it is us, without showing the key to everyone?**</font>

### <font color='green'>Example: where the key lives</font>

> <font color='purple'>**Which choice is safe?**</font>

| Place | Safe? |
|:--|:-:|
| Written in the page code | No |
| In the chat message to AI | No |
| Stored as a secret setting in the app | Yes |

```text
Add a secret setting named WEATHER_KEY.
Use it in the request header. Never print it.
```

> <font color="red">**🎯 Instructor Note**</font> In Bolt.new, use the project's environment settings. Do not show a real key on screen.

> <font color='green'>**Result**</font> The request carries the key; the page does not show it.

> <font color='#b45309'>**Common mistake**</font> Pasting the key into the prompt so "it just works".

### <font color='purple'>Quiz 2</font>

**Question:** The service replies "401 Unauthorized". What is the likely cause?

**Options:**
- A) The key is missing or wrong
- B) The city is spelled right
- C) The forecast is long
- D) The page is blue

**Correct Answer:** A

**Explanation:**
- **A)** Correct: the service cannot confirm who you are.
- **B)** Wrong: a spelling issue gives another message.
- **C)** Wrong: length is not the cause.
- **D)** Wrong: colour is unrelated.

---

## <font color='blue'>Topic 3: Validate the Response</font> `20 min`

> <font color='purple'>**Does the reply hold what our code needs?**</font>

### <font color='green'>Example: field check</font>

> <font color='purple'>**What is missing?**</font>

| Field the app needs | In the reply? |
|:--|:-:|
| date | Yes |
| temperature | Yes |
| rain_chance | Yes |
| city | No |

> <font color="red">**🎯 Instructor Note**</font> The city comes from the user's search, so store it with the result.

> <font color='green'>**Result**</font> One missing field explains the empty city on screen.

### <font color='purple'>Quiz 3</font>

**Question:** A needed field is missing in the reply. What is the best action?

**Options:**
- A) Ignore it
- B) Fill it from another source, such as the search box, and show an error if none exists
- C) Show a random city
- D) Delete the app

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: the screen stays broken.
- **B)** Correct: a known source or a clear error.
- **C)** Wrong: it shows wrong data.
- **D)** Wrong: extreme.

---

## <font color='blue'>Topic 4: Test, Then Ship</font> `45 min`

> <font color='purple'>**What would a stranger break, and what does a first-time visitor see?**</font>

### <font color='green'>Example: the test list</font>

> <font color='purple'>**Which tests do we run?**</font>

| Test | Expected | Result |
|:--|:--|:-:|
| Search "Goa" | Forecast shown | Pass |
| Blank search | Message, no request sent | Fail |
| Misspelled city | Friendly "not found" | Fail |
| View page source for the key | Key not visible | Fail |

> <font color='green'>**Result**</font> Three tests fail: missing input check, error message and an exposed key.

### <font color='green'>Extending it: fix and deploy</font>

> <font color='purple'>**What do we do after the fixes?**</font>

| Action | Check |
|:--|:--|
| Move the key to a secret setting | Search the code for the key text |
| Add a blank-search message | Press Search with nothing typed |
| Deploy to a link | Open it in a private window |
| Ask a new user to try | They can search without help |

> <font color="red">**🎯 Instructor Note**</font> Rotate any key that was ever pasted into code or chat.

> <font color='green'>**Result**</font> A link that works for someone who has never seen the app.

### <font color='purple'>Quiz 4</font>

**Question:** Your key was visible in the page code. What do you do?

**Options:**
- A) Nothing; nobody will look
- B) Replace the key with a new one and store it as a secret
- C) Hide the page title
- D) Share the link wider

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: anyone can view page code.
- **B)** Correct: the old key is exposed, so replace it.
- **C)** Wrong: it hides nothing.
- **D)** Wrong: it widens the exposure.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

> <font color='purple'>**1. How does the app get data? (Topic 1 and Topic 2)**</font>

It sends a request with a stored key and receives a response.

> <font color='purple'>**2. How do we share it safely? (Topic 3 and Topic 4)**</font>

Check the fields, test for breakage, remove exposed keys, then deploy.

### <font color='green'>Outcome</font>

| | First version | Shipped version |
|:--|:-:|:-:|
| City on screen | Empty | Shown |
| Blank search | Accepted | Message |
| Key | In page code | Secret setting |

> <font color='green'>**Therefore,**</font> A shared link must work for strangers and expose nothing.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: no. Anyone with the link can read the page code.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| API exchange | Client request, server response |
| Credential | Stored secret, never in code or chat |
| Response check | Needed fields present |
| Testing | Blank input, bad input, key exposure |
| Deploy | Open the link as a new user |
| **Practical value** | You can ship a small live-data app without leaking a key |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
