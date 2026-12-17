'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState, type ReactNode } from 'react';

export interface TocEntry {
	value: string;
	depth: number;
	id?: string;
	children?: Array<TocEntry>;
}

const ACTIVE_LINE_PERCENT = 20;

function collectHeadingIds(items: TocEntry[]): string[] {
	return items
		.flatMap((item) => [item.id, ...collectHeadingIds(item.children ?? [])])
		.filter((id): id is string => Boolean(id));
}

function useActiveHeadingId(headingIds: string[]) {
	const [activeId, setActiveId] = useState<string | null>(null);

	useEffect(() => {
		const headings = headingIds.flatMap((id) => {
			const element = document.getElementById(id);
			return element ? [element] : [];
		});
		if (headings.length === 0) return;

		const updateActiveId = () => {
			const activeLine = (window.innerHeight * ACTIVE_LINE_PERCENT) / 100;
			let current: string | null = null;
			for (const heading of headings) {
				if (heading.getBoundingClientRect().top > activeLine) break;
				current = heading.id;
			}
			setActiveId(current);
		};

		const observer = new IntersectionObserver(updateActiveId, {
			rootMargin: `0px 0px -${100 - ACTIVE_LINE_PERCENT}% 0px`,
		});
		headings.forEach((heading) => observer.observe(heading));
		window.addEventListener('scroll', updateActiveId, { passive: true });
		return () => {
			observer.disconnect();
			window.removeEventListener('scroll', updateActiveId);
		};
	}, [headingIds]);

	return activeId;
}

export function TableOfContentsLink({
	item,
	activeId,
}: {
	item: TocEntry;
	activeId?: string | null;
}) {
	const isActive = Boolean(activeId) && item.id === activeId;

	return (
		<div className="space-y-2">
			<Link
				key={item.id}
				href={`#${item.id}`}
				aria-current={isActive ? 'location' : undefined}
				className={
					isActive
						? 'text-brand-link block font-semibold transition-colors'
						: 'hover:text-foreground text-muted-foreground block font-medium transition-colors'
				}
			>
				{item.value}
			</Link>
			{item.children && item.children.length > 0 && (
				<div className="border-muted-foreground/25 space-y-2 border-l-2 pl-4">
					{item.children.map((subItem) => (
						<TableOfContentsLink key={subItem.id} item={subItem} activeId={activeId} />
					))}
				</div>
			)}
		</div>
	);
}

export default function TableOfContents({
	items,
	className,
	children,
}: {
	items: TocEntry[];
	className?: string;
	children?: ReactNode;
}) {
	const headingIds = useMemo(() => collectHeadingIds(items), [items]);
	const activeId = useActiveHeadingId(headingIds);

	return (
		<nav className={className}>
			{items.map((item) => (
				<TableOfContentsLink key={item.id} item={item} activeId={activeId} />
			))}
			{children}
		</nav>
	);
}
