import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');

test('every post answers to its address with .md or .org added, as the home page says', () => {
	const config = readFileSync(join(root, 'netlify.toml'), 'utf8').replaceAll('\r\n', '\n');
	const posts = readdirSync(join(root, 'content/posts')).filter(f => f.endsWith('.md') && !f.startsWith('_')).map(f => f.slice(0, -3));
	assert.ok(posts.length > 10);
	const missing = posts.flatMap(post => ['md', 'org'].filter(ext => !config.includes(`from = "/posts/${post}.${ext}"\nto = "/posts/${post}/index.${ext}"\n`)).map(ext => `${post}.${ext}`));
	assert.deepEqual(missing, []);
});
