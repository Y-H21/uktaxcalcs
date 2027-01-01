// Every calculator on the site. The home page, footer links, related links and
// search engine details are all built from this list, so add new calculators here,
// then add the route in App.jsx and the address in public/sitemap.xml.

export const CATEGORIES = [
  { id: "self-employed", title: "Self-employed and side income" },
  { id: "pay", title: "Your pay" },
  { id: "investments", title: "Savings and investments" },
  { id: "property", title: "Homes and landlords" },
];

export const CALCULATORS = [
  {
    path: "/self-assessment", category: "self-employed", linkLabel: "Self Assessment",
    title: "Self Assessment Calculator", icon: "🧾", tag: "Due 31 January", color: "#92400e",
    description: "Work out what you'll owe HMRC on 31 January and 31 July, including payments on account.",
    related: ["/late-tax-return-penalty", "/making-tax-digital", "/side-hustle-tax"],
  },
  {
    path: "/side-hustle-tax", category: "self-employed", linkLabel: "Side hustle tax",
    title: "Side Hustle Tax Calculator", icon: "⚡", tag: "Side income", color: "#7e22ce",
    description: "Earning extra alongside your job? See how much tax you'll owe on your side income.",
    related: ["/trading-allowance-2027", "/self-assessment", "/second-job-tax"],
  },
  {
    path: "/trading-allowance-2027", category: "self-employed", linkLabel: "£3,000 trading allowance",
    title: "£3,000 Trading Allowance Calculator", icon: "🛍️", tag: "From April 2027", color: "#a16207",
    description: "The tax-free amount for side income is due to go from £1,000 to £3,000. See what you'd save.",
    related: ["/side-hustle-tax", "/self-assessment", "/making-tax-digital"],
  },
  {
    path: "/late-tax-return-penalty", category: "self-employed", linkLabel: "Late tax return penalty",
    title: "Late Tax Return Penalty Calculator", icon: "⏰", tag: "Missed deadline", color: "#b91c1c",
    description: "Missed 31 January? See the penalties and interest for sending your tax return or paying late.",
    related: ["/self-assessment", "/side-hustle-tax", "/making-tax-digital"],
  },
  {
    path: "/making-tax-digital", category: "self-employed", linkLabel: "Making Tax Digital",
    title: "Making Tax Digital Checker", icon: "📱", tag: "New for 2027", color: "#be185d",
    description: "Self-employed or a landlord? Find out if you have to join in April 2027, and when your first update is due.",
    related: ["/self-assessment", "/landlord-tax-2027", "/side-hustle-tax"],
  },
  {
    path: "/contractor", category: "self-employed", linkLabel: "Contractor pay",
    title: "Contractor and Umbrella Pay", icon: "💼", tag: "Contractors", color: "#1e40af",
    description: "See what you'll take home from your day rate through a limited company or an umbrella company.",
    related: ["/dividend-tax", "/self-assessment", "/income-tax"],
  },
  {
    path: "/income-tax", category: "pay", linkLabel: "Income tax",
    title: "Income Tax Calculator", icon: "💷", tag: "Employees", color: "#115e59",
    description: "See your take-home pay after income tax, National Insurance, pension and student loans. Includes bonuses, master's loans and Scotland.",
    related: ["/second-job-tax", "/student-loan", "/side-hustle-tax"],
  },
  {
    path: "/second-job-tax", category: "pay", linkLabel: "Second job tax",
    title: "Second Job Tax Calculator", icon: "👥", tag: "Two jobs", color: "#a21caf",
    description: "See what you'll keep from a second job, and whether your tax codes are taking the right amount.",
    related: ["/income-tax", "/side-hustle-tax", "/student-loan"],
  },
  {
    path: "/student-loan", category: "pay", linkLabel: "Student loan",
    title: "Student Loan Repayment Calculator", icon: "🎓", tag: "Graduates", color: "#0369a1",
    description: "See what you'll repay each month, and roughly when your loan will be paid off or written off.",
    related: ["/income-tax", "/second-job-tax", "/side-hustle-tax"],
  },
  {
    path: "/savings-tax-2027", category: "investments", linkLabel: "Savings tax 2027",
    title: "Savings Interest Tax Calculator", icon: "💰", tag: "From April 2027", color: "#0f766e",
    description: "See the tax on your savings interest now, and how much more you'd pay from April 2027.",
    related: ["/dividend-tax", "/income-tax", "/landlord-tax-2027"],
  },
  {
    path: "/dividend-tax", category: "investments", linkLabel: "Dividend tax",
    title: "Dividend Tax Calculator", icon: "🪙", tag: "Higher rates", color: "#3f6212",
    description: "Work out the tax on dividends from shares or your own company, on top of your salary.",
    related: ["/savings-tax-2027", "/contractor", "/capital-gains-tax"],
  },
  {
    path: "/capital-gains-tax", category: "investments", linkLabel: "Capital gains tax",
    title: "Capital Gains Tax Calculator", icon: "🏷️", tag: "Selling assets", color: "#9f1239",
    description: "Selling shares, crypto or a second home? See the tax on your profit and when it's due.",
    related: ["/dividend-tax", "/self-assessment", "/stamp-duty"],
  },
  {
    path: "/stamp-duty", category: "property", linkLabel: "Stamp duty",
    title: "Stamp Duty Calculator", icon: "🏠", tag: "Home buyers", color: "#0b7a4b",
    description: "Work out stamp duty in England and Northern Ireland for standard buyers, first-time buyers and additional properties.",
    related: ["/mortgage", "/rental-yield", "/capital-gains-tax"],
  },
  {
    path: "/mortgage", category: "property", linkLabel: "Mortgage",
    title: "Mortgage Affordability Calculator", icon: "🏦", tag: "Borrowing", color: "#2d6a4f",
    description: "Estimate how much you could borrow at 4.5 times your income, and what it would cost each month.",
    related: ["/stamp-duty", "/income-tax", "/rental-yield"],
  },
  {
    path: "/landlord-register", category: "property", linkLabel: "Landlord register",
    title: "Landlord Register Checker", icon: "🗝️", tag: "Landlords", color: "#4338ca",
    description: "Find your region's deadline to register your rental property in England, and your exact first payment.",
    related: ["/landlord-tax-2027", "/making-tax-digital", "/rental-yield"],
  },
  {
    path: "/landlord-tax-2027", category: "property", linkLabel: "Landlord tax 2027",
    title: "Landlord Tax Rise Calculator", icon: "📈", tag: "Landlords", color: "#166534",
    description: "See how much more tax you'll pay on your rent from April 2027, with mortgage interest included.",
    related: ["/landlord-register", "/making-tax-digital", "/rental-yield"],
  },
  {
    path: "/rental-yield", category: "property", linkLabel: "Rental yield",
    title: "Rental Yield Calculator", icon: "📊", tag: "Landlords", color: "#065f46",
    description: "Work out gross yield, net yield and monthly cashflow for a buy-to-let property.",
    related: ["/landlord-tax-2027", "/stamp-duty", "/landlord-register"],
  },
];

export const OTHER_PAGES = [
  { path: "/about", linkLabel: "About and contact" },
  { path: "/privacy", linkLabel: "Privacy" },
  { path: "/terms", linkLabel: "Terms" },
];

export const findCalculator = (path) => CALCULATORS.find((calculator) => calculator.path === path);
