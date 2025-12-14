<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class FirebaseService
{
    protected string $baseUrl;
    protected string $apiKey;

    public function __construct()
    {
        $this->baseUrl = rtrim(config('services.firebase.db_url'), '/');
        $this->apiKey = config('services.firebase.api_key');
    }

    protected function buildUrl(string $path): string
    {
        $path = ltrim($path, '/');
        return "{$this->baseUrl}/{$path}.json?auth={$this->apiKey}";
    }

    public function get(string $path)
    {
        $response = Http::get($this->buildUrl($path));
        return $response->json();
    }

    public function set(string $path, array $data)
    {
        $response = Http::put($this->buildUrl($path), $data);
        return $response->json();
    }

    public function push(string $path, array $data)
    {
        $response = Http::post($this->buildUrl($path), $data);
        return $response->json();
    }

    public function update(string $path, array $data)
    {
        $response = Http::patch($this->buildUrl($path), $data);
        return $response->json();
    }

    public function delete(string $path)
    {
        $response = Http::delete($this->buildUrl($path));
        return $response->json();
    }
}
