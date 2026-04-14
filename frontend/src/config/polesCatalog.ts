/**
 * Référentiel national des pôles métiers CMC (contenu éditorial du site public).
 * Les URLs sont /poles/:slug — indépendantes des codes pôle en base (offre locale).
 */
export const POLE_CATALOG_SLUGS = ['industrie', 'agriculture', 'digital', 'tourisme', 'gestion', 'services'] as const

export type PoleCatalogSlug = (typeof POLE_CATALOG_SLUGS)[number]

export function isPoleCatalogSlug(s: string | undefined): s is PoleCatalogSlug {
  return !!s && (POLE_CATALOG_SLUGS as readonly string[]).includes(s)
}

export const POLE_CATALOG: Record<PoleCatalogSlug, { image: string; i18nPrefix: string }> = {
  industrie: { image: '/images/poles/industrie.jpg', i18nPrefix: 'public.poles.list.industrie' },
  agriculture: { image: '/images/poles/agriculture.jpg', i18nPrefix: 'public.poles.list.agri' },
  digital: { image: '/images/poles/digital.jpg', i18nPrefix: 'public.poles.list.digital' },
  tourisme: { image: '/images/poles/tourisme.jpg', i18nPrefix: 'public.poles.list.tourisme' },
  gestion: { image: '/images/poles/gestion.jpg', i18nPrefix: 'public.poles.list.gestion' },
  services: { image: '/images/poles/services.jpg', i18nPrefix: 'public.poles.list.service' },
}
