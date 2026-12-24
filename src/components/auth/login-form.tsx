'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { MailWarningIcon, ShieldAlertIcon } from 'lucide-react'

import { signInWithCredentials, type AuthFormState } from '@/app/actions/auth'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { Spinner } from '@/components/ui/spinner'

const initialState: AuthFormState = {}

export function LoginForm({
  redirectTo,
  initialError,
}: {
  redirectTo?: string
  initialError?: string
}) {
  const [state, formAction, pending] = useActionState(signInWithCredentials, initialState)
  const fieldErrors = state.fieldErrors ?? {}

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Welcome back.
        </h1>
        <p className="text-muted-foreground">
          Sign in to track your application, pay for an approved seat, or manage your hostel.
        </p>
      </div>

      {initialError && (
        <Alert variant="destructive" className="rounded-xl">
          <ShieldAlertIcon />
          <AlertTitle>Sign-in blocked</AlertTitle>
          <AlertDescription>{initialError}</AlertDescription>
        </Alert>
      )}

      {state.error && (
        <Alert variant={state.unverifiedEmail ? 'default' : 'destructive'} className="rounded-xl">
          {state.unverifiedEmail ? <MailWarningIcon /> : <ShieldAlertIcon />}
          <AlertTitle>
            {state.unverifiedEmail ? 'Email verification required' : 'We could not sign you in'}
          </AlertTitle>
          <AlertDescription>
            {state.error}
            {state.unverifiedEmail && (
              <>
                {' '}
                <Link
                  href={`/verify-email?email=${encodeURIComponent(state.unverifiedEmail)}`}
                  className="font-medium underline underline-offset-4"
                >
                  Verify your email now
                </Link>
              </>
            )}
          </AlertDescription>
        </Alert>
      )}

      <form action={formAction} className="flex flex-col gap-5" noValidate>
        <input type="hidden" name="redirectTo" value={redirectTo ?? ''} />
        <FieldGroup>
          <Field data-invalid={!!fieldErrors.email || undefined}>
            <FieldLabel htmlFor="login-email">Email address</FieldLabel>
            <Input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={!!fieldErrors.email || undefined}
              className="h-11 rounded-xl"
            />
            <FieldError>{fieldErrors.email}</FieldError>
          </Field>
          <Field data-invalid={!!fieldErrors.password || undefined}>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="login-password">Password</FieldLabel>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-primary hover:underline underline-offset-4"
              >
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              id="login-password"
              name="password"
              autoComplete="current-password"
              placeholder="••••••••"
              aria-invalid={!!fieldErrors.password || undefined}
              className="h-11 rounded-xl"
            />
            <FieldError>{fieldErrors.password}</FieldError>
          </Field>
        </FieldGroup>
        <Button type="submit" disabled={pending} className="h-11 w-full rounded-xl text-sm">
          {pending ? <Spinner /> : null}
          {pending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        New to Thikana?{' '}
        <Link
          href={redirectTo ? `/register?redirect=${encodeURIComponent(redirectTo)}` : '/register'}
          className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
        >
          Create a student account
        </Link>
      </p>
    </div>
  )
}
