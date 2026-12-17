<template>
  <div class="py-6 md:py-12">
    <div class="container max-w-6xl px-4 space-y-6">
      <!-- Breadcrumbs -->
      <nav aria-label="Ruta de navegación" class="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <NuxtLink to="/" class="hover:text-primary transition-colors">Inicio</NuxtLink>
        <span>/</span>
        <NuxtLink to="/bazar" class="hover:text-primary transition-colors">El Bazar</NuxtLink>
        <template v-if="product?.category">
          <span>/</span>
          <NuxtLink
            :to="{ path: '/bazar', query: { cat: categoryIdFromLabel(product.category) } }"
            class="hover:text-primary transition-colors"
          >
            {{ product.category }}
          </NuxtLink>
        </template>
        <span>/</span>
        <span class="text-foreground font-medium truncate max-w-[260px] sm:max-w-md">{{ product?.title }}</span>
      </nav>

      <BazarProductDetail
        v-if="product"
        :product="product"
        mode="page"
        @select-tag="handleSelectTag"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import BazarProductDetail from '~/components/BazarProductDetail.vue';
import { API_URL as apiBase } from '~/utils/apiUrl';
import { imgProxy } from '~/utils/imgProxy';
import { cleanProductDescription } from '~/utils/formatDescription';

const route = useRoute();
const router = useRouter();
const slugParam = String(route.params.slug || '').trim();

const { data: product, error } = await useAsyncData(`bazar-product-${slugParam}`, async () => {
  try {
    return await $fetch<any>(`${apiBase}/products/${encodeURIComponent(slugParam)}`, { timeout: 8000 });
  } catch {
    return null;
  }
});

if (!product.value || error.value) {
  throw createError({ statusCode: 404, statusMessage: 'Producto no encontrado' });
}

// Si alguien entró por /bazar/<id numérico> en vez de /bazar/<slug>, redirigir 301 al slug canónico
if (product.value.slug && slugParam !== product.value.slug) {
  await navigateTo(`/bazar/${product.value.slug}`, { redirectCode: 301 });
}

const canonicalUrl = computed(() => `https://elrincondebrandy.com/bazar/${product.value?.slug || slugParam}`);

const CATEGORY_MAP: Record<string, string> = {
  'Decoración e Iluminación': 'decoracion',
  'Hogar y Organización': 'hogar',
  'Escritorio y Oficina': 'escritorio',
  'Juguetes y Fidgets': 'juguetes',
  'Tecnología y Gadgets': 'tecnologia',
  'Accesorios y EDC': 'accesorios',
  'Herramientas y DIY': 'herramientas',
};

function categoryIdFromLabel(label: string): string {
  return CATEGORY_MAP[label] || 'todos';
}

function handleSelectTag(tag: string) {
  router.push({ path: '/bazar', query: { tag } });
}

const cleanDesc = computed(() => {
  const raw = cleanProductDescription(product.value?.description || '');
  return (raw || product.value?.title || '').slice(0, 180);
});

const seoImage = computed(() => {
  const rawImg = product.value?.imageUrl || product.value?.images?.[0] || '';
  return rawImg
    ? imgProxy(rawImg, { width: 1200, format: 'jpeg', quality: 85 })
    : 'https://elrincondebrandy.com/og-cover.jpg';
});

const effectivePrice = computed(() => {
  const p = product.value;
  return Number(p?.priceFrom || p?.price || p?.variants?.[0]?.price || 145);
});

useSeoMeta({
  title: () => `${product.value?.title} — El Bazar | El Rincón de Brandy`,
  description: cleanDesc,
  ogTitle: () => `${product.value?.title} — El Bazar`,
  ogDescription: cleanDesc,
  ogImage: seoImage,
  ogImageSecureUrl: seoImage,
  ogImageType: 'image/jpeg',
  ogImageWidth: 1200,
  ogImageHeight: 800,
  ogType: 'website',
  ogUrl: canonicalUrl,
  twitterCard: 'summary_large_image',
  twitterTitle: () => `${product.value?.title} — El Bazar`,
  twitterDescription: cleanDesc,
  twitterImage: seoImage,
});

const jsonLd = computed(() => {
  const p = product.value;
  if (!p) return [];
  const productSchema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.title,
    image: [seoImage.value],
    description: cleanDesc.value,
    sku: `PROD-${p.id}`,
    brand: {
      '@type': 'Brand',
      name: 'El Rincón de Brandy',
    },
    offers: {
      '@type': 'Offer',
      url: canonicalUrl.value,
      priceCurrency: 'MXN',
      price: effectivePrice.value,
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: 'El Rincón de Brandy',
        url: 'https://elrincondebrandy.com',
      },
    },
  };
  if (Number(p.reviewCount) > 0 && Number(p.averageRating) > 0) {
    productSchema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(p.averageRating).toFixed(1),
      reviewCount: Number(p.reviewCount),
    };
  }
  return [
    productSchema,
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://elrincondebrandy.com' },
        { '@type': 'ListItem', position: 2, name: 'El Bazar', item: 'https://elrincondebrandy.com/bazar' },
        { '@type': 'ListItem', position: 3, name: p.title, item: canonicalUrl.value },
      ],
    },
  ];
});

useHead({
  link: [{ rel: 'canonical', href: canonicalUrl }],
  script: [{
    type: 'application/ld+json',
    innerHTML: computed(() => JSON.stringify(jsonLd.value)),
  }],
});
</script>
