'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeftIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { PasswordInput } from '@/components/ui/password-input'
import { Spinner } from '@/components/ui/spinner'
import { confirmPasswordReset, resendOtp } from '@/service/authService/authService'

export function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = React.useState(searchParams.get('email') || '')
  const [otp, setOtp] = React.useState('')
  const [newPassword, setNewPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [pending, setPending] = React.useState(false)
  const [countdown, setCountdown] = React.useState(60)

  React.useEffect(() => {
    if (countdown <= 0) return
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (otp.length !== 6) {
      toast.error('Please enter the 6-digit OTP.')
      return
    }
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.')
      return
    }

    setPending(true)
    const res = await confirmPasswordReset({
      email: email.trim().toLowerCase(),
      otp,
      newPassword,
    })
    setPending(false)

    if (res.success) {
      toast.success('Password reset successfully! Please sign in.')
      router.push('/login')
    } else {
      toast.error(res.message || 'Could not reset password.')
    }
  }

  const handleResend = async () => {
    if (!email.trim() || countdown > 0) return
    const res = await resendOtp({ email: email.trim().toLowerCase(), purpose: 'password_reset' })
    if (res.success) {
      toast.success('New reset OTP sent!')
      setCountdown(60)
    } else {
      toast.error(res.message || 'Failed to resend OTP.')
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
          Reset password
        </h1>
        <p className="text-muted-foreground">
          Enter the 6-digit OTP from your email and choose a new password.
        </p>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="reset-email">Email address</FieldLabel>
            <Input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 rounded-xl"
            />
          </Field>
          <Field>
            <FieldLabel>6-digit OTP</FieldLabel>
            <div className="flex justify-start pt-1">
              <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>
          </Field>
          <Field>
            <FieldLabel htmlFor="reset-new-password">New password</FieldLabel>
            <PasswordInput
              id="reset-new-password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="h-11 rounded-xl"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="reset-confirm-password">Confirm new password</FieldLabel>
            <PasswordInput
              id="reset-confirm-password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat password"
              className="h-11 rounded-xl"
            />
          </Field>
        </FieldGroup>

        <Button type="submit" disabled={pending} className="h-11 w-full rounded-xl text-sm">
          {pending ? <Spinner /> : null}
          {pending ? 'Resetting…' : 'Reset password'}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          {countdown > 0 ? (
            `Resend OTP in ${countdown}s`
          ) : (
            <button
              type="button"
              onClick={handleResend}
              className="font-medium text-primary hover:underline underline-offset-4"
            >
              Resend reset OTP
            </button>
          )}
        </p>
      </form>
    </div>
  )
}
