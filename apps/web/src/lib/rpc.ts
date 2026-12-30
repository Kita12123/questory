import type { ClientContract } from '@zenstackhq/orm';
import type { SchemaType } from '../../../api/src/generated/zenstack/schema';
import type { apiSlicing } from '../../../api/src/generated/zenstack/api-slicing.generated';
import { request } from './request';

export type {
	Dashboard,
	GroupDetail,
	ItemDetail
} from '../../../api/src/generated/zenstack/models';

type Procedures = ClientContract<SchemaType>['$procs'];
type PublicName = (typeof apiSlicing.includedProcedures)[number];
type Mutation = {
	[K in PublicName]: SchemaType['procedures'][K] extends { mutation: true } ? K : never;
}[PublicName];
type Query = Exclude<PublicName, Mutation>;
type Result<K extends PublicName> = Awaited<ReturnType<Procedures[K]>>;

async function rpc<T>(path: string, method: string, input?: unknown) {
	const payload = JSON.stringify(input);
	const urlArgs = method === 'GET' || method === 'DELETE';
	const query = urlArgs && payload ? '?q=' + encodeURIComponent(payload) : '';
	const response = await request<{ data: T }>('/api/crud/' + path + query, {
		method,
		...(urlArgs ? {} : { headers: { 'Content-Type': 'application/json' }, body: payload })
	});
	return response.data;
}

export function query<K extends Query>(name: K, ...[input]: Parameters<Procedures[K]>) {
	return rpc<Result<K>>('$procs/' + name, 'GET', input);
}

export function mutate<K extends Mutation>(name: K, ...[input]: Parameters<Procedures[K]>) {
	return rpc<Result<K>>('$procs/' + name, 'POST', input);
}

export const createGroup = (userId: string, name: string) =>
	rpc<{ id: string }>('group/create', 'POST', { data: { userId, name } });
export const renameGroup = (id: string, name: string) =>
	rpc('group/update', 'PUT', { where: { id }, data: { name } });
export const remove = (model: 'group' | 'item', id: string) =>
	rpc(model + '/delete', 'DELETE', { where: { id } });
export const signOut = () =>
	request('/api/auth/sign-out', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: '{}'
	});
