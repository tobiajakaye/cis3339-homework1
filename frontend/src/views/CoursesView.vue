<script setup>
import PageHeader from '@/components/PageHeader.vue'
import CourseForm from '@/components/CourseForm.vue'
import CourseList from '@/components/CourseList.vue'
</script>

<template>
  <PageHeader title="Courses" subtitle="Add courses and manage the course catalog." />
  <CourseForm />
  <CourseList />
</template>
