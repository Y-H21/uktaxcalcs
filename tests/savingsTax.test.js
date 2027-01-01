import test from "node:test";
import assert from "node:assert/strict";
import { calculateSavingsTax, compareSavingsTax } from "../src/lib/taxCalculations.js";

const assertPounds = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 0.01, `expected £${expected}, got £${actual}`);
const compare = (otherIncome, interest, rateChoice = "announced") => compareSavingsTax({ otherIncome, interest, rateChoice });

// Both examples are on https://www.gov.uk/apply-tax-free-interest-on-savings
test("savings tax: matches GOV.UK's examples", () => {
  const starter = calculateSavingsTax(16000, 200);
  assertPounds(starter.coveredByStartingRate, 200);
  assertPounds(starter.tax, 0);
  assertPounds(calculateSavingsTax(16000, 5000).coveredByStartingRate, 1570);
  assertPounds(calculateSavingsTax(30000, 1300).tax, 60);
});

// HMRC's paper: at 4%, a basic rate taxpayer with full allowances needs over £150,000 before paying tax.
test("savings tax: £6,000 is tax-free on top of the personal allowance", () => {
  assertPounds(calculateSavingsTax(12570, 150000 * 0.04).tax, 0);
  assertPounds(calculateSavingsTax(12570, 6100).tax, 20);
  assertPounds(calculateSavingsTax(0, 18570).tax, 0);
});

test("savings tax: each rate goes up as planned", () => {
  const basic = compare(35000, 2400);
  assertPounds(basic.now.tax, 280);
  assertPounds(basic.from2027.tax, 336);
  assertPounds(compare(35000, 2400, "enacted").from2027.tax, 308);
  const higher = compare(60000, 2500);
  assertPounds(higher.now.tax, 800);
  assertPounds(higher.from2027.tax, 880);
  const additional = compare(150000, 1000);
  assertPounds(additional.now.tax, 450);
  assertPounds(additional.from2027.tax, 490);
  assertPounds(compare(35000, 0).extraTax, 0);
});

test("savings tax: interest counts towards the band that sets the allowance", () => {
  assertPounds(calculateSavingsTax(49270, 1000).tax, 0);
  const justOver = calculateSavingsTax(49270, 1001);
  assertPounds(justOver.savingsAllowance, 500);
  assertPounds(justOver.tax, 500 * 0.2 + 1 * 0.4);
  assert.equal(calculateSavingsTax(125000, 200).savingsAllowance, 0);
});

test("savings tax: over £100,000 it also reduces the personal allowance", () => {
  const result = calculateSavingsTax(100000, 2000);
  assertPounds(result.extraTaxOnOtherIncome, 1000 * 0.4);
  assertPounds(result.taxOnInterest, 1500 * 0.4);
  assertPounds(compare(100000, 2000).extraTax, 1500 * 0.04);
});
