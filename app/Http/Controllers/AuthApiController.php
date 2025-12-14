<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class AuthApiController extends Controller
{
    // Contoh user hardcoded (HANYA untuk demo!)
    private array $users = [
        [
            'email' => 'owner@example.com',
            'password' => 'owner123', // plain text, hanya contoh
            'role' => 'owner',
            'name' => 'Owner Satu',
        ],
        [
            'email' => 'kasir@example.com',
            'password' => 'kasir123', // plain text, hanya contoh
            'role' => 'kasir',
            'name' => 'Kasir Satu',
        ],
    ];

    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        $email = $request->input('email');
        $password = $request->input('password');

        // cari di array user hardcoded
        $user = collect($this->users)->first(function ($u) use ($email, $password) {
            return $u['email'] === $email && $u['password'] === $password;
        });

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Email atau password salah',
            ], 401);
        }

        return response()->json([
            'success' => true,
            'user' => [
                'name'  => $user['name'],
                'email' => $user['email'],
                'role'  => $user['role'],
            ],
        ]);
    }

    public function logout()
    {
        // Versi simple, belum pakai token
        return response()->json([
            'success' => true,
        ]);
    }
}
