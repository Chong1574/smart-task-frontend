import { computed } from 'vue';

export function useSiteBrand() {
  const reqUrl = useRequestURL();
  const route = useRoute();

  const isShongyi = computed(() => {
    const host = (reqUrl.hostname || '').toLowerCase();
    if (host === 'shongyi.com' || host === 'www.shongyi.com') return true;
    if (host === 'elrincondebrandy.com' || host === 'www.elrincondebrandy.com') return false;
    // Allow previewing ShongYi brand on localhost or *.pages.dev via ?brand=shongyi
    return route.query.brand === 'shongyi';
  });

  const isBrandy = computed(() => !isShongyi.value);
  const siteUrl = computed(() => (isShongyi.value ? 'https://shongyi.com' : 'https://elrincondebrandy.com'));
  const brandName = computed(() => (isShongyi.value ? 'ShongYi' : 'El Rincón de Brandy'));

  return { isShongyi, isBrandy, siteUrl, brandName };
}
