// Step 3: test the business functions against the reference table, no AI.
// Run: npm run test:logic  (needs no API key)
import assert from "node:assert/strict";
import { expenses, monthlyBudget } from "./data.js";
import {
  getTotalExpenses,
  getCategoryExpenses,
  getExpenseBreakdown,
  getBudgetStatus,
  addExpense,
} from "./expenses.js";

const snapshot = JSON.stringify(expenses);

assert.equal(getTotalExpenses(expenses).total, 13500);
assert.equal(getCategoryExpenses(expenses, "food").total, 2200);
assert.equal(getCategoryExpenses(expenses, "  FOOD ").total, 2200);
assert.equal(getCategoryExpenses(expenses, "rent").found, false);

const b = getExpenseBreakdown(expenses);
const byCat = Object.fromEntries(b.breakdown.map((x) => [x.category, x.amount]));
assert.deepEqual(byCat, { food: 2200, travel: 1800, shopping: 5500, entertainment: 2200, utilities: 1800 });
assert.deepEqual(b.highestCategories, ["shopping"]);

const s = getBudgetStatus(expenses, monthlyBudget);
assert.equal(s.remaining, 6500);
const s8k = getBudgetStatus(expenses, monthlyBudget, 8000);
assert.equal(s8k.fitsInBudget, false);
assert.equal(s8k.exceedsBudgetBy, 1500);

// Edge cases: empty data and an exceeded budget.
assert.equal(getTotalExpenses([]).total, 0);
assert.deepEqual(getExpenseBreakdown([]).breakdown, []);
assert.equal(getBudgetStatus([{ id: 1, category: "x", amount: 25000 }], monthlyBudget).overBudget, true);

// Read-only functions must not mutate the starter data.
assert.equal(JSON.stringify(expenses), snapshot);

// Bonus add_expense validation (on a copy).
const copy = structuredClone(expenses);
assert.throws(() => addExpense(copy, { category: "food", amount: -5 }));
assert.throws(() => addExpense(copy, { category: "food", amount: Infinity }));
assert.equal(addExpense(copy, { category: "Food", amount: 100 }).id, 11);
console.log("business logic: all checks passed");

// Tools: Zod rejects bad input; add_expense refuses without authorization.
const { getCategoryExpensesTool, addExpenseTool, getBudgetStatusTool } = await import("./tools.js");
await assert.rejects(() => getCategoryExpensesTool.invoke({ category: 42 }));
await assert.rejects(() => getBudgetStatusTool.invoke({ proposedAmount: -1 }));
const refused = JSON.parse(await addExpenseTool.invoke({ category: "food", amount: 100 }));
assert.equal(refused.added, false);
assert.equal(expenses.length, 10);
const added = JSON.parse(
  await addExpenseTool.invoke({ category: "food", amount: 100 }, { configurable: { allowExpenseChanges: true } })
);
assert.equal(added.added, true);
assert.equal(expenses.length, 11);
console.log("tools: all checks passed (validation + authorization)");
