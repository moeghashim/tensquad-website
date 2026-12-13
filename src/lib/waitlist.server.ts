export function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

const limit = 4096

export async function readBody(request: Request): Promise<{ data: unknown } | { error: Response }> {
  const tooLarge = () => ({ error: json({ error: 'body_too_large' }, 413) })
  if (Number(request.headers.get('content-length')) > limit) return tooLarge()
  const reader = request.body?.getReader()
  const bytes = new Uint8Array(limit)
  let size = 0
  try {
    while (reader) {
      const { done, value } = await reader.read()
      if (done) break
      if (size + value.length > limit) {
        void reader.cancel().catch(() => {})
        return tooLarge()
      }
      bytes.set(value, size)
      size += value.length
    }
    return { data: JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, size))) }
  } catch {
    return { error: json({ error: 'invalid_json' }, 400) }
  } finally {
    reader?.releaseLock()
  }
}

export function matchesKey(input: string, key: string) {
  const encoder = new TextEncoder()
  const a = encoder.encode(input)
  const b = encoder.encode(key)
  let difference = a.length ^ b.length
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    difference |= (a[i] ?? 0) ^ (b[i] ?? 0)
  }
  return difference === 0
}
