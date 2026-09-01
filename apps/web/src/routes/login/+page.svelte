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
	// Orvalで生成されたAPI Client
	import { login } from '$lib/generated/auth/auth';

	let email = '';
	let password = '';
	let errorMessage = '';
	let isLoading = false;

	async function handleSubmit() {
		errorMessage = '';
		isLoading = true;

		try {
			const response = await login({
				email,
				password
			});

			// 認証情報の保存方法はBackendの仕様に合わせる
			console.log(response);

			await goto('/dashboard');
		} catch (error) {
			errorMessage = 'メールアドレスまたはパスワードが正しくありません。';
		} finally {
			isLoading = false;
		}
	}
</script>

<svelte:head>
	<title>ログイン | Questory</title>
</svelte:head>

<div class="flex min-h-screen items-center justify-center bg-muted/40 px-4">
	<Card class="w-full max-w-md">
		<CardHeader class="space-y-1">
			<CardTitle class="text-2xl">Questory</CardTitle>

			<CardDescription>アカウントにログインしてください</CardDescription>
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

				{#if errorMessage}
					<p class="text-sm text-destructive">
						{errorMessage}
					</p>
				{/if}

				<Button type="submit" class="w-full" disabled={isLoading}>
					{isLoading ? 'ログイン中...' : 'ログイン'}
				</Button>
			</form>

			<div class="mt-6 text-center text-sm">
				<span class="text-muted-foreground"> アカウントをお持ちでないですか？ </span>

				<a href="/register" class="ml-1 underline underline-offset-4"> アカウントを作成 </a>
			</div>
		</CardContent>
	</Card>
</div>
