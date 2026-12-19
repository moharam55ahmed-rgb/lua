<?php

return [
    'paths' => ['api/*', 'sanctum/csrf-cookie', 'storage/*'],

    'allowed_methods' => ['*'],

    'allowed_origins' => array_values(array_unique(array_filter(array_merge(
        [
            'http://localhost:3000',
            'http://127.0.0.1:3000',
            rtrim((string) env('FRONTEND_URL', ''), '/'),
        ],
        array_map(
            fn (string $origin) => rtrim(trim($origin), '/'),
            explode(',', (string) env('CORS_ALLOWED_ORIGINS', ''))
        )
    )))),

    'allowed_origins_patterns' => [
        '#^https://.*\.vercel\.app$#',
        '#^https://([a-z0-9-]+\.)?luacar\.sa$#',
        '#^https://([a-z0-9-]+\.)?lua\.sa$#',
        '#^https://([a-z0-9-]+\.)?qeemawebtest\.site$#',
    ],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 86400,

    'supports_credentials' => true,
];
