import {
  ANNOUNCED_LOAN_THRESHOLDS,
  APPRENTICESHIP_LEVY_RATE,
  CAPITAL_GAINS_TAX,
  CLASS_4_NI,
  CORPORATION_TAX,
  DIVIDEND_TAX,
  EMPLOYEE_NI,
  EMPLOYER_NI,
  INCOME_TAX,
  LANDLORD_REGISTER,
  LATE_TAX_RETURN,
  LOAN_TERMS,
  MAKING_TAX_DIGITAL_STAGES,
  PAYMENTS_ON_ACCOUNT,
  POSTGRADUATE_LOAN,
  PROPERTY_TAX_2027,
  SAVINGS_ALLOWANCES,
  SAVINGS_TAX_2027,
  SCOTTISH_INCOME_TAX_BANDS,
  SELF_ASSESSMENT_YEARS,
  STAMP_DUTY,
  STUDENT_LOANS,
  TRADING_ALLOWANCE,
  TRADING_ALLOWANCE_FROM_2027,
} from "./taxRates.js";

// ---------- Stamp duty ----------

export function getStampDutyBands(propertyPrice, buyerType) {
  if (buyerType === "ftb" && propertyPrice <= STAMP_DUTY.firstTimeBuyerMaxPrice) {
    return STAMP_DUTY.firstTimeBuyerBands;
  }
  if (buyerType === "additional" && propertyPrice >= STAMP_DUTY.additionalPropertyMinPrice) {
    return STAMP_DUTY.standardBands.map((band) => ({
      ...band,
      rate: band.rate + STAMP_DUTY.additionalPropertySurcharge,
    }));
  }
  return STAMP_DUTY.standardBands;
}

export function calculateStampDuty(propertyPrice, buyerType) {
  return getStampDutyBands(propertyPrice, buyerType).reduce((totalTax, band) => {
    const amountInBand = Math.max(Math.min(propertyPrice, band.max) - band.min, 0);
    return totalTax + amountInBand * band.rate;
  }, 0);
}

// ---------- Income tax ----------

export function getPersonalAllowance(totalIncome) {
  const incomeOverTaper = Math.max(totalIncome - INCOME_TAX.allowanceTaperStart, 0);
  return Math.max(INCOME_TAX.personalAllowance - incomeOverTaper / 2, 0);
}

export function calculateIncomeTax(totalIncome) {
  return calculateTaxOnTaxableIncome(Math.max(totalIncome - getPersonalAllowance(totalIncome), 0));
}

export function calculateScottishIncomeTax(totalIncome, bands = SCOTTISH_INCOME_TAX_BANDS) {
  return calculateScottishTaxOnTaxableIncome(Math.max(totalIncome - getPersonalAllowance(totalIncome), 0), bands);
}

function calculateScottishTaxOnTaxableIncome(taxableIncome, bands) {
  return bands.reduce((totalTax, band) => {
    const amountInBand = Math.max(Math.min(taxableIncome, band.max) - band.min, 0);
    return totalTax + amountInBand * band.rate;
  }, 0);
}

function calculateTaxOnTaxableIncome(taxableIncome) {
  const basicAmount = Math.min(taxableIncome, INCOME_TAX.basicBandWidth);
  const higherAmount = Math.max(
    Math.min(taxableIncome, INCOME_TAX.higherBandLimit) - INCOME_TAX.basicBandWidth,
    0
  );
  const additionalAmount = Math.max(taxableIncome - INCOME_TAX.higherBandLimit, 0);

  return (
    basicAmount * INCOME_TAX.basicRate +
    higherAmount * INCOME_TAX.higherRate +
    additionalAmount * INCOME_TAX.additionalRate
  );
}

// Tax on salary, profits and rent, with dividends stacked on top.
// Pass scottishBands for someone in Scotland. Dividends use the UK bands wherever you live:
// https://www.gov.uk/scottish-income-tax
export function calculateSalaryAndDividendTax(salary, dividends, dividendRates = DIVIDEND_TAX, scottishBands = null) {
  const personalAllowance = getPersonalAllowance(salary + dividends);
  const taxableSalary = Math.max(salary - personalAllowance, 0);
  const allowanceLeft = Math.max(personalAllowance - salary, 0);
  const taxableDividends = Math.max(dividends - allowanceLeft, 0);

  const salaryTax = scottishBands
    ? calculateScottishTaxOnTaxableIncome(taxableSalary, scottishBands)
    : calculateTaxOnTaxableIncome(taxableSalary);

  // The dividend allowance is taxed at 0% but still uses up part of the band.
  const dividendStart = taxableSalary + Math.min(taxableDividends, dividendRates.allowance);
  const dividendEnd = taxableSalary + taxableDividends;
  const dividendsBetween = (bandStart, bandEnd) =>
    Math.max(Math.min(dividendEnd, bandEnd) - Math.max(dividendStart, bandStart), 0);

  const dividendTax =
    dividendsBetween(0, INCOME_TAX.basicBandWidth) * dividendRates.basicRate +
    dividendsBetween(INCOME_TAX.basicBandWidth, INCOME_TAX.higherBandLimit) * dividendRates.higherRate +
    dividendsBetween(INCOME_TAX.higherBandLimit, Infinity) * dividendRates.additionalRate;

  return { salaryTax, dividendTax };
}

// ---------- National Insurance and student loans ----------

function calculateTwoRateNI(earnings, lowerLimit, upperLimit, mainRate, upperRate) {
  const mainAmount = Math.max(Math.min(earnings, upperLimit) - lowerLimit, 0);
  const upperAmount = Math.max(earnings - upperLimit, 0);
  return mainAmount * mainRate + upperAmount * upperRate;
}

export function calculateEmployeeNI(salary) {
  return calculateTwoRateNI(
    salary,
    EMPLOYEE_NI.primaryThreshold,
    EMPLOYEE_NI.upperEarningsLimit,
    EMPLOYEE_NI.mainRate,
    EMPLOYEE_NI.upperRate
  );
}

export function calculateEmployerNI(salary) {
  return Math.max(salary - EMPLOYER_NI.secondaryThreshold, 0) * EMPLOYER_NI.rate;
}

export function calculateClass4NI(taxableProfit) {
  return calculateTwoRateNI(
    taxableProfit,
    CLASS_4_NI.lowerProfitsLimit,
    CLASS_4_NI.upperProfitsLimit,
    CLASS_4_NI.mainRate,
    CLASS_4_NI.upperRate
  );
}

// Someone with a job as well as self-employed profit has a yearly limit on Class 4.
// HMRC can charge the full amount first, so this is what they may be able to get back.
// Follows regulation 100 of SI 2001/1004: https://www.legislation.gov.uk/uksi/2001/1004/regulation/100
export function calculateClass4Saving(taxableProfit, salary) {
  const fullClass4 = calculateClass4NI(taxableProfit);
  const bandWidth = CLASS_4_NI.upperProfitsLimit - CLASS_4_NI.lowerProfitsLimit;
  const profitInBand = Math.max(Math.min(taxableProfit, CLASS_4_NI.upperProfitsLimit) - CLASS_4_NI.lowerProfitsLimit, 0);
  const mainClass4 = profitInBand * CLASS_4_NI.mainRate;
  const mainClass1 =
    Math.max(Math.min(salary, EMPLOYEE_NI.upperEarningsLimit) - EMPLOYEE_NI.primaryThreshold, 0) * EMPLOYEE_NI.mainRate;
  if (mainClass1 === 0) return 0;

  const mainRateLeft = bandWidth * CLASS_4_NI.mainRate - mainClass1;
  let mostClass4;
  if (mainRateLeft > mainClass1 + mainClass4) {
    mostClass4 = mainRateLeft;
  } else {
    const mainRateDue = Math.max(mainRateLeft, 0);
    const profitAtMainRate = mainRateDue / CLASS_4_NI.mainRate;
    const profitAtUpperRate =
      Math.max(profitInBand - profitAtMainRate, 0) + Math.max(taxableProfit - CLASS_4_NI.upperProfitsLimit, 0);
    mostClass4 = mainRateDue + profitAtUpperRate * CLASS_4_NI.upperRate;
  }
  return Math.max(fullClass4 - mostClass4, 0);
}

export function calculateStudentLoan(totalIncome, loanPlan, thresholds = STUDENT_LOANS.thresholds) {
  const repaymentThreshold = thresholds[loanPlan];
  if (repaymentThreshold === undefined) return 0;
  return Math.max(totalIncome - repaymentThreshold, 0) * STUDENT_LOANS.repaymentRate;
}

export function calculatePostgraduateLoan(totalIncome, hasPostgraduateLoan) {
  if (!hasPostgraduateLoan) return 0;
  return Math.max(totalIncome - POSTGRADUATE_LOAN.threshold, 0) * POSTGRADUATE_LOAN.repaymentRate;
}

// ---------- Corporation tax ----------

export function calculateCorporationTax(companyProfit) {
  if (companyProfit <= 0) return 0;
  if (companyProfit <= CORPORATION_TAX.lowerLimit) {
    return companyProfit * CORPORATION_TAX.smallProfitsRate;
  }
  const marginalRelief =
    Math.max(CORPORATION_TAX.upperLimit - companyProfit, 0) * CORPORATION_TAX.marginalReliefFraction;
  return companyProfit * CORPORATION_TAX.mainRate - marginalRelief;
}

// ---------- Contractor take-home pay ----------

// The largest salary up to the personal allowance that the company can afford,
// after also paying employer NI on it.
function getDirectorSalary(availableMoney) {
  if (availableMoney <= EMPLOYER_NI.secondaryThreshold) return Math.max(availableMoney, 0);
  const affordableSalary =
    (availableMoney + EMPLOYER_NI.secondaryThreshold * EMPLOYER_NI.rate) / (1 + EMPLOYER_NI.rate);
  return Math.min(affordableSalary, INCOME_TAX.personalAllowance);
}

// An umbrella company takes its fee, employer NI and the apprenticeship levy out of the
// assignment rate first. What's left is the contractor's gross pay, including holiday pay.
export function calculateUmbrellaGrossPay(assignmentIncome, umbrellaFee) {
  const moneyForPay = Math.max(assignmentIncome - umbrellaFee, 0);
  const payWithoutNI = moneyForPay / (1 + APPRENTICESHIP_LEVY_RATE);
  if (payWithoutNI <= EMPLOYER_NI.secondaryThreshold) return payWithoutNI;
  return (
    (moneyForPay + EMPLOYER_NI.secondaryThreshold * EMPLOYER_NI.rate) /
    (1 + EMPLOYER_NI.rate + APPRENTICESHIP_LEVY_RATE)
  );
}

export function calculateContractorPay({
  dayRate,
  daysPerWeek,
  weeksPerYear,
  ir35Status,
  loanPlan,
  hasPostgraduateLoan = false,
  monthlyExpenses,
  isUmbrella = false, // Only used inside IR35. False means the day rate is already the PAYE rate.
  weeklyUmbrellaFee = 0,
}) {
  const grossAnnual = dayRate * daysPerWeek * weeksPerYear;

  if (ir35Status === "inside") {
    const umbrellaFee = isUmbrella ? Math.min(weeklyUmbrellaFee * weeksPerYear, grossAnnual) : 0;
    const grossPay = isUmbrella ? calculateUmbrellaGrossPay(grossAnnual, umbrellaFee) : grossAnnual;
    const employerNI = isUmbrella ? calculateEmployerNI(grossPay) : 0;
    const apprenticeshipLevy = isUmbrella ? grossPay * APPRENTICESHIP_LEVY_RATE : 0;
    const incomeTax = calculateIncomeTax(grossPay);
    const employeeNI = calculateEmployeeNI(grossPay);
    const studentLoan = calculateStudentLoan(grossPay, loanPlan);
    const postgraduateLoan = calculatePostgraduateLoan(grossPay, hasPostgraduateLoan);
    const totalDeductions =
      umbrellaFee + employerNI + apprenticeshipLevy + incomeTax + employeeNI + studentLoan + postgraduateLoan;
    const netAnnual = grossAnnual - totalDeductions;
    return {
      grossAnnual, grossPay, umbrellaFee, employerNI, apprenticeshipLevy,
      incomeTax, employeeNI, studentLoan, postgraduateLoan, totalDeductions, netAnnual,
      salary: 0, expenses: 0, corporationTax: 0, dividendTax: 0,
      netMonthly: netAnnual / 12,
    };
  }

  const expenses = monthlyExpenses * 12;
  const availableMoney = Math.max(grossAnnual - expenses, 0);
  const salary = getDirectorSalary(availableMoney);
  const employerNI = calculateEmployerNI(salary);
  const companyProfit = Math.max(availableMoney - salary - employerNI, 0);
  const corporationTax = calculateCorporationTax(companyProfit);
  const dividends = companyProfit - corporationTax;
  const { salaryTax, dividendTax } = calculateSalaryAndDividendTax(salary, dividends);
  const studentLoan = calculateStudentLoan(salary + dividends, loanPlan);
  const postgraduateLoan = calculatePostgraduateLoan(salary + dividends, hasPostgraduateLoan);
  const totalDeductions =
    salaryTax + employerNI + corporationTax + dividendTax + studentLoan + postgraduateLoan;
  const netAnnual = availableMoney - totalDeductions;

  return {
    grossAnnual, salary, expenses, employerNI, corporationTax, dividends, dividendTax,
    umbrellaFee: 0, apprenticeshipLevy: 0,
    studentLoan, postgraduateLoan, totalDeductions, netAnnual,
    incomeTax: salaryTax,
    employeeNI: 0,
    netMonthly: netAnnual / 12,
  };
}

// ---------- Side hustle ----------

export function calculateSideHustleTax(
  employmentSalary, sideIncome, expenses, loanPlan = "none", hasPostgraduateLoan = false, region = "ruk"
) {
  const calculateYearlyTax = region === "scotland" ? calculateScottishIncomeTax : calculateIncomeTax;
  const usesTradingAllowance = expenses < TRADING_ALLOWANCE;
  const deduction = usesTradingAllowance ? Math.min(TRADING_ALLOWANCE, sideIncome) : expenses;
  const taxableProfit = Math.max(sideIncome - deduction, 0);
  const totalIncome = employmentSalary + taxableProfit;

  // The extra tax caused by the side income, including any lost personal allowance.
  const incomeTax = calculateYearlyTax(totalIncome) - calculateYearlyTax(employmentSalary);
  const class4NI = calculateClass4NI(taxableProfit);
  const totalTax = incomeTax + class4NI;

  // Only the extra repayments caused by the side income. Your employer collects the rest.
  const studentLoan =
    calculateStudentLoan(totalIncome, loanPlan) - calculateStudentLoan(employmentSalary, loanPlan);
  const postgraduateLoan =
    calculatePostgraduateLoan(totalIncome, hasPostgraduateLoan) -
    calculatePostgraduateLoan(employmentSalary, hasPostgraduateLoan);
  const totalToPay = totalTax + studentLoan + postgraduateLoan;

  let taxBand = "Additional (45%)";
  if (totalIncome <= INCOME_TAX.personalAllowance) taxBand = "Within personal allowance";
  else if (region === "scotland") taxBand = getScottishBandName(totalIncome);
  else if (totalIncome <= INCOME_TAX.personalAllowance + INCOME_TAX.basicBandWidth) taxBand = "Basic (20%)";
  else if (totalIncome <= INCOME_TAX.higherBandLimit) taxBand = "Higher (40%)";

  return {
    sideIncome, expenses, deduction, usesTradingAllowance, taxableProfit, totalIncome,
    incomeTax, class4NI, totalTax, studentLoan, postgraduateLoan, totalToPay, taxBand,
    class4Saving: calculateClass4Saving(taxableProfit, employmentSalary),
    takeHome: sideIncome - expenses - totalToPay,
    effectiveRate: sideIncome > 0 ? (totalTax / sideIncome) * 100 : 0,
    needsTaxReturn: sideIncome > TRADING_ALLOWANCE,
  };
}

function getScottishBandName(totalIncome) {
  const taxableIncome = totalIncome - getPersonalAllowance(totalIncome);
  const names = ["Starter", "Basic", "Intermediate", "Higher", "Advanced", "Top"];
  const index = SCOTTISH_INCOME_TAX_BANDS.findIndex((band) => taxableIncome <= band.max);
  return `${names[index]} (${Math.round(SCOTTISH_INCOME_TAX_BANDS[index].rate * 100)}%)`;
}

// Compares the £1,000 trading allowance with the £3,000 one planned for April 2027.
// Today's tax rates are used for both, so the difference is only down to the allowance.
export function compareTradingAllowances({ otherIncome, tradingIncome, expenses, region }) {
  const calculateYearlyTax = region === "scotland" ? calculateScottishIncomeTax : calculateIncomeTax;

  const workOutTax = (allowance) => {
    const usesAllowance = expenses < allowance;
    const deduction = usesAllowance ? Math.min(allowance, tradingIncome) : expenses;
    const taxableProfit = Math.max(tradingIncome - deduction, 0);
    const incomeTax = calculateYearlyTax(otherIncome + taxableProfit) - calculateYearlyTax(otherIncome);
    const class4NI = calculateClass4NI(taxableProfit);
    return {
      usesAllowance, deduction, taxableProfit, incomeTax, class4NI,
      tax: incomeTax + class4NI,
      hasToReport: tradingIncome > allowance,
    };
  };

  const now = workOutTax(TRADING_ALLOWANCE);
  const from2027 = workOutTax(TRADING_ALLOWANCE_FROM_2027);
  return { now, from2027, saving: now.tax - from2027.tax };
}

// ---------- Employee take-home pay ----------

// The bonus is treated as one payment in a single month. Income tax is worked out on the whole year,
// but National Insurance and student loans are worked out on each month's pay, as they are on a payslip.
export function calculateTakeHomePay({
  salary,
  bonus = 0,
  pensionPercent,
  pensionType,
  isBonusPensionable = false,
  region,
  loanPlan,
  hasPostgraduateLoan = false,
}) {
  const pensionShare = Math.min(pensionPercent, 100) / 100;
  const calculateYearlyTax = region === "scotland" ? calculateScottishIncomeTax : calculateIncomeTax;

  const salaryPension = salary * pensionShare;
  const bonusPension = isBonusPensionable ? bonus * pensionShare : 0;
  const taxableSalary = salary - salaryPension;
  const taxablePay = taxableSalary + bonus - bonusPension;
  const taxOnSalary = calculateYearlyTax(taxableSalary);
  const taxOnBonus = calculateYearlyTax(taxablePay) - taxOnSalary;

  const calculateMonth = (monthlyPay, monthlyPension, incomeTax) => {
    // Salary sacrifice also lowers the pay that NI and student loans are worked out on.
    const payForNI = pensionType === "sacrifice" ? monthlyPay - monthlyPension : monthlyPay;
    const employeeNI = calculateEmployeeNI(payForNI * 12) / 12;
    const studentLoan = calculateStudentLoan(payForNI * 12, loanPlan) / 12;
    const postgraduateLoan = calculatePostgraduateLoan(payForNI * 12, hasPostgraduateLoan) / 12;
    const deductions = monthlyPension + incomeTax + employeeNI + studentLoan + postgraduateLoan;
    return {
      pay: monthlyPay, pension: monthlyPension, incomeTax, employeeNI, studentLoan, postgraduateLoan,
      net: monthlyPay - deductions,
    };
  };

  const normalMonth = calculateMonth(salary / 12, salaryPension / 12, taxOnSalary / 12);
  const bonusMonth = calculateMonth(
    salary / 12 + bonus,
    salaryPension / 12 + bonusPension,
    taxOnSalary / 12 + taxOnBonus
  );
  const addUpYear = (field) => normalMonth[field] * 11 + bonusMonth[field];

  return {
    salary, bonus, normalMonth, bonusMonth,
    pension: addUpYear("pension"),
    incomeTax: addUpYear("incomeTax"),
    employeeNI: addUpYear("employeeNI"),
    studentLoan: addUpYear("studentLoan"),
    postgraduateLoan: addUpYear("postgraduateLoan"),
    totalDeductions: salary + bonus - addUpYear("net"),
    netAnnual: addUpYear("net"),
    bonusKept: bonusMonth.net - normalMonth.net,
    personalAllowance: getPersonalAllowance(taxablePay),
  };
}

// ---------- Self Assessment ----------

export function calculateSelfAssessment({
  taxYear,
  region = "ruk",
  tradingIncome,
  tradingExpenses,
  rentalProfit,
  employmentSalary,
  taxPaidThroughPaye, // null means "work it out from the salary"
  dividends,
  loanPlan,
  hasPostgraduateLoan = false,
  paymentsAlreadyMade,
}) {
  const yearRates = SELF_ASSESSMENT_YEARS[taxYear];
  const scottishBands = region === "scotland" ? yearRates.scottishBands : null;

  const usesTradingAllowance = tradingIncome > 0 && tradingExpenses < TRADING_ALLOWANCE;
  const tradingDeduction = usesTradingAllowance ? Math.min(TRADING_ALLOWANCE, tradingIncome) : tradingExpenses;
  const tradingProfit = Math.max(tradingIncome - tradingDeduction, 0);

  const nonDividendIncome = employmentSalary + tradingProfit + rentalProfit;
  const { salaryTax, dividendTax } = calculateSalaryAndDividendTax(
    nonDividendIncome,
    dividends,
    yearRates.dividendTax,
    scottishBands
  );
  const incomeTax = salaryTax + dividendTax;
  const class4NI = calculateClass4NI(tradingProfit);
  const estimatedPayeTax = scottishBands
    ? calculateScottishIncomeTax(employmentSalary, scottishBands)
    : calculateIncomeTax(employmentSalary);
  const payeTax = taxPaidThroughPaye ?? estimatedPayeTax;

  // Rent and dividends only count towards student loans when they come to more than £2,000.
  const unearnedIncome = rentalProfit + dividends;
  const loanIncome = employmentSalary + tradingProfit + (unearnedIncome > 2000 ? unearnedIncome : 0);
  const loanThresholds = yearRates.studentLoanThresholds;
  const studentLoan =
    calculateStudentLoan(loanIncome, loanPlan, loanThresholds) -
    calculateStudentLoan(employmentSalary, loanPlan, loanThresholds);
  const postgraduateLoan =
    calculatePostgraduateLoan(loanIncome, hasPostgraduateLoan) -
    calculatePostgraduateLoan(employmentSalary, hasPostgraduateLoan);

  // Student loans are left out of payments on account.
  const taxAndNI = incomeTax + class4NI;
  const taxStillOwed = taxAndNI - payeTax;
  const needsPaymentsOnAccount =
    taxStillOwed >= PAYMENTS_ON_ACCOUNT.minimumBill &&
    payeTax <= taxAndNI * PAYMENTS_ON_ACCOUNT.maximumShareTaxedAtSource;
  const paymentOnAccount = needsPaymentsOnAccount ? taxStillOwed / 2 : 0;

  const totalBill = taxStillOwed + studentLoan + postgraduateLoan;
  const balancingPayment = totalBill - paymentsAlreadyMade;

  return {
    tradingDeduction, tradingProfit, usesTradingAllowance,
    totalIncome: nonDividendIncome + dividends,
    personalAllowance: getPersonalAllowance(nonDividendIncome + dividends),
    class4Saving: calculateClass4Saving(tradingProfit, employmentSalary),
    incomeTax, class4NI, studentLoan, postgraduateLoan, payeTax, totalBill, balancingPayment,
    needsPaymentsOnAccount, paymentOnAccount,
    dueInJanuary: balancingPayment + paymentOnAccount,
    dueInJuly: paymentOnAccount,
  };
}

// ---------- Mortgage ----------

export function calculateMortgage(amountBorrowed, annualRate, termYears) {
  if (amountBorrowed <= 0 || termYears <= 0) return { monthly: 0, total: 0, interest: 0 };
  const numberOfPayments = termYears * 12;
  const monthlyRate = annualRate / 100 / 12;
  const growth = Math.pow(1 + monthlyRate, numberOfPayments);
  const monthly =
    monthlyRate > 0
      ? (amountBorrowed * monthlyRate * growth) / (growth - 1)
      : amountBorrowed / numberOfPayments;
  const total = monthly * numberOfPayments;
  return { monthly, total, interest: total - amountBorrowed };
}

// ---------- Making Tax Digital ----------

// Uses the 2025/26 tax return, which decides who joins in April 2027.
// Qualifying income is money in before expenses, and has to be more than the threshold.
export function checkMakingTaxDigital(selfEmployedIncome, rentReceived) {
  const qualifyingIncome = selfEmployedIncome + rentReceived;
  const [, stage2027, stage2028] = MAKING_TAX_DIGITAL_STAGES;
  let stage = null;
  if (qualifyingIncome > stage2027.threshold) stage = stage2027;
  else if (qualifyingIncome > stage2028.threshold) stage = stage2028;
  return {
    qualifyingIncome,
    stage,
    mustJoinIn2027: stage === stage2027,
    mayAlreadyBeIn: qualifyingIncome > MAKING_TAX_DIGITAL_STAGES[0].threshold,
  };
}

// ---------- Landlord register ----------

const MILLISECONDS_IN_A_DAY = 24 * 60 * 60 * 1000;
const readDate = (dateText) => new Date(`${dateText}T00:00:00Z`);

export function daysBetween(startDate, endDate) {
  return Math.round((readDate(endDate) - readDate(startDate)) / MILLISECONDS_IN_A_DAY);
}

export function addOneYear(dateText) {
  const date = readDate(dateText);
  date.setUTCFullYear(date.getUTCFullYear() + 1);
  return date.toISOString().slice(0, 10);
}

// GOV.UK's formula: (fee / days in the year) x (days until renewal - free days), rounded down to the penny.
export function calculateRegisterFee(registrationDate, numberOfProperties = 1) {
  const renewalDate = addOneYear(registrationDate);
  const daysInYear = daysBetween(registrationDate, renewalDate);
  const freeDays = Math.max(daysBetween(registrationDate, LANDLORD_REGISTER.chargingStarts), 0);
  const chargedDays = daysInYear - freeDays;
  const feePerProperty = Math.floor((LANDLORD_REGISTER.yearlyFee * chargedDays * 100) / daysInYear) / 100;
  return {
    renewalDate, chargedDays, freeDays, feePerProperty,
    firstPayment: feePerProperty * numberOfProperties,
    yearlyPayment: LANDLORD_REGISTER.yearlyFee * numberOfProperties,
  };
}

// ---------- Late tax return ----------

// Dates are text such as "2027-02-15". A return sent or bill paid on the deadline day is on time.
// taxDue is the tax for the year after any taken through a job. taxPaidLate is the part of it
// that wasn't paid by the deadline.
export function calculateLatePenalties({ taxDue, taxPaidLate, dateSent, datePaid }) {
  const rules = LATE_TAX_RETURN;
  // Counts the day the return is sent.
  const daysSinceDailyStarted = daysBetween(rules.dailyPenaltyStarts, dateSent) + 1;
  const dailyPenaltyDays = Math.min(Math.max(daysSinceDailyStarted, 0), rules.mostDailyPenaltyDays);
  const furtherPenalty = Math.max(taxDue * rules.penaltyRate, rules.furtherPenaltyMinimum);

  const firstPenalty = dateSent > rules.deadline ? rules.firstPenalty : 0;
  const dailyPenalties = dailyPenaltyDays * rules.dailyPenalty;
  const furtherPenalties = rules.furtherPenaltyDates.filter((date) => dateSent >= date).length * furtherPenalty;
  const sendingPenalties = firstPenalty + dailyPenalties + furtherPenalties;

  const latePaymentCount = rules.latePaymentPenaltyDates.filter((date) => datePaid >= date).length;
  const payingPenalties = latePaymentCount * taxPaidLate * rules.penaltyRate;
  const daysOfInterest = Math.max(daysBetween(rules.deadline, datePaid), 0);
  const interest = (taxPaidLate * rules.interestRate * daysOfInterest) / 365;

  return {
    firstPenalty, dailyPenaltyDays, dailyPenalties, furtherPenalties, sendingPenalties,
    latePaymentCount, payingPenalties, daysOfInterest, interest,
    total: sendingPenalties + payingPenalties + interest,
  };
}

// ---------- Landlord tax from April 2027 ----------

function calculateRentTax(otherIncome, rentalProfit, mortgageInterest, propertyRates) {
  const totalIncome = otherIncome + rentalProfit;
  const personalAllowance = getPersonalAllowance(totalIncome);

  // The allowance comes off other income first, then rent is taxed on top of it.
  const taxableOther = Math.max(otherIncome - personalAllowance, 0);
  const taxableTotal = Math.max(totalIncome - personalAllowance, 0);
  const rentBetween = (bandStart, bandEnd) =>
    Math.max(Math.min(taxableTotal, bandEnd) - Math.max(taxableOther, bandStart), 0);
  const taxOnRent =
    rentBetween(0, INCOME_TAX.basicBandWidth) * propertyRates.basicRate +
    rentBetween(INCOME_TAX.basicBandWidth, INCOME_TAX.higherBandLimit) * propertyRates.higherRate +
    rentBetween(INCOME_TAX.higherBandLimit, Infinity) * propertyRates.additionalRate;

  const totalTax = calculateTaxOnTaxableIncome(taxableOther) + taxOnRent;
  const interestThatCounts = Math.min(mortgageInterest, rentalProfit, taxableTotal);
  const interestRelief = Math.min(interestThatCounts * propertyRates.basicRate, totalTax);
  // Includes any tax-free allowance lost because the rent takes income over £100,000.
  const taxBeforeRelief = totalTax - calculateIncomeTax(otherIncome);
  return { taxBeforeRelief, interestRelief, tax: taxBeforeRelief - interestRelief };
}

export function calculateLandlordTaxRise({ otherIncome, rentReceived, rentalCosts, mortgageInterest, rateChoice }) {
  const rentalProfit = Math.max(rentReceived - rentalCosts, 0);
  const now = calculateRentTax(otherIncome, rentalProfit, mortgageInterest, INCOME_TAX);
  const from2027 = calculateRentTax(otherIncome, rentalProfit, mortgageInterest, PROPERTY_TAX_2027[rateChoice]);
  const cashBeforeTax = rentReceived - rentalCosts - mortgageInterest;
  return {
    rentalProfit, now, from2027, cashBeforeTax,
    extraTax: from2027.tax - now.tax,
    keptNow: cashBeforeTax - now.tax,
    keptFrom2027: cashBeforeTax - from2027.tax,
  };
}

// ---------- Savings interest ----------

// Interest sits on top of other income. The tax-free parts still use up the tax bands.
export function calculateSavingsTax(otherIncome, interest, rates = INCOME_TAX) {
  const personalAllowance = getPersonalAllowance(otherIncome + interest);
  const taxableOther = Math.max(otherIncome - personalAllowance, 0);
  const coveredByPersonalAllowance = Math.min(Math.max(personalAllowance - otherIncome, 0), interest);
  const taxableInterest = interest - coveredByPersonalAllowance;
  const taxableTotal = taxableOther + taxableInterest;

  const startingRateLeft = Math.max(SAVINGS_ALLOWANCES.startingRateLimit - taxableOther, 0);
  const coveredByStartingRate = Math.min(startingRateLeft, taxableInterest);

  let savingsAllowance = SAVINGS_ALLOWANCES.basicRateAllowance;
  if (taxableTotal > INCOME_TAX.basicBandWidth) savingsAllowance = SAVINGS_ALLOWANCES.higherRateAllowance;
  if (taxableTotal > INCOME_TAX.higherBandLimit) savingsAllowance = 0;
  const coveredBySavingsAllowance = Math.min(savingsAllowance, taxableInterest - coveredByStartingRate);

  const taxedFrom = taxableOther + coveredByStartingRate + coveredBySavingsAllowance;
  const amountBetween = (bandStart, bandEnd) =>
    Math.max(Math.min(taxableTotal, bandEnd) - Math.max(taxedFrom, bandStart), 0);
  const taxOnInterest =
    amountBetween(0, INCOME_TAX.basicBandWidth) * rates.basicRate +
    amountBetween(INCOME_TAX.basicBandWidth, INCOME_TAX.higherBandLimit) * rates.higherRate +
    amountBetween(INCOME_TAX.higherBandLimit, Infinity) * rates.additionalRate;

  // Interest that takes income over £100,000 also shrinks the tax-free allowance on other income.
  const extraTaxOnOtherIncome = calculateTaxOnTaxableIncome(taxableOther) - calculateIncomeTax(otherIncome);
  return {
    savingsAllowance, coveredByPersonalAllowance, coveredByStartingRate, coveredBySavingsAllowance,
    taxedInterest: taxableTotal - taxedFrom,
    taxOnInterest, extraTaxOnOtherIncome,
    tax: taxOnInterest + extraTaxOnOtherIncome,
  };
}

export function compareSavingsTax({ otherIncome, interest, rateChoice }) {
  const now = calculateSavingsTax(otherIncome, interest);
  const from2027 = calculateSavingsTax(otherIncome, interest, SAVINGS_TAX_2027[rateChoice]);
  return { now, from2027, extraTax: from2027.tax - now.tax };
}

// ---------- Dividend tax ----------

// Splits dividends into the parts taxed at each rate. Dividends sit on top of other income.
export function calculateDividendTax({ otherIncome, dividends, taxYear }) {
  const rates = SELF_ASSESSMENT_YEARS[taxYear].dividendTax;
  const { salaryTax, dividendTax } = calculateSalaryAndDividendTax(otherIncome, dividends, rates);
  const personalAllowance = getPersonalAllowance(otherIncome + dividends);
  const taxableOther = Math.max(otherIncome - personalAllowance, 0);
  const coveredByPersonalAllowance = Math.min(Math.max(personalAllowance - otherIncome, 0), dividends);
  const taxableDividends = dividends - coveredByPersonalAllowance;
  const coveredByDividendAllowance = Math.min(taxableDividends, rates.allowance);

  const taxedFrom = taxableOther + coveredByDividendAllowance;
  const taxedTo = taxableOther + taxableDividends;
  const amountBetween = (bandStart, bandEnd) =>
    Math.max(Math.min(taxedTo, bandEnd) - Math.max(taxedFrom, bandStart), 0);

  // Dividends that take income over £100,000 also shrink the tax-free allowance on other income.
  const extraTaxOnOtherIncome = salaryTax - calculateIncomeTax(otherIncome);
  const totalTax = dividendTax + extraTaxOnOtherIncome;
  return {
    rates, dividendTax, extraTaxOnOtherIncome, totalTax,
    coveredByPersonalAllowance, coveredByDividendAllowance,
    atBasicRate: amountBetween(0, INCOME_TAX.basicBandWidth),
    atHigherRate: amountBetween(INCOME_TAX.basicBandWidth, INCOME_TAX.higherBandLimit),
    atAdditionalRate: amountBetween(INCOME_TAX.higherBandLimit, Infinity),
    kept: dividends - totalTax,
  };
}

// ---------- Capital gains tax ----------

export function calculateCapitalGainsTax({ salePrice, purchasePrice, costs, losses, otherIncome }) {
  const profit = salePrice - purchasePrice - costs;
  const gainAfterLosses = Math.max(profit - losses, 0);
  const allowanceUsed = Math.min(gainAfterLosses, CAPITAL_GAINS_TAX.allowance);
  const taxableGain = gainAfterLosses - allowanceUsed;

  // Gains use whatever is left of the basic rate band after income.
  const taxableIncome = Math.max(otherIncome - getPersonalAllowance(otherIncome), 0);
  const basicBandLeft = Math.max(INCOME_TAX.basicBandWidth - taxableIncome, 0);
  const atBasicRate = Math.min(taxableGain, basicBandLeft);
  const atHigherRate = taxableGain - atBasicRate;
  const tax = atBasicRate * CAPITAL_GAINS_TAX.basicRate + atHigherRate * CAPITAL_GAINS_TAX.higherRate;
  return { profit, allowanceUsed, taxableGain, atBasicRate, atHigherRate, tax, kept: profit - tax };
}

// ---------- Second job ----------

// Income tax is worked out on both jobs together. National Insurance and student loans are
// worked out on each job separately.
export function calculateSecondJob({ firstSalary, secondSalary, region, loanPlan, hasPostgraduateLoan = false }) {
  const calculateYearlyTax = region === "scotland" ? calculateScottishIncomeTax : calculateIncomeTax;
  const calculateLoans = (salary) =>
    calculateStudentLoan(salary, loanPlan) + calculatePostgraduateLoan(salary, hasPostgraduateLoan);

  const taxOnFirst = calculateYearlyTax(firstSalary);
  const incomeTax = calculateYearlyTax(firstSalary + secondSalary) - taxOnFirst;
  const employeeNI = calculateEmployeeNI(secondSalary);
  const studentLoan = calculateLoans(secondSalary);
  const kept = secondSalary - incomeTax - employeeNI - studentLoan;
  const firstJobTakeHome =
    firstSalary - taxOnFirst - calculateEmployeeNI(firstSalary) - calculateLoans(firstSalary);

  // Tax code BR (SBR in Scotland) takes the basic rate, 20%, from all the second job's pay.
  const takenByBasicCode = secondSalary * INCOME_TAX.basicRate;
  return {
    incomeTax, employeeNI, studentLoan, kept, firstJobTakeHome,
    totalTakeHome: firstJobTakeHome + kept,
    takenByBasicCode,
    basicCodeDifference: takenByBasicCode - incomeTax, // above 0 means too much tax is taken
  };
}

// ---------- Paying off a student loan ----------

function getLoanInterestRate(loanPlan, income, thresholdGrowth) {
  const terms = LOAN_TERMS[loanPlan];
  if (!terms.highestInterestFrom) return terms.lowestInterest;
  const lowerIncome = STUDENT_LOANS.thresholds[loanPlan] * thresholdGrowth;
  const upperIncome = terms.highestInterestFrom * thresholdGrowth;
  const shareOfRange = Math.min(Math.max((income - lowerIncome) / (upperIncome - lowerIncome), 0), 1);
  return terms.lowestInterest + (terms.highestInterest - terms.lowestInterest) * shareOfRange;
}

// Goes month by month until the loan is paid off or written off. Pay and the repayment
// threshold rise once a year, in April. Months are counted from 0 for January.
export function calculateLoanPayoff({
  loanPlan, balance, salary, payRisePercent, thresholdRisePercent, firstRepaymentYear, currentYear, currentMonth,
}) {
  const isPostgraduate = loanPlan === "postgraduate";
  const startThreshold = isPostgraduate ? POSTGRADUATE_LOAN.threshold : STUDENT_LOANS.thresholds[loanPlan];
  const repaymentRate = isPostgraduate ? POSTGRADUATE_LOAN.repaymentRate : STUDENT_LOANS.repaymentRate;
  const writeOffYear = firstRepaymentYear + LOAN_TERMS[loanPlan].writeOffYears;
  const april = 3;

  let year = currentYear;
  let month = currentMonth;
  let amountOwed = balance;
  let income = salary;
  let thresholdGrowth = 1;
  let totalRepaid = 0;
  let lastPaymentYear = currentYear;

  while (amountOwed > 0.005 && (year < writeOffYear || (year === writeOffYear && month < april))) {
    const hasStartedRepaying = year > firstRepaymentYear || (year === firstRepaymentYear && month >= april);
    amountOwed += (amountOwed * getLoanInterestRate(loanPlan, income, thresholdGrowth)) / 12;
    if (hasStartedRepaying) {
      const monthlyRepayment = (Math.max(income - startThreshold * thresholdGrowth, 0) * repaymentRate) / 12;
      const repaid = Math.min(monthlyRepayment, amountOwed);
      amountOwed -= repaid;
      totalRepaid += repaid;
      lastPaymentYear = year;
    }
    month += 1;
    if (month === 12) {
      month = 0;
      year += 1;
    }
    if (month === april) {
      income *= 1 + payRisePercent / 100;
      const announcedThreshold = ANNOUNCED_LOAN_THRESHOLDS[loanPlan]?.[year];
      if (announcedThreshold) thresholdGrowth = announcedThreshold / startThreshold;
      else thresholdGrowth *= 1 + thresholdRisePercent / 100;
    }
  }

  const isPaidOff = amountOwed <= 0.005;
  return {
    monthlyRepayment: (Math.max(salary - startThreshold, 0) * repaymentRate) / 12,
    isPaidOff, totalRepaid, writeOffYear,
    amountWrittenOff: isPaidOff ? 0 : amountOwed,
    endYear: isPaidOff ? lastPaymentYear : writeOffYear,
    hasStartedRepaying: currentYear > firstRepaymentYear || (currentYear === firstRepaymentYear && currentMonth >= april),
  };
}
