export class ApiError extends Error {
  constructor(public status: number, public code: string, detail?: string) {
    const message = ({
      400: 'Revisá el formato de los datos.',
      404: 'El registro no existe.',
      409: 'Los datos cambiaron. Volvé a revisarlos antes de confirmar.',
      413: 'El archivo supera los límites permitidos.',
      422: 'Revisá los valores indicados.',
    } as Record<number, string>)[status] ?? 'No se pudo completar la operación.'
    super([message, code, detail].filter(Boolean).join(' · '))
  }
}

export async function responseFor(path: string, options: RequestInit = {}): Promise<Response> {
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json, application/problem+json')
  if (options.body) headers.set('Content-Type', 'application/json')
  let response: Response
  try {
    response = await fetch(path, { ...options, headers, cache: 'no-store' })
  } catch (error) {
    if (options.signal?.aborted) throw error
    throw new Error('No se pudo conectar con la API.')
  }
  if (!response.ok) {
    const problem = await response.json().catch(() => null)
    const fields = problem?.errors?.map((e: { field: string }) => e.field).join(', ')
    const issues = problem?.items?.filter((i: {action:string}) => ['reject','conflict'].includes(i.action))
      .map((i: {path:string;code:string}) => i.path + ' ' + i.code).join(', ')
    throw new ApiError(response.status, problem?.code ?? '', issues || fields || problem?.detail || problem?.warnings?.[0]?.code)
  }
  return response
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await responseFor(path, options)
  if (response.status === 204) return undefined as T
  if (!response.headers.get('Content-Type')?.includes('application/json')) throw new Error('Respuesta inesperada.')
  return response.json()
}
