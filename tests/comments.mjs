import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { parse } from 'acorn';

export const ROOT = resolve(import.meta.dirname, '..');
export const BASELINE = 'tests/comment-baseline.json';

const SCANNED = new Set(['.js', '.mjs', '.cjs', '.css', '.scss', '.html', '.ps1']);
const SKIPPED_DIRS = ['content/', 'themes/', 'public/', 'resources/', 'node_modules/'];

const TOOL_DIRECTIVE =
	/^\s*(?:eslint[\s-]|@ts-|global\s|jshint|istanbul\s|c8\s|v8\s|prettier-ignore|stylelint-|#?region\b|#?endregion\b|[#@]\s*sourceMappingURL|@license|@preserve|!)/;

export function sourceFiles(root = ROOT) {
	const listed = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' });
	return [...new Set(listed.split('\0'))]
		.filter(f => f && SCANNED.has(extname(f)) && !f.endsWith('.min.js'))
		.filter(f => !SKIPPED_DIRS.some(d => f.startsWith(d)))
		.filter(f => existsSync(join(root, f)));
}

function lineAt(text, offset) {
	let line = 1;
	for (let i = 0; i < offset; i++) if (text.charCodeAt(i) === 10) line++;
	return line;
}

function span(text, start, end, body) {
	return { start, end, line: lineAt(text, start), endLine: lineAt(text, end), body };
}

const DECLARATION = /Declaration$|^(?:MethodDefinition|PropertyDefinition|Property)$/;

function declarationStarts(node, starts = new Set()) {
	if (DECLARATION.test(node.type)) starts.add(node.start);
	for (const value of Object.values(node)) {
		for (const child of Array.isArray(value) ? value : [value]) {
			if (typeof child?.type === 'string') declarationStarts(child, starts);
		}
	}
	return starts;
}

function jsComments(text) {
	const found = [];
	const onComment = (block, body, start, end) => found.push({ ...span(text, start, end, body), jsdoc: block && body.startsWith('*') });
	const options = { ecmaVersion: 'latest', allowHashBang: true, onComment };
	let ast;
	try {
		ast = parse(text, { ...options, sourceType: 'module' });
	} catch {
		found.length = 0;
		ast = parse(text, { ...options, sourceType: 'script', allowReturnOutsideFunction: true });
	}
	const starts = declarationStarts(ast);
	return found.filter(c => !(c.jsdoc && starts.has(c.end + text.slice(c.end).search(/\S|$/))));
}

function cStyleComments(text, lineComments) {
	const found = [];
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (c === '"' || c === "'") {
			for (i++; i < text.length && text[i] !== c && text[i] !== '\n'; i++) if (text[i] === '\\') i++;
		} else if (c === '/' && text[i + 1] === '*') {
			const end = text.indexOf('*/', i + 2);
			const stop = end === -1 ? text.length : end + 2;
			found.push(span(text, i, stop, text.slice(i + 2, stop - 2)));
			i = stop - 1;
		} else if (lineComments && c === '/' && text[i + 1] === '/' && text[i - 1] !== ':') {
			const end = text.indexOf('\n', i);
			const stop = end === -1 ? text.length : end;
			found.push(span(text, i, stop, text.slice(i + 2, stop)));
			i = stop;
		}
	}
	return found;
}

function htmlComments(text) {
	const found = [];
	for (const m of text.matchAll(/<!--([\s\S]*?)-->|\{\{-?\s*\/\*([\s\S]*?)\*\/\s*-?\}\}/g)) {
		const body = m[1] ?? m[2];
		const whitespaceControl = m[2] !== undefined && body.trim() === '' && m[0].startsWith('{{-');
		if (!whitespaceControl) found.push(span(text, m.index, m.index + m[0].length, body));
	}
	for (const m of text.matchAll(/<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>/gi)) {
		if (/\bsrc=/.test(m[2])) continue;
		const offset = m.index + m[0].indexOf('>') + 1;
		const shift = lineAt(text, offset) - 1;
		for (const c of cStyleComments(m[3], m[1].toLowerCase() === 'script')) {
			found.push({ ...c, start: c.start + offset, end: c.end + offset, line: c.line + shift, endLine: c.endLine + shift });
		}
	}
	return found;
}

function powershellComments(text) {
	const found = [];
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (c === '@' && (text[i + 1] === '"' || text[i + 1] === "'") && text[i + 2] === '\n') {
			const close = text.indexOf(`\n${text[i + 1]}@`, i + 2);
			i = close === -1 ? text.length : close + 2;
		} else if (c === "'") {
			for (i++; i < text.length && text[i] !== "'"; i++);
		} else if (c === '"') {
			for (i++; i < text.length && text[i] !== '"'; i++) if (text[i] === '`') i++;
		} else if (c === '<' && text[i + 1] === '#') {
			const end = text.indexOf('#>', i + 2);
			const stop = end === -1 ? text.length : end + 2;
			const body = text.slice(i + 2, stop - 2);
			if (!/^\s*\.SYNOPSIS\b/.test(body)) found.push(span(text, i, stop, body));
			i = stop - 1;
		} else if (c === '#' && (i === 0 || /[\s;({]/.test(text[i - 1]))) {
			const end = text.indexOf('\n', i);
			const stop = end === -1 ? text.length : end;
			found.push(span(text, i, stop, text.slice(i + 1, stop)));
			i = stop;
		}
	}
	return found;
}

export function commentsIn(file, text) {
	const ext = extname(file);
	const all =
		ext === '.css' ? cStyleComments(text, false)
		: ext === '.scss' ? cStyleComments(text, true)
		: ext === '.html' ? htmlComments(text)
		: ext === '.ps1' ? powershellComments(text)
		: jsComments(text);
	return all.filter(c => !TOOL_DIRECTIVE.test(c.body));
}

export function commentLines(comments) {
	const lines = new Set();
	for (const c of comments) for (let l = c.line; l <= c.endLine; l++) lines.add(l);
	return lines.size;
}

export function countCommentLines() {
	const counts = {};
	for (const file of sourceFiles()) {
		const n = commentLines(commentsIn(file, readFileSync(join(ROOT, file), 'utf8')));
		if (n) counts[file] = n;
	}
	return counts;
}
