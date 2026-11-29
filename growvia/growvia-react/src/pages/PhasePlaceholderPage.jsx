import { Link } from 'react-router-dom'
import { ArrowLeft, Construction } from 'lucide-react'
import { Badge, Button, Card, CardContent } from '../components/ui'

/**
 * Clean placeholder route for upcoming implementation phases so navigation never 404s.
 */
export function PhasePlaceholderPage({ title, phase, description }) {
  return (
    <Card className="max-w-2xl mx-auto mt-6">
      <CardContent className="p-8 text-center space-y-4">
        <div className="h-12 w-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto">
          <Construction className="h-6 w-6" aria-hidden="true" />
        </div>
        <Badge variant="amber">{phase} — Scheduled Next</Badge>
        <h2 className="text-xl font-bold text-navy-900">{title}</h2>
        <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
        <div className="pt-2">
          <Link to="/">
            <Button variant="primary" icon={ArrowLeft}>
              Back to Design System
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
