import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getReadingStatus, getScrollProgress } from './reading-progress.ts';

test('getReadingStatus formats percent and remaining minutes', () => {
	assert.deepEqual(getReadingStatus(0.45, 9), { percent: 45, label: '약 5분 남음' });
	assert.deepEqual(getReadingStatus(0, 4), { percent: 0, label: '약 4분 남음' });
	assert.deepEqual(getReadingStatus(1, 4), { percent: 100, label: '완료' });
});

test('getReadingStatus omits remaining text when reading time is zero', () => {
	assert.deepEqual(getReadingStatus(0.5, 0), { percent: 50, label: null });
	assert.deepEqual(getReadingStatus(0.5, -1), { percent: 50, label: null });
});

test('getScrollProgress clamps to [0, 1] within the article body', () => {
	const article = { top: 1000, height: 3000 };
	assert.equal(getScrollProgress(0, article, 800), 0);
	assert.equal(getScrollProgress(1000 + 1100, article, 800), 0.5);
	assert.equal(getScrollProgress(99999, article, 800), 1);
	assert.equal(getScrollProgress(0, { top: 0, height: 500 }, 800), 1);
});
