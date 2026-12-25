import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { commentLines, commentsIn, countCommentLines, sourceFiles } from './comments.mjs';

const ADVICE =
	'Delete the comment instead. If it records a decision a reader could not work out from the code, move it into an ADR in docs/adr/ and delete it here.';

test('no source file has a comment', () => {
	const over = Object.entries(countCommentLines()).map(([file, n]) => `${file}: ${n} comment line(s). ${ADVICE}`);
	assert.deepEqual(over, []);
});

test('the scanner skips strings, regexes, directives, and docstrings', () => {
	const js = [
		"const url = 'http://x/*y*/';",
		'const re = /\\/\\/ not a comment/;',
		'const tpl = `// ${url} /* no */`;',
		'// eslint-disable-next-line no-unused-vars',
		'/** Counts things. */',
		'function count() {}',
		'let a = 1; // one',
		'/* two',
		'   lines */',
	].join('\n');
	assert.equal(commentLines(commentsIn('x.js', js)), 3);
	assert.equal(commentLines(commentsIn('x.js', 'class A {\n/** Runs. */\nrun() {}\n}\n/** Not a docstring. */\nnew A().run();')), 1);
	assert.equal(commentLines(commentsIn('x.css', "a { content: '/* no */'; } /* yes */")), 1);
	assert.equal(commentLines(commentsIn('x.scss', 'a { b: url(http://x); } // yes')), 1);
	assert.equal(commentLines(commentsIn('x.html', '<a>{{- /**/ -}}</a><!-- yes -->{{/* yes */}}')), 1);
	assert.equal(commentLines(commentsIn('x.ps1', "<#\n.SYNOPSIS\n  Help.\n#>\n$a = 'no # here' # yes\n")), 1);
});

test('the scan covers untracked files, but not ignored or deleted ones', t => {
	const repo = mkdtempSync(join(tmpdir(), 'comments-'));
	t.after(() => rmSync(repo, { recursive: true, force: true }));
	const git = (...args) => execFileSync('git', args, { cwd: repo });
	git('init', '-q');
	writeFileSync(join(repo, '.gitignore'), 'ignored.js\n');
	for (const f of ['tracked.js', 'deleted.js']) writeFileSync(join(repo, f), '');
	git('add', '.');
	rmSync(join(repo, 'deleted.js'));
	for (const f of ['untracked.js', 'ignored.js']) writeFileSync(join(repo, f), '');
	assert.deepEqual(sourceFiles(repo).sort(), ['tracked.js', 'untracked.js']);
});
