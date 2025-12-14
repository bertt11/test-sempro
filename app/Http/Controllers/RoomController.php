<?php

namespace App\Http\Controllers;

use App\Services\FirebaseService;
use Illuminate\Http\Request;

class RoomController extends Controller
{
    protected FirebaseService $firebase;

    public function __construct(FirebaseService $firebase)
    {
        $this->firebase = $firebase;
    }

    // GET /api/rooms  (kalau mau React lewat Laravel, bukan langsung Firebase)
    public function index()
    {
        $rooms = $this->firebase->get('rooms') ?? [];
        return response()->json($rooms);
    }

    // POST /api/rooms/{id}/toggle
    public function toggle($id)
    {
        $rooms = $this->firebase->get('rooms') ?? [];
        $room  = $rooms[$id] ?? null;

        if (!$room) {
            // kalau belum ada, buat default empty
            $room = [
                'id' => $id,
                'status' => 'empty',
                'startedAt' => null,
            ];
        }

        $isOccupied = $room['status'] === 'occupied';

        $update = [
            'status'    => $isOccupied ? 'empty' : 'occupied',
            'startedAt' => $isOccupied ? null : round(microtime(true) * 1000),
        ];

        $this->firebase->update("rooms/{$id}", $update);

        return response()->json([
            'id' => $id,
            ...$update,
        ]);
    }
}
