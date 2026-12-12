import { tool } from "langchain";
import * as z from "zod";
import { TavilySearch } from "@langchain/tavily";
import { products, CATEGORIES } from "./data.js";
import { searchProduct, filterProducts, checkStock, calculateBundle } from "./catalog.js";

const log = (name, args) => console.log(`[tool executed] ${name}`, JSON.stringify(args));

// Shared Zod building blocks: non-negative finite budget, meaningful RAM.
const budgetSchema = z.number().finite().nonnegative();
const ramSchema = z.number().finite().positive().max(1024);

export const searchProductTool = tool(
  async ({ productName }) => {
    log("search_product", { productName });
    return JSON.stringify(searchProduct(products, productName));
  },
  {
    name: "search_product",
    description:
      "Look up a SPECIFIC product in OUR STORE by name. Returns store price (INR), RAM, stock " +
      "and availability. Use for 'price of X' or details about a named product.",
    schema: z.object({
      productName: z.string().min(1).describe("Product name, e.g. 'MacBook Air'"),
    }),
  }
);

export const filterProductsTool = tool(
  async (args) => {
    log("filter_products", args);
    return JSON.stringify(filterProducts(products, args));
  },
  {
    name: "filter_products",
    description:
      `Find products in OUR STORE by category (${CATEGORIES.join(", ")}), with an optional ` +
      "maximum price (inclusive, INR) and optional minimum RAM in GB. Results include stock and " +
      "available=false for out-of-stock items. Use for budget/requirement-based recommendations.",
    schema: z.object({
      category: z.string().min(1).describe(`Product category: ${CATEGORIES.join(" or ")}`),
      maxPrice: budgetSchema.optional().describe("Maximum price in INR, inclusive"),
      minRamGB: ramSchema.optional().describe("Minimum RAM in GB, e.g. 16"),
    }),
  }
);

export const checkStockTool = tool(
  async ({ productName }) => {
    log("check_stock", { productName });
    return JSON.stringify(checkStock(products, productName));
  },
  {
    name: "check_stock",
    description: "Check whether a named product is currently available in OUR STORE and how many units are in stock.",
    schema: z.object({
      productName: z.string().min(1).describe("Product name, e.g. 'Dell Inspiron'"),
    }),
  }
);

// Bonus: exact combined price in JavaScript, never LLM arithmetic.
export const calculateBundleTool = tool(
  async ({ items, budget }) => {
    log("calculate_bundle", { items, budget });
    return JSON.stringify(calculateBundle(products, items, budget));
  },
  {
    name: "calculate_bundle",
    description:
      "Calculate the exact combined store price of several selected products (with quantities), " +
      "check stock for each, and optionally check the total against a budget (INR). Use for " +
      "bundles like 'laptop and accessories within X'.",
    schema: z.object({
      items: z
        .array(
          z.object({
            productName: z.string().min(1),
            quantity: z.number().int().positive().max(100).default(1),
          })
        )
        .min(1)
        .max(20),
      budget: budgetSchema.optional().describe("Optional total budget in INR"),
    }),
  }
);

// External research only. It CANNOT tell us our own stock or price.
export function createSearchTool(tavilyApiKey) {
  return new TavilySearch({ tavilyApiKey, maxResults: 5, topic: "general", searchDepth: "basic" });
}

export const storeTools = [searchProductTool, filterProductsTool, checkStockTool, calculateBundleTool];
