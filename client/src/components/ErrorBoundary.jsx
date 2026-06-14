import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ 
          padding: '24px', 
          color: '#f87171', 
          backgroundColor: '#0a0f1e', 
          minHeight: '100vh', 
          fontFamily: 'monospace',
          fontSize: '12px',
          lineHeight: '1.6'
        }}>
          <h2 style={{ fontSize: '18px', color: '#ffffff', marginBottom: '16px' }}>
            🚨 Runtime React Crash Caught
          </h2>
          <div style={{ 
            backgroundColor: '#0f172a', 
            padding: '16px', 
            borderRadius: '8px', 
            border: '1px border #ef4444', 
            marginBottom: '16px' 
          }}>
            <strong style={{ color: '#fbbf24' }}>Error:</strong> {this.state.error?.toString()}
          </div>
          <details open>
            <summary style={{ cursor: 'pointer', color: '#38bdf8', marginBottom: '8px', fontWeight: 'bold' }}>
              Component Stack Trace
            </summary>
            <pre style={{ 
              backgroundColor: '#020617', 
              padding: '12px', 
              borderRadius: '6px', 
              overflowX: 'auto',
              color: '#94a3b8',
              whiteSpace: 'pre-wrap'
            }}>
              {this.state.errorInfo?.componentStack || this.state.error?.stack}
            </pre>
          </details>
        </div>
      );
    }

    return this.props.children;
  }
}
