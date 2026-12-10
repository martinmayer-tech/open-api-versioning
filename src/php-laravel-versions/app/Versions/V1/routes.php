<?php

use App\Versions\V1\UserController;
use Illuminate\Support\Facades\Route;

// VersionServiceProvider loads this file under the api/v1 prefix.
Route::get('users/{id}', [UserController::class, 'show']);
