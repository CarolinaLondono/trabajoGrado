import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Icon } from './Icon'
import './eps-selector.css'

/**
 * Selector personalizado de EPS para AMARA.
 * Conserva los valores originales del formulario y envía el valor elegido a Auth.tsx.
 */
const EPS_OPTIONS = [
  'Sura EPS',
  'Sanitas',
  'Nueva EPS',
  'Salud Total',
  'Coosalud',
  'Famisanar',
  'Savia Salud',
  'Otra EPS',
  'No estoy afiliada',
]

type EPSSelectorProps = {
  id: string
  value: string
  onChange: (value: string) => void
  error?: string
}

export default function EPSSelector({ id, value, onChange, error }: EPSSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [focusedIndex, setFocusedIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([])
  const listId = `${id}-lista`
  const errorId = `${id}-error`

  useEffect(() => {
    if (!isOpen) return
    function closeIfOutside(event: PointerEvent | FocusEvent) {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('pointerdown', closeIfOutside)
    document.addEventListener('focusin', closeIfOutside)
    return () => {
      document.removeEventListener('pointerdown', closeIfOutside)
      document.removeEventListener('focusin', closeIfOutside)
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    optionRefs.current[focusedIndex]?.focus({ preventScroll: true })
  }, [isOpen])

  function openAt(index: number) {
    setFocusedIndex(index)
    setIsOpen(true)
  }

  function choose(option: string) {
    onChange(option)
    setIsOpen(false)
    triggerRef.current?.focus({ preventScroll: true })
  }

  function moveFocus(index: number) {
    const next = (index + EPS_OPTIONS.length) % EPS_OPTIONS.length
    setFocusedIndex(next)
    optionRefs.current[next]?.focus({ preventScroll: true })
    optionRefs.current[next]?.scrollIntoView({ block: 'nearest' })
  }

  function onTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const selectedIndex = EPS_OPTIONS.indexOf(value)
      openAt(selectedIndex < 0 ? 0 : selectedIndex)
    }
  }

  function onOptionKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === 'ArrowDown') { event.preventDefault(); moveFocus(index + 1) }
    else if (event.key === 'ArrowUp') { event.preventDefault(); moveFocus(index - 1) }
    else if (event.key === 'Home') { event.preventDefault(); moveFocus(0) }
    else if (event.key === 'End') { event.preventDefault(); moveFocus(EPS_OPTIONS.length - 1) }
    else if (event.key === 'Escape') {
      event.preventDefault()
      setIsOpen(false)
      triggerRef.current?.focus({ preventScroll: true })
    } else if (event.key === 'Tab') setIsOpen(false)
  }

  const activeIndex = Math.max(0, EPS_OPTIONS.indexOf(value))

  return (
    <div className={`eps-field ${error ? 'has-error' : ''}`} ref={containerRef}>
      <label className="eps-label" htmlFor={id}>EPS</label>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className={`eps-trigger ${isOpen ? 'is-open' : ''} ${value ? 'has-value' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        aria-required="true"
        onClick={() => isOpen ? setIsOpen(false) : openAt(activeIndex)}
        onKeyDown={onTriggerKeyDown}
      >
        <span className="eps-leading-icon" aria-hidden="true"><Icon name="heart" size={20} strokeWidth={1.7} /></span>
        <span className={`eps-value ${!value ? 'eps-placeholder' : ''}`}>{value || 'Selecciona tu EPS'}</span>
        <span className="eps-arrow" aria-hidden="true"><Icon name="chevron" size={19} strokeWidth={1.9} /></span>
      </button>
      {isOpen && (
        <div className="eps-options" role="listbox" id={listId} aria-label="Selecciona tu EPS">
          {EPS_OPTIONS.map((eps, index) => (
            <button
              key={eps}
              ref={(element) => { optionRefs.current[index] = element }}
              type="button"
              role="option"
              aria-selected={value === eps}
              className={`eps-option ${value === eps ? 'is-selected' : ''}`}
              tabIndex={focusedIndex === index ? 0 : -1}
              onFocus={() => setFocusedIndex(index)}
              onKeyDown={(event) => onOptionKeyDown(event, index)}
              onClick={() => choose(eps)}
            >
              <span className="eps-option-icon" aria-hidden="true"><Icon name="shield" size={17} strokeWidth={1.7} /></span>
              <span className="eps-option-text">{eps}</span>
              {value === eps && <Icon name="check" size={18} strokeWidth={2} />}
            </button>
          ))}
        </div>
      )}
      {error && <small className="eps-error" id={errorId} role="alert">{error}</small>}
    </div>
  )
}
