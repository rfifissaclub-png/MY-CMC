<?php

namespace App\Http\Controllers;

use App\Services\SecurityMonitor;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class SecurityController extends Controller
{
    use ApiResponse;

    public function __construct(private SecurityMonitor $securityMonitor)
    {
        $this->middleware('auth:sanctum');
        $this->authorizeResource(null, null, ['except' => ['report']]);
    }

    public function report(Request $request)
    {
        $this->authorize('viewSecurityReports', auth()->user());

        $report = $this->securityMonitor->getSecurityReport();

        return $this->success($report, 'Security report generated');
    }

    public function checkInjection(Request $request)
    {
        $request->validate([
            'input' => 'required|string|max:1000',
        ]);

        $isInjection = $this->securityMonitor->checkForInjection($request->input);

        return $this->success([
            'is_injection' => $isInjection,
            'input' => $request->input,
        ]);
    }

    public function validateFile(Request $request)
    {
        $request->validate([
            'filename' => 'required|string|max:255',
            'mime_type' => 'required|string|max:100',
        ]);

        $isValid = $this->securityMonitor->validateFileUpload(
            $request->filename,
            $request->mime_type
        );

        return $this->success([
            'is_valid' => $isValid,
            'filename' => $request->filename,
            'mime_type' => $request->mime_type,
        ]);
    }
}