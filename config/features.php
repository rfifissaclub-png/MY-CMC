<?php

return [
    'tickets' => (bool) env('FEATURE_TICKETS', false),
    'analytics' => (bool) env('FEATURE_ANALYTICS', false),
    'attestations' => (bool) env('FEATURE_ATTESTATIONS', false),
    'sso' => (bool) env('FEATURE_SSO', false),
    'learning' => (bool) env('FEATURE_LEARNING', true),
    /** Inscription publique (POST /api/v1/auth/register). */
    'registration' => (bool) env('FEATURE_REGISTRATION', true),
    /** Si true : compte créé en statut inactive, pas de session ni token (validation admin requise). */
    'registration_requires_approval' => (bool) env('REGISTRATION_REQUIRES_APPROVAL', false),
    /** Rôle Spatie attribué à l’inscription (ex. Stagiaire). */
    'registration_default_role' => env('REGISTRATION_DEFAULT_ROLE', 'Stagiaire'),
];
