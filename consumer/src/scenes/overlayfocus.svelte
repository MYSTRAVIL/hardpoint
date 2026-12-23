<script>
	import { Button, Dialog, ImageViewer, MultiSelect, Popover, Select } from '@mystravil/hardpoint';
	// Safari's engine does not focus a button that is pressed. A prevented mousedown does the same here.
	const unfocused = { onmousedown: (/** @type {MouseEvent} */ e) => e.preventDefault() };
	const items = ['Low', 'Medium', 'High'].map((label) => ({ value: label.toLowerCase(), label }));
	const many = Array.from({ length: 12 }, (_, i) => ({ value: `t${i}`, label: `Tag ${i}` }));
</script>

<main class="page">
	<Button id="elsewhere">Elsewhere</Button>
	<div class="row">
		<Dialog title="A dialog">
			{#snippet trigger({ props })}<Button {...props} {...unfocused}>Open dialog</Button>{/snippet}
			<p>Body.</p>
		</Dialog>
		<Popover title="A popover">
			{#snippet trigger({ props })}<Button {...props} {...unfocused}>Open popover</Button>{/snippet}
			<p>Body.</p>
		</Popover>
		<ImageViewer src="/staircase.jpg" alt="A staircase" title="Staircase">
			{#snippet trigger({ props })}<Button {...props} {...unfocused}>Open viewer</Button>{/snippet}
		</ImageViewer>
	</div>
	<div class="row">
		<Dialog title="Long text">
			{#snippet trigger({ props })}<Button {...props}>Long text</Button>{/snippet}
			{#each { length: 60 }, i}<p>Line {i + 1}.</p>{/each}
		</Dialog>
	</div>
	<Select label="Priority" {items} value="low" />
	<MultiSelect label="Levels" {items} placeholder="Any" />
	<MultiSelect label="Tags" items={many} placeholder="Any" />
</main>
