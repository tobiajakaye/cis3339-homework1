<script setup>
import { reactive, ref } from 'vue'
import { useCoursesStore } from '@/stores/courses'
import { useNotificationsStore } from '@/stores/notifications'
import { validate } from '@/utils/validators'
import BaseCard from './BaseCard.vue'
import FormField from './FormField.vue'
import AlertMessage from './AlertMessage.vue'

const courses = useCoursesStore()
const notify = useNotificationsStore()

const blank = () => ({ courseId: '', name: '' })
const form = reactive(blank())
const errors = ref({})
const serverError = ref('')
const saving = ref(false)

async function onSubmit() {
  serverError.value = ''
  errors.value = validate('course', form)
  if (Object.keys(errors.value).length) return

  saving.value = true
  try {
    const { course } = await courses.add({ ...form })
    notify.success(`Course ${course.courseId} added successfully.`)
    Object.assign(form, blank())
  } catch (err) {
    serverError.value = err.message
    if (err.status === 409) errors.value = { courseId: 'This class ID already exists.' }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <BaseCard title="Add a Course" description="Class IDs must be unique (e.g. CIS 3339).">
    <form class="form" novalidate @submit.prevent="onSubmit">
      <div class="form-grid form-grid--2">
        <FormField id="course-id" v-model="form.courseId" label="Class ID" placeholder="CIS 3339" :error="errors.courseId" />
        <FormField
          id="course-name"
          v-model="form.name"
          label="Class Name"
          placeholder="Enterprise Applications Development"
          :error="errors.name"
        />
      </div>
      <AlertMessage :message="serverError" />
      <div class="form-actions">
        <button type="submit" class="btn btn-primary" :disabled="saving">
          {{ saving ? 'Adding…' : 'Add Course' }}
        </button>
      </div>
    </form>
  </BaseCard>
</template>
