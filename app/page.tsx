import { Github, Mail } from 'lucide-react';

// import TagSection from './_components/TagSection';
import ProfileSection from './_components/ProfileSection';
// import ContactSection from './_components/ContactSection';
// import { getTags } from '@/lib/notion';
// import HeaderSection from './_components/HeaderSection';
import PostListSuspense from '@/components/features/blog/PoasListSuspense';
import { Suspense } from 'react';
import TagSectionSkeleton from './_components/TagSectionSkeleton';
import PostListSkeletion from '@/components/features/blog/PostListSkeletion';
// import { getPublishedPosts } from '@/lib/notion';
import { DEFAULT_OG_IMAGE, defaultPageSize, userId } from './api/constant/const';
import { getCategories, getTags } from './api/services/getCategory';

import CategorySection from './_components/TagSection.client';
import HeaderSection from './_components/HeaderSection';
import ToastBoundary from '@/components/features/ToastBoundary';

import { getPostPublishData } from './api/services/getPost';
import { Metadata } from 'next';
import ChristmasTree from '@/components/events/ChristmasTree';

export async function generateMetadata({ searchParams }: HomeProps): Promise<Metadata> {
	const { category } = await searchParams;
	const selectedCategory = category || '전체';
	const canonicalUrl = selectedCategory === '전체' ? '/' : `/?category=${encodeURIComponent(selectedCategory)}`;

	return {
		title: '전윤호 백엔드 개발 블로그 | Python, MariaDB, 네트워크',
		description:
			'백엔드 개발자 전윤호의 기술 블로그입니다. Python 패키징, MariaDB와 InnoDB 설계, 네트워크 기초를 직접 테스트한 결과와 함께 정리합니다.',
		verification: {
			google: 'cvAjl-tYQTijFZyAnUYEWjgGYwFDRsAkmd0cpct_T80',
		},
		alternates: {
			canonical: canonicalUrl,
		},
		openGraph: {
			title: '전윤호 백엔드 개발 블로그 | Python, MariaDB, 네트워크',
			description:
				'백엔드 개발자 전윤호의 기술 블로그입니다. Python 패키징, MariaDB와 InnoDB 설계, 네트워크 기초를 직접 테스트한 결과와 함께 정리합니다.',
			url: canonicalUrl,
			images: [DEFAULT_OG_IMAGE],
		},
	};
}
// import PostListClient from '@/components/features/blog/PoasList.client';
const socialLinks = [
	{ icon: Github, url: 'https://github.com/yunhoJ', title: 'GitHub' },
	// { icon: Linkedin, url: 'https://www.linkedin.com/in/seungmin-dev' },
	// { icon: Instagram, url: 'https://www.instagram.com/seungmin-dev' },
	{ icon: Mail, url: 'mailto:yh@yunhoj.com', title: 'Email' },
];
interface HomeProps {
	searchParams: Promise<{
		category?: string;
		sort?: string;
		pageSize?: number;
		page?: number;
		tag?: string;
		keyword?: string;
	}>;
}

export default async function Home({ searchParams }: HomeProps) {
	// 카테고리 목록 조회
	const categories = getCategories(userId);
	// 테그 목록 조회
	const tags = getTags(userId);
	const { category, sort, pageSize, page, tag, keyword } = await searchParams;
	//카테고리 선택
	const selectedCategory = category || '전체';
	const selectedTag = tag || '';
	// 정렬 선택
	const selectedSort = sort || 'latest';
	const selectedPageSize = Number(pageSize) || defaultPageSize;
	const selectedPage = Number(page) || 1;

	// 검색어 선택
	const selectedKeyword = keyword || '';
	// const postsPromise = getPublishedPosts({ sort: selectedSort });
	const postPublish = await getPostPublishData(
		userId,
		selectedCategory,
		selectedSort,
		selectedPageSize,
		selectedPage,
		selectedTag,
		selectedKeyword
	);
	const CategorySectionComponent = () => (
		<aside>
			<Suspense fallback={<TagSectionSkeleton />}>
				<CategorySection
					categories={categories}
					selectedCategory={selectedCategory}
					selectedTag={selectedTag}
					tags={tags}
				/>
			</Suspense>
		</aside>
	);

	// 메인 컨텐츠
	const MainContentComponent = () => (
		<div className="space-y-4">
			<HeaderSection selectedCategory={selectedCategory} selectedTag={selectedTag} />
			<ToastBoundary>
				<Suspense fallback={<PostListSkeletion />}>
					<PostListSuspense postsList={postPublish} />
				</Suspense>
			</ToastBoundary>
		</div>
	);
	// 오른쪽 사이드바
	const SidebarComponent = () => (
		<aside className="flex flex-col gap-4">
			<ProfileSection socialLinks={socialLinks} />
			{/* <ChristmasTree /> */}
		</aside>
	);

	return (
		<div className="container py-8">
			{/* 데스크톱: 3컬럼 레이아웃 */}
			<div className="hidden gap-6 lg:grid lg:grid-cols-[240px_1fr_200px]">
				<CategorySectionComponent />
				<MainContentComponent />
				<SidebarComponent />
			</div>

			{/* 태블릿: 2컬럼 레이아웃 */}
			<div className="hidden grid-cols-[1fr_220px] gap-6 md:grid lg:hidden">
				<div className="flex flex-col gap-6">
					<CategorySectionComponent />
					<MainContentComponent />
				</div>
				<SidebarComponent />
			</div>

			{/* 모바일: 단일 컬럼 레이아웃 */}
			<div className="flex flex-col gap-6 md:hidden">
				<SidebarComponent />
				<CategorySectionComponent />
				<MainContentComponent />
			</div>
		</div>
	);
}
