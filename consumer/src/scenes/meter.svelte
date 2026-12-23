<script>
	import { Meter, MeterGroup, Button } from '@mystravil/hardpoint';
	let used = $state(30);
</script>

{#snippet dot()}<span class="meter-dot"></span>{/snippet}

<main class="page">
	<Meter label="Storage used" value={used} max={100} warnAt={60} dangerAt={85} valueText="{used} of 100 GB" detail="Plan resets monthly" />
	<Button onclick={() => (used += 30)}>Add 30</Button>
	<Button onclick={() => (used = 30)}>Reset</Button>
	<Meter id="full-lead" lead={dot} label="Marker" value={34} max={50} marker={40} valueText="34 of 50" />
	<Meter label="Segments" value={5} max={8} segments={8} warnAt={5} valueText="5 of 8" />
	<Meter label="Forced ok" value={95} tone="ok" warnAt={60} dangerAt={85} />
	<Meter label="Warn" value={70} warnAt={60} dangerAt={85} />
	<Meter label="Danger" value={90} warnAt={60} dangerAt={85} />
	<div class="phone-column">
		<MeterGroup label="Short rows" id="short-rows">
			<Meter compact lead={dot} label="first" value={82} marker={76} detail="in use" />
			<Meter compact label="second" value={38} marker={76} detail="1d 16h · Fri 7:07 PM" />
			<Meter compact label="third" value={100} />
		</MeterGroup>
	</div>
	<div class="phone-column">
		<MeterGroup label="Long rows" id="long-rows">
			<Meter compact label="Ada" value={9} />
			<Meter compact lead={dot} label="a.very.long.account.name@example.com" value={38} detail="1d 16h · Fri 7:07 PM" />
			<Meter compact label="Shared with the whole team" value={100} detail="full" />
		</MeterGroup>
	</div>
	<div class="phone-column">
		<MeterGroup label="No details" id="plain-rows">
			<Meter compact label="One" value={10} />
			<Meter compact label="Two" value={20} />
		</MeterGroup>
	</div>
	<Meter compact id="alone" label="Alone" value={412} max={512} valueText="412 of 512 GB" />
</main>
