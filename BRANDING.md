# Branding officiel CMC (réseau national)

## Emplacements clés
- **Logo (fichier unique à synchroniser)** : `frontend/public/cmc-logo.svg` — URL publique **`/cmc-logo.svg`**. Copie alignée : `frontend/src/assets/cmc-logo.svg` (import React / secours si `/cmc-logo.svg` échoue).
- Variante importée dans l’app: `frontend/src/assets/cmc-logo.svg`
- Nom / organisation / tagline: `frontend/src/config/brand.ts` (`organisationName`, `tagline`)

Les coordonnées affichées (e-mail, téléphone) sont pilotées par `frontend/src/config/brand.ts` et par les blocs publics en base : **à adapter** avant toute mise en production.

## Remplacer le logo
1. Remplacez `frontend/public/cmc-logo.svg` (ou ajoutez `cmc-logo.png` / `cmc-logo.jpg`) par le fichier officiel du réseau ou d’un centre.
2. Ajustez `brand.logoPath` (ex. `/cmc-logo.svg` ou `/cmc-logo.png`) et les balises `<link rel="icon">` dans `frontend/index.html` si le format change.
3. Redémarrez le frontend (`docker compose up -d --build` ou `npm run dev`).

## Couleurs officielles
Les couleurs sont centralisées dans `frontend/src/config/brand.ts` et réutilisées dans les composants.

## Titres & métadonnées
Le `<title>` et le favicon sont définis dans `frontend/index.html`.

