<script lang="ts">
	import { HoverPreview, MediaFrame, MediaImage, Table, type Column } from '@mystravil/hardpoint';

	type Clip = { id: number; title: string; owner: string; path: string };
	const clips: Clip[] = [1, 2, 3, 4].map((id) => ({
		id,
		title: `Clip number ${id}`,
		owner: 'Lena Fischer',
		path: `/shared/projects/2026/quarter-${id}/department-folder-with-a-long-name/`
	}));
	const columns: Column<Clip>[] = [
		{ key: 'title', label: 'Clip' },
		{ key: 'owner', label: 'Owner' },
		{ key: 'path', label: 'Path' }
	];

	let mounted = $state(false);
	let followed = $state('');
	const follow = (name: string) => (e: MouseEvent) => {
		e.preventDefault();
		followed += name;
	};
</script>

<main class="page">
	<div class="row">
		<button type="button" onclick={() => (mounted = true)}>Mount the clips</button>
		<output>{followed}</output>
	</div>
	{#if mounted}
		<div class="wide-frame">
			<Table {columns} rows={clips} key="id" label="Clips" wide>
				{#snippet cell({ row, column, value })}
					{#if column.key === 'title'}
						<a class="clip" href="#clip-{row.id}" onclick={follow(String(row.id))}>
							<HoverPreview>
								{#snippet trigger({ props })}
									<img {...props} id="thumb-{row.id}" src="/staircase.jpg" alt="" width="112" height="63" />
								{/snippet}
								<MediaFrame ratio="16 / 9"><MediaImage src="/staircase.jpg" alt="" /></MediaFrame>
							</HoverPreview>
							<span class="clip-title">{value}</span>
						</a>
					{:else}
						{value}
					{/if}
				{/snippet}
			</Table>
		</div>
		<div class="row end">
			<HoverPreview class="narrow-preview">
				{#snippet trigger({ props })}
					<a {...props} href="#edge" onclick={follow('e')}>At the edge</a>
				{/snippet}
				<MediaFrame ratio="16 / 9"><MediaImage src="/staircase.jpg" alt="" /></MediaFrame>
			</HoverPreview>
		</div>
		<div class="tall"></div>
	{/if}
</main>
