'use client';

import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import { useRouter, useSearchParams } from 'next/navigation';
import { useRef } from 'react';

export default function SortSelect() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const sort = searchParams.get('sort') || 'latest';
	const pointerSelectRef = useRef(false);
	const handleSortChange = (value: string) => {
		const params = new URLSearchParams(searchParams.toString());
		params.delete('page');
		params.set('sort', value);
		router.push(`?${params.toString()}`);
	};

	return (
		<Select value={sort} onValueChange={handleSortChange}>
			<SelectTrigger className="w-[120px]">
				<SelectValue placeholder="정렬방식선택" />
			</SelectTrigger>
			<SelectContent
				onPointerDown={() => {
					pointerSelectRef.current = true;
				}}
				onKeyDown={() => {
					pointerSelectRef.current = false;
				}}
				onCloseAutoFocus={(e) => {
					// 마우스로 닫힐 때만 트리거 포커스 복귀를 막아 focus-visible 테두리가 남지 않게 한다
					if (pointerSelectRef.current) e.preventDefault();
				}}
			>
				<SelectItem value="latest">최신순</SelectItem>
				<SelectItem value="viewCount">조회수순</SelectItem>
				<SelectItem value="oldest">오래된순</SelectItem>
			</SelectContent>
		</Select>
	);
}
