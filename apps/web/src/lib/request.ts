import { env } from '$env/dynamic/public';

export class ApiError extends Error {
	constructor(public status: number) {
		super(`HTTP ${status}`);
	}
}

export async function request<T>(url: string, options?: RequestInit): Promise<T> {
	const target = new URL(url, env.PUBLIC_API_URL || 'http://localhost:3000');
	const response = await fetch(target, { ...options, credentials: 'include' });
	if (!response.ok) throw new ApiError(response.status);
	const text = await response.text();
	return (text ? JSON.parse(text) : undefined) as T;
}
