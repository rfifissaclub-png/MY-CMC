type Media = {
  optimized_url?: string | null
  original_url?: string | null
  title?: string | null
}

export function MediaImage({
  media,
  alt,
  className,
  fallback,
  placeholderSrc,
  loading = 'lazy',
}: {
  media?: Media | null
  alt?: string
  className?: string
  fallback?: React.ReactNode
  /** Affichée lorsqu’aucun média API n’est disponible (ex. hero accueil). */
  placeholderSrc?: string
  loading?: 'lazy' | 'eager'
}) {
  const src = media?.optimized_url || media?.original_url
  if (!src) {
    if (placeholderSrc) {
      return (
        <img
          src={placeholderSrc}
          alt={alt || media?.title || ''}
          className={className}
          loading={loading}
          decoding="async"
        />
      )
    }
    return (
      fallback ?? (
        <div className={`flex h-full w-full items-center justify-center bg-slate-100 text-xs text-slate-500 dark:bg-slate-800 ${className || ''}`}>
          Aucune image
        </div>
      )
    )
  }

  return (
    <img
      src={src}
      alt={alt || media?.title || 'CMC'}
      className={className}
      loading={loading}
      decoding="async"
    />
  )
}
