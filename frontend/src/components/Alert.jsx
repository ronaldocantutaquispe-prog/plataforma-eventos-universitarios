export default function Alert({ children }) {
  if (!children) return null
  return <div className="alerta" role="alert">{children}</div>
}