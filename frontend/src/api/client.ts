const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1'

type ApiOptions = RequestInit & { token?: string | null }

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { token, headers, ...requestOptions } = options
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...requestOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  })

  if (!response.ok) {
    const body = await response.json().catch(() => ({ detail: '请求失败，请稍后重试' }))
    const detail = Array.isArray(body.detail)
      ? body.detail.map((item: { msg?: string }) => item.msg).join('；')
      : body.detail
    throw new ApiError(detail || '请求失败，请稍后重试', response.status)
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

