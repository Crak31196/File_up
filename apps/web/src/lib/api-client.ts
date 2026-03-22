export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(path, { headers: { 'Content-Type': 'application/json' } });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }
  return (await response.json()) as T;
}
