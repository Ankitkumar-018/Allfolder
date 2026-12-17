// Browser smoke test: drives the real app in headless Chromium.
// Usage: start the app (npm run dev) then run: node scripts/e2e.mjs [baseUrl]
import { chromium } from 'playwright';

const base = process.argv[2] ?? 'http://127.0.0.1:5180';
const shots = process.env.SHOTS_DIR;
const results = [];
const errors = [];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.setDefaultTimeout(10000);
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

async function step(name, fn) {
  try { await fn(); results.push(['PASS', name]); }
  catch (e) { results.push(['FAIL', name + ' -> ' + e.message.split('\n')[0]]); if (shots) await page.screenshot({ path: `${shots}/fail-${results.length}.png` }); }
}
const shot = async (n) => shots && page.screenshot({ path: `${shots}/${n}.png` });
const banner = (status) => page.locator(`[data-testid=grade-banner][data-status=${status}]`);
const expectText = async (loc, re, timeout = 8000) => { await loc.first().waitFor({ timeout }); const t = await loc.first().innerText(); if (!re.test(t)) throw new Error(`text ${JSON.stringify(t.slice(0, 120))} !~ ${re}`); };
const editor = () => page.locator('.cm-content').first();
async function setEditor(sql) { await editor().click({ position: { x: 4, y: 4 } }); await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.press('Backspace'); await page.keyboard.insertText(sql); await page.keyboard.press('Escape'); }

await step('dashboard renders course info and chapter cards', async () => {
  await page.goto(base);
  await page.getByRole('heading', { name: 'Learn SQL: Beginner to Advanced', level: 1 }).waitFor();
  await page.getByText('17 chapters · 74 lessons').waitFor();
  if ((await page.locator('#chapters li').count()) !== 17) throw new Error('expected 17 chapter cards');
  await expectText(page.getByTestId('overall-percent'), /^0%$/);
  await shot('dashboard');
});

await step('Start Learning opens lesson 1.1 with sidebar, lesson and editor', async () => {
  await page.getByRole('link', { name: /Start Learning/ }).click();
  await page.waitForURL(/\/learn\/1\.1\/introduction$/);
  await page.getByRole('heading', { name: /Getting Started/, level: 1 }).waitFor();
  await page.getByRole('navigation', { name: 'Course contents' }).waitFor();
  if (await page.getByRole('region', { name: 'SQL workspace' }).count()) throw new Error('reading pages should not show the editor');
  await page.goto(base + '/learn/1.1/example-1');
  await page.getByRole('region', { name: 'SQL workspace' }).waitFor();
  await page.getByText('SQLite 3.49').first().waitFor();
  await shot('lesson-1-1');
});

await step('lesson examples show real output computed live', async () => {
  await page.goto(base + '/learn/1.1/example-1');
  const ex = page.getByTestId('example').first();
  await ex.getByText('Laptop Pro 15').first().waitFor({ timeout: 8000 });
  await ex.getByText('14 rows').first().waitFor();
});

await step('editor runs a query with Ctrl/Cmd+Enter and renders a result table', async () => {
  await setEditor("SELECT first_name, country FROM customers WHERE country = 'India' ORDER BY first_name");
  await page.keyboard.press('ControlOrMeta+Enter');
  const ws = page.getByRole('region', { name: 'SQL workspace' });
  await ws.getByRole('cell', { name: 'Aarav' }).waitFor();
  await ws.getByText('2 rows · 2 columns').waitFor();
  await expectText(page.getByTestId('status-bar'), /Success · 2 rows/);
  await shot('editor-result');
});

await step('SQL errors are shown with a helpful hint', async () => {
  await setEditor('SHOW TABLES');
  await page.getByRole('button', { name: /Run SQL/ }).click();
  await expectText(page.getByTestId('sql-error'), /syntax error/i);
  await expectText(page.getByTestId('sql-error'), /sqlite_master/);
  await expectText(page.getByTestId('status-bar'), /Error/);
});

await step('empty results explain themselves', async () => {
  await setEditor("SELECT * FROM customers WHERE country = 'Atlantis'");
  await page.keyboard.press('ControlOrMeta+Enter');
  await expectText(page.getByTestId('empty-result'), /no rows/);
});

await step('DELETE/UPDATE work, Reset Database restores sample data', async () => {
  await setEditor('DELETE FROM order_items; DELETE FROM orders;');
  await page.keyboard.press('ControlOrMeta+Enter');
  await page.getByText(/succeeded: \d+ rows? affected/).first().waitFor();
  await setEditor('SELECT COUNT(*) AS n FROM orders');
  await page.keyboard.press('ControlOrMeta+Enter');
  await page.getByRole('region', { name: 'SQL workspace' }).getByRole('cell', { name: '0', exact: true }).waitFor();
  await page.getByRole('button', { name: /Reset Database/ }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Reset database' }).click();
  await page.getByRole('button', { name: /Run SQL/ }).click();
  await page.getByRole('region', { name: 'SQL workspace' }).getByRole('cell', { name: '16', exact: true }).waitFor();
});

await step('a runaway query is stopped by the time limit and the database recovers', async () => {
  await setEditor('WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n) SELECT COUNT(*) FROM n');
  await page.keyboard.press('ControlOrMeta+Enter');
  await page.getByRole('button', { name: 'Stop' }).waitFor();
  await page.getByTestId('sql-error').waitFor({ timeout: 15000 });
  await expectText(page.getByTestId('sql-error'), /Query stopped/);
  await page.getByRole('button', { name: /Run SQL/ }).waitFor();
  await setEditor('SELECT COUNT(*) AS n FROM orders');
  await page.getByRole('button', { name: /Run SQL/ }).click();
  await page.getByRole('region', { name: 'SQL workspace' }).getByRole('cell', { name: '16', exact: true }).waitFor();
});

await step('the Stop button cancels a running query immediately', async () => {
  await setEditor('WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n) SELECT COUNT(*) FROM n');
  await page.getByRole('button', { name: /Run SQL/ }).click();
  await page.getByRole('button', { name: 'Stop' }).click();
  await expectText(page.getByTestId('sql-error'), /stopped by you/);
  await page.getByRole('button', { name: /Run SQL/ }).waitFor();
});

await step('schema explorer lists tables, keys and row counts; starter SELECT does not run', async () => {
  await page.getByRole('tab', { name: /Schema/ }).click();
  const se = page.getByTestId('schema-explorer');
  await se.getByRole('button', { name: /orders/ }).first().click();
  await se.getByText('FK → customers.customer_id').waitFor();
  await se.getByText('PK').first().waitFor();
  await setEditor('SELECT 42 AS my_work');
  await se.getByRole('button', { name: 'Starter SELECT' }).first().click();
  await page.getByRole('alertdialog').getByText('Replace your query?').waitFor();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel' }).click();
  const text = await editor().innerText();
  if (!text.includes('my_work')) throw new Error('unsaved work was overwritten without confirmation');
  await page.getByRole('tab', { name: /Results/ }).click();
});

await step('CSV export downloads the result', async () => {
  await setEditor('SELECT product_id, name FROM products ORDER BY product_id LIMIT 3');
  await page.keyboard.press('ControlOrMeta+Enter');
  await page.getByRole('cell', { name: 'Laptop Pro 15' }).first().waitFor();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /CSV/ }).click()]);
  if (dl.suggestedFilename() !== 'query-result.csv') throw new Error('bad filename ' + dl.suggestedFilename());
});

await step('sidebar shows all 17 chapters, expands lessons and navigates', async () => {
  const nav = page.getByRole('navigation', { name: 'Course contents' });
  if ((await nav.locator('section[aria-label^="Chapter"]').count()) !== 17) throw new Error('expected 17 chapters');
  await nav.getByRole('button', { name: /CH 2/ }).click();
  await nav.getByRole('button', { name: /2\.3 AND, OR, and NOT/ }).click();
  await nav.getByRole('link', { name: 'Quiz: Combining Conditions' }).waitFor();
  await nav.getByRole('link', { name: 'Practice: Find Expensive Products' }).click();
  await page.waitForURL(/\/learn\/2\.3\/practice-find-expensive-products/);
  await page.getByRole('heading', { name: /Practice: Find Expensive Products/, level: 1 }).waitFor();
});

await step('practice problem: wrong answer, SQL error, then a correct equivalent query', async () => {
  const ws = page.getByRole('region', { name: 'SQL workspace' });
  await page.getByTestId('exercise-io').waitFor();
  await ws.getByRole('button', { name: 'Submit Solution' }).click();
  await banner('incorrect').waitFor();
  await setEditor('SELEC name FROM products');
  await ws.getByRole('button', { name: 'Submit Solution' }).click();
  await banner('error').waitFor();
  await setEditor('SELECT name, price FROM products WHERE price > 200 ORDER BY name DESC');
  await ws.getByRole('button', { name: 'Submit Solution' }).click();
  await banner('correct').waitFor();
  await shot('exercise-correct');
});

await step('solution is only revealed on request', async () => {
  if (await page.getByTestId('solution-panel').count()) throw new Error('solution visible early');
  await page.getByRole('button', { name: 'Show solution' }).first().click();
  await page.getByTestId('solution-panel').waitFor();
});

await step('solving a practice page completes it; Next saves progress that survives a reload', async () => {
  await page.getByRole('link', { name: /Next/ }).click();
  await page.waitForURL(/\/learn\/2\.3\//);
  await page.goto(base + '/learn/1.2/introduction');
  await page.getByRole('link', { name: /Next/ }).click();
  await page.waitForURL(/\/learn\/1\.2\/concept-1/);
  await page.reload();
  await page.goto(base + '/');
  await page.waitForFunction(() => { const e = document.querySelector('[data-testid=overall-percent]'); return e && e.textContent !== '0%'; }, null, { timeout: 5000 }).catch(() => { throw new Error('progress lost'); });
  await page.getByRole('link', { name: 'Continue Learning' }).first().click();
  await page.waitForURL(/\/learn\//);
});

await step('quiz: one question at a time, submit, score, explanations and retry', async () => {
  await page.goto(base + '/learn/2.3/quiz-filtering-user-by-state');
  const quiz = page.getByTestId('quiz-runner');
  await quiz.getByText('Question 1 of 5').waitFor();
  await quiz.getByLabel('The first names of customers who live in Texas').check();
  await quiz.getByRole('button', { name: 'Next' }).click();
  await quiz.getByText('Question 2 of 5').waitFor();
  await quiz.getByRole('button', { name: 'Previous' }).click();
  await quiz.getByText('Question 1 of 5').waitFor();
  await quiz.getByRole('button', { name: 'Go to question 3' }).click();
  await quiz.getByLabel('1 row').check();
  await quiz.getByRole('button', { name: 'Submit Quiz' }).click();
  await expectText(page.getByTestId('quiz-summary'), /You scored 1 \/ 5 \(20%\)/);
  await page.getByRole('button', { name: 'Retry Quiz' }).click();
  await page.getByTestId('quiz-runner').getByText('0/5 answered').waitFor();
});

await step('direct routes work for every chapter lesson id', async () => {
  for (const id of ['1.1', '3.5', '5.5', '7.3', '9.5', '10.3', '11.3']) {
    await page.goto(`${base}/learn/${id}`);
    await page.locator('h1').first().waitFor();
    if (!(await page.locator('h1').first().innerText()).includes(id)) throw new Error(`lesson ${id} missing in heading`);
  }
  await page.goto(`${base}/learn/99.9`);
  await page.getByText('Lesson not found').waitFor();
});

await step('practice library, filter and individual page', async () => {
  await page.goto(base + '/practice');
  await page.getByRole('heading', { name: 'Practice SQL' }).waitFor();
  await page.getByPlaceholder('Search problems…').fill('rank');
  await page.getByRole('link', { name: /Rank Employees by Salary/ }).click();
  await page.waitForURL(/\/practice\/ex-rank-salary/);
  await setEditor('SELECT first_name, salary, 1 FROM employees');
  await page.getByRole('button', { name: 'Submit Solution' }).click();
  await banner('incorrect').waitFor();
  await setEditor('SELECT first_name, salary, RANK() OVER (ORDER BY salary DESC) FROM employees');
  await page.getByRole('button', { name: 'Submit Solution' }).click();
  await banner('correct').waitFor();
});

await step('reference search finds entries and runs examples', async () => {
  await page.goto(base + '/reference');
  await page.getByPlaceholder(/Search/).fill('auto increment');
  await page.getByRole('heading', { name: 'PRIMARY KEY' }).waitFor();
  await page.getByRole('button', { name: 'Run example' }).first().click();
  await page.getByText(/row/).first().waitFor();
});

await step('progress page shows chapters, exercises and quiz attempts', async () => {
  await page.goto(base + '/progress');
  await page.getByTestId('progress-sql').waitFor();
  await page.getByRole('link', { name: 'Rank Employees by Salary' }).waitFor();
  await page.getByRole('link', { name: /Quiz: Filtering User by State/ }).waitFor();
});

await step('command palette finds lessons with Ctrl/Cmd+K', async () => {
  await page.goto(base + '/');
  await page.getByRole('heading', { name: 'Learn SQL: Beginner to Advanced', level: 1 }).waitFor();
  await page.keyboard.press('ControlOrMeta+k');
  await page.getByRole('dialog', { name: 'Search the course' }).waitFor();
  await page.getByPlaceholder(/Search lessons/).fill('recursive');
  await page.getByRole('option', { name: /Recursive/ }).first().click();
  await page.waitForURL(/\/learn\/14\.3/);
});

await step('theme defaults to dark, toggles to light and persists', async () => {
  if (!(await page.evaluate(() => document.documentElement.classList.contains('dark')))) throw new Error('dark should be the default');
  await page.getByRole('button', { name: /Switch to light theme/ }).click();
  if (await page.evaluate(() => document.documentElement.classList.contains('dark'))) throw new Error('dark class should be removed');
  await page.goto(base + '/learn/1.2/example-1');
  await page.locator('.cm-editor').first().waitFor();
  if (await page.evaluate(() => document.documentElement.classList.contains('dark'))) throw new Error('light theme not persisted');
  await shot('light-lesson');
});

await step('mobile layout uses tabs', async () => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(base + '/learn/2.2/example-1');
  await page.getByRole('tab', { name: 'Lesson' }).waitFor();
  await page.getByRole('tab', { name: 'SQL Editor' }).click();
  await page.getByRole('button', { name: /Run SQL/ }).waitFor();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  if (overflow) throw new Error('horizontal overflow on mobile');
  await shot('mobile-editor');
  await page.setViewportSize({ width: 1440, height: 900 });
});

await browser.close();
for (const [s, n] of results) console.log(`${s}  ${n}`);
const filtered = errors.filter((e) => !/favicon/i.test(e));
console.log(filtered.length ? `\nConsole/page errors:\n${filtered.join('\n')}` : '\nNo console or page errors.');
process.exit(results.some(([s]) => s === 'FAIL') || filtered.length ? 1 : 0);
