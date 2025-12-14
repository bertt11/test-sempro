<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\RoomController;
use Illuminate\Http\Request;
use App\Http\Controllers\AuthApiController;
use App\Http\Controllers\DoorController;

Route::post('/login', [AuthApiController::class, 'login']);
Route::post('/logout', [AuthApiController::class, 'logout']);

Route::get('/rooms', [RoomController::class, 'index']);
Route::post('/rooms/{id}/toggle', [RoomController::class, 'toggle']);


Route::get('/door', [DoorController::class, 'status']);
Route::post('/door/open', [DoorController::class, 'open']);
Route::post('/door/close', [DoorController::class, 'close']);

