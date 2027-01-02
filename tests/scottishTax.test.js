import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateSelfAssessment, calculateSideHustleTax } from "../src/lib/taxCalculations.js";

const assertPounds = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} should be ${expected}`);
const scottishReturn = {
  taxYear: "2025/26", region: "scotland", tradingIncome: 0, tradingExpenses: 0, rentalProfit: 0,
  employmentSalary: 0, taxPaidThroughPaye: null, dividends: 0, loanPlan: "none", paymentsAlreadyMade: 0,
};

test("Scottish Self Assessment uses each year's own bands", () => {
  const profit = { ...scottishReturn, tradingIncome: 30000, tradingExpenses: 4000 };
  const thisYear = calculateSelfAssessment(profit);
  assertPounds(thisYear.incomeTax, 2827 * 0.19 + 10603 * 0.2);
  assertPounds(thisYear.class4NI, 13430 * 0.06);
  assertPounds(calculateSelfAssessment({ ...profit, taxYear: "2026/27" }).incomeTax, 3967 * 0.19 + 9463 * 0.2);
  assertPounds(calculateSelfAssessment({ ...profit, region: "ruk" }).incomeTax, 13430 * 0.2);
});

test("higher Scottish profits go through four bands", () => {
  assertPounds(calculateSelfAssessment({ ...scottishReturn, rentalProfit: 62570 }).incomeTax, 14293.2);
});

test("Scottish dividends are taxed in the UK bands", () => {
  const result = calculateSelfAssessment({ ...scottishReturn, employmentSalary: 45000, dividends: 10000 });
  assertPounds(result.incomeTax, 6913.8 + 4770 * 0.0875 + 4730 * 0.3375);
  // The job has already taken Scottish tax, so only the dividend tax is left.
  assertPounds(result.payeTax, 6913.8);
  assertPounds(result.totalBill, 4770 * 0.0875 + 4730 * 0.3375);
});

test("Scottish income over £100,000 loses the personal allowance", () => {
  // Nothing is tax-free at £130,000: 2,827 + 12,094 + 16,171 + 31,338 + 62,710 + 4,860.
  assertPounds(
    calculateSelfAssessment({ ...scottishReturn, rentalProfit: 130000 }).incomeTax,
    2827 * 0.19 + 12094 * 0.2 + 16171 * 0.21 + 31338 * 0.42 + 62710 * 0.45 + 4860 * 0.48
  );
});

test("Scottish side income", () => {
  const side = (salary, income) => calculateSideHustleTax(salary, income, 1500, "none", false, "scotland");
  assertPounds(side(35000, 8000).incomeTax, 6500 * 0.21);
  assert.equal(side(35000, 8000).taxBand, "Intermediate (21%)");
  assert.equal(side(10000, 3000).taxBand, "Within personal allowance");
  assert.equal(side(16537, 0).taxBand, "Starter (19%)");
  assert.equal(side(60000, 8000).taxBand, "Higher (42%)");
  assert.equal(side(130000, 8000).taxBand, "Top (48%)");
});
