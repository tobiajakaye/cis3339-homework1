<script setup>
import { useRoute } from 'vue-router'
const route = useRoute()
</script>

<template>
  <section class="card not-found">
    <h1>Page not found</h1>
    <p>There is no page at <code>{{ route.fullPath }}</code>.</p>
    <RouterLink to="/" class="btn btn-primary">Go to Students</RouterLink>
  </section>
</template>
