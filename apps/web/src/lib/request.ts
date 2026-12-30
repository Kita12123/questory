import { env } from '$env/dynamic/public';

export class ApiError extends Error {
	constructor(public status: number) {
		super(`HTTP ${status}`);
	}
}

export async function request<T>(url: string, options?: RequestInit): Promise<T> {
	const base = env.PUBLIC_API_URL || (import.meta.env.DEV ? 'http://localhost:3000' : '');
	const target = base ? new URL(url, base) : url;
	const response = await fetch(target, { ...options, credentials: 'include' });
	if (!response.ok) throw new ApiError(response.status);
	const text = await response.text();
	return (text ? JSON.parse(text) : undefined) as T;
}
