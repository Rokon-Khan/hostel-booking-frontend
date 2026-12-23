'use client'

import * as React from 'react'
import Link from 'next/link'
import { useActionState } from 'react'
import { toast } from 'sonner'
import { ShieldAlertIcon } from 'lucide-react'

import { signInDemo, signInWithCredentials, type AuthFormState } from '@/app/actions/auth'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { roleLabel } from '@/lib/format'

const initialState: AuthFormState = {}

const demoAccounts = [
  { userId: 'u-student-1', name: 'Tanvir Ahmed', email: 'student@thikana.app', role: 'STUDENT' as const },
  { userId: 'u-manager-1', name: 'Rashed Khan', email: 'manager@thikana.app', role: 'MANAGER' as const },
  { userId: 'u-admin', name: 'Nusrat Jahan', email: 'admin@thikana.app', role: 'ADMIN' as const },
]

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
        <Alert variant="destructive" className="rounded-xl">
          <ShieldAlertIcon />
          <AlertTitle>We could not sign you in</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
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
              defaultValue={redirectTo ? '' : 'student@thikana.app'}
              aria-invalid={!!fieldErrors.email || undefined}
              className="h-11 rounded-xl"
            />
            <FieldError>{fieldErrors.email}</FieldError>
          </Field>
          <Field data-invalid={!!fieldErrors.password || undefined}>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="login-password">Password</FieldLabel>
              <span className="text-xs text-muted-foreground">Demo: any 6+ characters</span>
            </div>
            <Input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              defaultValue={redirectTo ? '' : 'thikana123'}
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

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" aria-hidden />
        <span>or use a demo account</span>
        <span className="h-px flex-1 bg-border" aria-hidden />
      </div>

      <div className="flex flex-col gap-2">
        {demoAccounts.map((account) => (
          <form key={account.userId} action={signInDemo}>
            <input type="hidden" name="userId" value={account.userId} />
            <input type="hidden" name="redirectTo" value={redirectTo ?? ''} />
            <Button
              type="submit"
              variant="outline"
              className="h-auto w-full justify-between rounded-xl px-3.5 py-3 text-left"
            >
              <span className="flex items-center gap-3">
                <UserAvatar name={account.name} role={account.role} />
                <span className="flex flex-col items-start gap-0.5">
                  <span className="text-sm font-medium">{account.name}</span>
                  <span className="text-xs font-normal text-muted-foreground">{account.email}</span>
                </span>
              </span>
              <Badge variant="secondary" className="rounded-full">
                {roleLabel[account.role]}
              </Badge>
            </Button>
          </form>
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        className="h-11 w-full rounded-xl"
        onClick={() => toast.info('Google sign-in arrives with the backend API')}
      >
        Continue with Google
        <Badge variant="secondary" className="rounded-full text-[0.65rem]">
          with API
        </Badge>
      </Button>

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
