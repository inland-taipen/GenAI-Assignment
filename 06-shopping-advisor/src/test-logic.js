// Step 3: verify the business rules directly, no AI.
// Run: npm run test:logic  (needs no API key)
import assert from "node:assert/strict";
import { products } from "./data.js";
import { parseRamGB, searchProduct, checkStock, filterProducts, calculateBundle } from "./catalog.js";

assert.equal(parseRamGB("16GB"), 16);
assert.equal(parseRamGB(" 8 gb "), 8);
assert.equal(parseRamGB(undefined), null);

// Existing / unknown product
assert.equal(searchProduct(products, "macbook air").products[0].priceINR, 90000);
assert.equal(searchProduct(products, "iPhone").found, false);
assert.equal(searchProduct(products, "Vivobook").products[0].name, "ASUS Vivobook");

// Zero stock
const dell = checkStock(products, "Dell Inspiron").results[0];
assert.equal(dell.available, false);

// Price equal to budget is included (inclusive maxPrice)
const under60 = filterProducts(products, { category: "laptop", maxPrice: 60000 });
assert.deepEqual(under60.products.map((p) => p.name), ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]);

// 16GB within 60000: ASUS (available) + Dell (out of stock, flagged)
const req = filterProducts(products, { category: "Laptop", maxPrice: 60000, minRamGB: 16 });
assert.deepEqual(req.products.map((p) => [p.name, p.available]), [["ASUS Vivobook", true], ["Dell Inspiron", false]]);
assert.equal(req.availableCount, 1);

// Unavailable RAM requirement, accessories without RAM, unknown category
assert.equal(filterProducts(products, { category: "laptop", minRamGB: 64 }).count, 0);
assert.equal(filterProducts(products, { category: "accessories", minRamGB: 8 }).count, 0);
assert.equal(filterProducts(products, { category: "phones" }).found, false);

// Bonus bundle
const bundle = calculateBundle(products, [
  { productName: "ASUS Vivobook", quantity: 1 },
  { productName: "Logitech Mouse", quantity: 1 },
], 60000);
assert.equal(bundle.total, 56500);
assert.equal(bundle.withinBudget, true);
assert.equal(calculateBundle(products, [{ productName: "Dell Inspiron", quantity: 1 }]).allAvailable, false);
console.log("business logic: all checks passed");

// Tools: Zod validation of optional fields
const { filterProductsTool, searchProductTool } = await import("./tools.js");
const ok = JSON.parse(await filterProductsTool.invoke({ category: "laptop", maxPrice: 60000 }));
assert.equal(ok.count, 3);
await assert.rejects(() => filterProductsTool.invoke({ category: "laptop", maxPrice: -1 }));
await assert.rejects(() => filterProductsTool.invoke({ category: "laptop", minRamGB: "16GB" }));
await assert.rejects(() => searchProductTool.invoke({}));
console.log("tools: all checks passed");
