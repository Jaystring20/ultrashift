import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { PageTransition } from "./PageTransition";
import Index from "@/pages/Index";
import About from "@/pages/About";
import Services from "@/pages/Services";
import ServicePage from "@/pages/services/ServicePage";
import Contact from "@/pages/Contact";
import Insights from "@/pages/Insights";
import ClarityLab from "@/pages/ClarityLab";
import ClarityDashboard from "@/pages/clarity/ClarityDashboard";
import ClarityStage from "@/pages/clarity/ClarityStage";
import ClarityPersonalityAssessment from "@/pages/clarity/ClarityPersonalityAssessment";
import ClarityAssessment from "@/pages/clarity/ClarityAssessment";
import ClaritySnapshotAssessment from "@/pages/clarity/ClaritySnapshotAssessment";
import ClarityLogin from "@/pages/clarity/ClarityLogin";
import ClarityReceipt from "@/pages/clarity/ClarityReceipt";
import ClarityResetPassword from "@/pages/clarity/ClarityResetPassword";
import ClarityAdmin from "@/pages/clarity/ClarityAdmin";
import ClarityDiscoveryMap from "@/pages/clarity/ClarityDiscoveryMap";
import ClarityParticipant from "@/pages/clarity/ClarityParticipant";
import ClarityProgrammes from "@/pages/clarity/ClarityProgrammes";
import ClarityRegister from "@/pages/clarity/ClarityRegister";
import NotFound from "@/pages/NotFound";

export function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Index /></PageTransition>} />
        <Route path="/about" element={<PageTransition><About /></PageTransition>} />
        <Route path="/services" element={<PageTransition><Services /></PageTransition>} />
        <Route path="/services/:slug" element={<PageTransition><ServicePage /></PageTransition>} />
        <Route path="/contact" element={<PageTransition><Contact /></PageTransition>} />
        <Route path="/insights" element={<PageTransition><Insights /></PageTransition>} />
        <Route path="/clarity-lab" element={<PageTransition><ClarityLab /></PageTransition>} />
        <Route path="/clarity-lab/register" element={<PageTransition><ClarityRegister /></PageTransition>} />
        <Route path="/clarity-lab/programmes" element={<PageTransition><ClarityProgrammes /></PageTransition>} />
        <Route path="/clarity-lab/reset-password" element={<PageTransition><ClarityResetPassword /></PageTransition>} />
        <Route path="/clarity-lab/receipt" element={<PageTransition><ClarityReceipt /></PageTransition>} />
        <Route path="/clarity-lab/sign-in" element={<PageTransition><ClarityLogin /></PageTransition>} />
        <Route path="/clarity-lab/admin" element={<PageTransition><ClarityAdmin /></PageTransition>} />
        <Route path="/clarity-lab/admin/participants/:enrolmentId" element={<PageTransition><ClarityParticipant /></PageTransition>} />
        <Route path="/clarity-lab/dashboard" element={<PageTransition><ClarityDashboard /></PageTransition>} />
        <Route path="/clarity-lab/dashboard/frame/assessment" element={<PageTransition><ClarityAssessment /></PageTransition>} />
        <Route path="/clarity-lab/dashboard/personality/assessment" element={<PageTransition><ClarityPersonalityAssessment /></PageTransition>} />
        <Route path="/clarity-lab/dashboard/snapshot/assessment" element={<PageTransition><ClaritySnapshotAssessment /></PageTransition>} />
        <Route path="/clarity-lab/dashboard/map" element={<PageTransition><ClarityDiscoveryMap /></PageTransition>} />
        <Route path="/clarity-lab/dashboard/:stage" element={<PageTransition><ClarityStage /></PageTransition>} />
        <Route path="/2026-coaching" element={<Navigate to="/clarity-lab" replace />} />
        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
}
