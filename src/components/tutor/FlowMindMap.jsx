import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, X } from "lucide-react";
import AddBranchModal from "@/components/tutor/AddBranchModal";
import VisualizationRenderer from "@/components/tutor/visualizations/VisualizationRenderer";
import BrainMascot from "@/components/tutor/BrainMascot";
import MindMapCanvas from "./mindmap/MindMapCanvas";
import MindMapExplorerPanel from "./mindmap/MindMapExplorerPanel";

// Enveloppe de la carte mentale : le canevas (disposition, zoom, déplacement,
// repli) vit dans MindMapCanvas ; cette enveloppe garde les outils autour de la
// carte — ajout de branche, visualisation interactive, détails d'un nœud,
// mascotte — sans rien changer au reste du tuteur.
export default function FlowMindMap({
  nodes,
  edges,
  activeNodeIds = [],
  activeEdgeIds = [],
  speaking,
  thinking,
  visualizations = [],
  onAddNode,
  onEditNode,
  onDeleteNode,
  courseText,
  mood,
  revealedNodeIds,
  progressRef,
  onNodeDeepen,
  onBlockAnswer,
  deepenNodeId,
  highlightedNodeId,
  subject = "",
  chapter = "",
}) {
  const [expandedNode, setExpandedNode] = useState(null);
  const [addBranchTarget, setAddBranchTarget] = useState(null);
  const [showVizModal, setShowVizModal] = useState(null);
  const [vizProgress, setVizProgress] = useState(1);
  const expansionCacheRef = useRef({});
  const vizRafRef = useRef(null);

  // Le schéma du modal suit la parole (progressRef écrit par la page).
  useEffect(() => {
    if (!showVizModal || !progressRef) return;
    let last = -1;
    function tick() {
      const value = progressRef?.current ?? 1;
      if (value !== last) { last = value; setVizProgress(value); }
      if (value < 1) vizRafRef.current = requestAnimationFrame(tick);
    }
    vizRafRef.current = requestAnimationFrame(tick);
    return () => { if (vizRafRef.current) cancelAnimationFrame(vizRafRef.current); };
  }, [showVizModal, progressRef]);

  function openExplorer(node) {
    setExpandedNode({
      id: node.id,
      label: node.data?.label,
      type: node.data?.type,
      description: node.data?.description,
      formula: node.data?.formula,
      example: node.data?.example,
      bullets: node.data?.bullets,
      block: node.data?.block,
      full: node,
    });
  }

  return (
    <div className="relative w-full h-full">
      <MindMapCanvas
        nodes={nodes}
        edges={edges}
        activeNodeIds={activeNodeIds}
        activeEdgeIds={activeEdgeIds}
        revealedNodeIds={revealedNodeIds}
        highlightedNodeId={highlightedNodeId}
        deepenNodeId={deepenNodeId}
        speaking={speaking}
        subject={subject}
        chapter={chapter}
        onNodeDeepen={onNodeDeepen}
        onAddNode={onAddNode}
        onEditNode={onEditNode}
        onDeleteNode={onDeleteNode}
        onExplore={openExplorer}
        onBlockAnswer={onBlockAnswer}
        onRequestAdd={(id, label) => setAddBranchTarget({ id, label })}
      />

      {addBranchTarget && (
        <AddBranchModal
          parentNodeLabel={addBranchTarget.label}
          existingLabels={nodes.map((n) => n.data?.label).filter(Boolean)}
          courseText={courseText}
          onClose={() => setAddBranchTarget(null)}
          onAdd={(label) => {
            onAddNode?.(addBranchTarget.id, label);
            setAddBranchTarget(null);
          }}
        />
      )}

      {visualizations.length > 0 && (
        <button
          onClick={() => setShowVizModal(visualizations[visualizations.length - 1])}
          className="absolute top-3 right-3 z-30 flex items-center gap-2 px-3 py-2 rounded-2xl bg-gradient-to-r from-[#EE8A63] to-[#DE7FA8] text-white text-xs font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all"
          title="Ouvrir la visualisation interactive"
        >
          <BarChart3 className="w-4 h-4" />
          Visualisation
          <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-white/25 text-[10px]">{visualizations.length}</span>
        </button>
      )}

      <AnimatePresence>
        {showVizModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50"
            onClick={() => setShowVizModal(null)}
          >
            <motion.div
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 16 }}
              className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-3 bg-gradient-to-r from-[#FFF2EB] to-[#FDEEF4] border-b border-[#F2E4ED] sticky top-0 z-10">
                <p className="font-heading font-bold text-sm text-[#5A2A48]">Visualisation interactive</p>
                <button onClick={() => setShowVizModal(null)} className="p-1.5 rounded-xl hover:bg-white/60 text-[#6B6480] transition">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5">
                <VisualizationRenderer visualization={showVizModal} progress={vizProgress} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {expandedNode && (
        <MindMapExplorerPanel
          node={expandedNode}
          onClose={() => setExpandedNode(null)}
          cache={expansionCacheRef}
          courseText={courseText}
          onDeepen={() => {
            onNodeDeepen?.(expandedNode.full);
            setExpandedNode(null);
          }}
        />
      )}

      {/* Mascotte — ancrée dans le canevas : elle ne bouge pas avec le zoom et
          ne flotte plus par-dessus la barre de saisie (bouton « Je m'entraîne »). */}
      <div className="absolute bottom-4 right-4 z-40 pointer-events-none" title="Georgie">
        <BrainMascot speaking={speaking} loading={thinking} size={92} mood={mood} />
      </div>
    </div>
  );
}