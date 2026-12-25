import {
  CLASS_4_NI,
  CORPORATION_TAX,
  DIVIDEND_TAX,
  EMPLOYEE_NI,
  EMPLOYER_NI,
  INCOME_TAX,
  STAMP_DUTY,
  STUDENT_LOANS,
  TRADING_ALLOWANCE,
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
  const taxableIncome = Math.max(totalIncome - getPersonalAllowance(totalIncome), 0);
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

// Tax on a small salary with dividends stacked on top of it.
export function calculateSalaryAndDividendTax(salary, dividends) {
  const personalAllowance = getPersonalAllowance(salary + dividends);
  const taxableSalary = Math.max(salary - personalAllowance, 0);
  const allowanceLeft = Math.max(personalAllowance - salary, 0);
  const taxableDividends = Math.max(dividends - allowanceLeft, 0);

  // The salary is always small enough here to sit inside the basic rate band.
  const salaryTax = taxableSalary * INCOME_TAX.basicRate;

  // The dividend allowance is taxed at 0% but still uses up part of the band.
  const dividendStart = taxableSalary + Math.min(taxableDividends, DIVIDEND_TAX.allowance);
  const dividendEnd = taxableSalary + taxableDividends;
  const dividendsBetween = (bandStart, bandEnd) =>
    Math.max(Math.min(dividendEnd, bandEnd) - Math.max(dividendStart, bandStart), 0);

  const dividendTax =
    dividendsBetween(0, INCOME_TAX.basicBandWidth) * DIVIDEND_TAX.basicRate +
    dividendsBetween(INCOME_TAX.basicBandWidth, INCOME_TAX.higherBandLimit) * DIVIDEND_TAX.higherRate +
    dividendsBetween(INCOME_TAX.higherBandLimit, Infinity) * DIVIDEND_TAX.additionalRate;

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

export function calculateStudentLoan(totalIncome, loanPlan) {
  const repaymentThreshold = STUDENT_LOANS.thresholds[loanPlan];
  if (repaymentThreshold === undefined) return 0;
  return Math.max(totalIncome - repaymentThreshold, 0) * STUDENT_LOANS.repaymentRate;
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

export function calculateContractorPay({
  dayRate,
  daysPerWeek,
  weeksPerYear,
  ir35Status,
  loanPlan,
  monthlyExpenses,
}) {
  const grossAnnual = dayRate * daysPerWeek * weeksPerYear;

  if (ir35Status === "inside") {
    const incomeTax = calculateIncomeTax(grossAnnual);
    const employeeNI = calculateEmployeeNI(grossAnnual);
    const studentLoan = calculateStudentLoan(grossAnnual, loanPlan);
    const totalDeductions = incomeTax + employeeNI + studentLoan;
    const netAnnual = grossAnnual - totalDeductions;
    return {
      grossAnnual, incomeTax, employeeNI, studentLoan, totalDeductions, netAnnual,
      salary: 0, expenses: 0, employerNI: 0, corporationTax: 0, dividendTax: 0,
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
  const totalDeductions = salaryTax + employerNI + corporationTax + dividendTax + studentLoan;
  const netAnnual = availableMoney - totalDeductions;

  return {
    grossAnnual, salary, expenses, employerNI, corporationTax, dividends, dividendTax,
    studentLoan, totalDeductions, netAnnual,
    incomeTax: salaryTax,
    employeeNI: 0,
    netMonthly: netAnnual / 12,
  };
}

// ---------- Side hustle ----------

export function calculateSideHustleTax(employmentSalary, sideIncome, expenses) {
  const usesTradingAllowance = expenses < TRADING_ALLOWANCE;
  const deduction = usesTradingAllowance ? Math.min(TRADING_ALLOWANCE, sideIncome) : expenses;
  const taxableProfit = Math.max(sideIncome - deduction, 0);
  const totalIncome = employmentSalary + taxableProfit;

  // The extra tax caused by the side income, including any lost personal allowance.
  const incomeTax = calculateIncomeTax(totalIncome) - calculateIncomeTax(employmentSalary);
  const class4NI = calculateClass4NI(taxableProfit);
  const totalTax = incomeTax + class4NI;

  let taxBand = "Additional (45%)";
  if (totalIncome <= INCOME_TAX.personalAllowance) taxBand = "Within personal allowance";
  else if (totalIncome <= INCOME_TAX.personalAllowance + INCOME_TAX.basicBandWidth) taxBand = "Basic (20%)";
  else if (totalIncome <= INCOME_TAX.higherBandLimit) taxBand = "Higher (40%)";

  return {
    sideIncome, expenses, deduction, usesTradingAllowance, taxableProfit, totalIncome,
    incomeTax, class4NI, totalTax, taxBand,
    takeHome: sideIncome - expenses - totalTax,
    effectiveRate: sideIncome > 0 ? (totalTax / sideIncome) * 100 : 0,
    needsTaxReturn: sideIncome > TRADING_ALLOWANCE,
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
