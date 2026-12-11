<script setup>
defineProps({
  caption: { type: String, required: true },
  columns: { type: Array, required: true }, // [{ key, label }]
  rows: { type: Array, required: true },
  rowKey: { type: String, default: 'id' },
  loading: { type: Boolean, default: false },
  emptyText: { type: String, default: 'No records to display.' },
})
</script>

<template>
  <div class="table-wrap" :aria-busy="loading">
    <table class="data-table">
      <caption class="sr-only">{{ caption }}</caption>
      <thead>
        <tr>
          <th v-for="col in columns" :key="col.key" scope="col">{{ col.label }}</th>
          <th v-if="$slots.actions" scope="col" class="col-actions">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="loading">
          <td :colspan="columns.length + ($slots.actions ? 1 : 0)" class="table-state">
            <span class="spinner" aria-hidden="true"></span> Loading&hellip;
          </td>
        </tr>
        <tr v-else-if="!rows.length">
          <td :colspan="columns.length + ($slots.actions ? 1 : 0)" class="table-state">{{ emptyText }}</td>
        </tr>
        <template v-else>
          <tr v-for="row in rows" :key="row[rowKey]">
            <td v-for="col in columns" :key="col.key" :data-label="col.label">{{ row[col.key] }}</td>
            <td v-if="$slots.actions" class="col-actions" data-label="Action">
              <slot name="actions" :row="row" />
            </td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
</template>
