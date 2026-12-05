import { vi } from 'vitest'

// jsdom has no native modal top layer/focus trap. Polyfill only lifecycle for tests.
HTMLDialogElement.prototype.showModal = vi.fn(function () {
  if (this.open) throw new DOMException('Already open', 'InvalidStateError')
  this.open = true
})
HTMLDialogElement.prototype.close = vi.fn(function () {
  if (!this.open) return
  this.open = false
  this.dispatchEvent(new Event('close'))
})
