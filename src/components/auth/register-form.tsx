'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { InfoIcon, ShieldAlertIcon } from 'lucide-react'

import { registerStudent, type AuthFormState } from '@/app/actions/auth'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { Spinner } from '@/components/ui/spinner'

const initialState: AuthFormState = {}

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerStudent, initialState)
  const fieldErrors = state.fieldErrors ?? {}

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Your seat is one form away.
        </h1>
        <p className="text-muted-foreground">
          Create a student account to apply for seats, pay securely and keep every booking in one
          place.
        </p>
      </div>

      {state.error && (
        <Alert variant="destructive" className="rounded-xl">
          <ShieldAlertIcon />
          <AlertTitle>Registration failed</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <form action={formAction} className="flex flex-col gap-5" noValidate>
        <FieldGroup>
          <Field data-invalid={!!fieldErrors.fullName || undefined}>
            <FieldLabel htmlFor="register-name">Full name</FieldLabel>
            <Input
              id="register-name"
              name="fullName"
              autoComplete="name"
              placeholder="e.g. Tanvir Ahmed"
              aria-invalid={!!fieldErrors.fullName || undefined}
              className="h-11 rounded-xl"
            />
            <FieldError>{fieldErrors.fullName}</FieldError>
          </Field>
          <Field data-invalid={!!fieldErrors.email || undefined}>
            <FieldLabel htmlFor="register-email">Email address</FieldLabel>
            <Input
              id="register-email"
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
            <FieldLabel htmlFor="register-password">Password</FieldLabel>
            <PasswordInput
              id="register-password"
              name="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              aria-invalid={!!fieldErrors.password || undefined}
              className="h-11 rounded-xl"
            />
            <FieldDescription>Use at least 8 characters for a strong password.</FieldDescription>
            <FieldError>{fieldErrors.password}</FieldError>
          </Field>
          <Field data-invalid={!!fieldErrors.confirmPassword || undefined}>
            <FieldLabel htmlFor="register-confirm">Confirm password</FieldLabel>
            <PasswordInput
              id="register-confirm"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Repeat your password"
              aria-invalid={!!fieldErrors.confirmPassword || undefined}
              className="h-11 rounded-xl"
            />
            <FieldError>{fieldErrors.confirmPassword}</FieldError>
          </Field>
        </FieldGroup>

        <Alert className="rounded-xl border-border bg-card">
          <InfoIcon />
          <AlertTitle>Every new account starts as a student</AlertTitle>
          <AlertDescription>
            Manager accounts are promoted by an admin, never through open registration.
          </AlertDescription>
        </Alert>

        <Button type="submit" disabled={pending} className="h-11 w-full rounded-xl text-sm">
          {pending ? <Spinner /> : null}
          {pending ? 'Creating account…' : 'Create student account'}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
        >
          Sign in instead
        </Link>
      </p>
    </div>
  )
}
