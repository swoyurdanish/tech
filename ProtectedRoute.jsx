import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase/firebase'
import Loader from './Loader'

const ADMIN_EMAIL = 'ffd806001@gmail.com'

export default function ProtectedRoute({ children }) {
  const [state, setState] = useState({ user: undefined })
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, user => setState({ user }))
    return unsub
  }, [])
  if (state.user === undefined) return <Loader text="Verifying access..." />
  if (!state.user || state.user.email !== ADMIN_EMAIL) return <Navigate to="/login" replace />
  return children
}
