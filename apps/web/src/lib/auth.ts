import { createAuthClient } from 'better-auth/client';
import { apiOrigin } from './request';

export const auth = createAuthClient({
	baseURL: apiOrigin,
	fetchOptions: { credentials: 'include' }
});
