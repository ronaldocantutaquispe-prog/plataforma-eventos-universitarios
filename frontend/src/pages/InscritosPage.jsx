// InscritosPage.jsx
import { useParams } from 'react-router-dom'

export default function InscritosPage() {
  const { id } = useParams()
  return <h1>Inscritos del evento #{id}</h1>
}