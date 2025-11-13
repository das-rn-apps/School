import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6">
      <Card className="max-w-lg w-full text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-100">404 - Page Not Found</h1>
        <p className="text-gray-400 text-sm leading-relaxed">
          The page you’re looking for doesn’t exist, was removed, or is temporarily unavailable.
        </p>

        <div className="pt-3">
          <Link to="/">
            <Button className="px-5 py-2 text-sm font-medium">
              Go Back to Dashboard
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
