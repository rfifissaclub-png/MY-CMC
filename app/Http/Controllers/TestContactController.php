<?php

namespace App\Http\Controllers;

use App\Models\ContactMessage;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class TestContactController extends Controller
{
    use ApiResponse;

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'message' => 'required|string|max:1000',
        ]);

        ContactMessage::create([
            'name' => $request->name,
            'email' => $request->email,
            'message' => $request->message,
            'ip' => $request->ip(),
        ]);

        return $this->success(null, 'Message sent successfully', 201);
    }
}