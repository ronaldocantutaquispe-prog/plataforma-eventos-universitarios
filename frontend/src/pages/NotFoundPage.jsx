// NotFoundPage.jsx
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <>
      <h1>Página no encontrada</h1>
      <Link to="/eventos">Ir a los eventos</Link>
    </>
  )
}