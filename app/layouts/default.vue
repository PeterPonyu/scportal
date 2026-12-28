<template>
  <div>
    <a class="f-skip" href="#main">Skip to the content</a>
    <SiteHeader />
    <main id="main" tabindex="-1">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
