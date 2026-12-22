/**
 * What CodeBlock marks in a listing. Hardpoint has two inks and no hue for
 * reading text (docs/BRIEF.md), so highlighting needs little: comments are
 * muted and keywords heavier. Strings are read only to keep a `//` or a
 * keyword inside one from counting. A diff marks whole lines.
 */

export type CodeMark = 'comment' | 'keyword' | 'add' | 'del' | 'meta';

/** A run of the source; the runs of a listing join to it again. */
export interface CodeRun {
	text: string;
	mark?: CodeMark;
}

/** How a family of languages writes comments and strings: one alternative each. */
const DOUBLE = '"(?:\\\\.|[^"\\\\\\n])*"';
const SINGLE = "'(?:\\\\.|[^'\\\\\\n])*'";
const TEMPLATE = '`(?:\\\\[^]|[^`\\\\])*`';
const TRIPLE = '"""[^]*?(?:"""|$)|\'\'\'[^]*?(?:\'\'\'|$)';
const SLASHES = '\\/\\/[^\\n]*';
const BLOCK = '\\/\\*[^]*?(?:\\*\\/|$)';
/** A shell's `$#` and a colour's `#fff` are no comments: `#` starts one after a space. */
const HASH = '(?<![^\\s])#[^\\n]*';
const DASHES = '--[^\\n]*';
const MARKUP = '<!--[^]*?(?:-->|$)';

interface Family {
	comment: string;
	string: string;
	keywords: string;
}

const C_COMMENT = `${SLASHES}|${BLOCK}`;
const QUOTED = `${DOUBLE}|${SINGLE}`;

const JAVASCRIPT: Family = {
	comment: C_COMMENT,
	string: `${QUOTED}|${TEMPLATE}`,
	keywords:
		'abstract as async await break case catch class const continue debugger declare default delete do else enum export extends finally for from function get if implements import in instanceof interface is keyof let namespace new of override private protected public readonly return satisfies set static super switch this throw try type typeof var void while with yield true false null undefined'
};
const C: Family = {
	comment: C_COMMENT,
	string: QUOTED,
	keywords:
		'abstract async auto await base bool break case catch char class const constexpr continue default delete do double else enum explicit extends extern final finally float for foreach friend goto if implements import in inline instanceof int interface internal is long namespace new noexcept null nullptr operator out override package private protected public readonly record ref return sealed short signed sizeof static string struct super switch synchronized template this throw throws try typedef typename union unsigned using var virtual void volatile while yield true false'
};
const GO: Family = {
	comment: C_COMMENT,
	string: `${QUOTED}|${TEMPLATE}`,
	keywords:
		'break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var nil true false'
};
const RUST: Family = {
	comment: C_COMMENT,
	string: DOUBLE,
	keywords:
		'as async await break const continue crate dyn else enum extern fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait type unsafe use where while true false'
};
const SWIFT_KOTLIN: Family = {
	comment: C_COMMENT,
	string: `${TRIPLE}|${QUOTED}`,
	keywords:
		'actor as async await break case catch class companion continue data default defer deinit do else enum extension false fileprivate final finally for fun func get guard if import in init inout interface internal is it lateinit lazy let nil null object open operator override package private protocol public return sealed self set static struct super suspend switch this throw throws true try typealias val var when where while'
};
const PHP: Family = {
	comment: `${C_COMMENT}|${HASH}`,
	string: QUOTED,
	keywords:
		'abstract and array as break case catch class clone const continue declare default do echo else elseif extends final finally fn for foreach function global if implements include instanceof interface match namespace new null or print private protected public readonly require require_once return static switch throw trait try use var while yield true false'
};
const PYTHON: Family = {
	comment: HASH,
	string: `${TRIPLE}|${QUOTED}`,
	keywords:
		'and as assert async await break case class continue def del elif else except finally for from global if import in is lambda match nonlocal not or pass raise return try while with yield True False None self'
};
const RUBY: Family = {
	comment: HASH,
	string: QUOTED,
	keywords:
		'alias and begin break case class def do else elsif end ensure false for if in module next nil not or redo rescue retry return self super then true undef unless until when while yield'
};
const SHELL: Family = {
	comment: HASH,
	string: QUOTED,
	keywords:
		'case do done elif else esac exit export fi for function if in local readonly return select set shift then unset until while'
};
const POWERSHELL: Family = {
	comment: `<#[^]*?(?:#>|$)|${HASH}`,
	string: QUOTED,
	keywords:
		'begin break catch class continue data do else elseif end exit filter finally for foreach function if in param process return switch throw trap try until using while'
};
const CONFIG: Family = { comment: HASH, string: `${TRIPLE}|${QUOTED}`, keywords: 'true false null yes no on off' };
const DOCKERFILE: Family = {
	comment: HASH,
	string: QUOTED,
	keywords:
		'ADD ARG AS CMD COPY ENTRYPOINT ENV EXPOSE FROM HEALTHCHECK LABEL ONBUILD RUN SHELL STOPSIGNAL USER VOLUME WORKDIR'
};
const JSON_FAMILY: Family = { comment: C_COMMENT, string: DOUBLE, keywords: 'true false null' };
const CSS: Family = { comment: BLOCK, string: QUOTED, keywords: '' };
const SCSS: Family = { comment: C_COMMENT, string: QUOTED, keywords: '' };
const MARKUP_FAMILY: Family = { comment: MARKUP, string: '', keywords: '' };
const LUA: Family = {
	comment: `--\\[\\[[^]*?(?:\\]\\]|$)|${DASHES}`,
	string: QUOTED,
	keywords:
		'and break do else elseif end false for function goto if in local nil not or repeat return then true until while'
};
const SQL: Family = {
	comment: `${DASHES}|${BLOCK}`,
	string: QUOTED,
	keywords:
		'add all alter and as asc begin between by case check column commit constraint create cross default delete desc distinct drop else end exists foreign from full group having if in index inner insert into is join key left like limit not null offset on or order outer primary references returning right rollback select set table then transaction union unique update using values view when where with'
};

const FAMILIES: Readonly<Record<string, Family>> = {
	js: JAVASCRIPT,
	jsx: JAVASCRIPT,
	mjs: JAVASCRIPT,
	cjs: JAVASCRIPT,
	javascript: JAVASCRIPT,
	ts: JAVASCRIPT,
	tsx: JAVASCRIPT,
	mts: JAVASCRIPT,
	typescript: JAVASCRIPT,
	c: C,
	h: C,
	cpp: C,
	'c++': C,
	hpp: C,
	cs: C,
	csharp: C,
	java: C,
	dart: C,
	scala: C,
	glsl: C,
	go: GO,
	golang: GO,
	rs: RUST,
	rust: RUST,
	swift: SWIFT_KOTLIN,
	kt: SWIFT_KOTLIN,
	kotlin: SWIFT_KOTLIN,
	php: PHP,
	py: PYTHON,
	python: PYTHON,
	rb: RUBY,
	ruby: RUBY,
	sh: SHELL,
	bash: SHELL,
	zsh: SHELL,
	shell: SHELL,
	fish: SHELL,
	ps1: POWERSHELL,
	pwsh: POWERSHELL,
	powershell: POWERSHELL,
	yml: CONFIG,
	yaml: CONFIG,
	toml: CONFIG,
	ini: CONFIG,
	conf: CONFIG,
	env: CONFIG,
	nginx: CONFIG,
	dockerfile: DOCKERFILE,
	docker: DOCKERFILE,
	json: JSON_FAMILY,
	jsonc: JSON_FAMILY,
	json5: JSON_FAMILY,
	css: CSS,
	scss: SCSS,
	less: SCSS,
	html: MARKUP_FAMILY,
	xml: MARKUP_FAMILY,
	svg: MARKUP_FAMILY,
	svelte: MARKUP_FAMILY,
	vue: MARKUP_FAMILY,
	md: MARKUP_FAMILY,
	markdown: MARKUP_FAMILY,
	lua: LUA,
	sql: SQL
};

/** Each family's scanner, made on first use: a comment, a string, or a keyword that is a whole word. */
const scanners = new Map<Family, RegExp>();
function scannerOf(family: Family): RegExp {
	let scanner = scanners.get(family);
	if (!scanner) {
		const parts = [`(?<comment>${family.comment})`];
		if (family.string) parts.push(family.string);
		// Not a member (`map.delete`), a key (`from:` stays, it may be a label) or a part of a longer word.
		if (family.keywords) parts.push(`(?<keyword>(?<![\\w$.@-])(?:${family.keywords.split(' ').join('|')})(?![\\w$-]))`);
		scanner = new RegExp(parts.join('|'), family === SQL ? 'gi' : 'g');
		scanners.set(family, scanner);
	}
	return scanner;
}

/** A diff's runs: one per line, each with its line break. */
function diffRuns(code: string): CodeRun[] {
	const lines = code.match(/[^\n]*\n|[^\n]+$/g) ?? [];
	return lines.map((text, at) => {
		// `--- old` and `+++ new` come as a pair; alone they are changed lines.
		const header =
			(text.startsWith('--- ') && lines[at + 1]?.startsWith('+++ ')) ||
			(text.startsWith('+++ ') && lines[at - 1]?.startsWith('--- '));
		if (header || /^(?:@@|diff |index |\\ No newline)/.test(text)) return { text, mark: 'meta' };
		if (text.startsWith('+')) return { text, mark: 'add' };
		if (text.startsWith('-')) return { text, mark: 'del' };
		return { text };
	});
}

/** The runs of `code` in `lang` (a fence's language, any case); one plain run for a language it does not know. */
export function codeRuns(code: string, lang = ''): CodeRun[] {
	const name = lang.toLowerCase();
	if (name === 'diff' || name === 'patch') return diffRuns(code);
	const family = Object.hasOwn(FAMILIES, name) ? FAMILIES[name] : undefined;
	if (!family) return [{ text: code }];
	const runs: CodeRun[] = [];
	let from = 0;
	for (const match of code.matchAll(scannerOf(family))) {
		const mark = match.groups?.comment !== undefined ? 'comment' : match.groups?.keyword !== undefined ? 'keyword' : undefined;
		if (!mark) continue;
		if (match.index > from) runs.push({ text: code.slice(from, match.index) });
		runs.push({ text: match[0], mark });
		from = match.index + match[0].length;
	}
	if (from < code.length) runs.push({ text: code.slice(from) });
	return runs;
}
