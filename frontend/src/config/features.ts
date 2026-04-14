export const features = {
  tickets: import.meta.env.VITE_FEATURE_TICKETS === 'true',
  analytics: import.meta.env.VITE_FEATURE_ANALYTICS === 'true',
  attestations: import.meta.env.VITE_FEATURE_ATTESTATIONS === 'true',
  learning: import.meta.env.VITE_FEATURE_LEARNING === 'true',
  /** Aligné sur FEATURE_REGISTRATION côté API (défaut activé si la variable est absente). */
  registration: import.meta.env.VITE_FEATURE_REGISTRATION !== 'false',
}
