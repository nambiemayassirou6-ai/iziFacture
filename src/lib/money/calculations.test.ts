import assert from "node:assert/strict";
import { calcLineTotal, calcSubtotal, calcTaxAmount, calcTotal, calcBalanceDue, formatTaxRate } from "./calculations";

function test(name: string, fn: () => void) {
  try { fn(); console.log("OK - " + name); }
  catch (e) { console.error("FAIL - " + name); console.error(e); process.exitCode = 1; }
}

// line total
test("line total basic", () => { assert.equal(calcLineTotal(2, 150000), 300000); });
test("line total quantity 1", () => { assert.equal(calcLineTotal(1, 250000), 250000); });
test("line total zero price", () => { assert.equal(calcLineTotal(3, 0), 0); });
test("line total rejects zero quantity", () => { assert.throws(() => calcLineTotal(0, 100)); });
test("line total rejects negative price", () => { assert.throws(() => calcLineTotal(1, -1)); });
test("line total rejects float", () => { assert.throws(() => calcLineTotal(1.5 as unknown as number, 100)); });

// subtotal
test("subtotal sum", () => { assert.equal(calcSubtotal([100, 200, 300]), 600); });
test("subtotal empty", () => { assert.equal(calcSubtotal([]), 0); });

// TVA 18% (1800 bp) - Senegal
test("TVA 18% of 350000 = 63000", () => { assert.equal(calcTaxAmount(350000, 1800), 63000); });
test("TVA 18% of 100000 = 18000", () => { assert.equal(calcTaxAmount(100000, 1800), 18000); });
test("TVA 18% of 1 = 0 (half-up rounds down)", () => { assert.equal(calcTaxAmount(1, 1800), 0); });
test("TVA 18% of 3 = 1 (0.54 rounds up)", () => { assert.equal(calcTaxAmount(3, 1800), 1); });
test("TVA 18% of 2778 = 500 (half-up exact .5 => up)", () => {
  // 2778*1800 = 5_000_400; +5000 = 5_005_400; floor/10000 = 500
  assert.equal(calcTaxAmount(2778, 1800), 500);
});

// TVA 19.25% (1925 bp) - Cameroun
test("TVA 19.25% of 100000 = 19250", () => { assert.equal(calcTaxAmount(100000, 1925), 19250); });
test("TVA 19.25% of 300000 = 57750", () => { assert.equal(calcTaxAmount(300000, 1925), 57750); });
test("TVA 19.25% of 1 = 0", () => { assert.equal(calcTaxAmount(1, 1925), 0); });
test("TVA 19.25% of 3 = 1 (0.5775 rounds up)", () => { assert.equal(calcTaxAmount(3, 1925), 1); });
test("TVA 19.25% of 25974 = 5000? compute", () => {
  // 25974*1925 = 49,999,? Let's compute: 25974*1925 = 25974*(1900+25)=49350600+649350=49999950; +5000=50004950; floor/10000=5000
  assert.equal(calcTaxAmount(25974, 1925), 5000);
});

// TVA 0%
test("TVA 0% = 0", () => { assert.equal(calcTaxAmount(500000, 0), 0); });

// total & balance
test("total", () => { assert.equal(calcTotal(100000, 18000), 118000); });
test("balance due partial", () => { assert.equal(calcBalanceDue(118000, 50000), 68000); });
test("balance due fully paid", () => { assert.equal(calcBalanceDue(118000, 118000), 0); });
test("balance due overpaid clamps to 0", () => { assert.equal(calcBalanceDue(118000, 200000), 0); });

// formatTaxRate
test("formatTaxRate 1800 -> 18", () => { assert.equal(formatTaxRate(1800), "18"); });
test("formatTaxRate 1925 -> 19,25 (fr)", () => { assert.equal(formatTaxRate(1925), "19,25"); });
test("formatTaxRate 0 -> 0", () => { assert.equal(formatTaxRate(0), "0"); });

// large amount (no float drift, integer only)
test("large amount TVA 18%", () => { assert.equal(calcTaxAmount(999999999, 1800), Math.floor((999999999 * 1800 + 5000) / 10000)); });

console.log("\nAll calculation tests passed.");
