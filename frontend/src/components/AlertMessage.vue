<script setup>
defineProps({
  type: { type: String, default: 'error' }, // error | success | info
  message: { type: String, default: '' },
})
</script>

<template>
  <p v-if="message" class="alert" :class="`alert--${type}`" :role="type === 'error' ? 'alert' : 'status'">
    {{ message }}
  </p>
</template>
