'use client'

import { useState } from 'react'
import { seedDatabase } from '@/app/actions/seed'
import { Button } from '@/components/ui/button'
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react'

export default function SetupPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const handleSeed = async () => {
    try {
      setIsLoading(true)
      setStatus('idle')
      setMessage('')

      const result = await seedDatabase()
      
      setStatus('success')
      setMessage('✅ Database seeded successfully! Navigate to /dashboard to see the FIFA 2026 Stadium AI in action.')
    } catch (error) {
      setStatus('error')
      setMessage(error instanceof Error ? error.message : 'Failed to seed database')
      console.error('Seeding error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-lg border border-border bg-background-secondary p-6 md:p-8">
        <h1 className="text-2xl font-bold text-foreground mb-2">FIFA 2026 Stadium AI Setup</h1>
        <p className="text-muted-foreground mb-6">Initialize the database with sample stadiums, events, and crowd data</p>

        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-background p-4 text-sm space-y-2">
            <p className="font-semibold text-foreground">What this setup does:</p>
            <ul className="space-y-1 text-muted-foreground list-disc list-inside">
              <li>Creates 5 FIFA 2026 stadiums</li>
              <li>Adds stadium zones for crowd management</li>
              <li>Creates facilities (food, medical, restrooms)</li>
              <li>Generates sample match events</li>
              <li>Initializes crowd analytics data</li>
            </ul>
          </div>

          {status === 'success' && (
            <div className="rounded-lg border border-success/30 bg-success/10 p-4 flex gap-3">
              <CheckCircle className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-foreground mb-1">Success!</p>
                <p className="text-sm text-muted-foreground">{message}</p>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 flex gap-3">
              <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-foreground mb-1">Error</p>
                <p className="text-sm text-muted-foreground">{message}</p>
              </div>
            </div>
          )}

          <Button
            onClick={handleSeed}
            disabled={isLoading}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Setting up...
              </>
            ) : (
              'Initialize Database'
            )}
          </Button>

          {status === 'success' && (
            <Button
              onClick={() => (window.location.href = '/dashboard')}
              variant="outline"
              className="w-full"
            >
              Go to Dashboard
            </Button>
          )}
        </div>

        <p className="text-xs text-muted-foreground mt-6 text-center">
          This page initializes the database. Run this once on first setup.
        </p>
      </div>
    </div>
  )
}
