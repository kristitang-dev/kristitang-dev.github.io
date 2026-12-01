import { Component, type ReactNode } from 'react'

/** If a child (e.g. the live survey chart) crashes, hide just that part instead of blanking the page. */
export class SafeBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.error('Section failed to render:', error)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}
