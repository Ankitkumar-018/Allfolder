

## **Testcase 1**

**Input:**

```
["BrowserHistory","visit","visit","visit","back","back","forward","visit","forward","back","back"]
[["leetcode.com"],["google.com"],["facebook.com"],["youtube.com"],[1],[1],[1],["linkedin.com"],[2],[2],[7]]
```

**Output:**

```
[null,null,null,null,"facebook.com","google.com","facebook.com",null,"linkedin.com","google.com","leetcode.com"]
```

---

## **Testcase 2**

**Input:**

```
["BrowserHistory","visit","visit","back","back","forward","forward"]
[["a.com"],["b.com"],["c.com"],[5],[1],[5],[1]]
```

**Output:**

```
[null,null,null,"a.com","a.com","c.com","c.com"]
```

---

## **Testcase 3**

**Input:**

```
["BrowserHistory","back","forward","back"]
[["home.com"],[10],[10],[5]]
```

**Output:**

```
[null,"home.com","home.com","home.com"]
```

---

## **Testcase 4**

**Input:**

```
["BrowserHistory","visit","visit","visit","back","visit","forward"]
[["start.com"],["one.com"],["two.com"],["three.com"],[2],["four.com"],[2]]
```

**Output:**

```
[null,null,null,null,"one.com",null,"four.com"]
```

---

## **Testcase 5**

**Input:**

```
["BrowserHistory","visit","visit","back","visit","forward","back","back"]
[["home.com"],["page1.com"],["page2.com"],[1],["page3.com"],[2],[2],[7]]
```

**Output:**

```
[null,null,null,"home.com",null,"page3.com","home.com","home.com"]
```

---

## **Testcase 6**

**Input:**

```
["BrowserHistory","visit","visit","back","back","forward","visit","back"]
[["init.com"],["a.com"],["b.com"],[1],[1],[1],["c.com"],[2]]
```

**Output:**

```
[null,null,null,"a.com","init.com","a.com",null,"init.com"]
```

---

## **Testcase 7**

**Input:**

```
["BrowserHistory","visit","visit","visit","back","forward","forward"]
[["x.com"],["y.com"],["z.com"],["w.com"],[2],[1],[3]]
```

**Output:**

```
[null,null,null,null,"y.com","z.com","w.com"]
```

---

## **Testcase 8**

**Input:**

```
["BrowserHistory","visit","back","visit","forward","back"]
[["first.com"],["second.com"],[1],["third.com"],[1],[2]]
```

**Output:**

```
[null,null,"first.com",null,"third.com","first.com"]
```

---

## **Testcase 9**

**Input:**

```
["BrowserHistory","back","forward","visit","back"]
[["home.com"],[1],[1],["page.com"],[1]]
```

**Output:**

```
[null,"home.com","home.com",null,"home.com"]
```

---

## **Testcase 10**

**Input:**

```
["BrowserHistory","visit","visit","visit","back","back","back"]
[["a.com"],["b.com"],["c.com"],["d.com"],[1],[1],[1]]
```

**Output:**

```
[null,null,null,null,"c.com","b.com","a.com"]
```

---

## **Testcase 11**

**Input:**

```
["BrowserHistory","visit","visit","forward","back","visit","forward"]
[["start.com"],["x.com"],["y.com"],[1],[1],["z.com"],[2]]
```

**Output:**

```
[null,null,null,"y.com","x.com",null,"z.com"]
```

---

## **Testcase 12**

**Input:**

```
["BrowserHistory","visit","visit","back","visit","back","forward"]
[["home.com"],["a.com"],["b.com"],[2],["c.com"],[2],[1]]
```

**Output:**

```
[null,null,null,"home.com",null,"home.com","c.com"]
```

---

## **Testcase 13**

**Input:**

```
["BrowserHistory","visit","visit","visit","back","forward","back","visit"]
[["start.com"],["1.com"],["2.com"],["3.com"],[2],[1],[1],["4.com"]]
```

**Output:**

```
[null,null,null,null,"1.com","2.com","1.com",null]
```

---

## **Testcase 14**

**Input:**

```
["BrowserHistory","visit","visit","back","visit","forward","back","back"]
[["home.com"],["page1.com"],["page2.com"],[1],["page3.com"],[2],[2],[1]]
```

**Output:**

```
[null,null,null,"home.com",null,"page3.com","home.com","home.com"]
```

---

## **Testcase 15**

**Input:**

```
["BrowserHistory","visit","visit","visit","back","back","forward","visit","forward","back"]
[["home.com"],["a.com"],["b.com"],["c.com"],[1],[2],[1],["d.com"],[2],[2]]
```

**Output:**

```
[null,null,null,null,"b.com","home.com","a.com",null,"d.com","b.com"]
```

---

## **Testcase 16**

**Input:**

```
["BrowserHistory","visit","back","visit","forward","forward"]
[["start.com"],["one.com"],[1],["two.com"],[2],[1]]
```

**Output:**

```
[null,null,"start.com",null,"two.com","two.com"]
```

---

## **Testcase 17**

**Input:**

```
["BrowserHistory","visit","visit","back","forward","visit","back","back"]
[["init.com"],["a.com"],["b.com"],[1],[1],["c.com"],[2],[1]]
```

**Output:**

```
[null,null,null,"a.com","b.com",null,"init.com","init.com"]
```

---

## **Testcase 18**

**Input:**

```
["BrowserHistory","visit","visit","visit","back","back","forward","forward"]
[["home.com"],["x.com"],["y.com"],["z.com"],[2],[1],[1],[2]]
```

**Output:**

```
[null,null,null,null,"x.com","y.com","z.com","z.com"]
```

---

## **Testcase 19**

**Input:**

```
["BrowserHistory","visit","back","forward","visit","back","forward"]
[["start.com"],["a.com"],[1],[1],["b.com"],[2],[1]]
```

**Output:**

```
[null,null,"start.com","a.com",null,"start.com","b.com"]
```

---

## **Testcase 20**

**Input:**

```
["BrowserHistory","visit","visit","back","visit","forward","back","visit"]
[["home.com"],["page1.com"],["page2.com"],[1],["page3.com"],[2],[1],["page4.com"]]
```

**Output:**

```
[null,null,null,"page1.com",null,"page3.com","page1.com",null]
```

