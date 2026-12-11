import { defineStore } from 'pinia'
import { ref } from 'vue'

// App-wide toast messages, shown by <ToastStack /> in App.vue.
export const useNotificationsStore = defineStore('notifications', () => {
  const items = ref([])
  let nextId = 1

  function dismiss(id) {
    items.value = items.value.filter((n) => n.id !== id)
  }

  function notify(type, text, timeout = 4500) {
    const id = nextId++
    items.value.push({ id, type, text })
    if (timeout) setTimeout(() => dismiss(id), timeout)
    return id
  }

  return {
    items,
    dismiss,
    success: (text) => notify('success', text),
    error: (text) => notify('error', text, 7000),
  }
})
