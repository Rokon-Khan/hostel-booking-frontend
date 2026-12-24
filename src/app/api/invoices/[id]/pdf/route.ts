import { NextRequest, NextResponse } from 'next/server'

import { getBaseUrl } from '@/config'
import { getValidToken } from '@/service/authService/validToken'

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params
  const token = await getValidToken()
  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const backendRes = await fetch(`${getBaseUrl()}/invoices/${encodeURIComponent(id)}/pdf`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  })

  if (!backendRes.ok) {
    const text = await backendRes.text().catch(() => 'Failed to fetch invoice')
    return new NextResponse(text, { status: backendRes.status })
  }

  const pdfBuffer = await backendRes.arrayBuffer()
  const disposition =
    backendRes.headers.get('content-disposition') ||
    `attachment; filename="invoice-${id}.pdf"`

  return new NextResponse(pdfBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': disposition,
      'Cache-Control': 'no-store',
    },
  })
}
