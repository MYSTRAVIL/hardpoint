<script lang="ts">
	import LabelsTable from '../../LabelsTable.svelte';
	import Button from '#lib/components/Button.svelte';
	import TextField from '#lib/components/TextField.svelte';
	import ExampleFrame from '../../Example.svelte';
	import Example from './Example.svelte';
	import exampleCode from './Example.svelte?raw';

	let projectName = $state('');
	let ownerEmail = $state('');
	let phone = $state('');

	// The live form: the page validates, the field shows the error it is
	// given. Validate on blur and on submit; once a field shows an error,
	// check it again on input so the error clears as soon as it is fixed.
	let inviteName = $state('');
	let inviteEmail = $state('');
	let nameError = $state<string>();
	let emailError = $state<string>();
	let nameRef = $state<HTMLInputElement | null>(null);
	let emailRef = $state<HTMLInputElement | null>(null);
	let sent = $state('');

	function checkName() {
		nameError = inviteName.trim() ? undefined : 'Enter the person’s name.';
	}
	function checkEmail() {
		const v = inviteEmail.trim();
		emailError = !v
			? 'Enter an email address.'
			: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
				? undefined
				: 'Enter an email address in the form name@example.com.';
	}
	function submit(event: SubmitEvent) {
		event.preventDefault();
		checkName();
		checkEmail();
		sent = '';
		if (nameError) nameRef?.focus();
		else if (emailError) emailRef?.focus();
		else sent = `Invite sent to ${inviteEmail.trim()}.`;
	}

	let find = $state('');
	let seats = $state('12');

	// Numbers, dates and times: the value is a string for every type.
	let seatCount = $state('12');
	let weight = $state('2.5');
	let offset = $state('-3');
	let startDate = $state('2026-11-18');
	let reminder = $state('09:15');
	let pauseUntil = $state('');

	// The find bar: the count and the current match follow the query.
	const tasks = [
		'Rotate the deploy keys',
		'Review the release notes',
		'Deploy the web app',
		'Write the deploy checklist',
		'Archive old releases'
	];
	let query = $state('');
	let current = $state(0);
	const hits = $derived.by(() => {
		const q = query.trim().toLowerCase();
		return q ? tasks.flatMap((task, i) => (task.toLowerCase().includes(q) ? [i] : [])) : [];
	});
	function step(by: number) {
		if (hits.length) current = (current + by + hits.length) % hits.length;
	}
</script>

<svelte:head>
	<title>Text field · Components · Hardpoint</title>
</svelte:head>

<header><h1 class="hp-view-title">Text field</h1></header>

<main id="main" tabindex="-1">
	<p class="intro">
		A single line of text. <code>TextField</code> is a native <code>&lt;input&gt;</code> in the black
		well, with a plain caps label above it, never a placeholder alone. A hint and an inline error sit
		under the well and are linked to it. Its text is 16px at every width, so iOS does not zoom on
		focus.
	</p>

	<ExampleFrame code={exampleCode}><Example /></ExampleFrame>

	<section aria-labelledby="hints">
		<h2 id="hints" class="hp-section-title">Label and hint</h2>
		<p class="lede">The default: the label above, the hint below. The keyboard follows the type.</p>
		<div class="form">
			<TextField
				label="Project name"
				hint="Shown in lists and in the page title."
				autocomplete="off"
				enterkeyhint="next"
				bind:value={projectName}
			/>
			<TextField
				label="Owner email"
				type="email"
				autocomplete="email"
				enterkeyhint="next"
				hint="Gets a message when the project changes state."
				bind:value={ownerEmail}
			/>
			<TextField label="Phone" type="tel" autocomplete="tel" enterkeyhint="done" bind:value={phone} />
		</div>
	</section>

	<section aria-labelledby="errors">
		<h2 id="errors" class="hp-section-title">Inline error</h2>
		<p class="lede">
			The error sits under the well with an icon and text, and the boundary turns red. The hint stays.
		</p>
		<div class="form">
			<TextField
				label="Project key"
				value="Web app"
				hint="Letters, numbers and hyphens. Used in links."
				error="Use only letters, numbers and hyphens, for example web-app."
				autocomplete="off"
			/>
			<TextField
				label="Repository address"
				type="url"
				value="git.example.com/web"
				error="Start the address with https://."
			/>
		</div>
	</section>

	<section aria-labelledby="form">
		<h2 id="form" class="hp-section-title">In a form</h2>
		<p class="lede">
			Leave a field empty and move on, or send the form: the first field with an error takes focus.
		</p>
		<form class="form" novalidate onsubmit={submit}>
			<TextField
				label="Name"
				autocomplete="name"
				enterkeyhint="next"
				required
				error={nameError}
				bind:value={inviteName}
				bind:ref={nameRef}
				onblur={checkName}
				oninput={() => nameError && checkName()}
			/>
			<TextField
				label="Email"
				type="email"
				autocomplete="email"
				enterkeyhint="send"
				required
				hint="The invite goes to this address."
				error={emailError}
				bind:value={inviteEmail}
				bind:ref={emailRef}
				onblur={checkEmail}
				oninput={() => emailError && checkEmail()}
			/>
			<div class="actions">
				<Button type="submit" variant="primary">Send invite</Button>
			</div>
			<p class="sent" role="status">{sent}</p>
		</form>
	</section>

	<section aria-labelledby="beside">
		<h2 id="beside" class="hp-section-title">Label beside</h2>
		<p class="lede">
			<code>labelBeside="expanded"</code>: above the well below 900px, beside it from 900px, as in a
			filter row. With <code>labelBeside</code> at every width, the hint stays under the well.
		</p>
		<div class="filters">
			<TextField
				label="Find"
				type="search"
				labelBeside="expanded"
				placeholder="Name or key"
				enterkeyhint="search"
				bind:value={find}
			/>
		</div>
		<div class="form beside">
			<TextField
				label="Seats"
				labelBeside
				inputmode="numeric"
				autocomplete="off"
				hint="Whole seats, 1 to 500."
				bind:value={seats}
			/>
		</div>
		<p class="value hp-caption">
			<span class="hp-mono">find = '{find}'</span> · <span class="hp-mono">seats = '{seats}'</span>
		</p>
	</section>

	<section aria-labelledby="search">
		<h2 id="search" class="hp-section-title">Search in a toolbar</h2>
		<p class="lede">
			A find bar: the field, a count and two icon buttons in one row. <code>labelHidden</code> hides the
			label, which stays the field's name. Type to show the clear button; press it, or reach it with
			<kbd>Tab</kbd>, and focus stays in the field.
		</p>
		<div class="find-bar" role="search">
			<div class="find-field">
				<TextField
					type="search"
					label="Find in tasks"
					labelHidden
					placeholder="Find in tasks"
					autocomplete="off"
					enterkeyhint="search"
					bind:value={query}
					oninput={() => (current = 0)}
					onkeydown={(event) => {
						if (event.key !== 'Enter' || event.isComposing) return;
						event.preventDefault();
						step(event.shiftKey ? -1 : 1);
					}}
				/>
			</div>
			<span class="find-count" role="status">
				{query.trim() ? (hits.length ? `${current + 1} of ${hits.length}` : 'No matches') : ''}
			</span>
			<Button variant="tertiary" icon aria-label="Previous match" disabled={!hits.length} onclick={() => step(-1)}>
				<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
					<path d="M3 10l5-5 5 5" />
				</svg>
			</Button>
			<Button variant="tertiary" icon aria-label="Next match" disabled={!hits.length} onclick={() => step(1)}>
				<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
					<path d="M3 6l5 5 5-5" />
				</svg>
			</Button>
		</div>
		<ul class="find-list">
			{#each tasks as task, i (task)}
				<li aria-current={hits[current] === i ? 'true' : undefined}>{task}</li>
			{/each}
		</ul>
	</section>

	<section aria-labelledby="suggestions">
		<h2 id="suggestions" class="hp-section-title">Suggestions</h2>
		<p class="lede">
			A field with a <code>list</code>. The browser offers the datalist’s options while you type. The
			arrow Chromium draws at the end of such a field stays hidden, so the well looks like any other.
		</p>
		<div class="form">
			<TextField label="Country" list="country-suggestions" placeholder="Start typing" autocomplete="off" />
			<datalist id="country-suggestions">
				<option value="Germany"></option>
				<option value="Greece"></option>
				<option value="Ghana"></option>
				<option value="France"></option>
			</datalist>
		</div>
	</section>

	<section aria-labelledby="numbers">
		<h2 id="numbers" class="hp-section-title">Numbers, dates and times</h2>
		<p class="lede">
			<code>type="number"</code>, <code>date</code>, <code>time</code> and <code>datetime-local</code> use
			the browser's own entry and picker. The value is always a string, so one
			<code>bind:value</code> works for every type: <code>'12.5'</code>, <code>'2026-11-18'</code>,
			<code>'14:30'</code>, <code>'2026-11-18T14:30'</code>, and <code>''</code> while the box is empty or
			incomplete. <code>min</code>, <code>max</code> and <code>step</code> go to the input.
		</p>
		<div class="form">
			<TextField
				label="Seats"
				type="number"
				min="1"
				max="500"
				step="1"
				autocomplete="off"
				enterkeyhint="next"
				hint="Whole seats, 1 to 500. Shows a number pad on a phone."
				bind:value={seatCount}
			/>
			<TextField
				label="Weight limit (kg)"
				type="number"
				min="0"
				step="0.5"
				autocomplete="off"
				enterkeyhint="next"
				hint="A step of 0.5 gives the number pad a decimal point."
				bind:value={weight}
			/>
			<TextField
				label="Offset"
				type="number"
				step="1"
				autocomplete="off"
				enterkeyhint="next"
				hint="Can be below zero, so the phone keeps its own keyboard, which has a minus key."
				bind:value={offset}
			/>
			<TextField
				label="Start date"
				type="date"
				min="2026-01-01"
				max="2026-12-31"
				hint="Within 2026."
				bind:value={startDate}
			/>
			<TextField label="Reminder time" type="time" step="900" hint="In steps of 15 minutes." bind:value={reminder} />
			<TextField
				label="Pause until"
				type="datetime-local"
				hint="The task wakes at this local time."
				bind:value={pauseUntil}
			/>
		</div>
		<p class="value hp-caption">
			<span class="hp-mono">seats = '{seatCount}'</span> ·
			<span class="hp-mono">weight = '{weight}'</span> ·
			<span class="hp-mono">offset = '{offset}'</span><br />
			<span class="hp-mono">date = '{startDate}'</span> ·
			<span class="hp-mono">time = '{reminder}'</span> ·
			<span class="hp-mono">date and time = '{pauseUntil}'</span>
		</p>
		<ul class="notes">
			<li>
				<strong>Spin buttons.</strong> They are hidden on every browser and device. Chrome draws them narrower
				than the 24px minimum target, in a colour no token sets; the arrow keys still step the value
				by <code>step</code>, and the number pad fills it in.
			</li>
			<li>
				<strong><code>inputmode</code>.</strong> A number field with <code>min</code> of 0 or more gets
				<code>inputmode="numeric"</code> for a whole <code>step</code> (the default is 1) and
				<code>decimal</code> for any other, because those pads can lack a minus key. Without <code>min</code>,
				or with a negative one, the phone keeps its own keyboard. An <code>inputmode</code> you set wins.
			</li>
			<li>
				<strong>Pickers.</strong> The browser's picker opens from the icon at the end of the box on a mouse and
				from anywhere in the box on a phone. Its icon is drawn in the muted ink; the fields keep tabular
				figures; the field being edited shows as a block in the text colour. The picker itself is the
				browser's and follows the page's light or dark scheme.
			</li>
			<li>
				<strong>Parsing.</strong> Read a number with <code>Number(value)</code> after checking the string is not
				empty. The browser keeps <code>value</code> empty for an entry it cannot read, such as a lone minus
				sign, so an empty string also means "not valid yet".
			</li>
		</ul>
		<h3 class="hp-label sub">States</h3>
		<div class="form">
			<TextField
				label="Seats"
				type="number"
				value="0"
				min="1"
				max="500"
				error="Enter a whole number from 1 to 500."
			/>
			<TextField label="Start date" type="date" value="2026-11-18" disabled hint="Set when the task was created." />
			<TextField label="Pause until" type="datetime-local" value="2026-11-18T09:30" readonly />
		</div>
	</section>

	<section aria-labelledby="states">
		<h2 id="states" class="hp-section-title">States</h2>
		<p class="lede">
			A placeholder shows an example, never the label. A long value ends in an ellipsis until the field
			has focus. A disabled field takes muted text and the quieter boundary. Press <kbd>Tab</kbd> to see
			the focus contour.
		</p>
		<div class="form">
			<TextField label="Search files" type="search" placeholder="File name or path" enterkeyhint="search" />
			<TextField
				label="Description"
				value="Quarterly planning for the web, mobile and desktop releases, with owners for each milestone"
			/>
			<TextField
				label="Password"
				type="password"
				autocomplete="new-password"
				hint="Use 12 or more characters."
			/>
			<TextField
				label="Workspace ID"
				value="ws-4821-k9"
				disabled
				hint="Set when the workspace was created."
			/>
		</div>
	</section>

	<section aria-labelledby="usage">
		<h2 id="usage" class="hp-section-title">Usage</h2>
		<ul class="notes">
			<li>
				<strong>Label.</strong> <code>label</code> is required and shows as a caps label above the well,
				linked to the input. <code>labelBeside</code> moves it beside the well: <code>true</code> at every
				width, or <code>'medium'</code>, <code>'expanded'</code> or <code>'large'</code> from 600px, 900px
				or 1200px up.
			</li>
			<li>
				<strong>Hint and error.</strong> <code>hint</code> shows guidance under the well in the muted
				ink. <code>error</code> shows a message under it with an icon, sets
				<code>aria-invalid</code> and turns the boundary red. Both are linked by
				<code>aria-describedby</code>, the error first. Say how to fix the problem. An error that
				appears after the first render fades in with the red boundary over <code>--dur-message</code>
				(120ms); one that clears goes at once.
			</li>
			<li>
				<strong>Validation stays with the app.</strong> The field shows the error it is given. Validate
				on blur and on submit; on submit, focus the first field with an error through
				<code>bind:ref</code>. Never disable the submit button to signal errors.
			</li>
			<li>
				<strong>Attributes.</strong> <code>type</code> is <code>text</code>, <code>email</code>,
				<code>password</code>, <code>search</code>, <code>tel</code>, <code>url</code>,
				<code>number</code>, <code>date</code>, <code>time</code> or <code>datetime-local</code>. Set
				<code>inputmode</code>, <code>autocomplete</code> and <code>enterkeyhint</code> for the phone
				keyboard; a number field sets <code>inputmode</code> itself where it helps (see above). These,
				<code>name</code>, <code>min</code>, <code>max</code>, <code>step</code>, <code>required</code>,
				event handlers and <code>class</code> go to the <code>&lt;input&gt;</code>.
				<code>bind:value</code> holds the text, a string for every type.
			</li>
			<li>
				<strong>Search.</strong> With <code>type="search"</code> a clear button replaces the
				browser's own while the field holds text; <code>clearLabel</code> names it (default
				<code>Clear</code>). It empties the field, fires <code>input</code> and then
				<code>change</code>, and leaves focus in the field. The <code>change</code> is for an app that
				commits a search on <code>change</code> (Enter or blur after typing): it sees the clear
				too, and the clear never needs a handler of its own. In a toolbar, <code>labelHidden</code>
				keeps the label as the field's name but hides it.
			</li>
			<li>
				<strong>Suggestions.</strong> A <code>list</code> attribute points at a
				<code>&lt;datalist&gt;</code> the app renders. The well stays a plain text well: Chromium’s own
				arrow at its end is hidden, and suggestions show as you type and with <kbd>↓</kbd>. See
				<a href="#suggestions">Suggestions</a>.
			</li>
		</ul>
	</section>

	<section aria-labelledby="labels">
		<h2 id="labels" class="hp-section-title">Labels</h2>
		<LabelsTable
			rows={[
				{ prop: 'clearLabel', value: 'Clear', shows: 'The accessible name of the clear button that a search field shows while it holds text.' }
			]}
		/>
	</section>
</main>

<style>
	.intro,
	.lede {
		max-width: var(--measure);
		color: var(--muted);
	}
	.lede {
		margin: var(--space-2) 0 var(--space-5);
	}

	section {
		margin-top: var(--space-12);
	}

	/* Token names never break at their hyphens. */
	code,
	kbd {
		font-size: 0.875em;
		white-space: nowrap;
	}

	.notes {
		display: grid;
		gap: var(--space-3);
		max-width: var(--measure);
		margin: var(--space-3) 0 0;
		padding-left: var(--space-5);
		color: var(--muted);
	}
	.notes strong {
		color: var(--text);
		font-weight: 500;
	}

	/* One column of fields; the gap between fields is more than twice the
	   gap inside one. */
	.form {
		display: grid;
		gap: var(--space-6);
		max-width: 424px;
	}
	.beside {
		margin-top: var(--space-6);
	}
	.actions {
		display: flex;
	}

	.filters {
		max-width: 424px;
	}
	@media (min-width: 900px) {
		.filters {
			max-width: 360px;
		}
	}

	.find-bar {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		max-width: 424px;
	}
	.find-field {
		flex: 1;
		min-width: 0;
	}
	.find-count {
		color: var(--muted);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.find-list {
		max-width: 424px;
		margin: var(--space-3) 0 0;
		padding: 0;
		list-style: none;
	}
	.find-list li {
		padding: var(--space-1) var(--space-3);
	}
	.find-list li[aria-current] {
		box-shadow: inset 2px 0 var(--accent);
	}

	.sub {
		margin: var(--space-8) 0 var(--space-4);
		color: var(--muted);
	}

	.value {
		margin: var(--space-3) 0 0;
		color: var(--muted);
	}
	/* The status region stays rendered, so a screen reader announces the
	   text when it appears. */
	.sent {
		margin: 0;
	}
</style>
