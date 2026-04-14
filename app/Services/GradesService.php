<?php

namespace App\Services;

use App\Models\Assessment;
use App\Models\Grade;
use App\Models\GradePV;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Barryvdh\DomPDF\Facade\Pdf;

class GradesService
{
    public function createAssessment(array $data, $user): Assessment
    {
        $data['status'] = 'draft';
        $data['created_by'] = $user->id;
        return Assessment::create($data);
    }

    public function updateAssessment(Assessment $assessment, array $data): Assessment
    {
        if ($assessment->locked_at) {
            throw new \RuntimeException('Assessment locked');
        }
        $assessment->update($data);
        return $assessment;
    }

    public function validateAssessment(Assessment $assessment, $user): Assessment
    {
        $assessment->update(['status' => 'validated', 'validated_by' => $user->id, 'validated_at' => now()]);
        return $assessment;
    }

    public function publishAssessment(Assessment $assessment, $user): Assessment
    {
        $assessment->update(['status' => 'published']);
        return $assessment;
    }

    public function bulkStore(array $data, $user)
    {
        return DB::transaction(function () use ($data) {
            $grades = [];
            foreach ($data['grades'] as $g) {
                $grades[] = Grade::updateOrCreate(
                    ['assessment_id' => $data['assessment_id'], 'student_id' => $g['student_id']],
                    ['score' => $g['score'], 'status' => 'draft']
                );
            }
            return $grades;
        });
    }

    public function updateGrade(Grade $grade, array $data): Grade
    {
        if ($grade->locked_at) {
            throw new \RuntimeException('Grade locked');
        }
        $grade->update($data);
        return $grade;
    }

    public function validateGrade(Grade $grade, $user): Grade
    {
        $grade->update(['status' => 'validated', 'validated_by' => $user->id, 'validated_at' => now()]);
        return $grade;
    }

    public function publishGrade(Grade $grade, $user): Grade
    {
        $grade->update(['status' => 'published']);
        return $grade;
    }

    public function generatePV(array $data, $user): GradePV
    {
        $grades = Grade::whereHas('assessment', function ($q) use ($data) {
            $q->where('module_id', $data['module_id'])
              ->where('group_id', $data['group_id'])
              ->where('semester_id', $data['semester_id']);
        })->get();

        $pdf = Pdf::loadView('pvs.grade_pv', ['grades' => $grades]);
        $path = 'pvs/pv_' . time() . '.pdf';
        Storage::put($path, $pdf->output());

        $nextId = ((int) (GradePV::max('id') ?? 0)) + 1;
        $pvNumber = 'CMC-PV-' . now()->format('Y') . '-' . str_pad((string) $nextId, 6, '0', STR_PAD_LEFT);

        return GradePV::create([
            'module_id' => $data['module_id'],
            'group_id' => $data['group_id'],
            'semester_id' => $data['semester_id'],
            'pv_number' => $pvNumber,
            'file_path' => $path,
            'status' => 'generated',
            'signature_label' => 'Pending signature',
            'generated_by' => $user->id,
            'generated_at' => now(),
        ]);
    }
}
