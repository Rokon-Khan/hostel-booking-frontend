'use server'

import { revalidatePath } from 'next/cache'

import { getBaseUrl } from '@/config'
import type { ApiResponse } from '@/lib/types'
import { getValidToken } from './authService/validToken'

type QueryRecord = Record<string, string | number | boolean | undefined | null>

function buildQuery(query?: QueryRecord): string {
  if (!query) return ''
  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, String(value))
    }
  })
  const str = params.toString()
  return str ? `?${str}` : ''
}

function isNextRedirect(error: unknown): boolean {
  const err = error as { message?: string; digest?: string } | null
  return (
    err?.message === 'NEXT_REDIRECT' ||
    Boolean(err?.digest?.startsWith('NEXT_REDIRECT'))
  )
}

async function parseJsonResponse<T>(res: Response): Promise<ApiResponse<T>> {
  try {
    const json = (await res.json()) as ApiResponse<T>
    if (!res.ok && json.success !== false) {
      return {
        success: false,
        message: json.message || `Request failed (${res.status})`,
        errorSources: json.errorSources,
      }
    }
    return json
  } catch {
    return {
      success: false,
      message: res.ok
        ? 'Unexpected response from server.'
        : `Request failed with status ${res.status}.`,
    }
  }
}

export async function readPublicData<T>(
  endPoint: string,
  tags: string[] = [],
  query?: QueryRecord,
  revalidate: number | false = 0,
): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`${getBaseUrl()}${endPoint}${buildQuery(query)}`, {
      method: 'GET',
      ...(revalidate === false
        ? { cache: 'no-store' as const }
        : { next: { revalidate, tags } }),
    })
    return parseJsonResponse<T>(res)
  } catch (error) {
    if (isNextRedirect(error)) throw error
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unable to reach server.',
    }
  }
}

export async function readData<T>(
  endPoint: string,
  query?: QueryRecord,
  tags: string[] = [],
): Promise<ApiResponse<T>> {
  const token = await getValidToken()
  if (!token) {
    return { success: false, message: 'Session expired. Please sign in again.' }
  }
  try {
    const res = await fetch(`${getBaseUrl()}${endPoint}${buildQuery(query)}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      ...(tags.length ? { next: { tags } } : {}),
    })
    return parseJsonResponse<T>(res)
  } catch (error) {
    if (isNextRedirect(error)) throw error
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Request failed.',
    }
  }
}

type RevalTarget = string | string[]

function revalidateTargets(revalPath?: RevalTarget) {
  if (!revalPath) return
  if (Array.isArray(revalPath)) {
    revalPath.forEach((p) => revalidatePath(p))
  } else {
    revalidatePath(revalPath)
  }
}

export async function createPublicData<T>(
  endPoint: string,
  body?: unknown,
  revalPath?: RevalTarget,
): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`${getBaseUrl()}${endPoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    })
    const result = await parseJsonResponse<T>(res)
    if (result.success) revalidateTargets(revalPath)
    return result
  } catch (error) {
    if (isNextRedirect(error)) throw error
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Request failed.',
    }
  }
}

export async function createData<T>(
  endPoint: string,
  body?: unknown,
  revalPath?: RevalTarget,
): Promise<ApiResponse<T>> {
  const token = await getValidToken()
  if (!token) {
    return { success: false, message: 'Session expired. Please sign in again.' }
  }
  try {
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
    const headers: Record<string, string> = { Authorization: `Bearer ${token}` }
    if (!isFormData) headers['Content-Type'] = 'application/json'

    const res = await fetch(`${getBaseUrl()}${endPoint}`, {
      method: 'POST',
      headers,
      body: isFormData
        ? (body as FormData)
        : body !== undefined
          ? JSON.stringify(body)
          : undefined,
      cache: 'no-store',
    })
    const result = await parseJsonResponse<T>(res)
    if (result.success) revalidateTargets(revalPath)
    return result
  } catch (error) {
    if (isNextRedirect(error)) throw error
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Request failed.',
    }
  }
}

export async function updateData<T>(
  method: 'PATCH' | 'PUT',
  endPoint: string,
  body?: unknown,
  revalPath?: RevalTarget,
): Promise<ApiResponse<T>> {
  const token = await getValidToken()
  if (!token) {
    return { success: false, message: 'Session expired. Please sign in again.' }
  }
  try {
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
    const headers: Record<string, string> = { Authorization: `Bearer ${token}` }
    if (!isFormData) headers['Content-Type'] = 'application/json'

    const res = await fetch(`${getBaseUrl()}${endPoint}`, {
      method,
      headers,
      body: isFormData
        ? (body as FormData)
        : body !== undefined
          ? JSON.stringify(body)
          : undefined,
      cache: 'no-store',
    })
    const result = await parseJsonResponse<T>(res)
    if (result.success) revalidateTargets(revalPath)
    return result
  } catch (error) {
    if (isNextRedirect(error)) throw error
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Request failed.',
    }
  }
}

export async function deleteData<T>(
  endPoint: string,
  revalPath?: RevalTarget,
): Promise<ApiResponse<T>> {
  const token = await getValidToken()
  if (!token) {
    return { success: false, message: 'Session expired. Please sign in again.' }
  }
  try {
    const res = await fetch(`${getBaseUrl()}${endPoint}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    })
    const result = await parseJsonResponse<T>(res)
    if (result.success) revalidateTargets(revalPath)
    return result
  } catch (error) {
    if (isNextRedirect(error)) throw error
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Request failed.',
    }
  }
}
