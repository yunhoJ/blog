import { NextRequest, NextResponse } from 'next/server';
import { createPostMeta } from '../../services/createPost';
import { checkLogin } from '../../services/loginService';

export async function POST(request: NextRequest) {
	const result = await checkLogin();
	if (!result.success) {
		return NextResponse.json(
			{ success: false, message: result.message },
			{ status: result.status }
		);
	}
	//  포스트 메타 데이터 생성 api
	const { userId } = await request.json();
	const hash = await createPostMeta(userId);
	return NextResponse.json({ postHash: hash });
}
