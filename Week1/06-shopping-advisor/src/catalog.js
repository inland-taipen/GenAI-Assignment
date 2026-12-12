// Deterministic store logic: plain JavaScript, no AI.
// Filtering is business logic; recommending/explaining is the model's job.
import { CURRENCY, CATEGORIES } from "./data.js";

const normalize = (s) => String(s).trim().toLowerCase().replace(/\s+/g, " ");

/** "16GB" -> 16, "8 gb" -> 8. Returns null when there is no RAM field (accessories). */
export function parseRamGB(ram) {
  if (typeof ram !== "string") return null;
  const match = ram.match(/^\s*(\d+(?:\.\d+)?)\s*gb\s*$/i);
  return match ? Number(match[1]) : null;
}

/** Store view of a product, with an explicit availability flag. */
function toView(p) {
  return {
    name: p.name,
    category: p.category,
    priceINR: p.price,
    ram: p.ram ?? null,
    stock: p.stock,
    available: p.stock > 0,
  };
}

/**
 * Find products by name. Exact (normalised) match wins; otherwise partial
 * match. Multiple partial matches are reported as ambiguous.
 */
function findByName(products, productName) {
  const wanted = normalize(productName);
  const exact = products.filter((p) => normalize(p.name) === wanted);
  if (exact.length) return exact;
  return products.filter((p) => normalize(p.name).includes(wanted) || wanted.includes(normalize(p.name)));
}

export function searchProduct(products, productName) {
  const matches = findByName(products, productName);
  if (matches.length === 0) {
    return { found: false, query: productName, message: `No product named "${productName}" in our store.` };
  }
  return {
    found: true,
    currency: CURRENCY,
    ambiguous: matches.length > 1,
    products: matches.map(toView),
  };
}

export function checkStock(products, productName) {
  const matches = findByName(products, productName);
  if (matches.length === 0) {
    return { found: false, query: productName, message: `No product named "${productName}" in our store.` };
  }
  return {
    found: true,
    ambiguous: matches.length > 1,
    results: matches.map((p) => ({
      name: p.name,
      stock: p.stock,
      available: p.stock > 0,
      status: p.stock > 0 ? `In stock (${p.stock} units)` : "Out of stock",
    })),
  };
}

/**
 * Filter by category, optional inclusive maxPrice and optional minRamGB.
 * Out-of-stock products ARE returned (with available=false) so the agent can
 * disclose them, but they must not be recommended as purchasable.
 */
export function filterProducts(products, { category, maxPrice, minRamGB }) {
  const cat = normalize(category);
  if (!CATEGORIES.includes(cat)) {
    return { found: false, category: cat, message: `Unknown category "${cat}".`, availableCategories: CATEGORIES };
  }

  const notes = [];
  let results = products.filter((p) => p.category === cat);

  if (maxPrice !== undefined) results = results.filter((p) => p.price <= maxPrice); // inclusive

  if (minRamGB !== undefined) {
    const withoutRam = results.filter((p) => parseRamGB(p.ram) === null);
    if (withoutRam.length) notes.push(`${withoutRam.length} product(s) have no RAM specification and were excluded by the RAM filter.`);
    results = results.filter((p) => {
      const gb = parseRamGB(p.ram);
      return gb !== null && gb >= minRamGB;
    });
  }

  return {
    found: results.length > 0,
    currency: CURRENCY,
    filters: { category: cat, maxPrice: maxPrice ?? null, minRamGB: minRamGB ?? null },
    count: results.length,
    availableCount: results.filter((p) => p.stock > 0).length,
    products: results.sort((a, b) => a.price - b.price).map(toView),
    notes,
  };
}

/** Bonus: combined price of selected products, stock check and budget check. */
export function calculateBundle(products, items, budget) {
  const lines = [];
  const problems = [];

  for (const { productName, quantity } of items) {
    const matches = findByName(products, productName);
    if (matches.length !== 1) {
      problems.push(matches.length === 0 ? `"${productName}" not found` : `"${productName}" is ambiguous`);
      continue;
    }
    const p = matches[0];
    if (p.stock < quantity) problems.push(`${p.name}: requested ${quantity}, only ${p.stock} in stock`);
    lines.push({ name: p.name, unitPriceINR: p.price, quantity, lineTotalINR: p.price * quantity });
  }

  const total = lines.reduce((sum, l) => sum + l.lineTotalINR, 0);
  const result = { currency: CURRENCY, lines, total, allAvailable: problems.length === 0, problems };

  if (budget !== undefined) {
    result.budget = budget;
    result.withinBudget = total <= budget;
    result.difference = budget - total; // positive = left over, negative = over budget
  }
  return result;
}
