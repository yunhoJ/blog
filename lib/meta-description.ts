const META_DESCRIPTION_MAX_LENGTH = 160;

export function toMetaDescription(markdown: string): string {
	const text = markdown
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/^[\s|:-]*-[\s|:-]*$/gm, '')
		.replace(/^\s*#{1,6}\s+/gm, '')
		.replace(/^\s*>\s?/gm, '')
		.replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, '')
		.replace(/^\s*\[[ xX]\]\s+/gm, '')
		.replace(/<!--[\s\S]*?-->|<\/?[A-Za-z][^>]*>/g, ' ')
		.replace(/\|/g, ' ')
		.replace(/`/g, '')
		.replace(/(\*\*|~~|\*)(.+?)\1/g, '$2')
		.replace(/(^|[^\p{L}\p{N}])(__|_)(.+?)\2(?![\p{L}\p{N}])/gu, '$1$3')
		.replace(/\s+/g, ' ')
		.trim();

	const chars = Array.from(text);
	if (chars.length <= META_DESCRIPTION_MAX_LENGTH) {
		return text;
	}

	const head = chars.slice(0, META_DESCRIPTION_MAX_LENGTH - 1);
	const wordEnd = head.lastIndexOf(' ');
	return `${(wordEnd > 0 ? head.slice(0, wordEnd) : head).join('')}…`;
}

export function toPostDescription(post: { postTitle: string; postContent: string }): string {
	return toMetaDescription(post.postContent) || `${post.postTitle} - yunho blog`;
}
