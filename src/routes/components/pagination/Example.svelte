<script lang="ts">
	import { Pagination } from '@mystravil/hardpoint';

	const total = 95;
	const perPage = 10;
	let page = $state(1);
</script>

<Pagination bind:page count={total} {perPage} label="Order pages" />
<p role="status">
	Orders {(page - 1) * perPage + 1} to {Math.min(page * perPage, total)} of {total}
</p>
