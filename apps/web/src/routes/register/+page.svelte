<script lang="ts">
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

	import { register } from '$lib/generated/auth/auth';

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
			await register({
				email,
				password
			});

			await goto('/login');
		} catch (error) {
			errorMessage = 'アカウントの作成に失敗しました。';
		} finally {
			isLoading = false;
		}
	}
</script>

<svelte:head>
	<title>アカウント作成 | Questory</title>
</svelte:head>

<div class="flex min-h-screen items-center justify-center bg-muted/40 px-4">
	<Card class="w-full max-w-md">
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
						bind:value={password}
						placeholder="パスワード"
						required
					/>
				</div>

				<div class="space-y-2">
					<Label for="password-confirmation">パスワード（確認）</Label>

					<Input
						id="password-confirmation"
						type="password"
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

				<Button type="submit" class="w-full" disabled={isLoading}>
					{isLoading ? '作成中...' : 'アカウントを作成'}
				</Button>
			</form>

			<div class="mt-6 text-center text-sm">
				<span class="text-muted-foreground"> すでにアカウントをお持ちですか？ </span>

				<a href="/login" class="ml-1 underline underline-offset-4"> ログイン </a>
			</div>
		</CardContent>
	</Card>
</div>
