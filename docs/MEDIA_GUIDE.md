# Media Guide (MyCMC)

This project uses a local media library stored in `storage/app/media`. Public pages never hotlink external images.

## Import local images

1) Place approved images in a local folder, for example:
   - `storage/app/media_import`
2) Run the import command:

```bash
php artisan media:import --source=local --path=storage/app/media_import --album=homepage --tags=campus --public=1
```

## Public access

- Public pages consume:
  - `GET /api/v1/public/media`
  - `GET /api/v1/public/media/albums`
- Files are served from local storage via:
  - `/api/v1/public/media/{media}`
  - `/api/v1/public/media/{media}/optimized`

## Notes

- Optimized WEBP is generated if the GD extension supports it.
- If you plan to use external sources (Unsplash/Pexels), enable a dedicated import pipeline and keep attribution metadata in `media.source`, `media.author`, `media.license`, and `media.attribution`.
