import { useForm } from '@tanstack/react-form'
import type { ComponentProps, SubmitEvent } from 'react'
import z from 'zod'

import { PasswordInput } from './password-input'
import { UsernameInput } from './username-input'

import { FieldGroup } from '#/components/ui/field'

const schema = z.object({
  username: z.string().min(2, 'Username must be at least 2 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export type LoginFormData = z.infer<typeof schema>

type LoginFormProps = Omit<ComponentProps<'form'>, 'onSubmit'> & {
  onValidSubmit: (data: LoginFormData) => Promise<void> | void
}

export function LoginForm({ onValidSubmit, ...props }: LoginFormProps) {
  const form = useForm({
    defaultValues: {
      username: '',
      password: '',
    },
    validators: {
      onSubmit: schema,
    },
    onSubmit: async (c) => {
      await onValidSubmit(c.value)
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
          children={(field) => <UsernameInput field={field} />}
        />
        <form.Field
          name="password"
          children={(field) => <PasswordInput field={field} />}
        />
      </FieldGroup>
    </form>
  )
}
