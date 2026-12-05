import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { api } from '../api/client.js'
import { emptyValues, normalizeAppeal, validateAppeal } from '../../../shared/appeals/contracts.js'

const AppealContext = createContext(null)
export function AppealProvider({ dossier, sessionId, existingAppeal, clock, onReload, children }) {
  const [values, setValues] = useState({ ...emptyValues })
  const [touched, setTouched] = useState({})
  const [attempted, setAttempted] = useState(false)
  const [result, setResult] = useState(existingAppeal)
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState('')
  const [serverErrors, setServerErrors] = useState({})
  const [mustReload, setMustReload] = useState(false)
  const lock = useRef(false)
  const operation = useRef(null)
  const alive = useRef(false)
  const errors = { ...validateAppeal(values), ...serverErrors }
  const canSubmit = !Object.keys(errors).length && !clock.expired && clock.syncStatus === 'synced' && !busy && !result && !mustReload
  useEffect(() => { alive.current = true; return () => { alive.current = false; operation.current?.abort() } }, [])

  function update(name, value) {
    setValues(previous => ({ ...previous, [name]: value }))
    setTouched(previous => ({ ...previous, [name]: true }))
    setServerErrors(previous => { const next = { ...previous }; delete next[name]; return next })
  }
  async function submit(event) {
    event.preventDefault()
    setAttempted(true)
    if (!canSubmit || lock.current) return
    lock.current = true
    setBusy(true)
    setFailure('')
    const controller = new AbortController()
    operation.current = controller
    try {
      const record = await api.submit({ id: crypto.randomUUID(), sessionId, playerId: dossier._id, ...normalizeAppeal(values) }, { signal: controller.signal })
      if (alive.current) setResult(record)
    } catch (error) {
      if (alive.current && !controller.signal.aborted) {
        setFailure(error.message)
        setServerErrors(error.errors || {})
        // A missing response may follow a committed write. Re-read before allowing another submission.
        setMustReload(!error.status || error.status >= 500 || error.status === 409 || error.status === 410)
      }
    } finally { lock.current = false; if (alive.current) setBusy(false) }
  }
  return <AppealContext.Provider value={{ values, errors, touched, attempted, update, submit, canSubmit, busy, failure, result, mustReload, onReload }}>{children}</AppealContext.Provider>
}
export function useAppealForm() {
  const context = useContext(AppealContext)
  if (!context) throw new Error('useAppealForm must be used inside AppealProvider')
  return context
}
