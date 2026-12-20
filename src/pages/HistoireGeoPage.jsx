import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import HistoireGeoHub from "@/components/matieres/HistoireGeoHub";

export default function HistoireGeoPage() {
  const navigate = useNavigate();
  return (
    <div className="p-6 lg:p-10 min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-teal-50">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto">
        <HistoireGeoHub onBack={() => navigate("/matieres")} />
      </motion.div>
    </div>
  );
}