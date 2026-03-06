import { useForm } from '@tanstack/react-form'
import type { ComponentProps, SubmitEvent } from 'react'
import z from 'zod'

import { PasswordInput } from './password-input'
import { UsernameInput } from './username-input'

import { FieldGroup } from '#/components/ui/field'

const baseSchema = z.object({
  username: z.string().min(2, 'Username must be at least 2 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export type SignupFormData = z.infer<typeof baseSchema>

const schema = baseSchema
  .extend({
    confirmPassword: z.string().min(6, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type SignupFormProps = Omit<ComponentProps<'form'>, 'onSubmit'> & {
  onValidSubmit: (data: SignupFormData) => Promise<void> | void
}

export function SignupForm({ onValidSubmit, ...props }: SignupFormProps) {
  const form = useForm({
    defaultValues: {
      username: '',
      password: '',
      confirmPassword: '',
    },
    validators: {
      onSubmit: schema,
    },
    onSubmit: async (c) => {
      const { confirmPassword: _, ...data } = c.value
      await onValidSubmit(data)
    },
  })

  const handleFormSubmit = (e: SubmitEvent) => {
    e.preventDefault()
    e.stopPropagation()
    form.handleSubmit()
  }

  return (
    <form {...props} onSubmit={handleFormSubmit}>
      <FieldGroup>
        <form.Field
          name="username"
          children={(field) => (
            <UsernameInput field={field} showUsernameGenerator />
          )}
        />
        <form.Field
          name="password"
          children={(field) => <PasswordInput field={field} showEntropy />}
        />
        <form.Field
          name="confirmPassword"
          children={(field) => (
            <PasswordInput field={field} label="Confirm password" />
          )}
        />
      </FieldGroup>
    </form>
  )
}
