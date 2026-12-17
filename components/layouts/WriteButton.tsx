'use client';

import { Button } from '../ui/button';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { postApi } from '@/app/api/services/api';
import { userId } from '@/app/api/constant/const';
import DraftListModal from '@/components/modal/DraftListModal';
import PrivatePostListModal from '@/components/modal/PrivatePostListModal';
import { DraftItem } from '@/types/blog';
import LoginModal from '@/components/modal/loginModal';
import { useAuthStore } from '@/lib/store/useAuthStore';
import { useQuery } from '@tanstack/react-query';
import { LockIcon } from 'lucide-react';

export default function WriteButton() {
	const [isDraftModalOpen, setIsDraftModalOpen] = useState(false);
	const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
	const [isPrivateModalOpen, setIsPrivateModalOpen] = useState(false);
	const [drafts, setDrafts] = useState<DraftItem[]>([]);
	const router = useRouter();

	// Zustand 전역 상태 사용
	const { isAuthenticated, checkAuth, logout } = useAuthStore();
	const { data: privatePosts } = useQuery({
		queryKey: ['privatePosts'],
		queryFn: postApi.getPrivatePosts,
		enabled: isAuthenticated,
	});

	// 컴포넌트 마운트 시 인증 확인
	useEffect(() => {
		checkAuth();
	}, [checkAuth]);

	const handleWriteClick = async () => {
		const response = await postApi.getDrafts(userId);
		setDrafts(response.data);

		setIsDraftModalOpen(response.data.length > 0);
		if (response.data.length <= 0) {
			//로컬스토리지에 데이터 있을경우 지움
			localStorage.removeItem('postHash');
			router.push('/blog/write');
		}
	};

	return (
		<>
			{!isAuthenticated ? (
				<Button size="sm" onClick={() => setIsLoginModalOpen(true)}>
					로그인
				</Button>
			) : (
				<>
					<div className="hidden md:block">
						<Button size="sm" onClick={() => setIsPrivateModalOpen(true)}>
							<LockIcon />
							비공개 글 {privatePosts?.count ?? 0}
						</Button>
					</div>
					<Button size="sm" onClick={handleWriteClick}>
						글쓰기
					</Button>
					<div className="hidden md:block">
						<Button size="sm" onClick={logout}>
							로그아웃
						</Button>
					</div>
				</>
			)}

			{/* 임시저장 목록 모달 */}
			<DraftListModal
				isOpen={isDraftModalOpen}
				onOpenChange={setIsDraftModalOpen}
				drafts={drafts}
			/>
			{/* 비공개 글 목록 모달 */}
			<PrivatePostListModal
				isOpen={isPrivateModalOpen}
				onOpenChange={setIsPrivateModalOpen}
				posts={privatePosts?.posts ?? []}
			/>
			{/* 로그인 모달 */}
			<LoginModal isOpen={isLoginModalOpen} onOpenChange={setIsLoginModalOpen} />
		</>
	);
}
