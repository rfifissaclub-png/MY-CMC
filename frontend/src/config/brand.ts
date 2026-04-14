/**
 * Identité institutionnelle — réseau national des centres CMC (OFPPT).
 * Les URLs `support` / `social` sont des placeholders : les surcharger en déploiement (env / build).
 *
 * **Couleurs UI** : les teintes ci-dessous sont la référence produit ; le système sémantique
 * (texte secondaire, bordures, header public, hero, ombres) vit dans `src/index.css` (`:root` / `.dark`)
 * pour le contraste et l’accessibilité. Modifier les deux reste cohérent si les hex de marque changent.
 */
export const brand = {
  /** Nom court affiché dans l’UI (header, favicon alt). */
  shortName: 'MyCMC',
  /** Dénomination complète produit + rattachement. */
  name: 'MyCMC — plateforme du réseau CMC',
  /** Entité porteuse (ligne institutionnelle). */
  organisationName: 'Réseau des centres CMC – OFPPT',
  /** Sous-titre produit (optionnel, footers / meta). */
  productLine: 'My Way',
  tagline: 'Formation professionnelle, excellence et employabilité sur tout le territoire',
  /**
   * Logo institutionnel — sources multiples pour optimisation :
   * - Primaire: `/cmc-logo.svg` (public — favicon, OG image, headers)
   * - Fallback bundlé: `src/assets/cmc-logo-optimized.svg` (si le serveur n'a pas le fichier)
   * - Charge rapide + CDN-ready + responsive
   */
  logoPath: '/cmc-logo.svg',
  logoPathFallback: '/cmc-logo-optimized.svg',
  /** Bannière sociale (voir `public/images/og-banner.svg`). En prod : URL absolue recommandée pour og:image. */
  ogImagePath: '/images/og-banner.svg',
  /** Photo d’accueil si l’API média « homepage » ne renvoie rien. */
  defaultHeroImagePath: '/images/hero/home-hero-default.jpg',
  colors: {
    primary: '#0b4fd6',
    primaryLight: '#e8f1ff',
    primaryDark: '#073899',
    secondaryDark: '#0a1528',
    secondaryGray: '#64748b',
    secondaryDanger: '#dc2626',
    white: '#ffffff',
  },
  support: {
    email: 'support.cmc@ofppt.ma',
    phone: '+212 (0) 537 XX XX XX',
  },
  mywayUrl: 'https://myway.ofppt.ma',
  social: {
    website: 'https://www.ofppt.ma',
    privacy: '/legal',
    terms: '/legal',
  },
}
