import { useId } from 'react'

export default function FormField({ label, error, accion, as = 'input', children, ...props }) {
  const id = useId()
  const Control = as

  return (
    <div className={`campo ${error ? 'campo--error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <div className="campo__control">
        <Control
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          {...props}
        >
          {children}
        </Control>
        {accion}
      </div>
      {error && <p id={`${id}-error`} className="campo__error">{error}</p>}
    </div>
  )
}