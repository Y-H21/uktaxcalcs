// Paid recommendations. A partner only shows once it is approved AND has the real
// tracking link from the programme, so nothing here is live until both are filled in.
//
// To switch one on:
//   1. Get accepted by the programme and copy your own tracking link into "url".
//   2. Set "approved" to true.
//   3. Check the wording in "text" is allowed by the programme and is still true.
//
// Avoid mortgages, loans, insurance, investments and pensions. Promoting those can
// need approval from a firm authorised by the Financial Conduct Authority.
export const PARTNERS = [
  {
    id: "taxfix",
    name: "Taxfix",
    text: "Get an accountant to prepare and send your tax return.",
    pages: ["/self-assessment", "/late-tax-return-penalty", "/side-hustle-tax", "/trading-allowance-2027", "/capital-gains-tax", "/dividend-tax"],
    programme: "https://taxfix.com/en-uk/affiliates/",
    approved: false,
    url: "",
  },
  {
    id: "xero",
    name: "Xero",
    text: "Bookkeeping software for sole traders, landlords and small companies.",
    pages: ["/making-tax-digital", "/contractor"],
    programme: "https://www.xero.com/uk/affiliate-program/",
    approved: false,
    url: "",
  },
  {
    id: "sage",
    name: "Sage",
    text: "Accounting software for small businesses.",
    pages: ["/making-tax-digital", "/contractor"],
    programme: "https://www.sage.com/en-gb/support/affiliate-programme/",
    approved: false,
    url: "",
  },
  {
    id: "landlord-vision",
    name: "Landlord Vision",
    text: "Software for keeping track of rent, costs and tax.",
    pages: ["/landlord-tax-2027", "/landlord-register", "/rental-yield"],
    programme: "https://landlordvision.co.uk/landlord-software-affiliate-programme.html",
    approved: false,
    url: "",
  },
];

export const isLivePartner = (partner) => partner.approved === true && /^https:\/\/\S+$/.test(partner.url);

export const getPartnersForPage = (path, partners = PARTNERS) =>
  partners.filter((partner) => isLivePartner(partner) && partner.pages.includes(path)).slice(0, 2);
