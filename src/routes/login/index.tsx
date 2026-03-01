import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { Kbd, KbdGroup } from '#/components/ui/kbd'
import { Spinner } from '#/components/ui/spinner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs'
import {
  ErrorAlert
  
} from '#/features/auth/components/error-alert'
import type {ErrorMessage} from '#/features/auth/components/error-alert';
import {
  LoginForm
  
} from '#/features/auth/components/login-form'
import type {LoginFormData} from '#/features/auth/components/login-form';
import {
  SignupForm
  
} from '#/features/auth/components/signup-form'
import type {SignupFormData} from '#/features/auth/components/signup-form';
import { login, signup } from '#/server/session/auth'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

export const Route = createFileRoute('/login/')({
  component: RouteComponent,
})

function RouteComponent() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('signup')
  const [errorMessage, setErrorMessage] = useState<ErrorMessage>(null)

  const navigate = useNavigate()

  async function handleLoginSubmit({ username, password }: LoginFormData) {
    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const result = await login({ data: { username, password } })

      if (!result.ok) {
        setErrorMessage({
          title: result.error.title,
          description: result.error.description,
        })

        return
      }

      navigate({ to: '/' })
    } catch (e) {
      setErrorMessage({
        title: 'Unexpected error',
        description: `Some unexpected error happened: ${e}`,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSignupSubmit({ username, password }: SignupFormData) {
    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const result = await signup({ data: { username, password } })

      if (!result.ok) {
        setErrorMessage({
          title: result.error.title,
          description: result.error.description,
        })

        return
      }

      navigate({ to: '/' })
    } catch (e) {
      setErrorMessage({
        title: 'Unexpected error',
        description: `Something went wrong: ${e}`,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    setErrorMessage(null)
  }, [activeTab])

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (isSubmitting) return

      if (e.key === 'Tab' && e.shiftKey) {
        e.preventDefault()
        setActiveTab((prev) => (prev === 'login' ? 'signup' : 'login'))
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSubmitting])

  return (
    <main className="fixed inset-0 flex items-center justify-center p-4">
      <Tabs
        value={activeTab}
        onValueChange={(tab) => !isSubmitting && setActiveTab(tab)}
        className={'flex flex-col max-w-md w-full'}
      >
        <div className="flex">
          <TabsList>
            <TabsTrigger disabled={isSubmitting} value="login">
              Log in
            </TabsTrigger>
            <TabsTrigger disabled={isSubmitting} value="signup">
              Sign up
            </TabsTrigger>
          </TabsList>
          <KbdGroup className="ml-auto pointer-coarse:hidden select-none">
            <Kbd>Shift</Kbd>
            <span>+</span>
            <Kbd>↹ Tab</Kbd>
          </KbdGroup>
        </div>
        <TabsContent value="login">
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Welcome back</CardTitle>
              <CardDescription>Log in to continue</CardDescription>
            </CardHeader>
            <CardContent>
              <ErrorAlert
                className="mb-2"
                clearError={() => setErrorMessage(null)}
                error={errorMessage}
              />
              <LoginForm
                id="login-form"
                onValidSubmit={(v) => handleLoginSubmit(v)}
              />
            </CardContent>
            <CardFooter>
              <Button
                disabled={isSubmitting}
                className={'ml-auto'}
                type="submit"
                form="login-form"
              >
                {isSubmitting && <Spinner />}
                {isSubmitting ? 'Logging in...' : 'Log in'}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        <TabsContent value="signup">
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Welcome</CardTitle>
              <CardDescription>
                Create an account to get started
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ErrorAlert
                className="mb-2"
                clearError={() => setErrorMessage(null)}
                error={errorMessage}
              />
              <SignupForm
                id="signup-form"
                onValidSubmit={(v) => handleSignupSubmit(v)}
              />
            </CardContent>
            <CardFooter>
              <Button
                disabled={isSubmitting}
                className={'ml-auto'}
                type="submit"
                form="signup-form"
              >
                {isSubmitting && <Spinner />}
                {isSubmitting ? 'Signing up...' : 'Sign up'}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  )
}
