// NodeSchemaPopover — schéma pédagogique attaché DIRECTEMENT sous un nœud.
// Pas de popover flottant, pas de clic pour ouvrir. Repliable d'un clic.

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronRight } from "lucide-react";
import SchemaDiagram from "@/components/tutor/SchemaDiagram";

export default function NodeSchemaPopover({ node, pos, rect, color }) {
  const [collapsed, setCollapsed] = useState(false);
  if (!node.data?.schema?.steps?.length) return null;

  const w = rect?.w || 240;
  const h = rect?.h || 100;
  const gap = 12;
  const schemaX = pos.x;
  const schemaY = pos.y + h + gap;

  return (
    <div className="absolute z-20" style={{ left: schemaX, top: schemaY, width: w }}>
      <motion.div
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-xl shadow-md border-2 p-2"
        style={{ borderColor: (color || "#A685E2") + "55" }}
      >
        <div className="flex items-center justify-between mb-1 px-0.5">
          <span className="text-[10px] font-bold text-slate-500 font-body">🔀 Schéma</span>
          <button
            onClick={(e) => { e.stopPropagation(); setCollapsed(c => !c); }}
            className="p-0.5 rounded hover:bg-slate-100 transition"
            title={collapsed ? "Ouvrir le schéma" : "Replier le schéma"}
          >
            {collapsed ? <ChevronRight className="w-3 h-3 text-slate-400" /> : <ChevronDown className="w-3 h-3 text-slate-400" />}
          </button>
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <SchemaDiagram schema={node.data.schema} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}