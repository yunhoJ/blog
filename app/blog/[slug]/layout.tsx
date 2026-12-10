import { notFound } from 'next/navigation';
import { getPost } from '@/app/api/services/getPost';

export default async function BlogPostLayout({
	children,
	params,
}: {
	children: React.ReactNode;
	params: Promise<{ slug: string }>;
}) {
	const post = await getPost((await params).slug);
	if (!post) {
		notFound();
	}
	return children;
}
