import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '#/components/ui/alert-dialog'
import { Spinner } from '#/components/ui/spinner'
import type { GenericError } from '#/lib/result'
import { logout } from '#/server/account/logout'
import { useNavigate } from '@tanstack/react-router'
import { AlertCircleIcon } from 'lucide-react'
import { useEffect, useState  } from 'react'
import type {ComponentProps} from 'react';

export function LogoutDialog(props: ComponentProps<typeof AlertDialog>) {
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [error, setError] = useState<GenericError | null>(null)

  const navigate = useNavigate()

  useEffect(() => {
    if (props.open) {
      setIsLoggingOut(false)
      setError(null)
    }
  }, [props.open])

  const handleLogout = async () => {
    setIsLoggingOut(true)
    setError(null)

    try {
      const result = await logout()

      if (result.ok) return navigate({ to: '/login' })
      else setError(result.error)
    } catch (error) {
      console.error('Failed to log out:', error)
      setError({
        title: 'Unexpected error',
        description: `Something unexpected happened while trying to log out: ${error}`,
      })
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <AlertDialog {...props}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Log out?</AlertDialogTitle>
          <AlertDialogDescription>
            This will log you out of Pathfinder. You can always log back in.
            Your maps, routes and waypoints will be saved.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error !== null && (
          <Alert variant={'destructive'}>
            <AlertCircleIcon />
            <AlertTitle>{error?.title}</AlertTitle>
            <AlertDescription>{error?.description}</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoggingOut}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={isLoggingOut}
            onClick={() => handleLogout()}
          >
            {isLoggingOut && <Spinner />}
            {isLoggingOut ? 'Logging out...' : 'Log out'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
