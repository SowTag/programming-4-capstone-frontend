import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Button } from '#/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Spinner } from '#/components/ui/spinner'
import type { GenericError } from '#/lib/result'
import { updateOwnAccount } from '#/server/account/update'
import { useForm, useStore } from '@tanstack/react-form'
import { AlertCircleIcon, CheckIcon } from 'lucide-react'
import { useEffect, useState   } from 'react'
import type {ComponentProps, FormEvent} from 'react';
import { toast } from 'sonner'
import { z } from 'zod'

const schema = z
  .object({
    username: z.string(),
    password: z.string(),
    confirmPassword: z.string(),
  })
  .refine((data) => !data.password || data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .refine((data) => data.username.length > 0 || data.password.length > 0, {
    message: 'Please fill in at least one field to update',
    path: ['username'],
  })

export function UpdateProfileDialog(props: ComponentProps<typeof Dialog>) {
  const [error, setError] = useState<GenericError | null>(null)

  const form = useForm({
    defaultValues: {
      username: '',
      password: '',
      confirmPassword: '',
    },
    validators: {
      onSubmit: schema,
    },
    onSubmit: async ({ value }) => {
      setError(null)

      try {
        const payload: Record<string, string> = {}
        if (value.username) payload.username = value.username
        if (value.password) payload.password = value.password

        const result = await updateOwnAccount({ data: payload })

        if (result.ok) {
          toast.success('Profile updated successfully')
          props.onOpenChange?.(false, { reason: 'custom' } as any)
        } else {
          setError(result.error)
        }
      } catch (err) {
        console.error('Failed to update profile:', err)
        setError({
          title: 'Unexpected error',
          description: `Something unexpected happened while trying to update your profile: ${err}`,
        })
      }
    },
  })

  const isSubmitting = useStore(form.store, (state) => state.isSubmitting)

  useEffect(() => {
    if (props.open) {
      form.reset()
      setError(null)
    }
  }, [props.open])

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    form.handleSubmit()
  }

  return (
    <Dialog {...props}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update profile</DialogTitle>
          <DialogDescription>
            Change your username or password. Leave a field blank to keep it
            unchanged.
          </DialogDescription>
        </DialogHeader>

        {error !== null && (
          <Alert variant={'destructive'}>
            <AlertCircleIcon />
            <AlertTitle>{error?.title}</AlertTitle>
            <AlertDescription>{error?.description}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleFormSubmit}>
          <FieldGroup>
            <form.Field
              name="username"
              children={(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>New username</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value ?? ''}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      disabled={isSubmitting}
                      placeholder="@username"
                      autoComplete="username"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )
              }}
            />

            <form.Field
              name="password"
              children={(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>New password</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="password"
                      value={field.state.value ?? ''}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      disabled={isSubmitting}
                      placeholder="••••••••"
                      autoComplete="new-password"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )
              }}
            />

            <form.Field
              name="confirmPassword"
              children={(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>
                      Confirm new password
                    </FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="password"
                      value={field.state.value ?? ''}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      disabled={isSubmitting}
                      placeholder="••••••••"
                      autoComplete="new-password"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )
              }}
            />
          </FieldGroup>

          <DialogFooter className="mt-4">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Spinner />}
              {isSubmitting ? 'Saving...' : 'Save changes'}
              {!isSubmitting && <CheckIcon />}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
