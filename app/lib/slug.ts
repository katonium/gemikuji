
export function generateSlug() {
  // crypto.getRandomValues is not available in all serverless environments, 
  // but it is in Next.js Edge and Node.js runtimes.
  return [...crypto.getRandomValues(new Uint8Array(8))]
    .map(v => "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"[v % 62])
    .join("");
}
