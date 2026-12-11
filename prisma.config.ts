import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
	schema: 'prisma/schema.prisma',
	datasource: {
		// CLI(migrate, db push 등)는 Supabase 직접 연결(DIRECT_URL)을 사용
		url: env('DIRECT_URL'),
	},
});
