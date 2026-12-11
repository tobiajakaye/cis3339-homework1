<script setup>
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useCoursesStore } from '@/stores/courses'
import { useEnrollmentsStore } from '@/stores/enrollments'
import BaseCard from './BaseCard.vue'
import SelectField from './SelectField.vue'
import DataTable from './DataTable.vue'
import AlertMessage from './AlertMessage.vue'

defineProps({
  loading: { type: Boolean, default: false },
})

const courses = useCoursesStore()
const enrollments = useEnrollmentsStore()
const { sorted: courseList } = storeToRefs(courses)
const { roster, rosterCourse, loadingRoster } = storeToRefs(enrollments)

const courseId = ref('')
const fieldError = ref('')
const error = ref('')

const courseOptions = computed(() =>
  courseList.value.map((c) => ({ value: c.courseId, label: `${c.name} (${c.courseId})` }))
)
const columns = [
  { key: 'name', label: 'Name' },
  { key: 'studentId', label: 'ID' },
  { key: 'phone', label: 'Phone' },
  { key: 'zip', label: 'Zip' },
]
const emptyText = computed(() =>
  rosterCourse.value
    ? `No students are enrolled in ${rosterCourse.value.courseId} yet.`
    : 'Select a course and choose "List Students".'
)
const summary = computed(() =>
  rosterCourse.value
    ? `${rosterCourse.value.name} (${rosterCourse.value.courseId}) — ${roster.value.length} enrolled`
    : ''
)

async function onSubmit() {
  error.value = ''
  fieldError.value = courseId.value ? '' : 'Select a course.'
  if (fieldError.value) return
  try {
    await enrollments.fetchRoster(courseId.value)
  } catch (err) {
    error.value = err.message
  }
}
</script>

<template>
  <BaseCard title="Students in Course" :description="summary">
    <form class="form form--inline" novalidate @submit.prevent="onSubmit">
      <SelectField
        id="roster-course"
        v-model="courseId"
        label="Select Course"
        placeholder="-- Select Course --"
        :options="courseOptions"
        :disabled="loading"
        :error="fieldError"
      />
      <button type="submit" class="btn btn-primary" :disabled="loadingRoster || loading">
        {{ loadingRoster ? 'Loading…' : 'List Students' }}
      </button>
    </form>
    <AlertMessage :message="error" />
    <DataTable
      caption="Students enrolled in the selected course"
      :columns="columns"
      :rows="roster"
      row-key="studentId"
      :loading="loadingRoster"
      :empty-text="emptyText"
    />
  </BaseCard>
</template>
