import { Routes, Route } from "react-router-dom";
import SiteHeader from "./components/SiteHeader";
import Homepage from "./pages/Homepage";
import IncomeTax from "./pages/IncomeTax";
import SelfAssessment from "./pages/SelfAssessment";
import StampDuty from "./pages/StampDuty";
import Mortgage from "./pages/Mortgage";
import Contractor from "./pages/Contractor";
import RentalYield from "./pages/RentalYield";
import SideHustleTax from "./pages/SideHustleTax";
import MakingTaxDigital from "./pages/MakingTaxDigital";
import LandlordRegister from "./pages/LandlordRegister";
import LandlordTax from "./pages/LandlordTax";
import Privacy from "./pages/Privacy";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <>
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
        <Route path="/making-tax-digital" element={<MakingTaxDigital />} />
        <Route path="/landlord-register" element={<LandlordRegister />} />
        <Route path="/landlord-tax-2027" element={<LandlordTax />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
