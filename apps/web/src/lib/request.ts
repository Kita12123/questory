export async function request<T>(url: string, options?: RequestInit): Promise<T> {
	const response = await fetch(url, { ...options, credentials: 'include' });
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	const text = await response.text();
	return (text ? JSON.parse(text) : undefined) as T;
}
