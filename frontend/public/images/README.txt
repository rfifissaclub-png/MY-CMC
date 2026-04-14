Assets images statiques (servis depuis /images/...)

og-banner.svg
  Bannière 1200×630 pour Open Graph / Twitter (meta dans index.html).
  En production, préférer une URL absolue https://votredomaine/images/og-banner.svg dans les meta.

hero/home-hero-default.jpg
  Image par défaut du bloc média sur la page d’accueil si l’API ne renvoie pas de photo « homepage ».
  Remplacer par une photo institutionnelle du réseau si besoin.

poles/*.jpg
  Visuels des fiches pôles (catalogue public). Voir poles/README.txt.

Référence code : frontend/src/config/brand.ts (ogImagePath, defaultHeroImagePath, logoPath).
