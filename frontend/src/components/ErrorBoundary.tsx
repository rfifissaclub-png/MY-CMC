import React from 'react'
import { Error500Page } from '../pages/Error500Page'

type State = { hasError: boolean; error?: Error }

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught', error)
  }

  render() {
    if (this.state.hasError) {
      return <Error500Page />
    }
    return this.props.children
  }
}
