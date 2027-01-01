import { Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import SiteHeader from "./components/SiteHeader";
import SiteTracking from "./components/SiteTracking";
import Homepage from "./pages/Homepage";
import IncomeTax from "./pages/IncomeTax";
import SelfAssessment from "./pages/SelfAssessment";
import StampDuty from "./pages/StampDuty";
import Mortgage from "./pages/Mortgage";
import Contractor from "./pages/Contractor";
import RentalYield from "./pages/RentalYield";
import SideHustleTax from "./pages/SideHustleTax";
import TradingAllowance from "./pages/TradingAllowance";
import LatePenalty from "./pages/LatePenalty";
import MakingTaxDigital from "./pages/MakingTaxDigital";
import LandlordRegister from "./pages/LandlordRegister";
import LandlordTax from "./pages/LandlordTax";
import SecondJobTax from "./pages/SecondJobTax";
import StudentLoan from "./pages/StudentLoan";
import SavingsTax from "./pages/SavingsTax";
import DividendTax from "./pages/DividendTax";
import CapitalGainsTax from "./pages/CapitalGainsTax";
import About from "./pages/About";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to the main content</a>
      <ScrollToTop />
      <SiteHeader />
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/income-tax" element={<IncomeTax />} />
        <Route path="/self-assessment" element={<SelfAssessment />} />
        <Route path="/stamp-duty" element={<StampDuty />} />
        <Route path="/mortgage" element={<Mortgage />} />
        <Route path="/contractor" element={<Contractor />} />
        <Route path="/rental-yield" element={<RentalYield />} />
        <Route path="/side-hustle-tax" element={<SideHustleTax />} />
        <Route path="/trading-allowance-2027" element={<TradingAllowance />} />
        <Route path="/late-tax-return-penalty" element={<LatePenalty />} />
        <Route path="/making-tax-digital" element={<MakingTaxDigital />} />
        <Route path="/landlord-register" element={<LandlordRegister />} />
        <Route path="/landlord-tax-2027" element={<LandlordTax />} />
        <Route path="/second-job-tax" element={<SecondJobTax />} />
        <Route path="/student-loan" element={<StudentLoan />} />
        <Route path="/savings-tax-2027" element={<SavingsTax />} />
        <Route path="/dividend-tax" element={<DividendTax />} />
        <Route path="/capital-gains-tax" element={<CapitalGainsTax />} />
        <Route path="/about" element={<About />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <SiteTracking />
    </>
  );
}
