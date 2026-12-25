import React from 'react';

interface StatueErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
  onError?: () => void;
}

interface StatueErrorBoundaryState {
  hasError: boolean;
}

/**
 * React Error Boundary wrapping the 3D WebGL Greek statue scene so older phones,
 * disabled WebGL contexts, or shader failures fall back gracefully without crashing.
 */
export class StatueErrorBoundary extends React.Component<
  StatueErrorBoundaryProps,
  StatueErrorBoundaryState
> {
  constructor(props: StatueErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): StatueErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
