<?php

namespace App\Http\Controllers;

use App\Exports\SimpleReportExport;
use App\Exports\FiliereDetailExport;
use App\Services\ReportsService;
use App\Traits\ApiResponse;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Maatwebsite\Excel\Facades\Excel;

class ReportsController extends Controller
{
    use ApiResponse;

    public function __construct(private ReportsService $reports)
    {
    }

    public function dashboard(string $type)
    {
        $type = in_array($type, ['global', 'filiere', 'groupe', 'pole', 'year'], true) ? $type : 'global';
        $scopeId = request()->integer('scope_id') ?: null;
        $period = request()->get('period', 'monthly');
        $period = in_array($period, ['monthly', 'semester'], true) ? $period : 'monthly';
        $debug = request()->header('X-Debug-Reports') === '1' || request()->boolean('debug');

        return $this->success($this->reports->dashboard($type, $scopeId, $period, $debug));
    }

    public function export(Request $request)
    {
        $validated = $request->validate([
            'format' => 'required|in:pdf,excel',
            'report_type' => 'required|in:global,filiere,groupe,pole,year',
            'scope_id' => 'nullable|integer',
            'period' => 'nullable|in:monthly,semester',
        ]);

        $report = $this->reports->dashboard(
            $validated['report_type'],
            $validated['scope_id'] ?? null,
            $validated['period'] ?? 'monthly'
        );
        $rows = [
            ['Total Students', $report['total_students']],
            ['Attendance Rate', $report['attendance_rate'].'%'],
            ['Average Grade', $report['average_grade']],
            ['Pass Rate', $report['pass_rate'].'%'],
        ];

        $filename = 'report_'.now()->format('Ymd_His').'.'.($validated['format'] === 'excel' ? 'xlsx' : 'pdf');
        $path = 'reports/'.$filename;

        if ($validated['format'] === 'excel') {
            Excel::store(new SimpleReportExport($rows), $path, 'local');
        } else {
            $pdf = Pdf::loadView('reports.summary', ['report' => $report, 'rows' => $rows]);
            Storage::disk('local')->put($path, $pdf->output());
        }

        $url = URL::temporarySignedRoute('reports.download', now()->addMinutes(10), [
            'filename' => $filename,
        ]);

        return $this->success(['url' => $url]);
    }

    public function exportFiliere(Request $request)
    {
        $validated = $request->validate([
            'format' => 'required|in:pdf,excel',
            'filiere_id' => 'required|integer|exists:filieres,id',
        ]);

        $rows = $this->reports->filiereDetail($validated['filiere_id']);
        $filename = 'filiere_report_'.now()->format('Ymd_His').'.'.($validated['format'] === 'excel' ? 'xlsx' : 'pdf');
        $path = 'reports/'.$filename;

        if ($validated['format'] === 'excel') {
            $exportRows = array_map(fn ($row) => [
                $row['group'],
                $row['code'],
                $row['students'],
                $row['attendance_rate'].'%',
                $row['average_grade'],
            ], $rows);
            Excel::store(new FiliereDetailExport($exportRows), $path, 'local');
        } else {
            $pdf = Pdf::loadView('reports.filiere', ['rows' => $rows]);
            Storage::disk('local')->put($path, $pdf->output());
        }

        $url = URL::temporarySignedRoute('reports.download', now()->addMinutes(10), [
            'filename' => $filename,
        ]);

        return $this->success(['url' => $url]);
    }

    public function download(string $filename)
    {
        $path = 'reports/'.$filename;

        if (!Storage::disk('local')->exists($path)) {
            return $this->error('Report not found', 404);
        }

        return Storage::disk('local')->download($path);
    }
}
