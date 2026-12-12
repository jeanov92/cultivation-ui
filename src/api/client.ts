export interface FieldViolation {
  field: string
  message: string
}

export class ApiError extends Error {
  constructor(public status: number, public fields: FieldViolation[] = []) {
    super({
      400: 'Revisa los datos de la sesión.',
      404: 'La sesión no existe.',
      409: 'Ya existe una sesión con el mismo cultivo, actividad y fecha.',
    }[status] ?? 'La API no pudo completar la operación.')
  }
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json, application/problem+json')
  if (options.body) headers.set('Content-Type', 'application/json')

  let response: Response
  try {
    response = await fetch(path, { ...options, headers })
  } catch (error) {
    if (options.signal?.aborted) throw error
    throw new Error('No se pudo conectar con la API.')
  }

  if (!response.ok) {
    const problem = await response.json().catch(() => null)
    throw new ApiError(response.status, Array.isArray(problem?.errors) ? problem.errors : [])
  }
  if (response.status === 204) return undefined as T
  if (!response.headers.get('Content-Type')?.includes('application/json')) {
    throw new Error('La API devolvió una respuesta inesperada.')
  }
  return response.json()
}
