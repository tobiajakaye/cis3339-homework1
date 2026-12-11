<script setup>
import { reactive, ref } from 'vue'
import { useStudentsStore } from '@/stores/students'
import { useNotificationsStore } from '@/stores/notifications'
import { validate } from '@/utils/validators'
import BaseCard from './BaseCard.vue'
import FormField from './FormField.vue'
import AlertMessage from './AlertMessage.vue'

const students = useStudentsStore()
const notify = useNotificationsStore()

const blank = () => ({ name: '', studentId: '', phone: '', zip: '' })
const form = reactive(blank())
const errors = ref({})
const serverError = ref('')
const saving = ref(false)

async function onSubmit() {
  serverError.value = ''
  errors.value = validate('student', form)
  if (Object.keys(errors.value).length) return

  saving.value = true
  try {
    const { student } = await students.add({ ...form })
    notify.success(`Student ${student.name} (${student.studentId}) added successfully.`)
    Object.assign(form, blank())
  } catch (err) {
    serverError.value = err.message
    if (err.status === 409) errors.value = { studentId: 'This student ID is already taken.' }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <BaseCard title="Add a Student" description="All fields are required. Student IDs must be unique.">
    <form class="form" novalidate @submit.prevent="onSubmit">
      <div class="form-grid">
        <FormField id="add-name" v-model="form.name" label="Name" autocomplete="name" :error="errors.name" />
        <FormField
          id="add-id"
          v-model="form.studentId"
          label="ID"
          inputmode="numeric"
          placeholder="1001"
          :error="errors.studentId"
        />
        <FormField
          id="add-phone"
          v-model="form.phone"
          label="Phone"
          type="tel"
          autocomplete="tel"
          placeholder="555-1234"
          :error="errors.phone"
        />
        <FormField
          id="add-zip"
          v-model="form.zip"
          label="Zip"
          inputmode="numeric"
          autocomplete="postal-code"
          placeholder="77001"
          :error="errors.zip"
        />
      </div>
      <AlertMessage :message="serverError" />
      <div class="form-actions">
        <button type="submit" class="btn btn-primary" :disabled="saving">
          {{ saving ? 'Adding…' : 'Add Student' }}
        </button>
      </div>
    </form>
  </BaseCard>
</template>
