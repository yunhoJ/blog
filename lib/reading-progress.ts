export interface ArticleBox {
	top: number;
	height: number;
}

export function getScrollProgress(
	scrollY: number,
	article: ArticleBox,
	viewportHeight: number
): number {
	const scrollable = article.height - viewportHeight;
	if (scrollable <= 0) return 1;
	return Math.min(1, Math.max(0, (scrollY - article.top) / scrollable));
}

export function getReadingStatus(progress: number, readingTimeMinutes: number) {
	const percent = Math.floor(progress * 100);
	if (progress >= 1) return { percent, label: '완료' };
	const remainingMinutes = Math.ceil(readingTimeMinutes * (1 - progress));
	return { percent, label: remainingMinutes > 0 ? `약 ${remainingMinutes}분 남음` : null };
}
