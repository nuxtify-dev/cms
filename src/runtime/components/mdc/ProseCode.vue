<template>
  <code class="prose-code"><slot /></code>
</template>

<style scoped>
.prose-code {
  background-color: #fafafa;
  border: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 4px;
  font-size: 0.875em;
  padding: 0.125em 0.375em;
  overflow-wrap: break-word;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}
</style>
