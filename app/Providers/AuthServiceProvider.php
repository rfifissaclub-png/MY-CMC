<?php

namespace App\Providers;

use App\Models\User;
use App\Models\Pole;
use App\Models\Filiere;
use App\Models\Group;
use App\Models\AcademicYear;
use App\Models\Semester;
use App\Models\Module;
use App\Models\ModuleOffer;
use App\Models\TeachingAssignment;
use App\Models\Room;
use App\Models\ScheduleSession;
use App\Models\ExamSession;
use App\Models\Assessment;
use App\Models\Document;
use App\Models\Announcement;
use App\Models\Ticket;
use App\Models\AttendanceRecord;
use App\Models\Grade;
use App\Models\AuditLog;
use App\Models\Alert;
use App\Policies\CrudPolicy;
use App\Policies\UserPolicy;
use App\Policies\DocumentPolicy;
use App\Policies\TicketPolicy;
use App\Policies\GradePVPolicy;
use App\Policies\AttestationPolicy;
use App\Models\GradePV;
use App\Models\Attestation;
use App\Models\CampusResource;
use App\Models\CampusReservation;
use App\Models\CampusIncident;
use App\Models\CampusIncidentAttachment;
use App\Models\Media;
use App\Models\MediaAlbum;
use App\Models\PublicNews;
use App\Models\PublicContentBlock;
use App\Models\Course;
use App\Models\LearningPath;
use App\Models\SkillAssessment;
use App\Models\Badge;
use App\Models\Certification;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Gate;
use App\Policies\CampusResourcePolicy;
use App\Policies\CampusReservationPolicy;
use App\Policies\CampusIncidentPolicy;
use App\Policies\CampusIncidentAttachmentPolicy;
use App\Policies\MediaPolicy;
use App\Policies\MediaAlbumPolicy;
use App\Policies\PublicNewsPolicy;
use App\Policies\PublicContentBlockPolicy;

class AuthServiceProvider extends ServiceProvider
{
    protected $policies = [
        User::class => UserPolicy::class,
        Pole::class => CrudPolicy::class,
        Filiere::class => CrudPolicy::class,
        Group::class => CrudPolicy::class,
        AcademicYear::class => CrudPolicy::class,
        Semester::class => CrudPolicy::class,
        Module::class => CrudPolicy::class,
        ModuleOffer::class => CrudPolicy::class,
        TeachingAssignment::class => CrudPolicy::class,
        Room::class => CrudPolicy::class,
        ScheduleSession::class => CrudPolicy::class,
        ExamSession::class => CrudPolicy::class,
        Assessment::class => CrudPolicy::class,
        Document::class => DocumentPolicy::class,
        Announcement::class => CrudPolicy::class,
        Ticket::class => TicketPolicy::class,
        AttendanceRecord::class => CrudPolicy::class,
        Grade::class => CrudPolicy::class,
        GradePV::class => GradePVPolicy::class,
        Attestation::class => AttestationPolicy::class,
        AuditLog::class => CrudPolicy::class,
        Alert::class => CrudPolicy::class,
        CampusResource::class => CampusResourcePolicy::class,
        CampusReservation::class => CampusReservationPolicy::class,
        CampusIncident::class => CampusIncidentPolicy::class,
        CampusIncidentAttachment::class => CampusIncidentAttachmentPolicy::class,
        Media::class => MediaPolicy::class,
        MediaAlbum::class => MediaAlbumPolicy::class,
        PublicNews::class => PublicNewsPolicy::class,
        PublicContentBlock::class => PublicContentBlockPolicy::class,
        Course::class => CrudPolicy::class,
        LearningPath::class => CrudPolicy::class,
        SkillAssessment::class => CrudPolicy::class,
        Badge::class => CrudPolicy::class,
        Certification::class => CrudPolicy::class,
    ];

    public function boot(): void
    {
        $this->registerPolicies();

        Gate::before(function ($user, $ability) {
            if ($user->hasRole('Admin')) {
                return true;
            }
            return null;
        });
    }
}
