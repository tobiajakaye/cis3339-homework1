<script setup>
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useStudentsStore } from '@/stores/students'
import BaseCard from './BaseCard.vue'
import FormField from './FormField.vue'
import AlertMessage from './AlertMessage.vue'

const students = useStudentsStore()
const { searching } = storeToRefs(students)

const query = ref('')
const fieldError = ref('')
const error = ref('')

async function run(term) {
  error.value = ''
  try {
    await students.search(term)
  } catch (err) {
    error.value = err.message
  }
}

function onSubmit() {
  fieldError.value = query.value.trim() ? '' : 'Enter a student name or ID to search.'
  if (!fieldError.value) run(query.value)
}

function showAll() {
  fieldError.value = ''
  query.value = ''
  run('')
}
</script>

<template>
  <BaseCard title="Search for a Student" description="Search by full or partial name, or by exact student ID.">
    <form class="form" novalidate @submit.prevent="onSubmit">
      <FormField
        id="search-name"
        v-model="query"
        label="Student Name"
        placeholder="e.g. John or 1001"
        :error="fieldError"
        autocomplete="off"
      />
      <div class="form-actions">
        <button type="submit" class="btn btn-primary" :disabled="searching">
          {{ searching ? 'Searching…' : 'Search' }}
        </button>
        <button type="button" class="btn btn-secondary" :disabled="searching" @click="showAll">Show all</button>
      </div>
      <AlertMessage :message="error" />
    </form>
  </BaseCard>
</template>
