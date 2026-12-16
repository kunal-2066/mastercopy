import { useNavigate } from 'react-router-dom'
import { LoFiLandingContent } from '../../components/auth/AuthModalLayout'

export function LandingPage() {
  const navigate = useNavigate()
  return <LoFiLandingContent onOpenAuth={() => navigate('/auth')} />
}
