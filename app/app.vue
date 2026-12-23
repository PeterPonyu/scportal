<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
const route = useRoute()
const runtimeConfig = useRuntimeConfig()
const siteUrl = runtimeConfig.public.siteUrl.replace(/\/+$/, '')
const release = String(runtimeConfig.public.release ?? 'local')

useHead(() => {
  const path = route.path.replace(/^\/+|\/+$/g, '')
  const address = path ? `${siteUrl}/${path}/` : `${siteUrl}/`
  return {
    link: [{ rel: 'canonical', href: address }],
    meta: [
      { property: 'og:site_name', content: 'SCPortal' },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: address },
      { property: 'og:image', content: `${siteUrl}/og.png` },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'scportal-release', content: release }
    ]
  }
})
</script>
