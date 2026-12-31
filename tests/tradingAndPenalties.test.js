import test from "node:test";
import assert from "node:assert/strict";
import { calculateLatePenalties, compareTradingAllowances } from "../src/lib/taxCalculations.js";

const assertPounds = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 0.01, `expected £${expected}, got £${actual}`);

const seller = { otherIncome: 30000, tradingIncome: 5000, expenses: 0, region: "ruk" };

test("trading allowance: £2,000 less is taxed, at your own rate", () => {
  const basicRate = compareTradingAllowances(seller);
  assertPounds(basicRate.now.tax, 800);
  assertPounds(basicRate.from2027.tax, 400);
  assertPounds(basicRate.saving, 400);
  assertPounds(compareTradingAllowances({ ...seller, otherIncome: 60000 }).saving, 800);
  assertPounds(compareTradingAllowances({ ...seller, region: "scotland" }).saving, 2000 * 0.21);
});

test("trading allowance: costs are used instead when they're higher", () => {
  // £1,500 of costs beats £1,000 today, but not £3,000
  const someCosts = compareTradingAllowances({ ...seller, expenses: 1500 });
  assertPounds(someCosts.now.taxableProfit, 3500);
  assertPounds(someCosts.from2027.taxableProfit, 2000);
  assertPounds(someCosts.saving, 300);
  assertPounds(compareTradingAllowances({ ...seller, expenses: 3000 }).saving, 0);
  assertPounds(compareTradingAllowances({ ...seller, expenses: 9000 }).from2027.tax, 0);
});

test("trading allowance: the reporting limit is based on income before costs", () => {
  const reports = (tradingIncome) => compareTradingAllowances({ ...seller, tradingIncome });
  assert.equal(reports(1000).now.hasToReport, false);
  assert.equal(reports(1001).now.hasToReport, true);
  assert.equal(reports(3000).from2027.hasToReport, false);
  assertPounds(reports(3000).from2027.tax, 0);
  assert.equal(reports(3001).from2027.hasToReport, true);
  assertPounds(reports(0).saving, 0);
});

test("trading allowance: includes Class 4 when it's the only income", () => {
  assertPounds(compareTradingAllowances({ ...seller, otherIncome: 0, tradingIncome: 20000 }).saving, 2000 * 0.26);
});

const onTime = { taxDue: 10000, taxPaidLate: 10000, dateSent: "2027-01-31", datePaid: "2027-01-31" };

test("late return: nothing extra on the deadline day", () => {
  assertPounds(calculateLatePenalties(onTime).total, 0);
  assertPounds(calculateLatePenalties({ ...onTime, dateSent: "2026-11-01", datePaid: "2026-11-01" }).total, 0);
});

// Dates follow HMRC's example in CH62140: £100 on 1 February, daily from 1 May for 90 days, 5% on 1 August.
test("late return: each sending penalty starts on the right day", () => {
  const sent = (dateSent) => calculateLatePenalties({ ...onTime, dateSent }).sendingPenalties;
  assertPounds(sent("2027-02-01"), 100);
  assertPounds(sent("2027-04-30"), 100);
  assertPounds(sent("2027-05-01"), 110);
  assertPounds(sent("2027-07-29"), 1000);
  assertPounds(sent("2027-07-31"), 1000);
  assertPounds(sent("2027-08-01"), 1500);
  assertPounds(sent("2028-01-31"), 1500);
  assertPounds(sent("2028-02-01"), 2000);
});

test("late return: the 6 and 12 month penalties are at least £300 each", () => {
  const noTax = { taxDue: 0, taxPaidLate: 0, datePaid: "2027-01-31" };
  assertPounds(calculateLatePenalties({ ...noTax, dateSent: "2027-08-01" }).total, 1300);
  assertPounds(calculateLatePenalties({ ...noTax, dateSent: "2028-02-01" }).total, 1600);
});

// CH155100: the penalty date is 31 days after the due date, then 5 and 11 months after that.
test("late payment: 5% penalties and interest", () => {
  const paid = (datePaid) => calculateLatePenalties({ ...onTime, datePaid });
  assertPounds(paid("2027-03-02").payingPenalties, 0);
  assertPounds(paid("2027-03-03").payingPenalties, 500);
  assertPounds(paid("2027-08-02").payingPenalties, 500);
  assertPounds(paid("2027-08-03").payingPenalties, 1000);
  assertPounds(paid("2028-02-03").payingPenalties, 1500);
  assertPounds(paid("2028-01-31").interest, 800); // a full year at 8%
  assertPounds(paid("2027-02-01").interest, 800 / 365);
});

test("late payment: only counts the tax that's still unpaid", () => {
  const result = calculateLatePenalties({ ...onTime, taxPaidLate: 4000, dateSent: "2027-08-01", datePaid: "2027-03-03" });
  assertPounds(result.payingPenalties, 200);
  assertPounds(result.furtherPenalties, 500); // 5% of all the tax due, paid or not
});
