<?php

namespace App\Http\Controllers;

use App\Services\DashboardService;
use App\Traits\ApiResponse;

class DashboardController extends Controller
{
    use ApiResponse;

    public function __construct(private DashboardService $dashboardService)
    {
    }

    public function admin()
    {
        abort_unless(request()->user()->hasRole('Admin'), 403);

        return $this->success($this->dashboardService->admin());
    }

    public function direction()
    {
        abort_unless(request()->user()->hasAnyRole(['Admin', 'Direction']), 403);

        return $this->success($this->dashboardService->direction());
    }

    public function chefPole()
    {
        abort_unless(request()->user()->hasAnyRole(['Admin', 'Direction', 'Chef de pole']), 403);

        return $this->success($this->dashboardService->chefPole());
    }

    public function formateur()
    {
        abort_unless(request()->user()->hasAnyRole(['Admin', 'Direction', 'Chef de pole', 'Formateur']), 403);

        return $this->success($this->dashboardService->formateur(request()->user()));
    }

    public function stagiaire()
    {
        abort_unless(request()->user()->hasAnyRole(['Admin', 'Stagiaire']), 403);

        return $this->success($this->dashboardService->stagiaire(request()->user()));
    }
}
