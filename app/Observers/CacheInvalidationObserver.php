<?php

namespace App\Observers;

use App\Models\AttendanceRecord;
use App\Models\AcademicYear;
use App\Models\Announcement;
use App\Models\AnnouncementTarget;
use App\Models\Filiere;
use App\Models\Grade;
use App\Models\Group;
use App\Models\Module;
use App\Models\ModuleOffer;
use App\Models\Pole;
use App\Models\Room;
use App\Models\ScheduleSession;
use App\Models\Semester;
use App\Models\Student;
use App\Models\TeachingAssignment;
use App\Models\Ticket;
use App\Models\TicketMessage;
use App\Models\User;
use App\Models\Document;
use App\Models\DocumentTarget;
use App\Models\Course;
use App\Models\LearningPath;
use App\Models\SkillAssessment;
use App\Support\CacheHelper;
use Illuminate\Database\Eloquent\Model;

class CacheInvalidationObserver
{
    public function created(Model $model): void
    {
        $this->flush($model);
    }

    public function updated(Model $model): void
    {
        $this->flush($model);
    }

    public function deleted(Model $model): void
    {
        $this->flush($model);
    }

    private function flush(Model $model): void
    {
        CacheHelper::forgetDashboard();

        if ($model instanceof User) {
            CacheHelper::forgetDashboardForUser($model->id);
        }

        if ($model instanceof Ticket && $model->created_by) {
            CacheHelper::forgetDashboardForUser((int) $model->created_by);
        }

        if ($model instanceof Ticket || $model instanceof TicketMessage) {
            CacheHelper::forgetTickets();
        }

        if ($model instanceof AttendanceRecord && $model->student_id) {
            CacheHelper::forgetDashboard();
            CacheHelper::forgetReports();
        }

        if ($model instanceof Grade && $model->student_id) {
            CacheHelper::forgetDashboard();
            CacheHelper::forgetReports();
        }

        if ($model instanceof Student) {
            CacheHelper::forgetReports();
        }

        if ($model instanceof Announcement || $model instanceof AnnouncementTarget) {
            CacheHelper::forgetAnnouncements();
        }

        if ($model instanceof Document || $model instanceof DocumentTarget) {
            CacheHelper::forgetDocuments();
        }

        if (
            $model instanceof Pole ||
            $model instanceof Filiere ||
            $model instanceof Group ||
            $model instanceof Module ||
            $model instanceof AcademicYear ||
            $model instanceof Semester ||
            $model instanceof ModuleOffer ||
            $model instanceof TeachingAssignment ||
            $model instanceof Room ||
            $model instanceof ScheduleSession
        ) {
            CacheHelper::forgetReference();
        }

        if (
            $model instanceof Course ||
            $model instanceof LearningPath ||
            $model instanceof SkillAssessment
        ) {
            CacheHelper::forgetLearning();
        }
    }
}
