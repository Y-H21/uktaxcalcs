import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateLandlordTaxRise,
  calculateRegisterFee,
  checkMakingTaxDigital,
  calculateClass4NI,
  calculateContractorPay,
  calculateCorporationTax,
  calculateEmployeeNI,
  calculateIncomeTax,
  calculateMortgage,
  calculatePostgraduateLoan,
  calculateSalaryAndDividendTax,
  calculateScottishIncomeTax,
  calculateSelfAssessment,
  calculateSideHustleTax,
  calculateStampDuty,
  calculateStudentLoan,
  calculateTakeHomePay,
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

test("employee take-home pay", () => {
  const employee = { pensionPercent: 0, pensionType: "sacrifice", region: "ruk", loanPlan: "none" };
  assertPounds(calculateTakeHomePay({ ...employee, salary: 35000 }).netAnnual, 28719.6);
  assertPounds(calculateTakeHomePay({ ...employee, salary: 60000 }).netAnnual, 45357.4);
  assertPounds(calculateTakeHomePay({ ...employee, salary: 0 }).netAnnual, 0);
});

test("employee pension: salary sacrifice also saves NI", () => {
  const employee = { salary: 40000, pensionPercent: 5, region: "ruk", loanPlan: "none" };
  assertPounds(calculateTakeHomePay({ ...employee, pensionType: "sacrifice" }).netAnnual, 30879.6);
  assertPounds(calculateTakeHomePay({ ...employee, pensionType: "standard" }).netAnnual, 30719.6);
});

test("Scottish income tax", () => {
  assertPounds(calculateScottishIncomeTax(12570), 0);
  assertPounds(calculateScottishIncomeTax(35000), 4501.07);
});

const emptyReturn = {
  taxYear: "2025/26", tradingIncome: 0, tradingExpenses: 0, rentalProfit: 0, employmentSalary: 0,
  taxPaidThroughPaye: null, dividends: 0, loanPlan: "none", paymentsAlreadyMade: 0,
};

test("Self Assessment: sole trader with payments on account", () => {
  const result = calculateSelfAssessment({ ...emptyReturn, tradingIncome: 40000, tradingExpenses: 5000 });
  assertPounds(result.incomeTax, 4486);
  assertPounds(result.class4NI, 1345.8);
  assertPounds(result.dueInJanuary, 5831.8 * 1.5);
  assertPounds(result.dueInJuly, 5831.8 / 2);
});

test("Self Assessment: earlier payments on account come off the January bill", () => {
  const result = calculateSelfAssessment({
    ...emptyReturn, tradingIncome: 40000, tradingExpenses: 5000, paymentsAlreadyMade: 4000,
  });
  assertPounds(result.balancingPayment, 1831.8);
  assertPounds(result.dueInJanuary, 1831.8 + 2915.9);
});

test("Self Assessment: job plus side income", () => {
  const result = calculateSelfAssessment({ ...emptyReturn, employmentSalary: 50000, tradingIncome: 10000 });
  assertPounds(result.payeTax, 7486);
  assertPounds(result.totalBill, 3546);
  assertPounds(result.paymentOnAccount, 1773);
});

test("Self Assessment: no payments on account when most tax is paid through PAYE", () => {
  const result = calculateSelfAssessment({ ...emptyReturn, employmentSalary: 60000, tradingIncome: 4500 });
  assertPounds(result.totalBill, 1400);
  assert.equal(result.needsPaymentsOnAccount, false);
  assertPounds(result.dueInJanuary, 1400);
});

test("Self Assessment: dividend rates change between the two years", () => {
  const director = { ...emptyReturn, employmentSalary: 12570, dividends: 40000 };
  assertPounds(calculateSelfAssessment(director).incomeTax, 4031.25);
  assertPounds(calculateSelfAssessment({ ...director, taxYear: "2026/27" }).incomeTax, 37200 * 0.1075 + 2300 * 0.3575);
});

test("Self Assessment: student loan only covers income your employer did not", () => {
  const result = calculateSelfAssessment({
    ...emptyReturn, employmentSalary: 30000, tradingIncome: 11000, loanPlan: "plan2",
  });
  assertPounds(result.studentLoan, 900);
  // Student loan is not part of the payments on account
  assertPounds(result.paymentOnAccount, 1000);
});

test("Self Assessment: too much PAYE tax gives a refund", () => {
  const result = calculateSelfAssessment({ ...emptyReturn, employmentSalary: 30000, taxPaidThroughPaye: 4000 });
  assertPounds(result.dueInJanuary, -514);
});

test("master's loan: 6% over £21,000, on top of another plan", () => {
  // GOV.UK example: £2,500 a month with Plan 2 repays £45 and £4.68 (monthly thresholds are rounded there)
  assertPounds(calculatePostgraduateLoan(30000, true), 540);
  assertPounds(calculatePostgraduateLoan(30000, false), 0);
  assertPounds(calculatePostgraduateLoan(20000, true), 0);
  const result = calculateTakeHomePay({
    salary: 30000, pensionPercent: 0, pensionType: "sacrifice", region: "ruk", loanPlan: "plan2", hasPostgraduateLoan: true,
  });
  assertPounds(result.normalMonth.postgraduateLoan, 45);
  assertPounds(result.studentLoan, 55.35);
});

test("bonus: tax on the year, NI and loans on the month it is paid", () => {
  const result = calculateTakeHomePay({
    salary: 48000, bonus: 10000, pensionPercent: 0, pensionType: "sacrifice", region: "ruk",
    loanPlan: "none", hasPostgraduateLoan: true,
  });
  assertPounds(result.incomeTax, 10632); // tax on £58,000
  assertPounds(result.normalMonth.employeeNI, (48000 - 12570) * 0.08 / 12);
  // Bonus month pay is £14,000: 8% up to the monthly limit, then 2%
  assertPounds(result.bonusMonth.employeeNI, 3016 / 12 + (14000 - 50270 / 12) * 0.02);
  assertPounds(result.bonusMonth.postgraduateLoan, (14000 - 1750) * 0.06);
  assertPounds(result.netAnnual, result.normalMonth.net * 11 + result.bonusMonth.net);
  assertPounds(result.netAnnual + result.totalDeductions, 58000);
});

test("bonus: salary sacrifice on the bonus lowers tax, NI and pay", () => {
  const details = { salary: 40000, bonus: 5000, pensionPercent: 10, pensionType: "sacrifice", region: "ruk", loanPlan: "none" };
  const withoutPension = calculateTakeHomePay(details);
  const withPension = calculateTakeHomePay({ ...details, isBonusPensionable: true });
  assertPounds(withoutPension.pension, 4000);
  assertPounds(withPension.pension, 4500);
  assertPounds(withPension.incomeTax, calculateIncomeTax(40500));
  assert.ok(withPension.netAnnual < withoutPension.netAnnual);
});

test("master's loan on contractor, side hustle and Self Assessment", () => {
  const contractor = { dayRate: 500, daysPerWeek: 5, weeksPerYear: 46, loanPlan: "none", monthlyExpenses: 0 };
  assertPounds(calculateContractorPay({ ...contractor, ir35Status: "inside", hasPostgraduateLoan: true }).postgraduateLoan, 94000 * 0.06);
  const side = calculateSideHustleTax(35000, 8000, 1500, "plan2", true);
  assertPounds(side.studentLoan, 585);
  assertPounds(side.postgraduateLoan, 390);
  assertPounds(side.totalToPay, side.totalTax + 975);
  const taxReturn = calculateSelfAssessment({ ...emptyReturn, employmentSalary: 30000, tradingIncome: 11000, hasPostgraduateLoan: true });
  assertPounds(taxReturn.postgraduateLoan, 600);
  assertPounds(taxReturn.paymentOnAccount, 1000);
});

test("Making Tax Digital: income has to be more than the threshold", () => {
  assert.equal(checkMakingTaxDigital(20000, 10000).mustJoinIn2027, false);
  assert.equal(checkMakingTaxDigital(20000, 10001).mustJoinIn2027, true);
  assert.equal(checkMakingTaxDigital(20000, 10001).stage.startDate, "6 April 2027");
  assert.equal(checkMakingTaxDigital(25000, 0).stage.startDate, "6 April 2028");
  assert.equal(checkMakingTaxDigital(20000, 0).stage, null);
  assert.equal(checkMakingTaxDigital(50001, 0).mayAlreadyBeIn, true);
});

test("landlord register fee matches both GOV.UK examples", () => {
  assertPounds(calculateRegisterFee("2026-12-15").feePerProperty, 5.34);
  assert.equal(calculateRegisterFee("2026-12-15").renewalDate, "2027-12-15");
  assertPounds(calculateRegisterFee("2027-06-25").feePerProperty, 39.6);
  assertPounds(calculateRegisterFee("2027-06-25", 3).firstPayment, 118.8);
  assertPounds(calculateRegisterFee("2027-11-15").feePerProperty, 65);
  assertPounds(calculateRegisterFee("2027-12-01").feePerProperty, 65);
});

const landlord = { otherIncome: 30000, rentReceived: 15000, rentalCosts: 3000, mortgageInterest: 5000, rateChoice: "announced" };

test("landlord tax from April 2027", () => {
  const basic = calculateLandlordTaxRise(landlord);
  assertPounds(basic.now.tax, 1400);
  assertPounds(basic.from2027.tax, 1680);
  assertPounds(basic.extraTax, 280);
  assertPounds(calculateLandlordTaxRise({ ...landlord, rateChoice: "enacted" }).extraTax, 140);
  const higher = calculateLandlordTaxRise({ ...landlord, otherIncome: 60000 });
  assertPounds(higher.now.tax, 3800);
  assertPounds(higher.from2027.tax, 4080);
});

test("landlord tax: allowance, band edges and no profit", () => {
  // £2,000 of unused allowance comes off the rent
  assertPounds(calculateLandlordTaxRise({ ...landlord, otherIncome: 10570, mortgageInterest: 0 }).from2027.tax, 2400);
  // Rent only, so everything under £12,570 is tax free
  assertPounds(calculateLandlordTaxRise({ ...landlord, otherIncome: 0 }).extraTax, 0);
  // £5,000 of the profit falls in the basic band and £7,000 in the higher band
  assertPounds(calculateLandlordTaxRise({ ...landlord, otherIncome: 45270, mortgageInterest: 0 }).from2027.tax, 5000 * 0.24 + 7000 * 0.44);
  assertPounds(calculateLandlordTaxRise({ ...landlord, rentalCosts: 20000 }).extraTax, 0);
  // Current-year tax agrees with the main income tax calculation
  const over100k = calculateLandlordTaxRise({ ...landlord, otherIncome: 95000, mortgageInterest: 0 });
  assertPounds(over100k.now.tax, calculateIncomeTax(107000) - calculateIncomeTax(95000));
});
