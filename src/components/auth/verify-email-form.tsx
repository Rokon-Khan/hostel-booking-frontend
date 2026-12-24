'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeftIcon, MailIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp'
import { Spinner } from '@/components/ui/spinner'
import { resendOtp, verifyEmailOtp } from '@/service/authService/authService'

export function VerifyEmailForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email') || ''
  const [otp, setOtp] = React.useState('')
  const [isLoading, setIsLoading] = React.useState(false)
  const [canResend, setCanResend] = React.useState(false)
  const [countdown, setCountdown] = React.useState(60)

  React.useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown((c) => c - 1), 1000)
      return () => clearTimeout(timer)
    }
    setCanResend(true)
  }, [countdown])

  const handleVerify = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!email) {
      toast.error('Email address is missing. Please register or sign in again.')
      return
    }
    if (otp.length !== 6) {
      toast.error('Please enter the full 6-digit OTP.')
      return
    }

    setIsLoading(true)
    const response = await verifyEmailOtp({ email, otp })
    setIsLoading(false)

    if (response.success) {
      toast.success('Email verified successfully! You can sign in now.')
      router.push('/login')
    } else {
      toast.error(response.message || 'Invalid or expired OTP.')
    }
  }

  const handleResend = async () => {
    if (!canResend || !email) return
    setCanResend(false)
    const response = await resendOtp({ email, purpose: 'email_verification' })
    if (response.success) {
      toast.success('A new verification OTP has been sent!')
      setCountdown(60)
    } else {
      toast.error(response.message || 'Failed to resend OTP.')
      setCanResend(true)
    }
  }

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <Link
          href="/register"
          className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          Back to register
        </Link>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Verify your email
        </h1>
        <p className="text-muted-foreground">
          We sent a 6-digit verification code to{' '}
          <span className="font-medium text-foreground">{email || 'your email'}</span>.
        </p>
      </div>

      <div className="flex justify-center">
        <div className="grid size-16 place-items-center rounded-2xl bg-primary/10 text-primary">
          <MailIcon className="size-8" aria-hidden />
        </div>
      </div>

      <form onSubmit={handleVerify} className="flex flex-col gap-6">
        <div className="flex justify-center">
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

        <Button
          type="submit"
          className="h-11 w-full rounded-xl text-sm"
          disabled={isLoading || otp.length !== 6 || !email}
        >
          {isLoading ? <Spinner /> : null}
          {isLoading ? 'Verifying…' : 'Verify email'}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Didn&apos;t receive the code?{' '}
          {canResend ? (
            <button
              type="button"
              onClick={handleResend}
              className="font-medium text-primary hover:underline underline-offset-4"
            >
              Resend OTP
            </button>
          ) : (
            <span>
              Resend in {Math.floor(countdown / 60)}:
              {(countdown % 60).toString().padStart(2, '0')}
            </span>
          )}
        </p>
      </form>
    </div>
  )
}
