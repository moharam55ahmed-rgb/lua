<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <meta name="theme-color" content="#321537">
    <title>لوحة تحكم لوا | LUA Admin Dashboard</title>
    <link rel="icon" type="image/webp" href="{{ asset('images/brand/logo-symbol.webp') }}">
    @php
        $cssPath = public_path('admin-app/admin.css');
        $jsPath = public_path('admin-app/admin.js');
        $cssVer = file_exists($cssPath) ? filemtime($cssPath) : time();
        $jsVer = file_exists($jsPath) ? filemtime($jsPath) : time();
    @endphp
    <link rel="stylesheet" href="{{ asset('admin-app/admin.css') }}?v={{ $cssVer }}">
</head>
<body>
    <div id="lua-admin-root"></div>
    <script>
        window.__LUA_API_URL__ = @json(url('/api/v1'));
        window.__LUA_FRONTEND_URL__ = @json(rtrim((string) env('FRONTEND_URL', 'https://lua.sa'), '/'));
    </script>
    <script type="module" src="{{ asset('admin-app/admin.js') }}?v={{ $jsVer }}"></script>
</body>
</html>
