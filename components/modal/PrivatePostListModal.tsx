'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { postApi } from '@/app/api/services/api';
import { formatDate } from '@/lib/date';
import { handleAxiosError, toastSuccess } from '@/lib/toasttError';
import { PrivatePostItem } from '@/types/blog';
import { useQueryClient } from '@tanstack/react-query';
import { LockIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface PrivatePostListModalProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	posts: PrivatePostItem[];
}

export default function PrivatePostListModal({
	isOpen,
	onOpenChange,
	posts,
}: PrivatePostListModalProps) {
	const router = useRouter();
	const queryClient = useQueryClient();

	const handleView = (postHash: string) => {
		onOpenChange(false);
		router.push(`/blog/${postHash}`);
	};

	const handlePublish = async (revisionHash: string) => {
		try {
			await postApi.updatePostVisibility(revisionHash, true);
			toastSuccess('공개로 변경 되었습니다.');
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: ['privatePosts'] }),
				queryClient.invalidateQueries({ queryKey: ['posts'] }),
			]);
		} catch (error) {
			handleAxiosError(error, '공개 범위 변경 중 오류가 발생했습니다.');
		}
	};

	const handleEdit = async (postHash: string, revisionHash: string) => {
		try {
			const draftData = await postApi.getDraftData(postHash);
			if (!draftData.data) {
				await postApi.EditPublishPost({ postHash, revisionHash });
			}
			localStorage.setItem('postHash', postHash);
			onOpenChange(false);
			router.push('/blog/write');
		} catch (error) {
			handleAxiosError(error, '수정 중 오류가 발생했습니다.');
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-md">
				<DialogHeader>
					<DialogTitle>비공개 글</DialogTitle>
				</DialogHeader>

				<div className="max-h-96 space-y-2 overflow-y-auto">
					{posts.length > 0 ? (
						posts.map((post) => (
							<div key={post.revisionHash} className="rounded-lg border p-3">
								<div className="flex items-center justify-between gap-2">
									<h4 className="truncate text-sm font-medium">
										제목 : {post.blogPost.postTitle || '제목 없음'}
									</h4>
									<Badge variant="outline" className="shrink-0 gap-1">
										<LockIcon />
										비공개
									</Badge>
								</div>
								<p className="text-muted-foreground mt-1 text-xs">
									{post.categoryName} · 수정일 : {formatDate(post.blogPost.postUpdatedAt)}
								</p>
								<div className="mt-2 flex justify-end gap-2">
									<Button variant="outline" size="sm" onClick={() => handleView(post.postHash)}>
										보기
									</Button>
									<Button
										variant="outline"
										size="sm"
										onClick={() => handlePublish(post.revisionHash)}
									>
										공개로 전환
									</Button>
									<Button
										variant="ghost"
										size="sm"
										onClick={() => handleEdit(post.postHash, post.revisionHash)}
									>
										수정
									</Button>
								</div>
							</div>
						))
					) : (
						<div className="text-muted-foreground py-8 text-center">비공개 글이 없습니다</div>
					)}
				</div>
			</DialogContent>
		</Dialog>
	);
}
