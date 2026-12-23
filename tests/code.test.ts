import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type CodeMark, codeRuns } from '../src/lib/components/internal/code.ts';

/** The marked runs of `code`, as "mark text"; also checks that nothing is lost. */
function marks(code: string, lang?: string): string[] {
	const runs = codeRuns(code, lang);
	assert.equal(runs.map((run) => run.text).join(''), code);
	return runs.flatMap((run) => (run.mark ? [`${run.mark} ${run.text}`] : []));
}
/** The texts of one kind. */
const only = (mark: CodeMark, code: string, lang: string): string[] =>
	marks(code, lang).flatMap((run) => (run.startsWith(`${mark} `) ? [run.slice(mark.length + 1)] : []));

test('the kinds of a listing are told apart', () => {
	assert.deepEqual(marks("const n = new Map<string>(); // one\nload('a', 1_000, MAX_SIZE);", 'ts'), [
		'keyword const',
		'keyword new',
		'type Map',
		'comment // one',
		'function load',
		"string 'a'",
		'number 1_000',
		'number MAX_SIZE'
	]);
	assert.deepEqual(marks('def f(x): return x * 1.5e3  # y', 'PYTHON'), [
		'keyword def',
		'function f',
		'keyword return',
		'number 1.5e3',
		'comment # y'
	]);
	assert.deepEqual(marks('SELECT count(id) FROM t -- all', 'sql'), [
		'keyword SELECT',
		'function count',
		'keyword FROM',
		'comment -- all'
	]);
});

test('a string, a comment, a member and a longer word hide what they hold', () => {
	assert.deepEqual(marks("'http://a if 1' + returning.x1 + `${y} // no`", 'js'), [
		"string 'http://a if 1'",
		'string `${y} // no`'
	]);
	assert.deepEqual(marks('map.delete(a)', 'js'), ['function delete']);
	assert.deepEqual(marks("fn f<'a>(x: &'a str) -> char { 'b' }", 'rust'), [
		'keyword fn',
		"string 'b'"
	]);
	assert.deepEqual(only('comment', 'x = """if\n# no"""  # yes', 'py'), ['# yes']);
});

test('keys, variables and markup have their own shapes', () => {
	assert.deepEqual(marks('{"a": "b", "c": [1, true]}', 'json'), [
		'property "a"',
		'string "b"',
		'property "c"',
		'number 1',
		'keyword true'
	]);
	assert.deepEqual(marks('[server]\nport = 80\n- name: x # y', 'yaml'), [
		'type [server]',
		'property port',
		'number 80',
		'property name',
		'comment # y'
	]);
	assert.deepEqual(marks('if [ $# -gt 0 ]; then echo "$HOME" ${x}; fi', 'sh'), [
		'keyword if',
		'property $#',
		'number 0',
		'keyword then',
		'string "$HOME"',
		'property ${x}',
		'keyword fi'
	]);
	assert.deepEqual(marks('a:hover { color: var(--fg); top: 1px }', 'css'), [
		'property color',
		'function var',
		'property --fg',
		'property top',
		'number 1px'
	]);
	assert.deepEqual(marks(`<a href="x">don't = "no"</a><!-- if -->`, 'html'), [
		'keyword a',
		'property href',
		'string "x"',
		'keyword a',
		'comment <!-- if -->'
	]);
});

test('script and style in a page are read in their own language', () => {
	assert.deepEqual(marks('<script lang="ts">let a = 1;</script>\n<p>let</p>\n<style>p { top: 2px }</style>', 'svelte'), [
		'keyword script',
		'property lang',
		'string "ts"',
		'keyword let',
		'number 1',
		'keyword script',
		'keyword p',
		'keyword p',
		'keyword style',
		'property top',
		'number 2px',
		'keyword style'
	]);
});

test('an open comment, string or script runs on, as in a listing still streaming', () => {
	assert.deepEqual(marks('/* half', 'ts'), ['comment /* half']);
	assert.deepEqual(marks("const s = 'half", 'ts'), ['keyword const']);
	assert.deepEqual(marks('<script>let a', 'html'), ['keyword script', 'keyword let']);
});

test('an unknown language, none, an inherited name and a very long listing are one plain run', () => {
	assert.deepEqual(codeRuns('if // x', 'brainfuck'), [{ text: 'if // x' }]);
	assert.deepEqual(codeRuns('if // x'), [{ text: 'if // x' }]);
	assert.deepEqual(codeRuns('x', 'constructor'), [{ text: 'x' }]);
	assert.equal(codeRuns('if '.repeat(30_000), 'ts').length, 1);
});

test('no listing makes the scanner backtrack', () => {
	const n = 50_000;
	const hostile = ['a'.repeat(n), '1'.repeat(n), ' '.repeat(n), '"'.repeat(n), '<'.repeat(n), '<script '.repeat(n / 8), '$'.repeat(n), '${'.repeat(n / 2), '-'.repeat(n), '`'.repeat(n), 'A_'.repeat(n / 2), '/*'.repeat(n / 2), 'a.'.repeat(n / 2), '\n'.repeat(n), 'a='.repeat(n / 2), '['.repeat(n), '#'.repeat(n)];
	const slow: string[] = [];
	for (const lang of ['ts', 'c', 'rust', 'php', 'py', 'sh', 'ps1', 'yaml', 'json', 'css', 'html', 'md', 'lua', 'sql'])
		for (const code of hostile) {
			const started = performance.now();
			codeRuns(code, lang);
			const took = performance.now() - started;
			if (took > 250) slow.push(`${lang} ${JSON.stringify(code.slice(0, 8))} ${took.toFixed(0)} ms`);
		}
	assert.deepEqual(slow, []);
});

test('a diff marks whole lines, and headers only as a pair', () => {
	assert.deepEqual(marks('--- a/x\n+++ b/x\n@@ -1 +1 @@\n one\n-two\n+2\n', 'diff'), [
		'meta --- a/x\n',
		'meta +++ b/x\n',
		'meta @@ -1 +1 @@\n',
		'del -two\n',
		'add +2\n'
	]);
	// A removed SQL comment, `-- note`, is a removed line.
	assert.deepEqual(marks('--- note\n+-- new', 'patch'), ['del --- note\n', 'add +-- new']);
});
