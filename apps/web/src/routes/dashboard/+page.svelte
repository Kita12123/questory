<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import IconPlus from '@tabler/icons-svelte/icons/plus';
	import IconPencil from '@tabler/icons-svelte/icons/pencil';
	import IconTrash from '@tabler/icons-svelte/icons/trash';
	import IconLogout from '@tabler/icons-svelte/icons/logout';
	import IconCheck from '@tabler/icons-svelte/icons/check';
	import IconFolder from '@tabler/icons-svelte/icons/folder';
	import IconExternalLink from '@tabler/icons-svelte/icons/external-link';
	import IconX from '@tabler/icons-svelte/icons/x';
	import IconShoppingBag from '@tabler/icons-svelte/icons/shopping-bag';
	import IconArrowBackUp from '@tabler/icons-svelte/icons/arrow-back-up';
	import IconFlag from '@tabler/icons-svelte/icons/flag';
	import IconWorld from '@tabler/icons-svelte/icons/world';
	import logo from '$lib/assets/favicon.svg';
	import hills from '$lib/assets/hills.svg';
	import { auth } from '$lib/auth';
	import { ApiError } from '$lib/request';
	import {
		query,
		mutate,
		createGroup,
		renameGroup,
		remove,
		type Dashboard,
		type GroupDetail,
		type ItemDetail
	} from '$lib/rpc';
	import './dashboard.css';

	const titles = {
		group: 'グループを作成',
		rename: 'グループ名を変更',
		deleteGroup: 'グループを削除',
		item: '商品を追加',
		edit: '商品を編集',
		deleteItem: '商品を削除',
		purchase: '購入を記録',
		cancel: '購入を取り消す',
		rates: '為替レート'
	};
	type Mode = keyof typeof titles;
	let user = $state<typeof auth.$Infer.Session.user>();
	let dashboard = $state<Dashboard>();
	let group = $state<GroupDetail>();
	let busy = $state(false);
	let error = $state('');
	let dialog = $state<HTMLDialogElement>();
	let mode = $state<Mode>('group');
	let item = $state<ItemDetail>();
	let name = $state('');
	let description = $state('');
	let url = $state('');
	let plans = $state(newPlans());
	let amount = $state(0);
	let currency = $state('JPY');
	let memo = $state('');
	let purchasedAt = $state('');
	let rates = $state<[string, number][]>([]);
	let rateDate = $state('');
	let filter = $state('すべて');
	const currencies = $derived(
		rates.length
			? rates.map(([code]) => code)
			: ['JPY', 'USD', 'EUR', 'GBP', 'AUD', 'CAD', 'CNY', 'KRW', 'HKD', 'SGD', 'CHF']
	);
	const visible = $derived(
		group?.items.filter((i) => filter === 'すべて' || (filter === '購入済み') === !!i.purchase) ??
			[]
	);
	const money = (n: number, code = 'JPY') =>
		new Intl.NumberFormat('ja-JP', {
			style: 'currency',
			currency: code,
			maximumFractionDigits: 4
		}).format(n);
	function newPlans() {
		return [1, 2, 3].map((priority) => ({ priority, amount: 0, currency: 'JPY' }));
	}
	function localDate() {
		const now = new Date();
		return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
	}
	async function run(task: () => Promise<void>) {
		if (busy) return;
		busy = true;
		error = '';
		try {
			await task();
		} catch (e) {
			if (e instanceof ApiError && e.status === 401) {
				dialog?.close();
				await goto(resolve('/login'), { replaceState: true });
				return;
			}
			const messages: Record<number, string> = {
				403: 'この操作は許可されていません。',
				404: '対象が見つかりません。一覧を再読み込みしてください。',
				409: 'すでに登録されています。一覧を再読み込みしてください。',
				422: '入力内容と通貨を確認してください。',
				503: '為替レートを取得できません。時間をおいてお試しください。'
			};
			error =
				(e instanceof ApiError && messages[e.status]) ||
				'通信に失敗しました。時間をおいてお試しください。';
		} finally {
			busy = false;
		}
	}
	async function refresh(selected = group?.id) {
		dashboard = await query('dashboard');
		const groupId = dashboard.groups.find((g) => g.id === selected)?.id ?? dashboard.groups[0]?.id;
		if (groupId !== group?.id) filter = 'すべて';
		group = undefined;
		if (groupId) group = await query('groupDetail', { args: { groupId } });
	}
	function load() {
		return run(async () => {
			const { data, error } = await auth.getSession();
			if (error) throw new ApiError(error.status);
			if (!data) throw new ApiError(401);
			user = data.user;
			await refresh();
		});
	}
	onMount(() => {
		void load();
	});
	function open(next: Mode, target?: ItemDetail) {
		return run(async () => {
			mode = next;
			item =
				next === 'edit' && target
					? await query('getItem', { args: { itemId: target.id } })
					: target;
			name = next === 'rename' ? (group?.name ?? '') : (item?.name ?? '');
			description = item?.description ?? '';
			url = item?.url ?? '';
			plans = item?.plans.map((p) => ({ ...p })) ?? newPlans();
			amount = plans[0].amount;
			currency = plans[0].currency;
			memo = '';
			purchasedAt = localDate();
			if (next === 'rates') {
				const result = await query('exchangeRates');
				rates = Object.entries(result.rates as Record<string, number>).sort(([a], [b]) =>
					a.localeCompare(b)
				);
				rateDate = result.updatedAt.slice(0, 10);
			}
			await tick();
			dialog?.showModal();
		});
	}
	function submit(event: SubmitEvent) {
		event.preventDefault();
		return run(async () => {
			if (!user) return;
			let selected = group?.id;
			if (mode === 'group') {
				selected = (await createGroup(user.id, name.trim())).id;
			} else if (group) {
				const groupId = group.id;
				if (mode === 'rename') await renameGroup(groupId, name.trim());
				if (mode === 'deleteGroup') await remove('group', groupId);
				if (mode === 'item' || mode === 'edit') {
					const data = {
						name: name.trim(),
						description: description.trim() || null,
						url: url.trim() || null,
						plans
					};
					if (item) await mutate('updateItem', { args: { itemId: item.id, data } });
					else await mutate('createItem', { args: { groupId, data } });
					filter = 'すべて';
				}
				if (item) {
					const itemId = item.id;
					if (mode === 'deleteItem') await remove('item', itemId);
					if (mode === 'purchase')
						await mutate('purchaseItem', {
							args: {
								itemId,
								data: {
									amount,
									currency,
									memo: memo.trim() || null,
									purchasedAt: new Date(purchasedAt).toISOString()
								}
							}
						});
					if (mode === 'cancel') await mutate('cancelPurchase', { args: { itemId } });
				}
			}
			dialog?.close();
			await refresh(selected);
		});
	}
</script>

<svelte:head><title>欲しいものリスト | Questory</title></svelte:head>
<div class="workspace">
	<header>
		<div class="wrap row">
			<span class="brand"><img src={logo} alt="" width="34" />Questory</span>
			<span class="profile">{user?.email ?? ''}</span>
			<button
				class="plain"
				disabled={busy}
				onclick={() =>
					run(async () => {
						const { error } = await auth.signOut();
						if (error) throw new ApiError(error.status);
						await goto(resolve('/login'), { replaceState: true });
					})}
			>
				<IconLogout size={18} />ログアウト
			</button>
		</div>
	</header>
	<main class="wrap" aria-busy={busy}>
		<section class="hero">
			<img src={hills} alt="" />
			<div>
				<h1>欲しいものリスト</h1>
				<div class="progressText">
					全体の購入進捗 <strong>
						{dashboard?.progress.purchasedItems ?? 0} / {dashboard?.progress.totalItems ?? 0} 件
					</strong>
				</div>
				<div class="row">
					<progress
						max="100"
						value={dashboard?.progress.percentage ?? 0}
						aria-label="全体の購入進捗"
					></progress><b>{Math.round(dashboard?.progress.percentage ?? 0)}%</b>
				</div>
			</div>
		</section>
		{#if error && !dialog?.open}<div class="notice" role="alert">
				{error}<button onclick={load}>再読み込み</button>
			</div>{/if}
		{#if dashboard}
			<div class="columns">
				<aside>
					<div class="row">
						<h2>グループ</h2>
						<button
							class="icon"
							aria-label="グループを作成"
							title="グループを作成"
							disabled={busy}
							onclick={() => open('group')}
						>
							<IconPlus size={20} />
						</button>
					</div>
					<nav aria-label="グループ">
						{#each dashboard.groups as g (g.id)}
							<button
								aria-pressed={group?.id === g.id}
								disabled={busy}
								onclick={() => run(() => refresh(g.id))}
							>
								<IconFolder size={19} /><span>{g.name}</span><small>
									{g.purchasedItems}/{g.totalItems}
								</small>
							</button>
						{/each}
						<button class="addGroup" disabled={busy} onclick={() => open('group')}>
							<IconPlus size={17} />グループを追加
						</button>
					</nav>
				</aside>
				<section class="detail">
					{#if group}
						<div class="row heading">
							<h2>{group.name}</h2>
							<button
								class="icon"
								aria-label="グループ名を変更"
								title="グループ名を変更"
								disabled={busy}
								onclick={() => open('rename')}
							>
								<IconPencil size={17} />
							</button>
							<button
								class="icon"
								aria-label="グループを削除"
								title="グループを削除"
								disabled={busy}
								onclick={() => open('deleteGroup')}
							>
								<IconTrash size={17} />
							</button>
							<button class="primary" disabled={busy} onclick={() => open('item')}>
								<IconPlus size={18} />商品を追加
							</button>
						</div>
						<div class="row caption">
							優先度別の残予算<button class="plain" disabled={busy} onclick={() => open('rates')}>
								<IconWorld size={16} />為替レート
							</button>
						</div>
						<div class="budgets">
							{#each group.priorities as p (p.priority)}
								<div>
									<span><IconFlag size={16} />優先度 {p.priority}</span><strong>
										{money(p.remainingBudget)}
									</strong>
								</div>
							{/each}
						</div>
						<div class="tabs">
							{#each ['すべて', '未購入', '購入済み'] as tab (tab)}
								<button aria-pressed={filter === tab} onclick={() => (filter = tab)}>
									{tab}
									<small>
										{tab === 'すべて'
											? group.progress.totalItems
											: tab === '未購入'
												? group.progress.totalItems - group.progress.purchasedItems
												: group.progress.purchasedItems}
									</small>
								</button>
							{/each}
						</div>
						{#each visible as entry (entry.id)}
							<article>
								<div class="row">
									<h3>{entry.name}</h3>
									{#if entry.url && /^https?:\/\//i.test(entry.url)}<a
											href={entry.url}
											target="_blank"
											rel="noopener noreferrer"
											aria-label="商品ページを開く"
										>
											<IconExternalLink size={17} />
										</a>{/if}
									<button
										class="icon"
										aria-label="商品を編集"
										disabled={busy}
										onclick={() => open('edit', entry)}
									>
										<IconPencil size={17} />
									</button>
									<button
										class="icon"
										aria-label="商品を削除"
										disabled={busy}
										onclick={() => open('deleteItem', entry)}
									>
										<IconTrash size={17} />
									</button>
								</div>
								{#if entry.description}<p>{entry.description}</p>{/if}
								<div class="actions">
									{#if entry.purchase}
										<span class="done">
											<IconCheck size={17} />購入済み {money(
												entry.purchase.amount,
												entry.purchase.currency
											)}
										</span>
										<small>
											{new Date(entry.purchase.purchasedAt).toLocaleDateString('ja-JP')}
										</small>
										<button class="plain" disabled={busy} onclick={() => open('cancel', entry)}>
											<IconArrowBackUp size={16} />購入取消
										</button>
									{:else}
										{#each entry.plans as p (p.priority)}<span class="price">
												<small>優先度 {p.priority}</small>{money(p.amount, p.currency)}
											</span>{/each}
										<button class="outline" disabled={busy} onclick={() => open('purchase', entry)}>
											<IconCheck size={16} />購入を記録
										</button>
									{/if}
								</div>
								{#if entry.purchase?.memo}<p>{entry.purchase.memo}</p>{/if}
							</article>
						{:else}
							<div class="empty">
								<IconShoppingBag size={36} />
								<h3>
									{group.items.length ? '条件に合う商品はありません' : '商品はまだありません'}
								</h3>
								{#if !group.items.length}<p>商品を追加して、3段階の予算を設定しましょう。</p>{/if}
							</div>
						{/each}
					{:else if !dashboard.groups.length}
						<div class="empty">
							<IconFolder size={42} />
							<h2>最初のグループを作りましょう</h2>
							<p>「旅行用品」や「家具」など、目的ごとに欲しいものをまとめられます。</p>
							<button class="primary" disabled={busy} onclick={() => open('group')}>
								<IconPlus size={18} />グループを作成
							</button>
						</div>
					{:else if busy}<p role="status">読み込み中…</p>{/if}
				</section>
			</div>
		{:else if busy}<p role="status">読み込み中…</p>{/if}
	</main>

	<dialog
		bind:this={dialog}
		aria-labelledby="dialogTitle"
		oncancel={(e) => {
			if (busy) e.preventDefault();
		}}
		onclose={() => {
			if (!busy) error = '';
		}}
	>
		<div class="row">
			<h2 id="dialogTitle">{titles[mode]}</h2>
			<button class="icon" aria-label="閉じる" disabled={busy} onclick={() => dialog?.close()}>
				<IconX size={20} />
			</button>
		</div>
		{#if mode === 'rates'}
			<p>{rateDate} 時点 · 外貨 1 単位あたりの日本円</p>
			{#each rates as [code, rate] (code)}<div class="rate">
					<b>{code}</b>{money(1 / rate)}
				</div>{/each}
		{:else}
			<form onsubmit={submit}>
				{#if mode === 'group' || mode === 'rename'}
					<label>
						グループ名<input
							required
							maxlength="100"
							pattern=".*\S.*"
							placeholder="例：旅行用品"
							bind:value={name}
						/>
					</label>
				{:else if mode === 'item' || mode === 'edit'}
					<label>商品名<input required maxlength="200" pattern=".*\S.*" bind:value={name} /></label>
					<label>
						商品ページ（任意）<input
							type="url"
							pattern="https?://.+"
							placeholder="https://"
							bind:value={url}
						/>
					</label>
					<label>説明（任意）<textarea rows="2" bind:value={description}></textarea></label>
					<fieldset>
						<legend>予算案</legend>
						{#each plans as plan (plan.priority)}
							<div class="plan">
								<span>優先度 {plan.priority}</span>
								<input
									aria-label={'優先度' + plan.priority + 'の金額'}
									type="number"
									required
									min="0"
									step="any"
									bind:value={plan.amount}
								/>
								<select aria-label={'優先度' + plan.priority + 'の通貨'} bind:value={plan.currency}>
									{#each [...new Set([plan.currency, ...currencies])] as code (code)}<option>
											{code}
										</option>{/each}
								</select>
							</div>
						{/each}
					</fieldset>
				{:else if mode === 'purchase'}
					<h3>{item?.name}</h3>
					<div class="plan">
						<span>購入金額</span><input
							aria-label="購入金額"
							type="number"
							min="0"
							step="any"
							required
							bind:value={amount}
						/>
						<select aria-label="購入通貨" bind:value={currency}>
							{#each [...new Set([currency, ...currencies])] as code (code)}<option>
									{code}
								</option>{/each}
						</select>
					</div>
					<label>購入日時<input required type="datetime-local" bind:value={purchasedAt} /></label>
					<label>メモ（任意）<textarea bind:value={memo}></textarea></label>
				{:else}
					<p>
						「{item?.name ?? group?.name}」{mode === 'cancel'
							? 'の購入記録を削除し、未購入に戻します。'
							: mode === 'deleteGroup'
								? 'と中の商品・購入記録をすべて削除します。この操作は取り消せません。'
								: 'とその予算案・購入記録を削除します。この操作は取り消せません。'}
					</p>
				{/if}
				{#if error}<div class="notice" role="alert">{error}</div>{/if}
				<footer>
					<button type="button" class="outline" disabled={busy} onclick={() => dialog?.close()}>
						キャンセル
					</button>
					<button
						type="submit"
						class={['primary', { danger: mode.startsWith('delete') || mode === 'cancel' }]}
						disabled={busy}
					>
						{busy ? '処理中…' : mode === 'rename' || mode === 'edit' ? '保存' : titles[mode]}
					</button>
				</footer>
			</form>
		{/if}
	</dialog>
</div>
