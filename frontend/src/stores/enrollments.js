import { defineStore } from 'pinia'
import { ref } from 'vue'
import { coursesApi, enrollmentsApi } from '@/api'

export const useEnrollmentsStore = defineStore('enrollments', () => {
  const rosterCourse = ref(null) // course whose roster is displayed
  const roster = ref([])
  const loadingRoster = ref(false)

  async function fetchRoster(courseId) {
    loadingRoster.value = true
    try {
      const data = await coursesApi.roster(courseId)
      rosterCourse.value = data.course
      roster.value = data.students
    } finally {
      loadingRoster.value = false
    }
  }

  async function enroll(studentId, courseId) {
    const data = await enrollmentsApi.create(studentId, courseId)
    // Keep a visible roster in sync with the new enrollment.
    if (rosterCourse.value?.courseId === data.enrollment.course.courseId) {
      roster.value = [...roster.value, data.enrollment.student].sort((a, b) => a.name.localeCompare(b.name))
    }
    return data
  }

  // Called by other stores after cascading deletes on the server.
  function forgetStudent(studentId) {
    roster.value = roster.value.filter((s) => s.studentId !== studentId)
  }

  function forgetCourse(courseId) {
    if (rosterCourse.value?.courseId === courseId) {
      rosterCourse.value = null
      roster.value = []
    }
  }

  return { rosterCourse, roster, loadingRoster, fetchRoster, enroll, forgetStudent, forgetCourse }
})
