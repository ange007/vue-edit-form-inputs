<template>
  <div id="app">
    <div class="header">
      <h1>Vue Edit Form Inputs - Test Application</h1>
      <p>Demonstrating the new vue-edit-form-inputs library with Vue 2/3 compatibility</p>
    </div>
    <test-form />
  </div>
</template>

<script>
import TestForm from '../../src/components/TestForm.vue'

export default {
  name: 'App',
  components: {
    TestForm
  }
}
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  min-height: 100vh;
  background-color: #f8f9fa;
}

.header {
  background-color: #fff;
  padding: 2rem 1rem;
  text-align: center;
  border-bottom: 1px solid #dee2e6;
  margin-bottom: 2rem;
}

.header h1 {
  color: #495057;
  margin-bottom: 0.5rem;
  font-size: 2rem;
  font-weight: 600;
}

.header p {
  color: #6c757d;
  margin-bottom: 0;
  font-size: 1.1rem;
}
</style>
