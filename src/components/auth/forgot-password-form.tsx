'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeftIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { requestPasswordReset } from '@/service/authService/authService'

export function ForgotPasswordForm() {
  const router = useRouter()
  const [email, setEmail] = React.useState('')
  const [pending, setPending] = React.useState(false)

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!email.trim()) return
    setPending(true)
    const res = await requestPasswordReset({ email: email.trim().toLowerCase() })
    setPending(false)
    if (res.success) {
      toast.success('Reset OTP sent to your email!')
      router.push(`/reset-password?email=${encodeURIComponent(email.trim().toLowerCase())}`)
    } else {
      toast.error(res.message || 'Could not send reset OTP.')
    }
  }

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <Link
          href="/login"
          className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          Back to sign in
        </Link>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Forgot password?
        </h1>
        <p className="text-muted-foreground">
          Enter your email address and we will send a 6-digit OTP to reset your password.
        </p>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="forgot-email">Email address</FieldLabel>
            <Input
              id="forgot-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 rounded-xl"
            />
          </Field>
        </FieldGroup>
        <Button type="submit" disabled={pending} className="h-11 w-full rounded-xl text-sm">
          {pending ? <Spinner /> : null}
          {pending ? 'Sending OTP…' : 'Send reset OTP'}
        </Button>
      </form>
    </div>
  )
}
