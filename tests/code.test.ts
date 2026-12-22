import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type CodeMark, codeRuns } from '../src/lib/components/internal/code.ts';

/** The marked runs of `code`, as [mark, text]; also checks that nothing is lost. */
function marks(code: string, lang?: string): [CodeMark, string][] {
	const runs = codeRuns(code, lang);
	assert.equal(runs.map((run) => run.text).join(''), code);
	return runs.flatMap((run): [CodeMark, string][] => (run.mark ? [[run.mark, run.text]] : []));
}

test('comments and keywords are marked, not what a string or a longer word holds', () => {
	assert.deepEqual(marks("const url = 'http://a'; // from here\nreturning.delete(constant);", 'ts'), [
		['keyword', 'const'],
		['comment', '// from here']
	]);
	assert.deepEqual(marks('/* a\nb */ `if ${x} // no`; return', 'JS'), [
		['comment', '/* a\nb */'],
		['keyword', 'return']
	]);
	assert.deepEqual(marks('x = """if\n# no"""  # yes\nif x: pass', 'python'), [
		['comment', '# yes'],
		['keyword', 'if'],
		['keyword', 'pass']
	]);
	assert.deepEqual(marks('echo $# "#no" # yes', 'sh'), [['comment', '# yes']]);
	assert.deepEqual(marks('SELECT id FROM t -- all', 'sql'), [
		['keyword', 'SELECT'],
		['keyword', 'FROM'],
		['comment', '-- all']
	]);
	assert.deepEqual(marks('<p>if</p><!-- note -->', 'html'), [['comment', '<!-- note -->']]);
});

test('an open comment or string runs to the end, as in a listing still streaming', () => {
	assert.deepEqual(marks('/* half', 'ts'), [['comment', '/* half']]);
	assert.deepEqual(marks("const s = 'half", 'ts'), [['keyword', 'const']]);
});

test('an unknown language, none and an inherited name are one plain run', () => {
	assert.deepEqual(codeRuns('if // x', 'brainfuck'), [{ text: 'if // x' }]);
	assert.deepEqual(codeRuns('if // x'), [{ text: 'if // x' }]);
	assert.deepEqual(codeRuns('x', 'constructor'), [{ text: 'x' }]);
});

test('a diff marks whole lines, and headers only as a pair', () => {
	assert.deepEqual(marks('--- a/x\n+++ b/x\n@@ -1 +1 @@\n one\n-two\n+2\n', 'diff'), [
		['meta', '--- a/x\n'],
		['meta', '+++ b/x\n'],
		['meta', '@@ -1 +1 @@\n'],
		['del', '-two\n'],
		['add', '+2\n']
	]);
	// A removed SQL comment, `-- note`, is a removed line.
	assert.deepEqual(marks('--- note\n+-- new', 'patch'), [
		['del', '--- note\n'],
		['add', '+-- new']
	]);
});
