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

// Paid by employers with a pay bill over £3 million, which includes most umbrella companies.
// They take it, and employer NI, out of the contractor's assignment rate.
// https://www.gov.uk/guidance/working-through-an-umbrella-company
export const APPRENTICESHIP_LEVY_RATE = 0.005;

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

// Interest rates and write-off times, checked December 2026. Interest usually changes each September.
// https://www.gov.uk/repaying-your-student-loan/what-you-pay
// https://www.gov.uk/repaying-your-student-loan/when-your-student-loan-gets-written-off-or-cancelled
// Plan 2 interest rises with income, from lowestInterest at the repayment threshold to highestInterest.
export const LOAN_TERMS = {
  plan1: { lowestInterest: 0.041, highestInterest: 0.041, writeOffYears: 25 },
  plan2: { lowestInterest: 0.041, highestInterest: 0.06, highestInterestFrom: 52885, writeOffYears: 30 },
  plan4: { lowestInterest: 0.041, highestInterest: 0.041, writeOffYears: 30 },
  plan5: { lowestInterest: 0.041, highestInterest: 0.041, writeOffYears: 40 },
  postgraduate: { lowestInterest: 0.06, highestInterest: 0.06, writeOffYears: 30 },
};

// Repayment limits already announced for later years, by the April they start. Any year not listed is a guess.
// https://www.gov.uk/government/news/student-loans-repayment-threshold-announcement
// Plan 2 stays the same until April 2030:
// https://explore-education-statistics.service.gov.uk/data-catalogue/data-set/47a0f71c-157e-4933-88ec-6adfac4950f1
export const ANNOUNCED_LOAN_THRESHOLDS = {
  plan2: { 2027: 29385, 2028: 29385, 2029: 29385 },
  plan5: { 2027: 26025 },
  postgraduate: { 2027: 21000 },
};

// https://www.gov.uk/capital-gains-tax/rates
export const CAPITAL_GAINS_TAX = {
  allowance: 3000,
  basicRate: 0.18,
  higherRate: 0.24,
  propertyReportingDays: 60,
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

// Announced in the October 2026 Budget. Needs Finance Bill 2026-27 to pass. The income level where
// self-employed people have to send a tax return is due to rise to the same amount.
// https://www.gov.uk/government/publications/income-tax-increasing-the-trading-allowance/increasing-the-trading-allowance
export const TRADING_ALLOWANCE_FROM_2027 = 3000;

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

// https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2025-to-2026
const SCOTTISH_INCOME_TAX_BANDS_2025 = [
  { min: 0, max: 2827, rate: 0.19 },
  { min: 2827, max: 14921, rate: 0.20 },
  { min: 14921, max: 31092, rate: 0.21 },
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
    scottishBands: SCOTTISH_INCOME_TAX_BANDS_2025,
    // Plan 5 repayments had not started in this year.
    studentLoanThresholds: { plan1: 26065, plan2: 28470, plan4: 32745 },
    january: "31 January 2027",
    july: "31 July 2027",
  },
  "2026/27": {
    dividendTax: DIVIDEND_TAX,
    scottishBands: SCOTTISH_INCOME_TAX_BANDS,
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

// Penalties for a 2025/26 tax return that's sent or paid late.
// https://www.gov.uk/self-assessment-tax-returns/penalties
// The exact days come from HMRC's own examples and definitions:
// https://www.gov.uk/hmrc-internal-manuals/compliance-handbook/ch62140 (sending)
// https://www.gov.uk/hmrc-internal-manuals/compliance-handbook/ch155100 (paying)
// Interest follows the Bank of England rate, so it can change during the year:
// https://www.gov.uk/government/publications/rates-and-allowances-hmrc-interest-rates-for-late-and-early-payments/rates-and-allowances-hmrc-interest-rates
export const LATE_TAX_RETURN = {
  taxYear: "2025/26",
  deadline: "2027-01-31",
  firstPenalty: 100,
  dailyPenalty: 10,
  dailyPenaltyStarts: "2027-05-01",
  mostDailyPenaltyDays: 90,
  // Each of these is 5% of the tax due, or £300 if that's more.
  furtherPenaltyDates: ["2027-08-01", "2028-02-01"],
  furtherPenaltyMinimum: 300,
  // Each of these is 5% of the tax still unpaid.
  latePaymentPenaltyDates: ["2027-03-03", "2027-08-03", "2028-02-03"],
  penaltyRate: 0.05,
  interestRate: 0.08,
};

// Who has to join Making Tax Digital for Income Tax, and when. Highest threshold first.
// https://www.gov.uk/guidance/find-out-if-and-when-you-need-to-use-making-tax-digital-for-income-tax
export const MAKING_TAX_DIGITAL_STAGES = [
  { threshold: 50000, incomeYear: "2024/25", startDate: "6 April 2026", firstUpdate: "7 August 2026" },
  { threshold: 30000, incomeYear: "2025/26", startDate: "6 April 2027", firstUpdate: "7 August 2027" },
  { threshold: 20000, incomeYear: "2026/27", startDate: "6 April 2028", firstUpdate: "7 August 2028" },
];

// England's landlord register ("Register your rental property").
// https://www.gov.uk/guidance/register-your-rental-property-service-guidance-for-landlords
export const LANDLORD_REGISTER = {
  yearlyFee: 65,
  serviceOpened: "2026-12-15",
  chargingStarts: "2027-11-15",
  regions: [
    { id: "west-midlands", name: "West Midlands", places: "Birmingham, Coventry, Stoke-on-Trent", opens: "2026-12-15", deadline: "2027-03-14" },
    { id: "east-of-england", name: "East of England", places: "Norwich, Cambridge, Luton, Southend", opens: "2027-01-15", deadline: "2027-04-14" },
    { id: "east-midlands", name: "East Midlands", places: "Nottingham, Leicester, Derby", opens: "2027-02-15", deadline: "2027-05-14" },
    { id: "south-east", name: "South East", places: "Brighton, Oxford, Southampton, Kent", opens: "2027-03-15", deadline: "2027-06-14" },
    { id: "yorkshire", name: "Yorkshire and Humberside", places: "Leeds, Sheffield, Hull, York", opens: "2027-04-15", deadline: "2027-07-14" },
    { id: "north-west", name: "North West", places: "Manchester, Liverpool, Preston", opens: "2027-05-15", deadline: "2027-08-14" },
    { id: "north-east", name: "North East", places: "Newcastle, Sunderland, Durham", opens: "2027-06-15", deadline: "2027-09-14" },
    { id: "london", name: "London", places: "all London boroughs", opens: "2027-07-15", deadline: "2027-10-14" },
    { id: "south-west", name: "South West", places: "Bristol, Plymouth, Exeter, Bournemouth", opens: "2027-08-15", deadline: "2027-11-14" },
  ],
};

// Tax on rental profit from 6 April 2027 in England, Wales and Northern Ireland.
// Mortgage interest relief is given at the property basic rate.
// "enacted" is the law today: https://www.legislation.gov.uk/ukpga/2026/11/section/7
// "announced" is Budget 2026 and needs Finance Bill 2026-27 to pass:
// https://www.gov.uk/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar
export const PROPERTY_TAX_2027 = {
  announced: { basicRate: 0.24, higherRate: 0.44, additionalRate: 0.49 },
  enacted: { basicRate: 0.22, higherRate: 0.42, additionalRate: 0.47 },
};

// Interest you can earn before tax. The same in 2026/27 and 2027/28.
// https://www.gov.uk/apply-tax-free-interest-on-savings
// https://www.gov.uk/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/annex-a-rates-and-allowances
export const SAVINGS_ALLOWANCES = {
  startingRateLimit: 5000,
  basicRateAllowance: 1000,
  higherRateAllowance: 500,
};

// Tax on savings interest from 6 April 2027, across the whole UK, Scotland included.
// "enacted" is the law today (section 5 of the Finance Act 2026). "announced" is Budget 2026 and needs Finance Bill 2026-27 to pass:
// https://www.gov.uk/government/publications/income-tax-changes-to-tax-rates-for-property-and-savings-income/income-tax-changes-to-tax-rates-for-property-and-savings-income
export const SAVINGS_TAX_2027 = {
  announced: { basicRate: 0.24, higherRate: 0.44, additionalRate: 0.49 },
  enacted: { basicRate: 0.22, higherRate: 0.42, additionalRate: 0.47 },
};
