// Every tax figure on the site lives in this file.
// Check each source below on GOV.UK whenever a new tax year starts (6 April)
// or a Budget changes something, then run `npm test`.

export const TAX_YEAR = "2026/27";
export const RATES_CHECKED_ON = "December 2026";

// https://www.gov.uk/stamp-duty-land-tax/residential-property-rates
export const STAMP_DUTY = {
  standardBands: [
    { min: 0, max: 125000, rate: 0 },
    { min: 125000, max: 250000, rate: 0.02 },
    { min: 250000, max: 925000, rate: 0.05 },
    { min: 925000, max: 1500000, rate: 0.10 },
    { min: 1500000, max: Infinity, rate: 0.12 },
  ],
  firstTimeBuyerBands: [
    { min: 0, max: 300000, rate: 0 },
    { min: 300000, max: 500000, rate: 0.05 },
  ],
  firstTimeBuyerMaxPrice: 500000,
  additionalPropertySurcharge: 0.05,
  // The surcharge does not apply to purchases under this price.
  additionalPropertyMinPrice: 40000,
};

// https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027
// Income tax rates here are for England, Wales and Northern Ireland, not Scotland.
export const INCOME_TAX = {
  personalAllowance: 12570,
  allowanceTaperStart: 100000,
  basicBandWidth: 37700,
  higherBandLimit: 125140,
  basicRate: 0.20,
  higherRate: 0.40,
  additionalRate: 0.45,
};

// https://www.gov.uk/tax-on-dividends
export const DIVIDEND_TAX = {
  allowance: 500,
  basicRate: 0.1075,
  higherRate: 0.3575,
  additionalRate: 0.3935,
};

// https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027
export const EMPLOYEE_NI = {
  primaryThreshold: 12570,
  upperEarningsLimit: 50270,
  mainRate: 0.08,
  upperRate: 0.02,
};

export const EMPLOYER_NI = {
  secondaryThreshold: 5000,
  rate: 0.15,
};

// https://www.gov.uk/self-employed-national-insurance-rates
// Compulsory Class 2 no longer exists, so only Class 4 is charged.
export const CLASS_4_NI = {
  lowerProfitsLimit: 12570,
  upperProfitsLimit: 50270,
  mainRate: 0.06,
  upperRate: 0.02,
};

// https://www.gov.uk/corporation-tax-rates
export const CORPORATION_TAX = {
  smallProfitsRate: 0.19,
  mainRate: 0.25,
  lowerLimit: 50000,
  upperLimit: 250000,
  marginalReliefFraction: 3 / 200,
};

// https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027
export const STUDENT_LOANS = {
  repaymentRate: 0.09,
  thresholds: {
    plan1: 26900,
    plan2: 29385,
    plan4: 33795,
    plan5: 25000,
  },
};

// Master's and doctoral loans in England and Wales. Repaid on top of any other student loan.
// The threshold and rate are the same in 2025/26 and 2026/27.
// https://www.gov.uk/repaying-your-student-loan/what-you-pay
export const POSTGRADUATE_LOAN = {
  repaymentRate: 0.06,
  threshold: 21000,
};

// https://www.gov.uk/guidance/tax-free-allowances-on-property-and-trading-income
export const TRADING_ALLOWANCE = 1000;

// Bands of taxable income, after the personal allowance.
// https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027
export const SCOTTISH_INCOME_TAX_BANDS = [
  { min: 0, max: 3967, rate: 0.19 },
  { min: 3967, max: 16956, rate: 0.20 },
  { min: 16956, max: 31092, rate: 0.21 },
  { min: 31092, max: 62430, rate: 0.42 },
  { min: 62430, max: 125140, rate: 0.45 },
  { min: 125140, max: Infinity, rate: 0.48 },
];

// Figures that differ between the tax years people can file for.
// The personal allowance, income tax bands and Class 4 rates above are the same in both years.
// https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2025-to-2026
// https://www.gov.uk/government/publications/rates-and-allowances-income-tax/income-tax-rates-and-allowances-current-and-past
export const SELF_ASSESSMENT_YEARS = {
  "2025/26": {
    dividendTax: { allowance: 500, basicRate: 0.0875, higherRate: 0.3375, additionalRate: 0.3935 },
    // Plan 5 repayments had not started in this year.
    studentLoanThresholds: { plan1: 26065, plan2: 28470, plan4: 32745 },
    january: "31 January 2027",
    july: "31 July 2027",
  },
  "2026/27": {
    dividendTax: DIVIDEND_TAX,
    studentLoanThresholds: STUDENT_LOANS.thresholds,
    january: "31 January 2028",
    july: "31 July 2028",
  },
};

// https://www.gov.uk/understand-self-assessment-bill/payments-on-account
export const PAYMENTS_ON_ACCOUNT = {
  minimumBill: 1000,
  maximumShareTaxedAtSource: 0.8,
};
