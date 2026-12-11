<script setup>
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useStudentsStore } from '@/stores/students'
import { useCoursesStore } from '@/stores/courses'
import { useEnrollmentsStore } from '@/stores/enrollments'
import { useNotificationsStore } from '@/stores/notifications'
import BaseCard from './BaseCard.vue'
import SelectField from './SelectField.vue'
import AlertMessage from './AlertMessage.vue'

defineProps({
  loading: { type: Boolean, default: false },
})

const students = useStudentsStore()
const courses = useCoursesStore()
const enrollments = useEnrollmentsStore()
const notify = useNotificationsStore()
const { options: studentList } = storeToRefs(students)
const { sorted: courseList } = storeToRefs(courses)

const studentId = ref('')
const courseId = ref('')
const errors = ref({})
const serverError = ref('')
const saving = ref(false)

const studentOptions = computed(() =>
  studentList.value.map((s) => ({ value: s.studentId, label: `${s.name} (${s.studentId})` }))
)
const courseOptions = computed(() =>
  courseList.value.map((c) => ({ value: c.courseId, label: `${c.name} (${c.courseId})` }))
)
const missingData = computed(() => {
  const missing = []
  if (!studentList.value.length) missing.push('students')
  if (!courseList.value.length) missing.push('courses')
  return missing
})

async function onSubmit() {
  serverError.value = ''
  errors.value = {
    ...(studentId.value ? {} : { student: 'Select a student.' }),
    ...(courseId.value ? {} : { course: 'Select a course.' }),
  }
  if (Object.keys(errors.value).length) return

  saving.value = true
  try {
    const { message } = await enrollments.enroll(studentId.value, courseId.value)
    notify.success(message)
    studentId.value = ''
  } catch (err) {
    serverError.value = err.message
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <BaseCard title="Enroll Student in Course" description="Choose an existing student and course.">
    <p v-if="!loading && missingData.length" class="alert alert--info" role="status">
      Add some {{ missingData.join(' and ') }} first —
      <RouterLink v-if="missingData.includes('students')" to="/">go to Students</RouterLink>
      <template v-if="missingData.length === 2"> / </template>
      <RouterLink v-if="missingData.includes('courses')" to="/courses">go to Courses</RouterLink>.
    </p>
    <form class="form" novalidate @submit.prevent="onSubmit">
      <div class="form-grid form-grid--2">
        <SelectField
          id="enroll-student"
          v-model="studentId"
          label="Select Student"
          placeholder="-- Select Student --"
          :options="studentOptions"
          :disabled="loading"
          :error="errors.student"
        />
        <SelectField
          id="enroll-course"
          v-model="courseId"
          label="Select Course"
          placeholder="-- Select Course --"
          :options="courseOptions"
          :disabled="loading"
          :error="errors.course"
        />
      </div>
      <AlertMessage :message="serverError" />
      <div class="form-actions">
        <button type="submit" class="btn btn-primary" :disabled="saving || loading">
          {{ saving ? 'Enrolling…' : 'Enroll Student' }}
        </button>
      </div>
    </form>
  </BaseCard>
</template>
