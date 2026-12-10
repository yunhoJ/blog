import type { NextConfig } from 'next';
import createMDX from '@next/mdx';

// import remarkGfm from 'remark-gfm';
const nextConfig: NextConfig = {
	/* config options here */
	// experimental: {
	//   typedRoutes: true,
	// },
	// eslint: {
	// 	ignoreDuringBuilds: true,
	// },
	images: {
		remotePatterns: [
			{
				hostname: 'picsum.photos',
			},
			{
				hostname: 'images.unsplash.com',
			},
			{
				hostname: 'prod-files-secure.s3.us-west-2.amazonaws.com',
			},
			{
				hostname: 'www.notion.so',
			},
			{
				hostname: 'tbhqyppnxelyeasodmxq.supabase.co',
			},
		],
	},
	pageExtensions: ['ts', 'tsx', 'js', 'jsx', 'mdx', 'md'],
	poweredByHeader: false,
	compiler: {
		removeConsole:
			process.env.NODE_ENV === 'production' ? { exclude: ['error', 'warn'] } : false,
	},
	async headers() {
		return [
			{
				source: '/about/:path*',
				headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
			},
			{
				source: '/:path*',
				headers: [
					{ key: 'X-Content-Type-Options', value: 'nosniff' },
					{ key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
				],
			},
		];
	},
};

const withMDX = createMDX({
	// 필요한 마크다운 플러그인을 추가할 수 있음~!
	options: {
		// remarkPlugins: [remarkGfm],
		// ts-expect-error remark-gfm 타입 충돌 문제 해결
		// remarkPlugins: [['remark-gfm']],
	},
});

export default withMDX(nextConfig);
