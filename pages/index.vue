<template>
  <ShongyiHome v-if="isShongyi" />
  <BrandyHome v-else />
</template>

<script setup lang="ts">
const { isShongyi } = useSiteBrand()
</script>
