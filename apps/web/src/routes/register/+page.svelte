<script lang="ts">
	import logo from '$lib/assets/favicon.svg';
	import hills from '$lib/assets/hills.svg';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';

	import { Button } from '$lib/components/ui/button';
	import {
		Card,
		CardContent,
		CardDescription,
		CardHeader,
		CardTitle
	} from '$lib/components/ui/card';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';

	import { auth } from '$lib/auth';

	let email = $state('');
	let password = $state('');
	let passwordConfirmation = $state('');

	let errorMessage = $state('');
	let isLoading = $state(false);

	async function handleSubmit() {
		errorMessage = '';

		if (password !== passwordConfirmation) {
			errorMessage = 'パスワードが一致しません。';
			return;
		}

		isLoading = true;

		try {
			const { error } = await auth.signUp.email({
				name: email.split('@')[0],
				email,
				password
			});
			if (error) throw error;

			await goto(resolve('/login'));
		} catch {
			errorMessage = 'アカウントの作成に失敗しました。';
		} finally {
			isLoading = false;
		}
	}
</script>

<svelte:head>
	<title>アカウント作成 | Questory</title>
</svelte:head>

<div class="flex min-h-screen items-center justify-center bg-[#f2f7f4] px-4 py-8">
	<Card class="w-full max-w-md overflow-hidden pt-0 shadow-sm">
		<div
			class="flex h-28 items-center gap-2 bg-[#d9efe4] px-6 text-2xl font-bold text-[#13493f]"
			style:background-image={'url(' + hills + ')'}
			style:background-repeat="no-repeat"
			style:background-position="right bottom"
			style:background-size="54% auto"
		>
			<img src={logo} alt="" width="32" />Questory
		</div>
		<CardHeader class="space-y-1">
			<CardTitle class="text-2xl">アカウントを作成</CardTitle>

			<CardDescription>Questoryを始めましょう</CardDescription>
		</CardHeader>

		<CardContent>
			<form
				onsubmit={(event) => {
					event.preventDefault();
					handleSubmit();
				}}
				class="space-y-4"
			>
				<div class="space-y-2">
					<Label for="email">メールアドレス</Label>

					<Input
						id="email"
						type="email"
						autocomplete="email"
						bind:value={email}
						placeholder="you@example.com"
						required
					/>
				</div>

				<div class="space-y-2">
					<Label for="password">パスワード</Label>

					<Input
						id="password"
						type="password"
						minlength={8}
						maxlength={128}
						autocomplete="new-password"
						bind:value={password}
						placeholder="8文字以上"
						required
					/>
				</div>

				<div class="space-y-2">
					<Label for="password-confirmation">パスワード（確認）</Label>

					<Input
						id="password-confirmation"
						type="password"
						minlength={8}
						maxlength={128}
						autocomplete="new-password"
						bind:value={passwordConfirmation}
						placeholder="パスワードをもう一度入力"
						required
					/>
				</div>

				{#if errorMessage}
					<p class="text-sm text-destructive">
						{errorMessage}
					</p>
				{/if}

				<Button type="submit" class="w-full bg-[#166258] hover:bg-[#104f47]" disabled={isLoading}>
					{isLoading ? '作成中...' : 'アカウントを作成'}
				</Button>
			</form>

			<div class="mt-6 text-center text-sm">
				<span class="text-muted-foreground"> すでにアカウントをお持ちですか？ </span>

				<a href={resolve('/login')} class="ml-1 underline underline-offset-4"> ログイン </a>
			</div>
		</CardContent>
	</Card>
</div>
