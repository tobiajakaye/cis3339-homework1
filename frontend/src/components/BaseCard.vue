<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
})
</script>

<template>
  <section class="card">
    <header class="card-header">
      <div>
        <h2 class="card-title">{{ title }}</h2>
        <p v-if="description" class="card-desc">{{ description }}</p>
      </div>
      <div v-if="$slots.actions" class="card-actions"><slot name="actions" /></div>
    </header>
    <slot />
  </section>
</template>
