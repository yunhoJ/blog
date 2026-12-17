import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prismaSession';
import { checkLogin } from '../../services/loginService';

export async function GET() {
	const result = await checkLogin();
	if (!result.success) {
		return NextResponse.json(
			{ success: false, message: result.message },
			{ status: result.status }
		);
	}
	const userId = result.user?.userId as string;
	const posts = await prisma.blogPostPublish.findMany({
		where: {
			userId,
			postVisibility: false,
		},
		select: {
			revisionHash: true,
			postHash: true,
			categoryName: true,
			blogPost: {
				select: {
					postTitle: true,
					postUpdatedAt: true,
				},
			},
		},
		orderBy: {
			blogPost: {
				postUpdatedAt: 'desc',
			},
		},
	});
	return NextResponse.json({ success: true, count: posts.length, posts });
}
