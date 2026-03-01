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
import { deleteOwnAccount } from '#/server/account/delete'
import { useNavigate } from '@tanstack/react-router'
import { AlertCircleIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { ComponentProps } from 'react'
import { toast, Toaster } from 'sonner'

export function DeleteAccountDialog(props: ComponentProps<typeof AlertDialog>) {
  const [wait, setWait] = useState(5)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<GenericError | null>(null)

  const navigate = useNavigate()

  useEffect(() => {
    if (props.open) {
      setWait(5)
      setIsDeleting(false)
    }
  }, [props.open])

  useEffect(() => {
    if (wait <= 0 || !props.open) return

    const timer = setInterval(() => {
      setWait((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [wait, props.open])

  const handleDelete = async () => {
    setIsDeleting(true)
    setError(null)

    try {
      const result = await deleteOwnAccount()

      if (result.ok) return navigate({ to: '/' })
      else setError(result.error)
    } catch (error) {
      console.error('Failed to delete account:', error)
      setError({
        title: 'Unexpected error',
        description: `Something unexpected happened while trying to delete your account: ${error}`,
      })
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <AlertDialog {...props}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete your account?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete all of your data stored in Pathfinder.
            This action is irreversible and cannot be cancelled.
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
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant={'destructive'}
            disabled={wait > 0 || isDeleting}
            onClick={() => handleDelete()}
          >
            {isDeleting && <Spinner />}
            {isDeleting
              ? 'Deleting...'
              : `Delete my account ${wait > 0 ? `(${wait})` : ''}`}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
