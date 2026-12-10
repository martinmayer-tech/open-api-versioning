<?php

use App\Versions\V2\UserController;
use Illuminate\Support\Facades\Route;

// VersionServiceProvider loads this file under the api/v2 prefix.
Route::get('users/{id}', [UserController::class, 'show']);
