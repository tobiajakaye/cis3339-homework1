import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { coursesApi } from '@/api'
import { useEnrollmentsStore } from './enrollments'

export const useCoursesStore = defineStore('courses', () => {
  const items = ref([])
  const loaded = ref(false)
  const loading = ref(false)
  const error = ref('')

  const sorted = computed(() => [...items.value].sort((a, b) => a.courseId.localeCompare(b.courseId)))

  async function fetchAll() {
    loading.value = true
    error.value = ''
    try {
      items.value = await coursesApi.list()
      loaded.value = true
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function add(course) {
    const data = await coursesApi.create(course)
    items.value.push(data.course)
    return data
  }

  async function remove(courseId) {
    const data = await coursesApi.remove(courseId)
    items.value = items.value.filter((c) => c.courseId !== courseId)
    useEnrollmentsStore().forgetCourse(courseId)
    return data
  }

  return { items, loaded, loading, error, sorted, fetchAll, add, remove }
})
