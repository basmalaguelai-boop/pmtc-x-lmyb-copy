import { useLocation, useNavigate } from "react-router-dom";
import PhiloNotionMindMap from "@/components/matieres/PhiloNotionMindMap";

export default function PhiloNotionPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const notion = location.state?.notion;
  const level = location.state?.level || "Terminale";

  if (!notion) {
    navigate("/matieres");
    return null;
  }

  return (
    <PhiloNotionMindMap
      key={notion}
      notionLabel={notion}
      level={level}
      onBack={() => navigate("/matieres")}
    />
  );
}