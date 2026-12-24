'use server'

import { redirect } from 'next/navigation'

import { dashboardHome, safeRedirectPath } from '@/lib/auth'
import { loginSchema, registerSchema } from '@/lib/validations'
import {
  login,
  logoutUser,
  registerStudentAccount,
} from '@/service/authService/authService'

export type AuthFormState = {
  error?: string
  fieldErrors?: Record<string, string>
  unverifiedEmail?: string
}

function stringValue(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

export async function signInWithCredentials(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = stringValue(formData, 'email').toLowerCase()
  const password = String(formData.get('password') ?? '')
  const redirectTo = stringValue(formData, 'redirectTo')

  const parsed = loginSchema.safeParse({ email, password })
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    parsed.error.issues.forEach((issue) => {
      const k = String(issue.path[0] ?? '')
      if (k && !fieldErrors[k]) fieldErrors[k] = issue.message
    })
    return { fieldErrors }
  }

  const res = await login({ email: parsed.data.email, password: parsed.data.password })
  if (!res.success || !res.data) {
    const msg = res.message || 'Invalid email or password.'
    if (msg.toLowerCase().includes('verify your email')) {
      return { error: msg, unverifiedEmail: parsed.data.email }
    }
    return { error: msg }
  }

  const destination = redirectTo
    ? safeRedirectPath(redirectTo, dashboardHome(res.data.role))
    : dashboardHome(res.data.role)
  redirect(destination)
}

export async function registerStudent(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const fullName = stringValue(formData, 'fullName') || stringValue(formData, 'name')
  const email = stringValue(formData, 'email').toLowerCase()
  const gender = stringValue(formData, 'gender')
  const password = String(formData.get('password') ?? '')
  const confirmPassword = String(formData.get('confirmPassword') ?? '')

  const parsed = registerSchema.safeParse({
    fullName,
    email,
    gender,
    password,
    confirmPassword,
  })
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    parsed.error.issues.forEach((issue) => {
      const k = String(issue.path[0] ?? '')
      if (k && !fieldErrors[k]) fieldErrors[k] = issue.message
    })
    return { fieldErrors }
  }

  const res = await registerStudentAccount({
    fullName: parsed.data.fullName,
    email: parsed.data.email,
    gender: parsed.data.gender,
    password: parsed.data.password,
  })

  if (!res.success) {
    return { error: res.message || 'Could not create your account.' }
  }

  redirect(`/verify-email?email=${encodeURIComponent(parsed.data.email)}`)
}

export async function signOut() {
  await logoutUser()
  redirect('/')
}
