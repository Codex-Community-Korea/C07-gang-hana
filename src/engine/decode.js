export function decode(data) {
  if (data.startsWith('data:')) data = data.slice(data.indexOf(',') + 1)
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(data)
  const bytes = atob(data)
  const result = new Uint8Array(bytes.length)
  for (let i = 0; i < bytes.length; i++) result[i] = bytes.charCodeAt(i)
  return result
}
