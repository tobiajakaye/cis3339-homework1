<script setup>
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useStudentsStore } from '@/stores/students'
import { useNotificationsStore } from '@/stores/notifications'
import BaseCard from './BaseCard.vue'
import DataTable from './DataTable.vue'

const students = useStudentsStore()
const notify = useNotificationsStore()
const { results, lastQuery, searching } = storeToRefs(students)
const deleting = ref(null)

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'studentId', label: 'ID' },
  { key: 'phone', label: 'Phone' },
  { key: 'zip', label: 'Zip' },
]

const emptyText = computed(() => {
  if (lastQuery.value === null) return 'Search for a student to see results here.'
  if (lastQuery.value === '') return 'No students yet. Add one above.'
  return `Cannot find a student matching "${lastQuery.value}".`
})

const summary = computed(() =>
  lastQuery.value === null ? '' : `${results.value.length} student${results.value.length === 1 ? '' : 's'} found`
)

async function onDelete(student) {
  if (!window.confirm(`Delete student ${student.name} (${student.studentId})? Their enrollments will also be removed.`)) return
  deleting.value = student.studentId
  try {
    const { message } = await students.remove(student.studentId)
    notify.success(message)
  } catch (err) {
    notify.error(err.message)
  } finally {
    deleting.value = null
  }
}
</script>

<template>
  <BaseCard title="Result" :description="summary">
    <DataTable
      caption="Student search results"
      :columns="columns"
      :rows="results"
      row-key="studentId"
      :loading="searching"
      :empty-text="emptyText"
    >
      <template #actions="{ row }">
        <button
          type="button"
          class="btn btn-danger btn-sm"
          :disabled="deleting === row.studentId"
          :aria-label="`Delete ${row.name}`"
          @click="onDelete(row)"
        >
          {{ deleting === row.studentId ? 'Deleting…' : 'Delete' }}
        </button>
      </template>
    </DataTable>
  </BaseCard>
</template>
