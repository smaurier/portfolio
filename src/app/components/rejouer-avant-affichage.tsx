"use client";

import { useLayoutEffect } from "react";
import { scriptsARejouer } from "@/lib/avant-affichage";

/**
 * Rejoue, au montage de la mise en page et avant l'affichage, les scripts
 * dont l'attribut manque sur <html> (changement de langue, 404 : voir
 * lib/avant-affichage.ts). Un <script> cree par le DOM s'execute, celui
 * qu'insere React non : d'ou l'element cree ici, retire aussitot.
 */
export default function RejouerAvantAffichage() {
  useLayoutEffect(() => {
    const racine = document.documentElement;
    for (const texte of scriptsARejouer((a) => racine.hasAttribute(a))) {
      const script = document.createElement("script");
      script.text = texte;
      document.head.appendChild(script);
      script.remove();
    }
  }, []);
  return null;
}
