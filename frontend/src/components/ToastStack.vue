<script setup>
import { storeToRefs } from 'pinia'
import { useNotificationsStore } from '@/stores/notifications'

const notifications = useNotificationsStore()
const { items } = storeToRefs(notifications)
</script>

<template>
  <div class="toast-stack" role="status" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="n in items" :key="n.id" class="toast" :class="`toast--${n.type}`">
        <span>{{ n.text }}</span>
        <button type="button" class="toast-close" aria-label="Dismiss notification" @click="notifications.dismiss(n.id)">
          &times;
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
