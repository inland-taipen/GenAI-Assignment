// Deterministic business logic: plain JavaScript, no AI.
// Same data in -> same numbers out. The LLM never does this arithmetic.
// Read-only functions never mutate the expense array.
import { CURRENCY } from "./data.js";

const normalize = (s) => String(s).trim().toLowerCase();

export function getTotalExpenses(expenses) {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  return { currency: CURRENCY, total, numberOfExpenses: expenses.length };
}

export function getCategoryExpenses(expenses, category) {
  const wanted = normalize(category);
  const items = expenses.filter((e) => e.category === wanted);

  if (items.length === 0) {
    const known = [...new Set(expenses.map((e) => e.category))];
    return {
      found: false,
      category: wanted,
      message: `No expenses recorded in category "${wanted}".`,
      recordedCategories: known,
    };
  }

  return {
    found: true,
    currency: CURRENCY,
    category: wanted,
    total: items.reduce((sum, e) => sum + e.amount, 0),
    numberOfExpenses: items.length,
  };
}

/** Groups by category, ACCUMULATING amounts (not counting records). */
export function getExpenseBreakdown(expenses) {
  const totals = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + e.amount;
    return acc;
  }, {});

  const total = Object.values(totals).reduce((a, b) => a + b, 0);
  const breakdown = Object.entries(totals)
    .map(([category, amount]) => ({
      category,
      amount,
      percentOfTotal: total ? Math.round((amount / total) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.amount - a.amount || a.category.localeCompare(b.category));

  // Report ALL categories tied for highest, not just the first one.
  const highestAmount = breakdown[0]?.amount ?? 0;
  const highestCategories = breakdown.filter((b) => b.amount === highestAmount).map((b) => b.category);

  return { currency: CURRENCY, total, breakdown, highestCategories, highestAmount };
}

/**
 * Budget status. Optional proposedAmount answers "Can I spend X more?"
 * with exact JavaScript arithmetic.
 */
export function getBudgetStatus(expenses, budget, proposedAmount) {
  const { total } = getTotalExpenses(expenses);
  const remaining = budget - total;
  const status = {
    currency: CURRENCY,
    monthlyBudget: budget,
    totalSpent: total,
    remaining,
    percentUsed: Math.round((total / budget) * 1000) / 10,
    overBudget: remaining < 0,
  };

  if (proposedAmount !== undefined) {
    const remainingAfter = remaining - proposedAmount;
    status.proposedAmount = proposedAmount;
    status.remainingAfterProposed = remainingAfter;
    status.fitsInBudget = remainingAfter >= 0;
    status.exceedsBudgetBy = remainingAfter < 0 ? -remainingAfter : 0;
  }

  return status;
}

/** Bonus: adds an expense (mutates the in-memory array). */
export function addExpense(expenses, { category, amount }) {
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("amount must be a positive finite number");
  const cat = normalize(category);
  if (!cat) throw new Error("category must be a non-empty string");

  const id = expenses.reduce((max, e) => Math.max(max, e.id), 0) + 1;
  const expense = { id, category: cat, amount };
  expenses.push(expense);
  return expense;
}
