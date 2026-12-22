import { cache } from 'react';
import { prisma } from '@/lib/prismaSession';
import { PaginationType } from '@/types/blog';
import { getAuthTokens } from './loginService';

export async function getPublishPost(revisionHash: string) {
	const post = await prisma.blogPost.findUnique({
		where: {
			revisionHash,
		},
	});
	return post;
}
// 같은 요청 안에서 같은 postHash 조회는 캐시하며, 요청 간 캐시나 만료(TTL)는 없다.
export const getPost = cache(async (postHash: string) => {
	const post = await prisma.blogPost.findFirst({
		where: {
			postHash,
			blogPostPublish: {
				postVisibility: true,
			},
		},
		include: {
			blogPostPublish: {
				select: {
					categoryName: true,
					postVisibility: true,
				},
			},
			blogPostMeta: {
				select: {
					firstPostPublishAt: true,
					postLikeCount: true,
					postMainImageUrl: true,
				},
			},
			user: {
				select: {
					userName: true,
				},
			},
		},
	});
	return post;
});

export async function existVersionHistory(postHash: string) {
	try {
		await prisma.blogPost.findFirstOrThrow({
			where: {
				postHash,
			},
		});
		return true;
	} catch {
		return false;
	}
}

export const parseQueryInt = (value: unknown, fallback: number, max = Infinity) => {
	const parsed = Math.floor(Number(value));
	return parsed >= 1 ? Math.min(parsed, max) : fallback;
};

const pagination = (totalCount: number, pageSize: number, page: number): PaginationType => {
	// totalcount가 0이면 1페이지 반환
	const totalPage = totalCount === 0 ? 1 : Math.ceil(totalCount / pageSize);
	// 범위를 벗어난 페이지는 에러 대신 가장 가까운 유효 페이지로 보정
	const currentPage = Math.min(Math.max(page, 1), totalPage);
	return {
		pageSize,
		page: currentPage,
		totalPage,
		hasNextPage: currentPage < totalPage,
	};
};
const getTagList = async (tag: string) => {
	const tagList = await prisma.blogPostTag.findMany({
		where: {
			tagName: tag,
		},
		select: {
			postHash: true,
		},
	});

	return tagList.map((item) => item.postHash);
};
export const getPostListByKeyword = async (keyword: string) => {
	const postList = await prisma.blogPost.findMany({
		where: {
			OR: [
				{ postTitle: { contains: keyword, mode: 'insensitive' } },
				{ postContent: { contains: keyword, mode: 'insensitive' } },
			],
			blogPostPublish: {
				postVisibility: true,
			},
		},
		select: {
			postHash: true,
		},
	});
	return new Set(postList.map((item) => item.postHash));
};
export const getPostPublishData = async (
	userId: string,
	category: string,
	sort: string,
	pageSize: number = 0,
	page: number = 0,
	tag: string = '',
	keyword: string = ''
) => {
	// 태그 필터링이 필요한 경우 먼저 postHash 목록을 가져옵니다
	let taggedPostHashes: string[] | undefined;
	if (tag !== '') {
		taggedPostHashes = await getTagList(tag);
	}
	if (keyword !== '') {
		const keywordPostHashes = Array.from(await getPostListByKeyword(keyword));
		if (taggedPostHashes) {
			taggedPostHashes = taggedPostHashes.filter((hash) => keywordPostHashes.includes(hash));
		} else {
			taggedPostHashes = keywordPostHashes;
		}
	}

	const whereClause = {
		userId,
		postVisibility: true,
		...(category !== '전체' && { categoryName: category }),
		...(taggedPostHashes && { postHash: { in: taggedPostHashes } }),
	};
	const totalCount = await prisma.blogPostPublish.count({ where: whereClause });

	let orderBy = {};
	if (sort === 'viewCount') {
		orderBy = [
			{ blogPost: { blogPostMeta: { postViewCount: 'desc' } } },
			{ blogPost: { blogPostMeta: { firstPostPublishAt: 'asc' } } },
		];
	} else if (sort === 'latest') {
		orderBy = { blogPost: { blogPostMeta: { firstPostPublishAt: 'desc' } } };
	} else if (sort === 'oldest') {
		orderBy = { blogPost: { blogPostMeta: { firstPostPublishAt: 'asc' } } };
	}

	const paginationData = pagination(totalCount, pageSize, page);
	const posts = await prisma.blogPostPublish.findMany({
		where: whereClause,
		include: {
			blogPost: {
				select: {
					postTitle: true,
					postReadTimeSeconds: true,
					postUpdatedAt: true,
					user: {
						select: {
							userName: true,
						},
					},
					blogPostMeta: {
						select: {
							firstPostPublishAt: true,
							postMainImageUrl: true,
							postViewCount: true,
							postLikeCount: true,
							postCommentCount: true,
							blogPostTag: {
								select: {
									tagName: true,
								},
							},
						},
					},
				},
			},
		},
		orderBy: orderBy,
		...(pageSize > 0 &&
			page > 0 && {
				take: paginationData.pageSize,
				skip:
					paginationData.totalPage === 1 ? 0 : (paginationData.page - 1) * paginationData.pageSize,
			}),
	});

	return { posts, paginationData };
};
