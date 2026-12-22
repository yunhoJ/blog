'use client';

import Link from 'next/link';
import { Home, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function ErrorPage({ reset }: { reset: () => void }) {
	return (
		<div className="container py-16">
			<div className="flex min-h-[60vh] items-center justify-center">
				<Card className="w-full max-w-2xl">
					<CardContent className="p-8 text-center">
						<h1 className="text-2xl font-bold tracking-tight md:text-3xl">
							문제가 발생했습니다
						</h1>
						<p className="text-muted-foreground mt-4">
							일시적인 오류일 수 있습니다.
							<br />
							다시 시도하시거나 홈으로 돌아가세요.
						</p>

						<div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
							<Button onClick={reset} className="w-full sm:w-auto">
								<RotateCcw className="h-4 w-4" />
								다시 시도
							</Button>
							<Button asChild variant="outline" className="w-full sm:w-auto">
								<Link href="/" className="flex items-center gap-2">
									<Home className="h-4 w-4" />
									홈으로 돌아가기
								</Link>
							</Button>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
