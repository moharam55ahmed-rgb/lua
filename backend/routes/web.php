<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => redirect('/admin'));

Route::get('/admin', fn () => view('admin'));
Route::get('/admin/{any}', fn () => view('admin'))->where('any', '.*');
