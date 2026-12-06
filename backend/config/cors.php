<?php

return [
    'paths' => ['api/*', 'sanctum/csrf-cookie', 'storage/*'],

    'allowed_methods' => ['*'],

    'allowed_origins' => array_values(array_filter([
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        rtrim((string) env('FRONTEND_URL', ''), '/'),
    ])),

    'allowed_origins_patterns' => [
        '#^https://.*\.vercel\.app$#',
        '#^https://([a-z0-9-]+\.)?luacar\.sa$#',
    ],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 86400,

    'supports_credentials' => true,
];
