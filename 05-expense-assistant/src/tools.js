import { tool } from "langchain";
import * as z from "zod";
import { expenses, monthlyBudget } from "./data.js";
import {
  getTotalExpenses,
  getCategoryExpenses,
  getExpenseBreakdown,
  getBudgetStatus,
  addExpense,
} from "./expenses.js";

const log = (name, args) => console.log(`[tool executed] ${name}`, JSON.stringify(args));

export const getTotalExpensesTool = tool(
  async () => {
    log("get_total_expenses", {});
    return JSON.stringify(getTotalExpenses(expenses));
  },
  {
    name: "get_total_expenses",
    description: "Get the total amount spent this month (INR) across all categories.",
    schema: z.object({}),
  }
);

export const getCategoryExpensesTool = tool(
  async ({ category }) => {
    log("get_category_expenses", { category });
    return JSON.stringify(getCategoryExpenses(expenses, category));
  },
  {
    name: "get_category_expenses",
    description:
      "Get the total spent (INR) in ONE spending category, e.g. food, travel, shopping, " +
      "entertainment, utilities. Returns found=false if nothing is recorded in that category.",
    schema: z.object({
      category: z.string().min(1).describe("Spending category name, e.g. 'food'"),
    }),
  }
);

export const getExpenseBreakdownTool = tool(
  async () => {
    log("get_expense_breakdown", {});
    return JSON.stringify(getExpenseBreakdown(expenses));
  },
  {
    name: "get_expense_breakdown",
    description:
      "Get spending grouped by category (INR), sorted highest first, with each category's " +
      "share of total and the highest category. Use for 'where do I spend most' and for " +
      "grounding saving suggestions.",
    schema: z.object({}),
  }
);

export const getBudgetStatusTool = tool(
  async ({ proposedAmount }) => {
    log("get_budget_status", { proposedAmount });
    return JSON.stringify(getBudgetStatus(expenses, monthlyBudget, proposedAmount));
  },
  {
    name: "get_budget_status",
    description:
      "Get the monthly budget, total spent and remaining balance (INR). Pass proposedAmount " +
      "when the user asks whether they can afford an extra purchase; the result then includes " +
      "remainingAfterProposed, fitsInBudget and exceedsBudgetBy.",
    schema: z.object({
      proposedAmount: z
        .number()
        .positive()
        .finite()
        .optional()
        .describe("Optional extra amount in INR the user is considering spending"),
    }),
  }
);

/**
 * Bonus: add_expense. Authorization is enforced HERE in application logic,
 * not by model instructions. The server passes allowExpenseChanges through
 * the run config only when the client explicitly sent authorizeExpenseChanges: true.
 */
export const addExpenseTool = tool(
  async ({ category, amount }, config) => {
    const authorized = config?.configurable?.allowExpenseChanges === true;
    log("add_expense", { category, amount, authorized });

    if (!authorized) {
      return JSON.stringify({
        added: false,
        reason:
          "Not authorized. No data was changed. The user must resend the request with " +
          '"authorizeExpenseChanges": true to allow adding expenses.',
      });
    }

    const expense = addExpense(expenses, { category, amount });
    return JSON.stringify({
      added: true,
      expense,
      note: "Stored in memory only; it will be lost when the server restarts.",
    });
  },
  {
    name: "add_expense",
    description:
      "Record a NEW expense. Only use when the user explicitly asks to add/record an expense " +
      "with a category and amount. Never use it for hypothetical questions.",
    schema: z.object({
      category: z.string().min(1).describe("Spending category, e.g. 'food'"),
      amount: z.number().positive().finite().describe("Amount in INR, must be positive"),
    }),
  }
);

export const allTools = [
  getTotalExpensesTool,
  getCategoryExpensesTool,
  getExpenseBreakdownTool,
  getBudgetStatusTool,
  addExpenseTool,
];
