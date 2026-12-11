<script setup>
import { RouterLink } from 'vue-router'

const links = [
  { to: '/', label: 'Students' },
  { to: '/courses', label: 'Courses' },
  { to: '/enrollments', label: 'Enrollments' },
]
</script>

<template>
  <header class="site-header">
    <div class="container header-inner">
      <RouterLink to="/" class="brand">
        <img src="/favicon.svg" alt="" width="28" height="28" />
        <span>Student Management</span>
      </RouterLink>
      <nav aria-label="Main navigation">
        <ul class="nav-list">
          <li v-for="link in links" :key="link.to">
            <RouterLink :to="link.to" class="nav-link" exact-active-class="is-active">{{ link.label }}</RouterLink>
          </li>
        </ul>
      </nav>
    </div>
  </header>
</template>
