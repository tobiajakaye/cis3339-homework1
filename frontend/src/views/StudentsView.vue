<script setup>
import PageHeader from '@/components/PageHeader.vue'
import StudentSearch from '@/components/StudentSearch.vue'
import StudentForm from '@/components/StudentForm.vue'
import StudentResults from '@/components/StudentResults.vue'
</script>

<template>
  <PageHeader title="Students" subtitle="Search, add and remove student records." />
  <div class="grid grid--2">
    <StudentSearch />
    <StudentForm />
  </div>
  <StudentResults />
</template>
