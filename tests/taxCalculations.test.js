import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateClass4NI,
  calculateContractorPay,
  calculateCorporationTax,
  calculateEmployeeNI,
  calculateIncomeTax,
  calculateMortgage,
  calculateSalaryAndDividendTax,
  calculateSideHustleTax,
  calculateStampDuty,
  calculateStudentLoan,
} from "../src/lib/taxCalculations.js";

const assertPounds = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 0.01, `expected £${expected}, got £${actual}`);

test("stamp duty: standard buyer", () => {
  assertPounds(calculateStampDuty(125000, "residential"), 0);
  assertPounds(calculateStampDuty(295000, "residential"), 4750); // GOV.UK worked example
  assertPounds(calculateStampDuty(350000, "residential"), 7500);
  assertPounds(calculateStampDuty(2000000, "residential"), 153750);
});

test("stamp duty: first-time buyer relief stops above £500,000", () => {
  assertPounds(calculateStampDuty(300000, "ftb"), 0);
  assertPounds(calculateStampDuty(450000, "ftb"), 7500);
  assertPounds(calculateStampDuty(500000, "ftb"), 10000);
  assertPounds(calculateStampDuty(500001, "ftb"), 15000.05);
});

test("stamp duty: additional property", () => {
  assertPounds(calculateStampDuty(300000, "additional"), 20000);
  assertPounds(calculateStampDuty(39999, "additional"), 0);
});

test("income tax, including the lost personal allowance over £100,000", () => {
  assertPounds(calculateIncomeTax(12570), 0);
  assertPounds(calculateIncomeTax(50270), 7540);
  assertPounds(calculateIncomeTax(100000), 27432);
  assertPounds(calculateIncomeTax(125140), 42516);
  assertPounds(calculateIncomeTax(150000), 53703);
});

test("National Insurance and student loans", () => {
  assertPounds(calculateEmployeeNI(50270), 3016);
  assertPounds(calculateEmployeeNI(60000), 3210.6);
  assertPounds(calculateClass4NI(50270), 2262);
  assertPounds(calculateStudentLoan(39385, "plan2"), 900);
  assertPounds(calculateStudentLoan(39385, "none"), 0);
});

test("corporation tax with marginal relief", () => {
  assertPounds(calculateCorporationTax(50000), 9500);
  assertPounds(calculateCorporationTax(100000), 22750);
  assertPounds(calculateCorporationTax(250000), 62500);
  assertPounds(calculateCorporationTax(300000), 75000);
});

test("dividend tax", () => {
  assertPounds(calculateSalaryAndDividendTax(12570, 500).dividendTax, 0);
  assertPounds(calculateSalaryAndDividendTax(12570, 37700).dividendTax, 3999);
  assertPounds(calculateSalaryAndDividendTax(12570, 47700).dividendTax, 7574);
});

test("contractor outside IR35, £500 a day", () => {
  const result = calculateContractorPay({
    dayRate: 500, daysPerWeek: 5, weeksPerYear: 46,
    ir35Status: "outside", loanPlan: "none", monthlyExpenses: 200,
  });
  // 115,000 - 2,400 expenses - 12,570 salary - 1,135.50 employer NI = 98,894.50 profit
  assertPounds(result.employerNI, 1135.5);
  assertPounds(result.corporationTax, 98894.5 * 0.25 - (250000 - 98894.5) * 0.015);
  assertPounds(result.netAnnual, 71159.82);
});

test("contractor with very little income never goes negative", () => {
  const result = calculateContractorPay({
    dayRate: 10, daysPerWeek: 1, weeksPerYear: 10,
    ir35Status: "outside", loanPlan: "none", monthlyExpenses: 200,
  });
  assert.equal(result.netAnnual, 0);
});

test("side hustle", () => {
  const basicRate = calculateSideHustleTax(35000, 8000, 1500);
  assertPounds(basicRate.totalTax, 1300);
  assertPounds(basicRate.takeHome, 5200);

  // No Class 2 charge: 20,000 profit, no job
  assertPounds(calculateSideHustleTax(0, 21000, 0).totalTax, 7430 * 0.2 + 7430 * 0.06);

  // Going over £100,000 also costs some personal allowance (60% effective rate)
  assertPounds(calculateSideHustleTax(100000, 11000, 0).incomeTax, 6000);

  assert.equal(calculateSideHustleTax(35000, 1000, 0).needsTaxReturn, false);
  assert.equal(calculateSideHustleTax(35000, 1001, 0).needsTaxReturn, true);
});

test("mortgage repayments", () => {
  assert.equal(Math.round(calculateMortgage(200000, 4.5, 25).monthly), 1112);
  assertPounds(calculateMortgage(120000, 0, 10).monthly, 1000);
});
