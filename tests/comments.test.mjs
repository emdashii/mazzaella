import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BASELINE, ROOT, commentLines, commentsIn, countCommentLines, sourceFiles } from './comments.mjs';

const ADVICE =
	'Delete the comment instead. If it records a decision a reader could not work out from the code, move it into an ADR in docs/adr/ and delete it here.';

const baseline = JSON.parse(readFileSync(join(ROOT, BASELINE), 'utf8'));

function committedBaseline() {
	for (const ref of ['origin/main', 'main']) {
		try {
			return JSON.parse(execFileSync('git', ['show', `${ref}:${BASELINE}`], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
		} catch {}
	}
	return null;
}

test('no file has more comment lines than the baseline allows', () => {
	const over = Object.entries(countCommentLines())
		.filter(([file, n]) => n > (baseline[file] ?? 0))
		.map(([file, n]) => `${file}: ${n} comment line(s), baseline allows ${baseline[file] ?? 0}. ${ADVICE}`);
	assert.deepEqual(over, []);
});

test('the baseline matches the comments still in the code', () => {
	const counts = countCommentLines();
	const slack = Object.entries(baseline)
		.filter(([file, n]) => (counts[file] ?? 0) < n)
		.map(([file, n]) => `${file}: baseline ${n}, now ${counts[file] ?? 0}`);
	assert.deepEqual(slack, [], `Lower these entries in ${BASELINE}:\n${slack.join('\n')}`);
});

test('the baseline only goes down', t => {
	const committed = committedBaseline();
	if (!committed) return t.skip(`${BASELINE} is not on main yet`);
	const raised = Object.entries(baseline)
		.filter(([file, n]) => n > (committed[file] ?? 0))
		.map(([file, n]) => `${file}: ${committed[file] ?? 0} on main, ${n} here`);
	assert.deepEqual(raised, [], `${BASELINE} may only go down. ${ADVICE}\n${raised.join('\n')}`);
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
