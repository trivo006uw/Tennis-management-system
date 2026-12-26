import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Page not found</h1>
      <Link to="/tournaments" className="text-blue-600 hover:underline">Back to tournaments</Link>
    </div>
  )
}
