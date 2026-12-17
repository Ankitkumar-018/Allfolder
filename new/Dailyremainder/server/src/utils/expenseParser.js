import { EXPENSE_CATEGORIES } from '../models/Expense.js';

const CATEGORY_KEYWORDS = {
  Food: ['food', 'lunch', 'dinner', 'breakfast', 'swiggy', 'zomato', 'restaurant', 'snacks', 'coffee', 'tea', 'grocery', 'groceries'],
  Transport: ['uber', 'ola', 'metro', 'bus', 'taxi', 'cab', 'fuel', 'petrol', 'diesel', 'auto', 'train', 'flight'],
  Shopping: ['amazon', 'flipkart', 'shopping', 'clothes', 'shoes', 'myntra'],
  Bills: ['electricity', 'wifi', 'internet', 'rent', 'bill', 'recharge', 'water bill', 'gas'],
  Education: ['course', 'book', 'books', 'exam', 'tuition', 'udemy', 'certification'],
  Health: ['medicine', 'doctor', 'hospital', 'pharmacy', 'gym', 'clinic'],
  Entertainment: ['movie', 'netflix', 'game', 'spotify', 'prime', 'concert'],
  Investment: ['stock', 'stocks', 'mutual fund', 'sip', 'gold', 'crypto'],
};

function guessCategory(description) {
  const lower = description.toLowerCase();
  for (const category of EXPENSE_CATEGORIES) {
    const keywords = CATEGORY_KEYWORDS[category];
    if (keywords?.some((kw) => lower.includes(kw))) {
      return category;
    }
  }
  return 'Other';
}

/**
 * Rule-based parser for free text like "Food 250, Uber 180, Shopping 500".
 * Deliberately not AI-dependent (core tracking must work without the AI provider) —
 * results are always returned for user confirmation before anything is saved.
 */
export function parseQuickExpenseText(text) {
  const segments = text
    .split(/,|\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  const results = [];

  for (const segment of segments) {
    const amountMatch = segment.match(/(\d+(?:\.\d+)?)/);
    if (!amountMatch) {
      results.push({ raw: segment, amount: null, description: segment, category: 'Other', confident: false });
      continue;
    }

    const amount = Number(amountMatch[1]);
    const description = segment.replace(amountMatch[1], '').replace(/[₹$]/g, '').trim() || segment;
    const category = guessCategory(description);

    results.push({
      raw: segment,
      amount,
      description,
      category,
      confident: category !== 'Other',
    });
  }

  return results;
}
