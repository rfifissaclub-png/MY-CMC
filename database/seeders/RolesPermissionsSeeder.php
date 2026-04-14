<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\PermissionRegistrar;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RolesPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $permissions = [
            'users.view','users.create','users.update','users.delete','users.deactivate','users.reactivate','users.reset_password','users.import',
            'poles.view','poles.create','poles.update','poles.delete',
            'filieres.view','filieres.create','filieres.update','filieres.delete',
            'groups.view','groups.create','groups.update','groups.delete',
            'modules.view','modules.create','modules.update','modules.delete',
            'academic-years.view','academic-years.create','academic-years.update','academic-years.delete',
            'semesters.view','semesters.create','semesters.update','semesters.delete',
            'module-offers.view','module-offers.create','module-offers.update','module-offers.delete',
            'teaching-assignments.view','teaching-assignments.create','teaching-assignments.update','teaching-assignments.delete',
            'rooms.view','rooms.create','rooms.update','rooms.delete',
            'sessions.view','sessions.create','sessions.update','sessions.delete',
            'exams.view','exams.create','exams.update','exams.delete',
            'attendance.view','attendance.create','attendance.update','attendance.delete',
            'grades.view','grades.create','grades.update','grades.delete',
            'documents.view','documents.create','documents.update','documents.delete',
            'announcements.view','announcements.create','announcements.update','announcements.delete',
            'tickets.view','tickets.create','tickets.update','tickets.delete',
            'audit.view','alerts.view','alerts.update',
            'campus.resources.view','campus.resources.create','campus.resources.update','campus.resources.delete',
            'campus.reservations.view','campus.reservations.create','campus.reservations.manage','campus.reservations.approve',
            'campus.incidents.view','campus.incidents.create','campus.incidents.manage','campus.incidents.assign',
            'media.view','media.create','media.update','media.delete',
            'public.news.view','public.news.create','public.news.update','public.news.delete',
            'public.content.view','public.content.manage',
            'learning.courses.view','learning.courses.create','learning.courses.update','learning.courses.delete',
            'learning.paths.view','learning.paths.create','learning.paths.update','learning.paths.delete',
            'learning.assessments.view','learning.assessments.create','learning.assessments.update','learning.assessments.delete',
            'learning.assessments.submit','learning.profile.view','learning.profile.update','learning.recommendations.view','learning.assistant.use',
            'learning.badges.view','learning.certifications.view',
        ];

        foreach ($permissions as $perm) {
            Permission::firstOrCreate(['name' => $perm, 'guard_name' => 'web']);
        }

        $admin = Role::firstOrCreate(['name' => 'Admin', 'guard_name' => 'web']);
        $direction = Role::firstOrCreate(['name' => 'Direction', 'guard_name' => 'web']);
        $chefPole = Role::firstOrCreate(['name' => 'Chef de pole', 'guard_name' => 'web']);
        $formateur = Role::firstOrCreate(['name' => 'Formateur', 'guard_name' => 'web']);
        $stagiaire = Role::firstOrCreate(['name' => 'Stagiaire', 'guard_name' => 'web']);

        $admin->syncPermissions(Permission::all());

        $academicView = [
            'poles.view',
            'filieres.view',
            'groups.view',
            'modules.view',
            'academic-years.view',
            'semesters.view',
            'module-offers.view',
            'teaching-assignments.view',
            'rooms.view',
            'sessions.view',
            'exams.view',
        ];

        $direction->syncPermissions(array_merge([
            'users.view',
            'announcements.view',
            'tickets.view',
            'audit.view',
            'campus.resources.view',
            'campus.reservations.view',
            'campus.reservations.approve',
            'campus.incidents.view',
            'campus.incidents.assign',
            'media.view',
            'media.create',
            'media.update',
            'public.news.view',
            'public.news.create',
            'public.news.update',
            'public.content.view',
            'public.content.manage',
            'learning.courses.view',
            'learning.courses.create',
            'learning.courses.update',
            'learning.paths.view',
            'learning.paths.create',
            'learning.paths.update',
            'learning.assessments.view',
            'learning.assessments.create',
            'learning.assessments.update',
            'learning.recommendations.view',
            'learning.profile.view',
            'learning.assistant.use',
        ], $academicView));

        $chefPole->syncPermissions(array_merge([
            'attendance.view',
            'grades.update',
            'tickets.update',
            'campus.resources.view',
            'campus.reservations.view',
            'campus.reservations.approve',
            'campus.incidents.view',
            'campus.incidents.assign',
            'learning.courses.view',
            'learning.paths.view',
            'learning.assessments.view',
            'learning.recommendations.view',
            'learning.profile.view',
        ], $academicView));

        $formateur->syncPermissions([
            'attendance.create',
            'grades.create',
            'documents.create',
            'campus.reservations.create',
            'campus.reservations.view',
            'campus.incidents.create',
            'campus.incidents.view',
            'learning.courses.view',
            'learning.paths.view',
            'learning.assessments.view',
            'learning.assessments.submit',
            'learning.profile.view',
            'learning.profile.update',
            'learning.assistant.use',
        ]);

        $stagiaire->syncPermissions([
            'tickets.create',
            'documents.view',
            'campus.incidents.create',
            'campus.incidents.view',
            'learning.courses.view',
            'learning.paths.view',
            'learning.assessments.view',
            'learning.assessments.submit',
            'learning.profile.view',
            'learning.profile.update',
            'learning.recommendations.view',
            'learning.assistant.use',
        ]);

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
