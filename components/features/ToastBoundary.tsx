'use client';

import { useEffect } from 'react';
import { ErrorBoundary, type FallbackProps } from 'react-error-boundary';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
	useEffect(() => {
		toast.error(`에러 발생: ${error.message}`);
	}, [error]);

	return (
		<div className="flex flex-col items-center gap-4 py-12 text-center">
			<p className="text-muted-foreground">콘텐츠를 불러오지 못했습니다.</p>
			<Button onClick={resetErrorBoundary}>다시 시도</Button>
		</div>
	);
}

export default function ToastBoundary({ children }: { children: React.ReactNode }) {
	return <ErrorBoundary FallbackComponent={ErrorFallback}>{children}</ErrorBoundary>;
}
