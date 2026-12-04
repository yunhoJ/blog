import { BLOG_BASE_URL, userId } from '@/app/api/constant/const';
import { getRssPostList } from '@/app/api/services/getPost';
import { toMetaDescription } from '@/lib/meta-description';

// 요청 시점마다 DB에서 조회 (sitemap과 동일 정책)
export const dynamic = 'force-dynamic';

const RSS_ITEM_LIMIT = 20;
const RSS_CONTENT_TYPE = 'application/rss+xml; charset=utf-8';
const FEED_TITLE = '전윤호 백엔드 개발 블로그 | Python, MariaDB, 네트워크';
const FEED_DESCRIPTION =
	'백엔드 개발자 전윤호의 기술 블로그입니다. Python 패키징, MariaDB와 InnoDB 설계, 네트워크 기초를 직접 테스트한 결과와 함께 정리합니다.';
const FEED_LANGUAGE = 'ko';
const XML_ESCAPES: Record<string, string> = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
	'"': '&quot;',
	"'": '&apos;',
};

type RssPost = Awaited<ReturnType<typeof getRssPostList>>[number];

function escapeXml(value: string): string {
	return value.replace(/[&<>"']/g, (char) => XML_ESCAPES[char]);
}

function toRssItem(post: RssPost): string {
	const link = `${BLOG_BASE_URL}/blog/${post.postHash}`;
	const pubDate = post.blogPost.blogPostMeta.firstPostPublishAt?.toUTCString();
	return [
		'    <item>',
		`      <title>${escapeXml(post.blogPost.postTitle)}</title>`,
		`      <link>${escapeXml(link)}</link>`,
		`      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
		...(pubDate ? [`      <pubDate>${pubDate}</pubDate>`] : []),
		`      <description>${escapeXml(toMetaDescription(post.blogPost.postContent))}</description>`,
		'    </item>',
	].join('\n');
}

function toRssXml(posts: RssPost[]): string {
	return [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<rss version="2.0">',
		'  <channel>',
		`    <title>${escapeXml(FEED_TITLE)}</title>`,
		`    <link>${escapeXml(BLOG_BASE_URL)}</link>`,
		`    <description>${escapeXml(FEED_DESCRIPTION)}</description>`,
		`    <language>${FEED_LANGUAGE}</language>`,
		...posts.map(toRssItem),
		'  </channel>',
		'</rss>',
	].join('\n');
}

export async function GET() {
	const posts = await getRssPostList(userId, RSS_ITEM_LIMIT);
	return new Response(toRssXml(posts), {
		headers: { 'Content-Type': RSS_CONTENT_TYPE },
	});
}
