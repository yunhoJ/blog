'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { getReadingStatus, getScrollProgress } from '@/lib/reading-progress';

const ARTICLE_SELECTOR = '.mdx-viewer';

function useReadingProgress() {
	const [progress, setProgress] = useState(0);

	useEffect(() => {
		let frame = 0;
		const update = () => {
			frame = 0;
			const article = document.querySelector(ARTICLE_SELECTOR);
			if (!article) return;
			const rect = article.getBoundingClientRect();
			setProgress(
				getScrollProgress(
					window.scrollY,
					{ top: rect.top + window.scrollY, height: rect.height },
					window.innerHeight
				)
			);
		};
		const requestUpdate = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};

		update();
		window.addEventListener('scroll', requestUpdate, { passive: true });
		window.addEventListener('resize', requestUpdate);
		return () => {
			window.removeEventListener('scroll', requestUpdate);
			window.removeEventListener('resize', requestUpdate);
			cancelAnimationFrame(frame);
		};
	}, []);

	return progress;
}

function ProgressLabel({
	progress,
	readingTimeMinutes,
}: {
	progress: number;
	readingTimeMinutes: number;
}) {
	const { percent, label } = getReadingStatus(progress, readingTimeMinutes);
	return (
		<span className="tabular-nums">
			<span className="text-primary font-semibold">{percent}%</span>
			{label && <span className="text-muted-foreground"> · {label}</span>}
		</span>
	);
}

export function TocProgressHeader({ readingTimeMinutes }: { readingTimeMinutes: number }) {
	const progress = useReadingProgress();
	return (
		<div className="space-y-2">
			<div className="flex items-center justify-between gap-2">
				<h3 className="text-lg font-semibold">목차</h3>
				<div className="text-sm">
					<ProgressLabel progress={progress} readingTimeMinutes={readingTimeMinutes} />
				</div>
			</div>
			<div className="bg-muted-foreground/20 h-[3px] overflow-hidden rounded-full">
				<div className="bg-primary h-full rounded-full" style={{ width: `${progress * 100}%` }} />
			</div>
		</div>
	);
}

export function FloatingReadingProgress({
	readingTimeMinutes,
	showOnDesktop,
}: {
	readingTimeMinutes: number;
	showOnDesktop: boolean;
}) {
	const progress = useReadingProgress();
	return (
		<div
			aria-hidden="true"
			className={cn(
				'bg-background/80 pointer-events-none fixed bottom-4 left-1/2 z-40 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-full border px-4 py-2 text-xs whitespace-nowrap shadow-sm backdrop-blur-md transition-opacity duration-300',
				progress > 0 ? 'opacity-100' : 'opacity-0',
				!showOnDesktop && 'md:hidden'
			)}
		>
			<ProgressLabel progress={progress} readingTimeMinutes={readingTimeMinutes} />
			<div className="bg-muted-foreground/20 h-[3px] w-20 shrink-0 overflow-hidden rounded-full">
				<div className="bg-primary h-full rounded-full" style={{ width: `${progress * 100}%` }} />
			</div>
		</div>
	);
}
