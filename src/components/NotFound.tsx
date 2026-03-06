import { Link } from '@tanstack/react-router'
import { Undo2Icon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'

import { getRouter } from '#/router'

export function NotFound() {
  const [returnTime, setReturnTime] = useState(30)
  const [returning, setReturning] = useState(true)
  const intervalRef = useRef<ReturnType<typeof setInterval>>(null)

  useEffect(() => {
    if (returning && !intervalRef.current) {
      intervalRef.current = setInterval(() => {
        setReturnTime((r) => r - 1)
      }, 1000)
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [returning])

  useEffect(() => {
    if (returning && returnTime <= 0) {
      getRouter().navigate({ to: '/' })
    }
  }, [returnTime])

  return (
    <main className="fixed inset-0 p-4 flex justify-center items-center">
      <Card className="max-w-lg w-full">
        <CardHeader>
          <CardTitle>Not found</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p>What you're looking for is not here or doesn't exist</p>
          <img
            className="rounded-sm"
            src="/notfound.png"
            alt="Michael Scott when he doesn't found something."
          />
          <Link to="/" className="w-full *:w-full">
            <Button>
              <Undo2Icon />
              Go home
            </Button>
          </Link>
          {returning && (
            <div className="mx-auto flex items-center text-xs">
              <span className="text-muted-foreground ">
                Returning automatically in {returnTime}...
              </span>
              <Button variant={'link'} onClick={() => setReturning(false)}>
                cancel
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
