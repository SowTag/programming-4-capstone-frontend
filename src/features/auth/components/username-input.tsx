import { useStore } from '@tanstack/react-form'
import type { AnyFieldApi } from '@tanstack/react-form'
import { ShuffleIcon } from 'lucide-react'

import { generateRandomUsername } from './auth-form-utils'

import { Button } from '#/components/ui/button'
import { Field, FieldError, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'

export function UsernameInput({
  field,
  showUsernameGenerator,
}: {
  field: AnyFieldApi
  showUsernameGenerator?: boolean
}) {
  const isSubmitting = useStore(field.form.store, (state) => state.isSubmitting)

  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={field.name}>
        Username
        {showUsernameGenerator && (
          <Button
            className={'ml-auto'}
            onClick={() => field.setValue(generateRandomUsername())}
            variant={'link'}
          >
            <ShuffleIcon />
            random
          </Button>
        )}
      </FieldLabel>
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
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}
