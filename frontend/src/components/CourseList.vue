<script setup>
import { onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useCoursesStore } from '@/stores/courses'
import { useNotificationsStore } from '@/stores/notifications'
import BaseCard from './BaseCard.vue'
import DataTable from './DataTable.vue'
import AlertMessage from './AlertMessage.vue'

const courses = useCoursesStore()
const notify = useNotificationsStore()
const { sorted, loading, error } = storeToRefs(courses)
const deleting = ref(null)

const columns = [
  { key: 'courseId', label: 'Class ID' },
  { key: 'name', label: 'Class Name' },
]

const load = () => courses.fetchAll().catch(() => {}) // error is shown via store.error

onMounted(load)

async function onDelete(course) {
  if (!window.confirm(`Delete course ${course.courseId}? All enrollments in this course will also be removed.`)) return
  deleting.value = course.courseId
  try {
    const { message } = await courses.remove(course.courseId)
    notify.success(message)
  } catch (err) {
    notify.error(err.message)
  } finally {
    deleting.value = null
  }
}
</script>

<template>
  <BaseCard title="Courses List" :description="`${sorted.length} course${sorted.length === 1 ? '' : 's'}`">
    <template #actions>
      <button type="button" class="btn btn-secondary" :disabled="loading" @click="load">
        {{ loading ? 'Loading…' : 'List Courses' }}
      </button>
    </template>
    <AlertMessage :message="error" />
    <DataTable
      caption="All courses"
      :columns="columns"
      :rows="sorted"
      row-key="courseId"
      :loading="loading && !sorted.length"
      empty-text="No courses yet. Add one above."
    >
      <template #actions="{ row }">
        <button
          type="button"
          class="btn btn-danger btn-sm"
          :disabled="deleting === row.courseId"
          :aria-label="`Delete ${row.courseId}`"
          @click="onDelete(row)"
        >
          {{ deleting === row.courseId ? 'Deleting…' : 'Delete' }}
        </button>
      </template>
    </DataTable>
  </BaseCard>
</template>
