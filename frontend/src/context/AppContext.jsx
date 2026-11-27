import { createContext, useContext, useState, useCallback } from 'react'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [toast, setToast] = useState(null)

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() })
    setTimeout(() => setToast(null), 4000)
  }, [])

  const hideToast = useCallback(() => setToast(null), [])

  return (
    <AppContext.Provider value={{ toast, showToast, hideToast }}>
      {children}
      {toast && <Toast toast={toast} onClose={hideToast} />}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}

// Inline Toast Component
function Toast({ toast, onClose }) {
  const styles = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error:   'bg-red-50 border-red-200 text-red-800',
    info:    'bg-electric-50 border-electric-200 text-electric-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  }

  const icons = {
    success: '✓',
    error:   '✕',
    info:    'ℹ',
    warning: '⚠',
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-slide-up">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-modal max-w-sm ${styles[toast.type]}`}>
        <span className="font-bold text-lg">{icons[toast.type]}</span>
        <p className="text-sm font-medium">{toast.message}</p>
        <button onClick={onClose} className="ml-auto text-current opacity-60 hover:opacity-100 transition-opacity">
          ✕
        </button>
      </div>
    </div>
  )
}
