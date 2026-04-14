<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\AttendanceRecord;
use App\Models\Filiere;
use App\Models\Grade;
use App\Models\Group;
use App\Models\Pole;
use App\Models\Semester;
use App\Models\Student;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;

class ReportsService
{
    public function dashboard(string $type = 'global', ?int $scopeId = null, string $period = 'monthly', bool $debug = false): array
    {
        $cacheKey = "reports:dashboard:{$type}:".((int) $scopeId).":{$period}";
        if ($debug) {
            return $this->buildDashboard($type, $scopeId, $period, true);
        }

        return Cache::tags(['reports', "reports:{$type}"])->remember($cacheKey, 3600, function () use ($type, $scopeId, $period) { // 1 hour
            return $this->buildDashboard($type, $scopeId, $period, false);
        });
    }

    private function buildDashboard(string $type, ?int $scopeId, string $period, bool $debug): array
    {
        $profile = [];
        $measure = function (string $label, callable $callback) use (&$profile) {
            $start = microtime(true);
            $result = $callback();
            $profile[$label] = round((microtime(true) - $start) * 1000, 2);
            return $result;
        };

        $studentIds = $measure('resolve_students', fn () => $this->resolveStudentIds($type, $scopeId));

        $studentsQuery = Student::query();
        if (!empty($studentIds)) {
            $studentsQuery->whereIn('id', $studentIds);
        }

        $totalStudents = $measure('count_students', fn () => $studentsQuery->count());

        $attendanceQuery = AttendanceRecord::query();
        if (!empty($studentIds)) {
            $attendanceQuery->whereIn('student_id', $studentIds);
        }

        $attendanceStats = $measure('attendance_stats', function () use ($attendanceQuery) {
            return $attendanceQuery->select('attendance_status', DB::raw('count(*) as total'))
                ->groupBy('attendance_status')
                ->pluck('total', 'attendance_status');
        });

        $present = (int) ($attendanceStats['present'] ?? 0);
        $absent = (int) ($attendanceStats['absent'] ?? 0);
        $late = (int) ($attendanceStats['late'] ?? 0);
        $attendanceTotal = max(1, $present + $absent + $late);
        $attendanceRate = round(($present / $attendanceTotal) * 100, 2);

        $gradesQuery = Grade::query();
        if (!empty($studentIds)) {
            $gradesQuery->whereIn('student_id', $studentIds);
        }

        $gradeAgg = $measure('grade_aggregate', function () use ($gradesQuery) {
            return $gradesQuery
                ->selectRaw('avg(score) as avg_score, count(*) as total')
                ->selectRaw('count(*) filter (where score >= 10) as pass_count')
                ->first();
        });

        $averageGrade = (float) ($gradeAgg->avg_score ?? 0);
        $passCount = (int) ($gradeAgg->pass_count ?? 0);
        $gradeTotal = max(1, (int) ($gradeAgg->total ?? 0));
        $passRate = round(($passCount / $gradeTotal) * 100, 2);

        $attendanceData = $measure('attendance_trends', fn () => $this->attendanceTrends($studentIds, $period));
        $gradeData = $measure('grade_distribution', fn () => $this->gradeDistribution($studentIds));
        $periodSeries = $measure('period_series', fn () => $this->periodSeries($studentIds, $period));

        $payload = [
            'type' => $type,
            'scope_id' => $scopeId,
            'period' => $period,
            'total_students' => $totalStudents,
            'attendance_rate' => $attendanceRate,
            'average_grade' => round($averageGrade, 2),
            'pass_rate' => $passRate,
            'attendance_data' => $attendanceData,
            'grade_data' => $gradeData,
            'period_series' => $periodSeries,
        ];

        if ($debug) {
            $payload['profile'] = $profile;
            $payload['profile_total_ms'] = round(array_sum($profile), 2);
        }

        return $payload;
    }

    private function attendanceTrends(array $studentIds, string $period): array
    {
        if ($period === 'semester') {
            return $this->attendanceBySemester($studentIds);
        }

        $start = Carbon::now()->subMonths(5)->startOfMonth();

        $query = AttendanceRecord::query();
        if (!empty($studentIds)) {
            $query->whereIn('student_id', $studentIds);
        }

        $rows = $query->select(
            DB::raw("to_char(date_trunc('month', recorded_at), 'YYYY-MM') as month"),
            DB::raw("count(*) filter (where attendance_status = 'present') as present"),
            DB::raw("count(*) as total")
        )
            ->whereNotNull('recorded_at')
            ->where('recorded_at', '>=', $start)
            ->groupBy(DB::raw("to_char(date_trunc('month', recorded_at), 'YYYY-MM')"))
            ->orderBy('month')
            ->get();

        $data = [];
        foreach ($rows as $row) {
            $total = max(1, (int) $row->total);
            $rate = round(((int) $row->present / $total) * 100, 2);
            $data[] = [
                'month' => $row->month,
                'rate' => $rate,
            ];
        }

        return $data;
    }

    private function gradeDistribution(array $studentIds): array
    {
        $query = Grade::query();
        if (!empty($studentIds)) {
            $query->whereIn('student_id', $studentIds);
        }

        $rows = $query->select(
            DB::raw("case
                when score < 5 then '0-5'
                when score < 10 then '5-10'
                when score < 15 then '10-15'
                else '15-20'
            end as range"),
            DB::raw('count(*) as total')
        )
            ->groupBy('range')
            ->orderBy('range')
            ->get();

        return $rows->map(fn ($row) => ['range' => $row->range, 'count' => (int) $row->total])->toArray();
    }

    private function periodSeries(array $studentIds, string $period): array
    {
        if ($period === 'semester') {
            return $this->gradesBySemester($studentIds);
        }

        return $this->gradesByMonth($studentIds);
    }

    private function attendanceBySemester(array $studentIds): array
    {
        $query = AttendanceRecord::query()
            ->select([
                'semesters.number',
                'semesters.id as semester_id',
                DB::raw("count(*) filter (where attendance_status = 'present') as present"),
                DB::raw("count(*) as total"),
            ])
            ->join('schedule_sessions', 'schedule_sessions.id', '=', 'attendance_records.session_id')
            ->join('groups', 'groups.id', '=', 'schedule_sessions.group_id')
            ->join('semesters', function ($join) {
                $join->on('semesters.academic_year_id', '=', 'groups.academic_year_id')
                    ->whereColumn('attendance_records.recorded_at', '>=', 'semesters.start_date')
                    ->whereColumn('attendance_records.recorded_at', '<=', 'semesters.end_date');
            });

        if (!empty($studentIds)) {
            $query->whereIn('attendance_records.student_id', $studentIds);
        }

        $rows = $query
            ->groupBy('semesters.id', 'semesters.number')
            ->orderBy('semesters.number')
            ->get();

        return $rows->map(function ($row) {
            $total = max(1, (int) $row->total);
            $rate = round(((int) $row->present / $total) * 100, 2);
            return [
                'label' => 'S'.$row->number,
                'rate' => $rate,
            ];
        })->toArray();
    }

    private function gradesByMonth(array $studentIds): array
    {
        $start = Carbon::now()->subMonths(5)->startOfMonth();

        $query = Grade::query()
            ->join('assessments', 'assessments.id', '=', 'grades.assessment_id')
            ->select([
                DB::raw("to_char(date_trunc('month', assessments.scheduled_at), 'YYYY-MM') as month"),
                DB::raw('avg(grades.score) as avg_score'),
            ])
            ->whereNotNull('assessments.scheduled_at')
            ->where('assessments.scheduled_at', '>=', $start);

        if (!empty($studentIds)) {
            $query->whereIn('grades.student_id', $studentIds);
        }

        $rows = $query->groupBy('month')->orderBy('month')->get();

        return $rows->map(fn ($row) => [
            'label' => $row->month,
            'avg' => round((float) $row->avg_score, 2),
        ])->toArray();
    }

    private function gradesBySemester(array $studentIds): array
    {
        $query = Grade::query()
            ->join('assessments', 'assessments.id', '=', 'grades.assessment_id')
            ->join('semesters', function ($join) {
                $join->on('assessments.semester_id', '=', 'semesters.id');
            })
            ->select([
                'semesters.number',
                DB::raw('avg(grades.score) as avg_score'),
            ]);

        if (!empty($studentIds)) {
            $query->whereIn('grades.student_id', $studentIds);
        }

        $rows = $query->groupBy('semesters.number')->orderBy('semesters.number')->get();

        return $rows->map(fn ($row) => [
            'label' => 'S'.$row->number,
            'avg' => round((float) $row->avg_score, 2),
        ])->toArray();
    }

    private function resolveStudentIds(string $type, ?int $scopeId): array
    {
        if ($type === 'global') {
            return [];
        }

        if (!$scopeId) {
            return [];
        }

        if ($type === 'groupe') {
            $group = Group::find($scopeId);
            if (!$group) {
                return [];
            }
            return DB::table('student_group_assignments')
                ->where('group_id', $scopeId)
                ->where('status', 'active')
                ->pluck('student_id')
                ->map(fn ($id) => (int) $id)
                ->all();
        }

        if ($type === 'filiere') {
            $filiere = Filiere::find($scopeId);
            if (!$filiere) {
                return [];
            }
            return DB::table('student_group_assignments')
                ->join('groups', 'groups.id', '=', 'student_group_assignments.group_id')
                ->where('groups.filiere_id', $scopeId)
                ->where('student_group_assignments.status', 'active')
                ->pluck('student_group_assignments.student_id')
                ->map(fn ($id) => (int) $id)
                ->all();
        }

        if ($type === 'pole') {
            $pole = Pole::find($scopeId);
            if (!$pole) {
                return [];
            }
            return DB::table('student_group_assignments')
                ->join('groups', 'groups.id', '=', 'student_group_assignments.group_id')
                ->join('filieres', 'filieres.id', '=', 'groups.filiere_id')
                ->where('filieres.pole_id', $scopeId)
                ->where('student_group_assignments.status', 'active')
                ->pluck('student_group_assignments.student_id')
                ->map(fn ($id) => (int) $id)
                ->all();
        }

        if ($type === 'year') {
            $year = AcademicYear::find($scopeId);
            if (!$year) {
                return [];
            }
            return DB::table('student_group_assignments')
                ->join('groups', 'groups.id', '=', 'student_group_assignments.group_id')
                ->where('groups.academic_year_id', $scopeId)
                ->where('student_group_assignments.status', 'active')
                ->pluck('student_group_assignments.student_id')
                ->map(fn ($id) => (int) $id)
                ->all();
        }

        return [];
    }

    public function filiereDetail(int $filiereId): array
    {
        $cacheKey = "reports:filiere:{$filiereId}";
        return Cache::tags(['reports'])->remember($cacheKey, 60, function () use ($filiereId) {
            $groups = Group::where('filiere_id', $filiereId)->get();
            $rows = [];

            foreach ($groups as $group) {
                $studentIds = DB::table('student_group_assignments')
                    ->where('group_id', $group->id)
                    ->where('status', 'active')
                    ->pluck('student_id')
                    ->map(fn ($id) => (int) $id)
                    ->all();

                $totalStudents = count($studentIds);

                $attendanceQuery = AttendanceRecord::query();
                if (!empty($studentIds)) {
                    $attendanceQuery->whereIn('student_id', $studentIds);
                }
                $attendanceStats = $attendanceQuery->select('attendance_status', DB::raw('count(*) as total'))
                    ->groupBy('attendance_status')
                    ->pluck('total', 'attendance_status');

                $present = (int) ($attendanceStats['present'] ?? 0);
                $absent = (int) ($attendanceStats['absent'] ?? 0);
                $late = (int) ($attendanceStats['late'] ?? 0);
                $attendanceTotal = max(1, $present + $absent + $late);
                $attendanceRate = round(($present / $attendanceTotal) * 100, 2);

                $gradesQuery = Grade::query();
                if (!empty($studentIds)) {
                    $gradesQuery->whereIn('student_id', $studentIds);
                }
                $averageGrade = round((float) $gradesQuery->avg('score'), 2);

                $rows[] = [
                    'group' => $group->name,
                    'code' => $group->code,
                    'students' => $totalStudents,
                    'attendance_rate' => $attendanceRate,
                    'average_grade' => $averageGrade,
                ];
            }

            return $rows;
        });
    }
}
