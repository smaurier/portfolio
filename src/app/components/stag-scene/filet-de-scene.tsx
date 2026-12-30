"use client";

import { Component, type ReactNode } from "react";
import { estUnEchecDeChargement } from "@/lib/repli-scene";

/**
 * LE FILET DE LA SCENE (09/12, R4, lib/repli-scene). Une erreur au montage
 * du Canvas (contexte WebGL refuse, pilote qui plante, shader qui casse) ne
 * doit pas emporter la page : la scene se retire, et `onErreur` passe la main
 * au mode recit. Le contenu, lui, n'a jamais dependu de la scene.
 *
 * Tant qu'il est la, il dit traite le doublon de fiber (30/12, #255) : un
 * modele qui ne vient pas, deja rattrape et passe ici, que fiber re-signale
 * au navigateur comme non rattrape (lib/repli-scene, estUnEchecDeChargement).
 */
function taireLeDoublon(e: ErrorEvent): void {
  if (estUnEchecDeChargement(e.error)) e.preventDefault();
}

export class FiletDeScene extends Component<{ onErreur: () => void; children: ReactNode }, { tombee: boolean }> {
  state = { tombee: false };

  static getDerivedStateFromError() {
    return { tombee: true };
  }

  componentDidMount() {
    window.addEventListener("error", taireLeDoublon);
  }

  componentWillUnmount() {
    window.removeEventListener("error", taireLeDoublon);
  }

  componentDidCatch() {
    this.props.onErreur();
  }

  render() {
    return this.state.tombee ? null : this.props.children;
  }
}
