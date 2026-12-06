// EventoDetallePage.jsx
import { useParams } from 'react-router-dom'

export default function EventoDetallePage() {
  const { id } = useParams()
  return <h1>Detalle del evento #{id}</h1>
}