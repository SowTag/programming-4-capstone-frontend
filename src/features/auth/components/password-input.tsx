import { useStore } from '@tanstack/react-form'
import type { AnyFieldApi } from '@tanstack/react-form'
import { Eye, EyeOff } from 'lucide-react'
import { useEffect, useState } from 'react'

import { calculatePasswordEntropy } from './auth-form-utils'
import { EntropyHoverCard } from './entropy-hovercard'

import { Field, FieldError, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from '#/components/ui/progress'

export function PasswordInput({
  field,
  showEntropy,
  label = 'Password',
}: {
  field: AnyFieldApi
  showEntropy?: boolean
  label?: string
}) {
  const [isPasswordReadable, setIsPasswordReadable] = useState(false)
  const [entropy, setEntropy] = useState<null | number>(null)

  const isSubmitting = useStore(field.form.store, (state) => state.isSubmitting)

  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  useEffect(() => {
    const password = field.state.value

    setEntropy(password?.length ? calculatePasswordEntropy(password) : null)
  }, [field.state.value])

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <div className="relative">
        <Input
          id={field.name}
          name={field.name}
          value={field.state.value ?? ''}
          onBlur={field.handleBlur}
          onChange={(e) => field.handleChange(e.target.value)}
          aria-invalid={isInvalid}
          type={isPasswordReadable ? 'text' : 'password'}
          disabled={isSubmitting}
          placeholder="Password"
          autoComplete="current-password"
          className="pr-10"
        />

        <button
          type="button"
          onClick={() => setIsPasswordReadable((prev) => !prev)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          tabIndex={-1}
          aria-label={isPasswordReadable ? 'Hide password' : 'Show password'}
        >
          {isPasswordReadable ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {showEntropy && entropy !== null && (
        <Progress value={entropy} max={80}>
          <ProgressLabel className={'flex items-center gap-2'}>
            Entropy <EntropyHoverCard />
          </ProgressLabel>
          <ProgressValue>
            {(_, value) => (value !== null ? `${value.toFixed(2)} bits` : null)}
          </ProgressValue>
        </Progress>
      )}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}
