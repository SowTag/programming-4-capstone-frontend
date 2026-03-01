import { FieldGroup } from '#/components/ui/field'
import { useForm } from '@tanstack/react-form'
import type { ComponentProps, SubmitEvent } from 'react'
import z from 'zod'
import { UsernameInput } from './username-input'
import { PasswordInput } from './password-input'

const schema = z.object({
  username: z.string().nonempty('Please provide a username'),
  password: z.string().nonempty('Please provide a password'),
})

export type SignupFormData = z.infer<typeof schema>

type SignupFormProps = Omit<ComponentProps<'form'>, 'onSubmit'> & {
  onValidSubmit: (data: SignupFormData) => Promise<void> | void;
}

export function SignupForm({ onValidSubmit, ...props }: SignupFormProps) {
  const form = useForm({
    defaultValues: {
      username: '',
      password: ''
    },
    validators: {
      onSubmit: schema,
    },
    onSubmit: async c => {
      await onValidSubmit(c.value);
    }
  })

  const handleFormSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    e.stopPropagation();
    form.handleSubmit();
  }

  return <form {...props} onSubmit={handleFormSubmit}>
    <FieldGroup>
        <form.Field name='username' children={(field) => <UsernameInput field={field} showUsernameGenerator />}/>
        <form.Field name='password' children={(field) => <PasswordInput field={field} showEntropy />}/>
    </FieldGroup>
  </form>
}
