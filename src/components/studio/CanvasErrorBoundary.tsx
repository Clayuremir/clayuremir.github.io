"use client";

import { Component, type ReactNode } from "react";

interface Props {
  fallback: ReactNode;
  children: ReactNode;
}

/** Catches anything thrown while creating or rendering the 3D scene. */
export class CanvasErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("DreamRoom studio: the 3D view failed to start.", error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
