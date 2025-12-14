<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class DoorController extends Controller
{
    public function open()
    {
        Cache::put('door_status', 'open');
        return response()->json(['status' => 'open']);
    }

    public function close()
    {
        Cache::put('door_status', 'close');
        return response()->json(['status' => 'close']);
    }

    public function status()
    {
        return Cache::get('door_status', 'close');
    }
}
