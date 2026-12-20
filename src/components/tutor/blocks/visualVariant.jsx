import { createContext, useContext } from "react";

/**
 * Variante de rendu d'un bloc scientifique :
 *  - "board" : espace Tableau / vue agrandie — cadre complet, titre, zoom, export.
 *  - "map"   : embarqué dans un nœud de la carte mentale — pas de cadre de
 *              diapositive, pas de titre répété, pas de commandes de présentation.
 * Les composants de blocs et leurs enveloppes (BlockShell, SchemaFrame) lisent
 * cette valeur : une seule donnée, deux présentations.
 */
export const VisualVariantContext = createContext("board");

export function useVisualVariant() {
  return useContext(VisualVariantContext);
}