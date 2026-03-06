import { CircleAlertIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from '#/components/ui/alert'
import { Button } from '#/components/ui/button'

export type ErrorMessage = null | {
  title: string
  description: string
}

type ErrorAlertProps = ComponentProps<typeof Alert> & {
  error: ErrorMessage
  clearError: () => void
}

export function ErrorAlert({ error, clearError, ...props }: ErrorAlertProps) {
  if (!error) return null

  return (
    <Alert variant={'destructive'} {...props}>
      <CircleAlertIcon />
      <AlertTitle>{error.title}</AlertTitle>
      <AlertDescription>{error.description}</AlertDescription>
      <AlertAction>
        <Button variant={'ghost'} onClick={() => clearError()}>
          Clear
        </Button>
      </AlertAction>
    </Alert>
  )
}
