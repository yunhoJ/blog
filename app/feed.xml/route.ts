import { prisma } from '@/lib/prismaSession';
import { toPostDescription } from '@/lib/meta-description';
import { BLOG_BASE_URL, BLOG_PATH_PREFIX, BLOG_TITLE } from '@/app/api/constant/const';

export const dynamic = 'force-dynamic';

const FEED_ITEM_LIMIT = 20;
// eslint-disable-next-line no-control-regex
const XML_INVALID_CHARS = /[\x00-\x08\x0B\x0C\x0E-\x1F]/g;

function escapeXml(text: string): string {
	return text
		.replace(XML_INVALID_CHARS, '')
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

export async function GET() {
	const posts = await prisma.blogPost.findMany({
		where: {
			blogPostPublish: {
				postVisibility: true,
			},
		},
		select: {
			postTitle: true,
			postHash: true,
			postContent: true,
			blogPostMeta: {
				select: {
					firstPostPublishAt: true,
				},
			},
		},
		orderBy: {
			blogPostMeta: {
				firstPostPublishAt: { sort: 'desc', nulls: 'last' },
			},
		},
		take: FEED_ITEM_LIMIT,
	});

	const items = posts.map((post) => {
		const link = `${BLOG_BASE_URL}/${BLOG_PATH_PREFIX}/${post.postHash}`;
		const pubDate = post.blogPostMeta.firstPostPublishAt;
		return [
			'<item>',
			`<title>${escapeXml(post.postTitle)}</title>`,
			`<link>${escapeXml(link)}</link>`,
			`<guid isPermaLink="true">${escapeXml(link)}</guid>`,
			...(pubDate ? [`<pubDate>${pubDate.toUTCString()}</pubDate>`] : []),
			`<description>${escapeXml(toPostDescription(post))}</description>`,
			'</item>',
		].join('\n');
	});

	const xml = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<rss version="2.0">',
		'<channel>',
		`<title>${escapeXml(BLOG_TITLE)}</title>`,
		`<link>${escapeXml(BLOG_BASE_URL)}</link>`,
		`<description>${escapeXml(BLOG_TITLE)}</description>`,
		'<language>ko</language>',
		...items,
		'</channel>',
		'</rss>',
	].join('\n');

	return new Response(xml, {
		headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
	});
}
