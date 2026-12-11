import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { studentsApi } from '@/api'
import { useEnrollmentsStore } from './enrollments'

const byName = (a, b) => a.name.localeCompare(b.name) || a.studentId.localeCompare(b.studentId)

export const useStudentsStore = defineStore('students', () => {
  // Full list (used by the enrollment dropdown)
  const all = ref([])
  const loaded = ref(false)
  const loadingAll = ref(false)

  // Search results shown on the Students page
  const results = ref([])
  const lastQuery = ref(null) // null = no search yet, '' = "show all"
  const searching = ref(false)

  const options = computed(() => [...all.value].sort(byName))
  const count = computed(() => all.value.length)

  async function fetchAll() {
    loadingAll.value = true
    try {
      all.value = await studentsApi.list()
      loaded.value = true
    } finally {
      loadingAll.value = false
    }
  }

  async function search(query) {
    searching.value = true
    try {
      results.value = await studentsApi.list(query.trim())
      lastQuery.value = query.trim()
      return results.value
    } finally {
      searching.value = false
    }
  }

  async function add(student) {
    const data = await studentsApi.create(student)
    if (loaded.value) all.value.push(data.student)
    return data
  }

  async function remove(studentId) {
    const data = await studentsApi.remove(studentId)
    results.value = results.value.filter((s) => s.studentId !== studentId)
    all.value = all.value.filter((s) => s.studentId !== studentId)
    useEnrollmentsStore().forgetStudent(studentId)
    return data
  }

  return { all, loaded, loadingAll, results, lastQuery, searching, options, count, fetchAll, search, add, remove }
})
