import test from "node:test";
import assert from "node:assert/strict";
import { formatTypedAmount, readAmount } from "../src/lib/amounts.js";
import {
  calculateCapitalGainsTax,
  calculateClass4Saving,
  calculateContractorPay,
  calculateDividendTax,
  calculateIncomeTax,
  calculateLoanPayoff,
  calculateSecondJob,
  calculateSelfAssessment,
  calculateSideHustleTax,
  calculateUmbrellaGrossPay,
} from "../src/lib/taxCalculations.js";

const assertPounds = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 0.01, `expected £${expected}, got £${actual}`);

test("typed amounts keep pence instead of turning them into pounds", () => {
  assert.equal(formatTypedAmount("35000.50"), "35,000.50");
  assert.equal(readAmount(formatTypedAmount("35000.50")), 35000.5);
  assert.equal(formatTypedAmount("£1,234"), "1,234");
  assert.equal(formatTypedAmount("35000."), "35,000."); // half-way through typing
  assert.equal(formatTypedAmount("1.2.345"), "1.23");
  assert.equal(formatTypedAmount(".5"), "0.5");
  assert.equal(formatTypedAmount(""), "");
  assert.equal(readAmount(""), 0);
});

test("typing one key at a time gives the same answer as pasting", () => {
  let shown = "";
  for (const key of "35000.50") shown = formatTypedAmount(shown + key);
  assert.equal(readAmount(shown), 35000.5);
});

test("umbrella pay: fee, employer NI and levy come out of the day rate first", () => {
  const contract = {
    dayRate: 500, daysPerWeek: 5, weeksPerYear: 46, ir35Status: "inside", loanPlan: "none", monthlyExpenses: 0,
  };
  // (115,000 - 1,150 + 750) / 1.155 = 99,220.78 gross
  const umbrella = calculateContractorPay({ ...contract, isUmbrella: true, weeklyUmbrellaFee: 25 });
  assertPounds(umbrella.grossPay, 114600 / 1.155);
  assertPounds(umbrella.umbrellaFee + umbrella.employerNI + umbrella.apprenticeshipLevy + umbrella.grossPay, 115000);
  // On payroll the same rate is already the gross pay
  const payroll = calculateContractorPay(contract);
  assertPounds(payroll.netAnnual, 115000 - calculateIncomeTax(115000) - 3016 - (115000 - 50270) * 0.02);
  assert.ok(umbrella.netAnnual < payroll.netAnnual);
});

test("umbrella pay: low income and a fee bigger than the income", () => {
  assertPounds(calculateUmbrellaGrossPay(1005, 0), 1000); // under the employer NI limit, levy only
  assertPounds(calculateUmbrellaGrossPay(100, 500), 0);
  // No jump where employer NI starts
  assertPounds(calculateUmbrellaGrossPay(5025, 0), 5000);
});

test("yearly limit on Class 4 for people with a job too", () => {
  // Job already fills the main band, so profit is charged at 2% not 6%: 17,430 x 4%
  assertPounds(calculateClass4Saving(30000, 50270), 17430 * 0.04);
  assertPounds(calculateClass4Saving(30000, 0), 0); // no job
  assertPounds(calculateClass4Saving(6500, 60000), 0); // no Class 4 to begin with
  // 2,262 - 1,794.40 = 467.60 left at 6%, more than the 445.80 charged, so nothing to claim
  assertPounds(calculateClass4Saving(20000, 35000), 0);
  // 2,262 - 2,194.40 = 67.60 left at 6% covers 1,126.67 of the 7,430 profit in the band
  assertPounds(calculateClass4Saving(20000, 40000), (7430 - 67.6 / 0.06) * 0.04);
  assertPounds(calculateSideHustleTax(50270, 31000, 0).class4Saving, 17430 * 0.04);
});

test("dividend tax by band, both years", () => {
  // Salary uses the allowance, 9,500 taxed at the basic rate
  const thisYear = calculateDividendTax({ otherIncome: 35000, dividends: 10000, taxYear: "2026/27" });
  assertPounds(thisYear.totalTax, 9500 * 0.1075);
  assertPounds(calculateDividendTax({ otherIncome: 35000, dividends: 10000, taxYear: "2025/26" }).totalTax, 9500 * 0.0875);
  // 5,270 of band left after a 45,000 salary, 500 of it covered by the allowance
  const twoBands = calculateDividendTax({ otherIncome: 45000, dividends: 10000, taxYear: "2026/27" });
  assertPounds(twoBands.atBasicRate, 4770);
  assertPounds(twoBands.atHigherRate, 4730);
  assertPounds(twoBands.totalTax, 4770 * 0.1075 + 4730 * 0.3575);
});

test("dividend tax: no other income, no dividends, and over £100,000", () => {
  assertPounds(calculateDividendTax({ otherIncome: 0, dividends: 13070, taxYear: "2026/27" }).totalTax, 0);
  assertPounds(calculateDividendTax({ otherIncome: 0, dividends: 0, taxYear: "2026/27" }).totalTax, 0);
  // 10,000 of dividends removes 5,000 of allowance, taxed at 40%
  const losesAllowance = calculateDividendTax({ otherIncome: 100000, dividends: 10000, taxYear: "2026/27" });
  assertPounds(losesAllowance.extraTaxOnOtherIncome, 2000);
  assertPounds(losesAllowance.totalTax, 2000 + 9500 * 0.3575);
});

test("dividend parts always add up to the dividends", () => {
  for (const otherIncome of [0, 9000, 12570, 50000, 50270, 99000, 125140, 200000]) {
    for (const dividends of [0, 400, 5000, 60000, 150000]) {
      const result = calculateDividendTax({ otherIncome, dividends, taxYear: "2026/27" });
      const parts = result.coveredByPersonalAllowance + result.coveredByDividendAllowance
        + result.atBasicRate + result.atHigherRate + result.atAdditionalRate;
      assertPounds(parts, dividends);
      const { rates } = result;
      assertPounds(result.dividendTax,
        result.atBasicRate * rates.basicRate + result.atHigherRate * rates.higherRate + result.atAdditionalRate * rates.additionalRate);
    }
  }
});

test("capital gains tax matches the GOV.UK worked example", () => {
  // 20,000 taxable income and a 52,600 gain: 17,700 at 18% and 31,900 at 24%
  const result = calculateCapitalGainsTax({ salePrice: 52600, purchasePrice: 0, costs: 0, losses: 0, otherIncome: 32570 });
  assertPounds(result.atBasicRate, 17700);
  assertPounds(result.atHigherRate, 31900);
  assertPounds(result.tax, 17700 * 0.18 + 31900 * 0.24);
});

test("capital gains tax: allowance, losses and higher earners", () => {
  const sale = { salePrice: 20000, purchasePrice: 10000, costs: 0, losses: 0, otherIncome: 60000 };
  assertPounds(calculateCapitalGainsTax(sale).tax, 7000 * 0.24);
  assertPounds(calculateCapitalGainsTax({ ...sale, purchasePrice: 17000 }).tax, 0);
  assertPounds(calculateCapitalGainsTax({ ...sale, losses: 2000, costs: 500 }).tax, 4500 * 0.24);
  assertPounds(calculateCapitalGainsTax({ ...sale, purchasePrice: 30000 }).profit, -10000);
  assertPounds(calculateCapitalGainsTax({ ...sale, purchasePrice: 30000 }).tax, 0);
});

test("second job", () => {
  const jobs = { firstSalary: 30000, secondSalary: 8000, region: "ruk", loanPlan: "none" };
  const simple = calculateSecondJob(jobs);
  assertPounds(simple.incomeTax, 1600);
  assertPounds(simple.employeeNI, 0); // under the limit in this job
  assertPounds(simple.kept, 6400);
  assertPounds(simple.basicCodeDifference, 0);

  // 1,270 of the second job is over 50,270, so BR takes 20% too little on it
  assertPounds(calculateSecondJob({ ...jobs, firstSalary: 45000, secondSalary: 6540 }).basicCodeDifference, -1270 * 0.2);
  // 4,570 of allowance not used by the main job
  assertPounds(calculateSecondJob({ ...jobs, firstSalary: 8000 }).basicCodeDifference, 4570 * 0.2);
  // Loans look at each job on its own
  assertPounds(calculateSecondJob({ ...jobs, loanPlan: "plan2" }).studentLoan, 0);
  assertPounds(calculateSecondJob({ ...jobs, secondSalary: 0 }).kept, 0);
});

test("student loan payoff", () => {
  const loan = {
    loanPlan: "plan5", balance: 1000, salary: 37000, payRisePercent: 0, thresholdRisePercent: 0,
    firstRepaymentYear: 2026, currentYear: 2027, currentMonth: 0,
  };
  const small = calculateLoanPayoff(loan);
  assertPounds(small.monthlyRepayment, 90); // 12,000 over the limit x 9% / 12
  assert.equal(small.isPaidOff, true);
  assert.equal(small.endYear, 2028); // 3 months at £90, then £82.31 once the limit rises in April 2027
  assert.ok(small.totalRepaid > 1000 && small.totalRepaid < 1030);

  // Under the limit: nothing repaid, all written off
  const lowPay = calculateLoanPayoff({ ...loan, salary: 20000 });
  assertPounds(lowPay.totalRepaid, 0);
  assert.equal(lowPay.writeOffYear, 2066);
  assert.equal(lowPay.isPaidOff, false);
  // 471 months from January 2027 to April 2066
  assertPounds(lowPay.amountWrittenOff, 1000 * (1 + 0.041 / 12) ** 471);

  assert.equal(calculateLoanPayoff({ ...loan, balance: 0 }).totalRepaid, 0);
});

test("student loan: nothing is repaid before the first repayment date", () => {
  const loan = {
    loanPlan: "postgraduate", balance: 10000, salary: 41000, payRisePercent: 0, thresholdRisePercent: 0,
    currentYear: 2027, currentMonth: 0,
  };
  const alreadyRepaying = calculateLoanPayoff({ ...loan, firstRepaymentYear: 2026 });
  const startsLater = calculateLoanPayoff({ ...loan, firstRepaymentYear: 2029 });
  assertPounds(alreadyRepaying.monthlyRepayment, 100); // 20,000 x 6% / 12
  assert.ok(startsLater.totalRepaid > alreadyRepaying.totalRepaid);
});

test("nothing gives a negative or broken answer on empty boxes", () => {
  const selfAssessment = calculateSelfAssessment({
    taxYear: "2026/27", tradingIncome: 0, tradingExpenses: 0, rentalProfit: 0, employmentSalary: 0,
    taxPaidThroughPaye: null, dividends: 0, loanPlan: "none", paymentsAlreadyMade: 0,
  });
  const results = [
    selfAssessment.totalBill,
    calculateContractorPay({ dayRate: 0, daysPerWeek: 0, weeksPerYear: 0, ir35Status: "inside", loanPlan: "none", monthlyExpenses: 0, isUmbrella: true, weeklyUmbrellaFee: 25 }).netAnnual,
    calculateCapitalGainsTax({ salePrice: 0, purchasePrice: 0, costs: 0, losses: 0, otherIncome: 0 }).tax,
    calculateSecondJob({ firstSalary: 0, secondSalary: 0, region: "scotland", loanPlan: "plan4" }).kept,
  ];
  for (const result of results) assert.equal(result, 0);
});

test("student loan: a loan cleared in December ends that year", () => {
  const cleared = calculateLoanPayoff({
    loanPlan: "plan5", balance: 1000, salary: 1000000, payRisePercent: 0, thresholdRisePercent: 0,
    firstRepaymentYear: 2026, currentYear: 2027, currentMonth: 11,
  });
  assert.equal(cleared.endYear, 2027);
});

test("student loan: announced limits are used whatever rise is typed", () => {
  const loan = {
    loanPlan: "plan2", balance: 5000, salary: 35000, payRisePercent: 0,
    firstRepaymentYear: 2023, currentYear: 2027, currentMonth: 0,
  };
  // Frozen until April 2030, so a rise makes no difference to the first 39 months. £42.11 x 39 = £1,642
  const frozen = calculateLoanPayoff({ ...loan, balance: 1500, thresholdRisePercent: 0 });
  const rising = calculateLoanPayoff({ ...loan, balance: 1500, thresholdRisePercent: 10 });
  assertPounds(rising.totalRepaid, frozen.totalRepaid);
  assert.notEqual(
    calculateLoanPayoff({ ...loan, thresholdRisePercent: 10 }).totalRepaid,
    calculateLoanPayoff({ ...loan, thresholdRisePercent: 0 }).totalRepaid
  );
});
