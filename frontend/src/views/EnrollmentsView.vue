<script setup>
import { onMounted, ref } from 'vue'
import { useStudentsStore } from '@/stores/students'
import { useCoursesStore } from '@/stores/courses'
import PageHeader from '@/components/PageHeader.vue'
import AlertMessage from '@/components/AlertMessage.vue'
import EnrollmentForm from '@/components/EnrollmentForm.vue'
import CourseRoster from '@/components/CourseRoster.vue'

const students = useStudentsStore()
const courses = useCoursesStore()
const loading = ref(true)
const error = ref('')

// Dropdowns are always populated from fresh backend data.
onMounted(async () => {
  try {
    await Promise.all([students.fetchAll(), courses.fetchAll()])
  } catch (err) {
    error.value = `Could not load students and courses: ${err.message}`
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <PageHeader title="Enrollments" subtitle="Enroll students in courses and view course rosters." />
  <AlertMessage :message="error" />
  <p v-if="loading" class="loading-line" role="status">
    <span class="spinner" aria-hidden="true"></span> Loading students and courses&hellip;
  </p>
  <div class="grid grid--2">
    <EnrollmentForm :loading="loading" />
    <CourseRoster :loading="loading" />
  </div>
</template>
