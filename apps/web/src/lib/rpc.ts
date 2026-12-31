import {
	rpcPath,
	type Procedures,
	type Query,
	type Mutation,
	type PublicClient
} from '@questory/ssot';
import type { Group } from '@questory/ssot/models';
import { request } from './request';

export type { Dashboard, GroupDetail, ItemDetail } from '@questory/ssot/models';

type Result<K extends keyof Procedures> = Awaited<ReturnType<Procedures[K]>>;

async function rpc<T>(path: string, method: string, input?: unknown) {
	const payload = JSON.stringify(input);
	const urlArgs = method === 'GET' || method === 'DELETE';
	const query = urlArgs && payload ? '?q=' + encodeURIComponent(payload) : '';
	const response = await request<{ data: T }>(rpcPath + '/' + path + query, {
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

type GroupCreate = Parameters<PublicClient['group']['create']>[0];
type GroupUpdate = Parameters<PublicClient['group']['update']>[0];
type Delete = Parameters<PublicClient['group' | 'item']['delete']>[0];

export const createGroup = (userId: string, name: string) =>
	rpc<Pick<Group, 'id'>>('group/create', 'POST', {
		data: { userId, name },
		select: { id: true }
	} satisfies GroupCreate);
export const renameGroup = (id: string, name: string) =>
	rpc('group/update', 'PUT', { where: { id }, data: { name } } satisfies GroupUpdate);
export const remove = (model: 'group' | 'item', id: string) =>
	rpc(model + '/delete', 'DELETE', { where: { id } } satisfies Delete);
