import { defineConfig } from 'orval';

export default defineConfig({
	questory: {
		input: {
			target: '../../packages/openapi/openapi.yaml'
		},
		output: {
			mode: 'tags-split',
			target: 'src/lib/generated/api.ts',
			schemas: 'src/lib/generated/model',
			client: 'fetch',

			baseUrl: {
				getBaseUrlFromSpecification: true
			},

			override: {
				mutator: { path: './src/lib/request.ts', name: 'request' },
				fetch: { includeHttpResponseReturnType: false }
			}
		}
	}
});
