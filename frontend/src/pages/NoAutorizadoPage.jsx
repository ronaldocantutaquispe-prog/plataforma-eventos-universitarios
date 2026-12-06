// NoAutorizadoPage.jsx
import { Link } from 'react-router-dom'

export default function NoAutorizadoPage() {
  return (
    <>
      <h1>No tienes acceso a esta página</h1>
      <Link to="/eventos">Volver a los eventos</Link>
    </>
  )
}