"use client";

import { Component, type ReactNode } from "react";

/**
 * LE FILET DE LA SCENE (09/12, R4, lib/repli-scene). Une erreur au montage
 * du Canvas (contexte WebGL refuse, pilote qui plante, shader qui casse) ne
 * doit pas emporter la page : la scene se retire, et `onErreur` passe la main
 * au mode recit. Le contenu, lui, n'a jamais dependu de la scene.
 */
export class FiletDeScene extends Component<{ onErreur: () => void; children: ReactNode }, { tombee: boolean }> {
  state = { tombee: false };

  static getDerivedStateFromError() {
    return { tombee: true };
  }

  componentDidCatch() {
    this.props.onErreur();
  }

  render() {
    return this.state.tombee ? null : this.props.children;
  }
}
