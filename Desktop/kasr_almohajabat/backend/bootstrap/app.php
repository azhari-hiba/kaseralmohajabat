<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // حيدي السطر اللي كان كيعطيك Error وخليها خاوية بحال هكا
        // Laravel 11 كيتكلف بالـ CORS راسو
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();