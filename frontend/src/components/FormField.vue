<script setup>
import { computed } from 'vue'

const model = defineModel({ type: String, default: '' })
const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  type: { type: String, default: 'text' },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  inputmode: { type: String, default: undefined },
  autocomplete: { type: String, default: 'off' },
  required: { type: Boolean, default: true },
})

const describedBy = computed(
  () => [props.hint && `${props.id}-hint`, props.error && `${props.id}-error`].filter(Boolean).join(' ') || undefined
)
</script>

<template>
  <div class="field" :class="{ 'field--invalid': error }">
    <label :for="id">
      {{ label }}<span v-if="required" class="req" aria-hidden="true"> *</span>
    </label>
    <input
      :id="id"
      v-model="model"
      :type="type"
      :placeholder="placeholder"
      :inputmode="inputmode"
      :autocomplete="autocomplete"
      :required="required"
      :aria-invalid="error ? 'true' : 'false'"
      :aria-describedby="describedBy"
    />
    <small v-if="hint && !error" :id="`${id}-hint`" class="field-hint">{{ hint }}</small>
    <small v-if="error" :id="`${id}-error`" class="field-error">{{ error }}</small>
  </div>
</template>
