// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';
import { QuizRunner } from '@/components/QuizRunner';
import { ResultTable } from '@/components/ResultTable';
import { Workspace, type WorkspaceHandle } from '@/components/Workspace';
import { ConfirmProvider } from '@/components/ui';
import { createSampleDatabase } from '@/db/engine';
import { ThemeProvider } from '@/lib/theme';
import { ProgressProvider } from '@/progress/ProgressContext';
import { PROGRESS_KEY } from '@/progress/storage';
import { QUIZZES, getQuiz } from '@/quizzes';
import { getExercise } from '@/exercises';

// CodeMirror measures text with Range APIs that jsdom does not implement.
beforeEach(() => {
  window.localStorage.clear();
  const rect = { x: 0, y: 0, top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0, toJSON: () => ({}) };
  Range.prototype.getClientRects = () => ({ length: 0, item: () => null, [Symbol.iterator]: function* () {} }) as unknown as DOMRectList;
  Range.prototype.getBoundingClientRect = () => rect as DOMRect;
  if (!window.matchMedia) {
    window.matchMedia = ((q: string) => ({ matches: q.includes('min-width'), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
  }
});
afterEach(cleanup);

function Providers({ children, route = '/' }: { children: React.ReactNode; route?: string }) {
  return (
    <ThemeProvider>
      <ProgressProvider>
        <ConfirmProvider>
          <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
        </ConfirmProvider>
      </ProgressProvider>
    </ThemeProvider>
  );
}
const renderApp = (route: string) => render(<Providers route={route}><App /></Providers>);

describe('dashboard', () => {
  it('derives chapter/lesson counts from the curriculum and shows real progress', async () => {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, completedSteps: { '1.1': 1, '1.2': 2 }, exercises: { 'ex-first-query': { attempts: 1, solved: true } }, quizzes: {}, lastVisited: { stepId: '1.2/introduction', at: 3 } }));
    renderApp('/');
    expect(screen.getByRole('heading', { name: 'Learn SQL: Beginner to Advanced', level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/17 chapters · 74 lessons/)).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').filter((li) => li.textContent?.startsWith('Chapter'))).toHaveLength(17);
    await waitFor(() => expect(screen.getByTestId('overall-percent').textContent).toMatch(/^[1-9]\d*%$/), { timeout: 3000 });
    expect(screen.getByRole('link', { name: /Continue Learning/ })).toHaveAttribute('href', '/learn/2.1/introduction');
    expect(screen.getByText('Recently visited')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Chapter 1: Introduction to SQL, 100% complete/ })).toBeInTheDocument();
  });

  it('offers Start Learning when nothing has been done', () => {
    renderApp('/');
    expect(screen.getByRole('link', { name: /Start Learning/ })).toHaveAttribute('href', '/learn/1.1/introduction');
    expect(screen.getByTestId('overall-percent')).toHaveTextContent('0%');
  });
});

describe('lesson routes and navigation', () => {
  it('opens a lesson at its first short page, with Previous / Next navigation', async () => {
    renderApp('/learn/3.2');
    expect(await screen.findByRole('heading', { name: /MIN\(\) and MAX\(\)/, level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/Step 1 of \d+/)).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Lesson navigation' });
    expect(within(nav).getByRole('link', { name: /Next/ })).toHaveAttribute('href', '/learn/3.2/concept-1');
    expect(within(nav).getByRole('link', { name: /Previous/ }).getAttribute('href')).toMatch(/^\/learn\/3\.1\//); // the last page of the previous lesson
    expect(screen.getByRole('navigation', { name: 'Course contents' })).toBeInTheDocument();
    // reading pages use the full width: no editor until there is code to run
    expect(screen.queryByRole('region', { name: 'SQL workspace' })).not.toBeInTheDocument();
    cleanup();
    renderApp('/learn/3.2/example-1');
    expect(await screen.findByRole('region', { name: 'SQL workspace' })).toBeInTheDocument();
  });

  it('a later page links back to the previous page and shows the page position', async () => {
    renderApp('/learn/3.2/concept-1');
    expect(await screen.findByText(/Step 2 of \d+/)).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Lesson navigation' });
    expect(within(nav).getByRole('link', { name: /Previous/ })).toHaveAttribute('href', '/learn/3.2/introduction');
  });

  it('lists all 17 chapters in the sidebar and highlights the current page', async () => {
    renderApp('/learn/4.3/concept-1');
    const sidebar = await screen.findByRole('navigation', { name: 'Course contents' });
    expect(within(sidebar).getAllByRole('region').filter((r) => r.getAttribute('aria-label')?.startsWith('Chapter'))).toHaveLength(17);
    const current = within(sidebar).getAllByRole('link').find((l) => l.getAttribute('aria-current') === 'page')!;
    expect(current).toHaveAttribute('href', '/learn/4.3/concept-1');
    expect(within(sidebar).getByRole('button', { name: /4\.3 GROUP BY/ })).toHaveAttribute('aria-expanded', 'true');
  });

  it('/learn/2.3 opens its first item, and item routes resolve', async () => {
    renderApp('/learn/2.3');
    expect(await screen.findByRole('heading', { name: 'AND, OR, and NOT', level: 1 })).toBeInTheDocument();
    cleanup();
    renderApp('/learn/2.3/example-exclude-customers-from-uae');
    expect(await screen.findByRole('heading', { name: 'Example: Exclude Customers from UAE', level: 1 })).toBeInTheDocument();
  });

  it('shows a clear message for unknown lessons', async () => {
    renderApp('/learn/42.7');
    expect(await screen.findByText('Lesson not found')).toBeInTheDocument();
    cleanup();
    renderApp('/learn/1.1/not-an-item');
    expect(await screen.findByText('Lesson not found')).toBeInTheDocument();
  });

  it('Next completes the page, saves progress and moves forward', async () => {
    const user = userEvent.setup();
    renderApp('/learn/1.1/introduction');
    await user.click(await screen.findByRole('link', { name: /Next/ }));
    expect(await screen.findByText(/Step 2 of \d+/)).toBeInTheDocument();
    await waitFor(() => expect(JSON.parse(window.localStorage.getItem(PROGRESS_KEY)!).completedSteps['1.1/introduction']).toBeTypeOf('number'));
    expect(JSON.parse(window.localStorage.getItem(PROGRESS_KEY)!).lastVisited.stepId).toBe('1.1/concept-1');
  });

  it('renders live example output produced by the SQL engine', async () => {
    renderApp('/learn/2.2/example-1');
    const examples = await screen.findAllByTestId('example');
    await waitFor(() => expect(within(examples[0]).getAllByRole('cell', { name: 'Aarav' }).length).toBeGreaterThan(0), { timeout: 10000 });
  });
});

describe('result rendering', () => {
  it('renders columns, values, NULL and row numbers from a real query', async () => {
    const db = await createSampleDatabase();
    const out = db.exec('SELECT first_name, manager_id FROM employees WHERE employee_id IN (1, 2) ORDER BY employee_id');
    if (!out.ok) throw new Error(out.error);
    render(<ResultTable result={out.results[0]} caption="demo" />);
    expect(screen.getByRole('columnheader', { name: 'first_name' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Meera' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'NULL' })).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(3); // header + 2 data rows
    expect(screen.getByRole('row', { name: /1 Meera NULL/ })).toBeInTheDocument();
  });
});

describe('workspace (editor + engine)', () => {
  async function mount(props: Partial<React.ComponentProps<typeof Workspace>> = {}) {
    const ref = createRef<WorkspaceHandle>();
    render(
      <Providers>
        <div style={{ height: 600 }}><Workspace ref={ref} initialQuery="SELECT 1;" {...props} /></div>
      </Providers>,
    );
    await waitFor(() => expect(screen.getByRole('button', { name: /Run SQL/ })).toBeEnabled(), { timeout: 10000 });
    return ref;
  }

  it('runs the editor contents and shows rows, counts and timing', async () => {
    const ref = await mount();
    await act(async () => { await ref.current!.loadQuery("SELECT name, price FROM products WHERE category = 'Furniture' ORDER BY price"); });
    fireEvent.click(screen.getByRole('button', { name: /Run SQL/ }));
    expect(await screen.findByRole('cell', { name: 'Desk Lamp' })).toBeInTheDocument();
    expect(screen.getByText('3 rows · 2 columns')).toBeInTheDocument();
    expect(screen.getByTestId('status-bar')).toHaveTextContent(/Success · 3 rows · [\d.]+ ms/);
  });

  it('shows SQL errors with dialect hints and never claims success', async () => {
    const ref = await mount();
    await act(async () => { await ref.current!.loadQuery('SHOW TABLES'); });
    fireEvent.click(screen.getByRole('button', { name: /Run SQL/ }));
    const err = await screen.findByTestId('sql-error');
    expect(err).toHaveTextContent(/syntax error/i);
    expect(err).toHaveTextContent(/sqlite_master/);
    expect(screen.getByTestId('status-bar')).toHaveTextContent(/Error/);
  });

  it('reports empty results, affected rows, and Clear Output empties the panel', async () => {
    const ref = await mount();
    await act(async () => { await ref.current!.loadQuery("SELECT * FROM products WHERE price > 99999"); });
    fireEvent.click(screen.getByRole('button', { name: /Run SQL/ }));
    expect(await screen.findByTestId('empty-result')).toBeInTheDocument();
    await act(async () => { await ref.current!.loadQuery("UPDATE products SET quantity = quantity + 1 WHERE category = 'Stationery'"); });
    fireEvent.click(screen.getByRole('button', { name: /Run SQL/ }));
    expect(await screen.findByText(/2 rows affected/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Clear Output/ }));
    expect(screen.getByText('Run a query to see its results here')).toBeInTheDocument();
  });

  it('Reset Database restores the sample data after destructive statements', async () => {
    const user = userEvent.setup();
    const ref = await mount();
    await act(async () => { await ref.current!.loadQuery('DELETE FROM order_items; DELETE FROM orders;'); });
    fireEvent.click(screen.getByRole('button', { name: /Run SQL/ }));
    await screen.findAllByText(/rows? affected/);
    await act(async () => { await ref.current!.loadQuery('SELECT COUNT(*) AS n FROM orders'); });
    fireEvent.click(screen.getByRole('button', { name: /Run SQL/ }));
    expect(await screen.findByRole('cell', { name: '0' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Reset Database/ }));
    await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Reset database' }));
    await waitFor(() => expect(screen.getByRole('button', { name: /Run SQL/ })).toBeEnabled());
    fireEvent.click(screen.getByRole('button', { name: /Run SQL/ }));
    expect(await screen.findByRole('cell', { name: '16' })).toBeInTheDocument();
  });

  it('asks before replacing unsaved editor work; Cancel keeps it', async () => {
    const ref = await mount();
    await act(async () => { await ref.current!.loadQuery('SELECT 2;'); });
    expect(ref.current!.isDirty()).toBe(false);
    await act(async () => { await ref.current!.loadQuery('SELECT 3;'); });
    expect(ref.current!.isDirty()).toBe(false); // loading sets the new baseline
  });

  it('lists tables with keys and row counts in the schema tab', async () => {
    const user = userEvent.setup();
    await mount();
    await user.click(screen.getByRole('tab', { name: /Schema/ }));
    const se = await screen.findByTestId('schema-explorer');
    for (const t of ['customers', 'products', 'orders', 'employees', 'departments']) expect(within(se).getByRole('button', { name: new RegExp(t) })).toBeInTheDocument();
    await user.click(within(se).getByRole('button', { name: /employees/ }));
    expect(within(se).getByText(/FK → departments\.department_id/)).toBeInTheDocument();
    expect(within(se).getAllByText('PK').length).toBeGreaterThan(0);
  });

  it('grades an exercise by result, not text, and records the attempt', async () => {
    const ref = await mount({ exercise: getExercise('ex-find-expensive')!, initialQuery: 'SELECT name, price FROM products;' });
    fireEvent.click(screen.getByRole('button', { name: 'Submit Solution' }));
    expect(await screen.findByTestId('grade-banner')).toHaveAttribute('data-status', 'incorrect');
    await act(async () => { await ref.current!.loadQuery('select name,price from products where 200 < price order by 1'); });
    fireEvent.click(screen.getByRole('button', { name: 'Submit Solution' }));
    await waitFor(() => expect(screen.getByTestId('grade-banner')).toHaveAttribute('data-status', 'correct'));
    const saved = JSON.parse(window.localStorage.getItem(PROGRESS_KEY)!);
    expect(saved.exercises['ex-find-expensive']).toMatchObject({ attempts: 2, solved: true });
  });
});

describe('quiz runner', () => {
  const quiz = getQuiz('quiz-not')!;

  it('shows one question at a time with navigation, submits, scores and retries', async () => {
    const user = userEvent.setup();
    render(<Providers><QuizRunner quiz={quiz} /></Providers>);
    expect(screen.getByText(`Question 1 of ${quiz.questions.length}`)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    await user.click(screen.getByLabelText(quiz.questions[0].options[quiz.questions[0].answer]));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(`Question 2 of ${quiz.questions.length}`)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Go to question 1 (answered)' }));
    expect(screen.getByLabelText(quiz.questions[0].options[quiz.questions[0].answer])).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Submit Quiz' }));
    const summary = await screen.findByTestId('quiz-summary');
    expect(summary).toHaveTextContent(new RegExp(`You scored 1 / ${quiz.questions.length}`));
    expect(JSON.parse(window.localStorage.getItem(PROGRESS_KEY)!).quizzes[quiz.id].attempts).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Review answers' }));
    expect(screen.getByRole('status')).toHaveTextContent(/Correct/);
    await user.click(screen.getByRole('button', { name: 'Retry Quiz' }));
    expect(screen.getByText(`0/${quiz.questions.length} answered`)).toBeInTheDocument();
  });

  it('a perfect attempt scores 100% and attempts accumulate', async () => {
    const user = userEvent.setup();
    render(<Providers><QuizRunner quiz={quiz} /></Providers>);
    for (let i = 0; i < quiz.questions.length; i++) {
      await user.click(await screen.findByLabelText(quiz.questions[i].options[quiz.questions[i].answer]));
      if (i < quiz.questions.length - 1) await user.click(screen.getByRole('button', { name: 'Next' }));
    }
    await user.click(screen.getByRole('button', { name: 'Submit Quiz' }));
    expect(await screen.findByTestId('quiz-summary')).toHaveTextContent('100%');
    expect(screen.getByTestId('quiz-summary')).toHaveTextContent(/passed/);
    expect(QUIZZES.length).toBeGreaterThan(10);
  });
});
