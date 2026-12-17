# RCA – GenAI Intro Session (Webinar 850 5092 5299), 31 Oct 2026

Source: attendee, Q&A, poll and performance CSVs in `/res`. Mentor: Naman Vats. Q&A moderators: Kopal Rastogi, Anekant Jain.
Note: the four CSVs are all from one webinar (one session), not two. Send the second session's files and I'll add a session-wise comparison.

## 1. Headline numbers

| Metric | Value |
|---|---|
| Unique viewers / peak concurrent | 323 / 280 |
| Q&A questions asked | 328 (331 rows, some answered twice) |
| **Unique students who asked in Q&A** | **111** (about 34% of viewers) |
| Questions answered | 209 of 328 (64%); 119 unanswered, mostly chat noise, attendance and "can I leave" |
| **Students who filled the feedback poll** | **192** (about 59% of viewers; 1 poll, 2 questions) |
| Average rating | **4.26 / 5**: 92 gave 5, 64 gave 4, 30 gave 3, 5 gave 2, 1 gave 1 |
| Students who did both (Q&A and feedback) | 84 |
| Students with at least one issue flagged (Q&A or feedback) | **95** of 219 who engaged |

The poll scale is confusing: "4 = Average" sits above "3 = Okayish". Some ratings contradict their comments. "awesome" got a 2, "good" got a 2, and 4s were often written as "average".
Treat the 4.26 as inflated and read the comments instead.

## 2. Issues found

Counts are unique students. "Both" is the combined unique count across Q&A and feedback.

| # | Issue | Q&A | Feedback | Both | Severity |
|---|---|---|---|---|---|
| 1 | **Comprehension: "didn't understand", asked to repeat, jargon-heavy** | 18 | 19 | **33** | High |
| 2 | **Language: wants Hindi/Hinglish** (1 student wants English only) | 8 | 12 | **19** | High |
| 3 | Late join / attendance anxiety, disconnects | 17 | – | 17 | Medium (process) |
| 4 | Recording, notes, definitions, feedback form, "can I leave" | 17 | 5 | **22** | Medium |
| 5 | Audio / screen / platform problems | 6 | 6 | **12** | Medium |
| 6 | Wants examples / practical demo | – | 8 | 8 | Medium |
| 7 | Structure and preparation (no agenda, "not organised") | – | 3 | 3 | Medium |
| 8 | Level mismatch: too basic (3 students) or too deep for beginners (1 student) | – | 4 | 4 | Low |

### Issue 1 – Comprehension (largest issue)
- **Q&A evidence:** "i don't understand", "repeat in brief", "can u tell the mentor to be more clearer", "i cant get now what he trying to tell", "i do not understand the session". The spam-email example (#20) and ML (#12, #15, #18) confused people.
- **Spikes at "explain again":**
  - Token: #43, #53, #69, #78, #102.
  - Context window: #58, #81, #100, #134, #139, #140, #146.
  - Temperature: #150-#210, with about 33 students asking and at least 6 asking for a repeat.
  - Hallucination: #219-#258, with about 16 students asking the same "what is it" question.
  - Mentors' own answers also repeated the same text to different students. That suggests the live explanation of these terms was missing or too fast.
- **Feedback evidence:**
  - "explanations are described in some complicated way" (Kunal W.).
  - "talk slower" (Dhaanya).
  - "not able to follow due to delivery… one small definition + one practical example" (Sampath).
  - "if I don't read the pre-read I can't understand" (Pradyuman).
  - "No understand" (rated 1).
  - "I watched live but need to watch the recording twice" (Sharad).
- **Root causes:**
  1. Terms were introduced without a one-line definition first (token, context window, temperature, hallucination, LLM vs AI).
  2. Abstract concepts came before concrete examples, and the pace was fast for non-technical learners.
  3. The session assumed pre-read was done.
  4. There was no recap or checkpoint after each concept.

### Issue 2 – Language
- **Q&A:** 8 students asked for Hindi/Hinglish (#1, 11, 24, 40, 52, 56, 59, 66, 90, 137, 147, 302, 323). Examples: "Please speak in Hinglish, I can't understand in pure English", "I am having trouble understanding English. Even if I pass the exam it won't be any use."
- **Feedback:** 12 students asked for Hinglish or Hindi, for example "needs more HINDI, Eng combinations", "please speak in hinglish", "try to speak in Hindi too".
- **Counter-view:** one student (Shreeja) explicitly asked for English only, twice in Q&A (#36, #296/#297).
- **Handling:** moderators replied "let's not break the mentor's flow… raise a ticket on LMS". This leaves students unresolved and risks drop-off. Only the Q&A replies themselves sometimes switched to Hinglish.
- **Root cause:** the cohort is mixed-language but the delivery is English-only, with no way to opt in to Hinglish support.

### Issue 3 – Attendance and late join
- At least 17 students asked "will I be marked absent?", "I joined 20 min late", "I got disconnected", or "where do I mark attendance" (#247, 260, 278, 292, 304, 313, 328 and more). Several asked repeatedly and never got an answer.
- **Root cause:** the attendance rule was not communicated at the start. Many joined from WhatsApp or the wrong class (#2, #39) and Zoom hit its limit (#54).

### Issue 4 – Materials and closing
- Recording, notes, definitions: #92, 128, 248, 256, 265, 298, 307, 311, 318.
- The feedback form was hard to find (#306, 322), and many asked to leave at the end (#309, 312, 320, 324, 326, 327).
- Feedback asks for "written definitions of what the professor taught", "more detailed notes", and a "summary".
- **Root cause:** there was no end-of-session instruction covering recording and notes timing, the attendance rule, the feedback link and the close.

### Issue 5 – Audio, screen, platform
- Voice not audible (#19, 23), mic question (#62), output screen not visible (#119).
- Feedback: "screen small, words hard to read" (phone viewers), "mentor's screen wasn't showing the ChatGPT interface during the prompt demo", "instructor did not pick my answers in chat; felt like a recording", and a request for a mic or voice option.
- The Q&A panel was one-way, so students could not see each other's questions and the same question was asked repeatedly (e.g. temperature, hallucination).

### Issue 6 and 7 – Examples and structure
- Examples: "need more simpler examples", "real-time examples", "one explanation and one live example", and "not too deep, hope upcoming classes help".
- Structure: "lecture is not structured" (Mohammed Abdul Qayyum), "felt he was not fully ready" (Anmol R.), "tell us at the start what we are going to discuss" (Aditya M.).

## 3. Students and what they said (key examples)

Full per-student table: [student_wise_issues.csv](student_wise_issues.csv) (219 rows, with the Q&A themes, rating, comment and feedback themes for each student).

| Student | Asked in Q&A | Feedback | Rating | Issue |
|---|---|---|---|---|
| Rizwan Ansari | Explain in Hinglish about AI/ML (#90); "I do not understand the session" (#73) | "great but some don't know because don't understand proper English, please next session in hindenglish" | 3 | Language + comprehension |
| Sarbhjot Singh | "can you repeat sir" (#170) | "If language should be Hinglish then it will be more comfortable" | 3 | Language |
| RITURAJ | Repeat in brief (#70) | "Explain every topic clearly and thoroughly, starting from basics" | 3 | Clarity |
| Dhaanya Kumar | "Not able to understand" the spam example (#20) | "wish he was talking slower" | 3 | Pace, clarity |
| Mohammed Abdul Qayyum | Lecture not structured (#48) | "not structured… earlier orientation lectures were outstanding" | 4 | Structure |
| Pradyuman Sharma | "can't get what he's trying to tell" (#63) | "If I don't read pre-read I can't understand" | 3 | Pre-read dependence |
| Soham G. Virulkar | Disconnected (#234, 264) | "little difficult to understand" | 5 | Platform + clarity |
| Yash Sharma | "why the token word?" and ML confusion (#15, 18, 118) | Screen share didn't show the ChatGPT interface | 3 | Platform |
| Sharad Narayan | Many definition questions | "must watch the recording twice to understand" | 4 | Comprehension |
| Office Sunil Dang | – | "No understand" | **1** | Comprehension |
| Ayush Kumar Giri | "i also sir" (#13) | "something is wrong" | **2** | Unclear, follow up |
| Shreyans Chauhan | "be more clearer… not able to understand anything" (#65) | "not good" | **2** | Clarity |
| Muskan | – | "mujhe hindi session chaiye" | **2** | Language |

Note: one poll response is named "Kopal Rastogi" with a student email (shivanshawasthi2005@gmail.com). This is a second TA account (it asked #114 and #138 and filled one feedback), so the HTML report excludes it from student counts.

## 4. Root cause summary

1. **Delivery was not paced or scaffolded for beginners.** Terms came without definition or example, and there were no recaps. This drove about 33 students' comprehension complaints.
2. **No language option.** The mixed cohort could not follow English-only delivery. About 19 students asked, and they were told to raise an LMS ticket.
3. **Session housekeeping missing.** Agenda, attendance rule, recording and notes timing, and the feedback link were not stated. This produced about 40 admin questions that crowded out learning questions.
4. **Interaction channel limits.** The Q&A is one-way and a third of questions went unanswered. Phone viewers could not read the screen, and some students felt their chat answers were ignored.
5. **Poll design.** The rating scale is non-standard, and only 2 questions were asked with no tagging of why a student was unhappy.

## 5. Recommendations

1. Start with an agenda slide, the attendance rule (late joiners and rejoining), where the recording and notes go, and the feedback link. Repeat it at the end.
2. Use a "definition, then example, then check" pattern for every new term, with a pause for Q&A after each of token, context window, temperature and hallucination. Add a one-page glossary in the notes.
3. Offer Hinglish: a Hinglish moderator or TA channel, or a Hinglish recap, from the next session. Decide on the English-only student rather than ignoring either group.
4. Slow down and use larger fonts or zoom on the demo screen, and always share the actual ChatGPT window.
5. Put a moderator on repeated questions: pin a short answer once, or show common answers live, instead of answering the same question 15 times.
6. Fix the poll: use a standard 1-5 scale, add a "what was unclear?" multi-select (language, pace, examples, audio, other), and ask for the feedback in a form link posted in chat.
7. Contact the 6 students who rated 1-2 and the 19 who asked for Hinglish.

## 6. Method and caveats

- Q&A and feedback issue themes were tagged by reading each question or comment, using keywords and manual review. A few borderline tags are judgement calls.
- "Unique students" is by email. One person may use more than one email.
- Only one session's files were provided.
