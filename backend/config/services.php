<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'respond_io' => [
        'token' => env('RESPOND_IO_TOKEN'),
        'channel_id' => (int) env('RESPOND_IO_CHANNEL_ID', 573190),
        'template_name' => env('RESPOND_IO_TEMPLATE_NAME', 'lua_booking_confirmed_ar'),
        'language_code' => env('RESPOND_IO_LANGUAGE_CODE', 'ar'),
        'base_url' => rtrim((string) env('RESPOND_IO_BASE_URL', 'https://api.respond.io/v2'), '/'),
        'new_contact_delay' => (int) env('RESPOND_IO_NEW_CONTACT_DELAY', 10),
    ],

    'ga4' => [
        'measurement_id' => env('GA4_MEASUREMENT_ID'),
        'api_secret' => env('GA4_API_SECRET'),
    ],

    'moyasar' => [
        'webhook_secret' => env('MOYASAR_WEBHOOK_SECRET'),
    ],

];
