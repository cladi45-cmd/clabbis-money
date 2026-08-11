import { Component, type ReactNode } from 'react'

interface Props { children: ReactNode }
interface State { hasError: boolean }

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          height: '100vh', fontFamily: 'sans-serif', background: '#F0F6FF', textAlign: 'center',
        }}>
          <div>
            <p style={{ fontSize: '64px', margin: 0 }}>🔧</p>
            <p style={{ color: '#1976D2', fontWeight: 'bold', fontSize: '18px', margin: '12px 0' }}>Clabbi's Money</p>
            <button
              onClick={() => window.location.reload()}
              style={{
                marginTop: '8px', background: '#1976D2', color: 'white', border: 'none',
                borderRadius: '12px', padding: '10px 32px', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer',
              }}
            >
              ↻
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
