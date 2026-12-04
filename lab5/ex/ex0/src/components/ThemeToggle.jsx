import { memo } from 'react'
import { useAppDispatch } from '../context/AppProvider'

function ThemeToggle() {
  const dispatch = useAppDispatch()
  return (
    <button className="theme-toggle" type="button" onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>
      <span aria-hidden="true">◐</span><span>Switch theme</span>
    </button>
  )
}

export default memo(ThemeToggle)
