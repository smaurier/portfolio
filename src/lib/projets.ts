/**
 * LES QUATRE PROJETS ET LEUR ADRESSE (28/12, issue #275). Une seule table pour
 * la liste et pour les etudes : l'etude choisissait son lien par une cascade
 * (Nuada, sinon KleyFrance, sinon Synapse), et celle du Radar envoyait sur le
 * depot de Synapse.
 */
export const PROJET_KEYS = ["nuada", "kleyfrance", "synapse", "radar"] as const;
export type ProjetKey = (typeof PROJET_KEYS)[number];

export const ADRESSE_DU_PROJET: Record<ProjetKey, string> = {
  nuada: "https://nuada-audit.com",
  kleyfrance: "https://kleyfrance.fr/",
  synapse: "https://github.com/smaurier/claude-synapse",
  radar: "https://github.com/smaurier/radar-signaux",
};
