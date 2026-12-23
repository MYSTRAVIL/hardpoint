<script lang="ts">
	import { Table, type Column } from '@mystravil/hardpoint';

	type Invoice = { id: string; customer: string; due: string; amount: string };

	const rows: Invoice[] = [
		{ id: 'INV-101', customer: 'Northwind', due: '2026-12-01', amount: '1,240.00' },
		{ id: 'INV-102', customer: 'Fabrikam', due: '2026-12-05', amount: '860.50' },
		{ id: 'INV-103', customer: 'Contoso', due: '2026-12-12', amount: '3,015.00' }
	];
	const columns: Column<Invoice>[] = [
		{ key: 'id', label: 'Invoice', width: 'calc(9ch + var(--bleed))' },
		{ key: 'customer', label: 'Customer' },
		{ key: 'due', label: 'Due', width: 'calc(10ch + var(--space-6))', hideBelow: 'expanded' },
		{ key: 'amount', label: 'Amount', width: 'calc(10ch + var(--bleed))', numeric: true }
	];
</script>

<Table label="Latest invoices" {rows} {columns} key="id" />
