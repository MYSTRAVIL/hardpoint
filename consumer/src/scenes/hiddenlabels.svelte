<script>
	import { Combobox, MultiSelect, Select, TextArea } from '@mystravil/hardpoint';
	const items = ['Low', 'Medium', 'High'].map((label) => ({ value: label.toLowerCase(), label }));
</script>

<main class="page">
	<div data-field><TextArea label="Your answer" labelHidden /></div>
	<div data-field><Select label="Priority" labelHidden labelBeside {items} value="low" /></div>
	<div data-field><Combobox label="Person" labelHidden labelBeside {items} /></div>
	<div data-field><MultiSelect label="Levels" labelHidden labelBeside {items} placeholder="Any" /></div>
</main>
