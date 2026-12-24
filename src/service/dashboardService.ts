'use server'

import { readData, readPublicData } from './api'
import type { AdminStats, ManagerStats, PublicStats, StudentStats } from '@/lib/types'

export async function getPublicStats() {
  return readPublicData<PublicStats>('/public/stats', ['public-stats'], undefined, false)
}

export async function getAdminStats() {
  return readData<AdminStats>('/admin/stats')
}

export async function getManagerStats() {
  return readData<ManagerStats>('/manager/stats')
}

export async function getStudentStats() {
  return readData<StudentStats>('/student/stats')
}
