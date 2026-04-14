<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\Announcement;
use App\Models\Filiere;
use App\Models\Group;
use App\Models\Module;
use App\Models\ModuleOffer;
use App\Models\Pole;
use App\Models\ScheduleSession;
use App\Models\Semester;
use App\Models\Student;
use App\Models\Ticket;
use App\Models\Trainer;
use App\Models\User;
use App\Models\PublicNews;
use App\Models\PublicContentBlock;
use App\Models\Course;
use App\Models\CourseModule;
use App\Models\CourseTag;
use App\Models\LearningPath;
use App\Models\SkillAssessment;
use App\Models\SkillQuestion;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            'admin@cmc.local' => ['name' => 'Youssef Alami', 'role' => 'Admin'],
            'direction@cmc.local' => ['name' => 'Fatima Benali', 'role' => 'Direction'],
            'chef.pole@cmc.local' => ['name' => 'Karim Idrissi', 'role' => 'Chef de pole'],
            'formateur@cmc.local' => ['name' => 'Omar Tazi', 'role' => 'Formateur'],
            'stagiaire1@cmc.local' => ['name' => 'Salma El Mansouri', 'role' => 'Stagiaire'],
            'stagiaire2@cmc.local' => ['name' => 'Mehdi Cherkaoui', 'role' => 'Stagiaire'],
        ];

        $created = [];
        foreach ($users as $email => $payload) {
            $user = User::updateOrCreate(
                ['email' => $email],
                [
                    'name' => $payload['name'],
                    'password' => Hash::make('password'),
                    'status' => 'active',
                ]
            );

            $role = Role::findOrCreate($payload['role'], 'web');
            $user->syncRoles([$role->name]);
            $created[$email] = $user;
        }

        $trainer = Trainer::updateOrCreate(
            ['user_id' => $created['formateur@cmc.local']->id],
            [
                'employee_code' => 'CMC-FORM-24018',
                'hire_date' => '2022-09-01',
                'specialty' => 'Développement web & systèmes d’information',
                'bio' => 'Formateur référent : applications web, bonnes pratiques et mise en situation professionnelle.',
            ]
        );

        $student1 = Student::updateOrCreate(
            ['user_id' => $created['stagiaire1@cmc.local']->id],
            [
                'matricule' => 'CMC-2026-10432',
                'gender' => 'F',
                'birthdate' => '2004-03-10',
            ]
        );
        $student2 = Student::updateOrCreate(
            ['user_id' => $created['stagiaire2@cmc.local']->id],
            [
                'matricule' => 'CMC-2026-10433',
                'gender' => 'M',
                'birthdate' => '2005-06-22',
            ]
        );

        $pole = Pole::updateOrCreate(
            ['code' => 'POL-DIG-01'],
            [
                'name' => 'Pôle digital & systèmes d’information',
                'description' => 'Filières numériques alignées sur les métiers du développement, de la data et de la cybersécurité, en cohérence avec l’offre nationale CMC.',
            ]
        );

        $filiere = Filiere::updateOrCreate(
            ['pole_id' => $pole->id, 'code' => 'TS-DW-26'],
            ['name' => 'Développement web full stack', 'level' => 'Technicien spécialisé']
        );

        $year = AcademicYear::updateOrCreate(
            ['label' => '2026/2027'],
            ['start_date' => '2026-09-01', 'end_date' => '2027-06-30', 'is_active' => true]
        );

        $semester = Semester::updateOrCreate(
            ['academic_year_id' => $year->id, 'number' => 1],
            ['start_date' => '2026-09-01', 'end_date' => '2027-01-31']
        );

        $group = Group::updateOrCreate(
            ['filiere_id' => $filiere->id, 'academic_year_id' => $year->id, 'code' => 'G101'],
            ['name' => 'Groupe G101', 'capacity' => 30]
        );

        foreach ([$student1, $student2] as $student) {
            $existing = DB::table('student_group_assignments')
                ->where('student_id', $student->id)
                ->where('group_id', $group->id)
                ->first();

            if ($existing) {
                DB::table('student_group_assignments')
                    ->where('id', $existing->id)
                    ->update(['start_date' => '2026-09-01', 'status' => 'active', 'updated_at' => now()]);
            } else {
                DB::table('student_group_assignments')->insert([
                    'student_id' => $student->id,
                    'group_id' => $group->id,
                    'start_date' => '2026-09-01',
                    'status' => 'active',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        $module = Module::updateOrCreate(
            ['code' => 'M-WEB-101'],
            ['name' => 'Web Fundamentals', 'hours_theory' => 36, 'hours_practice' => 24]
        );

        $offer = ModuleOffer::updateOrCreate(
            ['module_id' => $module->id, 'filiere_id' => $filiere->id, 'semester_id' => $semester->id],
            ['coefficient' => 1.5, 'is_active' => true]
        );

        \App\Models\TeachingAssignment::updateOrCreate(
            [
                'module_offer_id' => $offer->id,
                'trainer_id' => $trainer->id,
                'group_id' => $group->id,
                'start_date' => '2026-09-01',
                'end_date' => '2027-01-31',
            ],
            ['status' => 'active']
        );

        ScheduleSession::firstOrCreate(
            ['group_id' => $group->id, 'module_id' => $module->id, 'trainer_id' => $trainer->id, 'starts_at' => '2026-10-14 09:00:00'],
            [
                'ends_at' => '2026-10-14 11:00:00',
                'session_type' => 'course',
                'status' => 'planned',
                'created_by' => $created['admin@cmc.local']->id,
            ]
        );

        Announcement::updateOrCreate(
            ['title' => 'Rentrée 2026/2027 — consignes et calendrier'],
            [
                'body' => 'Les équipes pédagogiques rappellent l’importance du respect des horaires et des procédures de justification d’absence. Le calendrier des évaluations sera publié sur la plateforme sous huit jours. Pour toute question, privilégiez le canal tickets avec votre référent de groupe.',
                'created_by' => $created['direction@cmc.local']->id,
                'publish_at' => now(),
                'status' => 'published',
            ]
        );
        Announcement::updateOrCreate(
            ['title' => 'Bienvenue - session demo'],
            [
                'body' => "Bienvenue sur la plateforme MyCMC. Cette session de démonstration vous permet de découvrir l'interface et les principales fonctionnalités de gestion académique et administrative.",
                'created_by' => $created['admin@cmc.local']->id,
                'publish_at' => now(),
                'status' => 'published',
            ]
        );
        PublicNews::updateOrCreate(
            ['title' => 'MyCMC : un portail unique pour le réseau des centres CMC'],
            [
                'summary' => 'Pilotage pédagogique, services aux stagiaires et qualité : la plateforme numérique accompagne l’ensemble des acteurs du réseau.',
                'body' => "La mise à disposition d'un espace sécurisé par rôle permet de centraliser les absences, les notes, les documents et les échanges avec les équipes. Les centres conservent leur autonomie opérationnelle tout en s'appuyant sur des référentiels et des indicateurs communs, conformément aux orientations de l'OFPPT.",
                'is_published' => true,
                'published_at' => now()->subDays(5),
                'created_by' => $created['direction@cmc.local']->id,
            ]
        );

        PublicContentBlock::updateOrCreate(
            ['key' => 'about'],
            [
                'title' => 'À propos du réseau CMC',
                'body' => 'Les Campus des métiers et des compétences (CMC) constituent un dispositif national de formation professionnelle d’excellence. Chaque centre met en œuvre des parcours en adéquation avec les besoins régionaux, dans une logique d’apprentissage par la pratique et d’insertion durable.',
                'data' => ['points' => ['Excellence pédagogique', 'Proximité territoriale', 'Innovation et qualité']],
                'is_public' => true,
                'updated_by' => $created['direction@cmc.local']->id,
            ]
        );
        PublicContentBlock::updateOrCreate(
            ['key' => 'admissions'],
            [
                'title' => 'Admissions & orientation',
                'body' => 'L’accès aux formations du réseau CMC s’effectue selon les modalités nationales et locales en vigueur. Les candidats sont invités à consulter les filières proposées par centre et à compléter leur dossier dans les délais indiqués. L’outil MyWay OFPPT permet de structurer votre parcours d’orientation.',
                'data' => ['steps' => ['Information et choix de filière', 'Constitution du dossier', 'Entretien et intégration']],
                'is_public' => true,
                'updated_by' => $created['direction@cmc.local']->id,
            ]
        );
        PublicContentBlock::updateOrCreate(
            ['key' => 'contact'],
            [
                'title' => 'Contact réseau',
                'body' => 'Pour les demandes relatives à la scolarité, privilégiez le guichet de votre centre CMC. Pour les questions techniques sur la plateforme MyCMC, utilisez l’adresse support indiquée ci-dessous.',
                'data' => ['email' => 'support.cmc@ofppt.ma', 'phone' => '+212 (0) 537 XX XX XX'],
                'is_public' => true,
                'updated_by' => $created['direction@cmc.local']->id,
            ]
        );

        Ticket::updateOrCreate(
            ['code' => 'TCK-DEMO-001'],
            [
                'subject' => 'Demande d’attestation de scolarité — année en cours',
                'description' => "Bonjour,\n\nJe souhaite obtenir une attestation de scolarité pour l'année 2026/2027, pour un dossier administratif. Merci d'indiquer le délai habituel de traitement.\n\nCordialement.",
                'created_by' => $created['stagiaire1@cmc.local']->id,
                'assigned_to' => $created['chef.pole@cmc.local']->id,
                'status' => 'open',
                'priority' => 'medium',
                'category' => 'attestation',
                'sla_due_at' => now()->addHours(72),
            ]
        );

        $adminUser = $created['admin@cmc.local'];

        $courseBeginner = Course::updateOrCreate(
            ['title' => 'Socle numérique — pratiques professionnelles'],
            [
                'summary' => 'Bases indispensables : outils collaboratifs, sécurité de l’information et méthode de travail.',
                'description' => 'Parcours d’introduction aligné sur la pédagogie « Learning by Doing » du réseau CMC.',
                'type' => 'video',
                'level' => 'beginner',
                'duration_minutes' => 180,
                'language' => 'fr',
                'rating_avg' => 4.6,
                'rating_count' => 24,
                'is_active' => true,
                'is_published' => true,
                'published_at' => now()->subDays(5),
                'created_by' => $adminUser->id,
                'updated_by' => $adminUser->id,
            ]
        );

        $courseIntermediate = Course::updateOrCreate(
            ['title' => 'Développement web — mise en situation'],
            [
                'summary' => 'HTML sémantique, CSS, JavaScript et première consommation d’API REST.',
                'description' => 'Projet guidé : vitrine institutionnelle et formulaire connecté à un service métier simple.',
                'type' => 'mixed',
                'level' => 'intermediate',
                'duration_minutes' => 360,
                'language' => 'fr',
                'rating_avg' => 4.4,
                'rating_count' => 18,
                'is_active' => true,
                'is_published' => true,
                'published_at' => now()->subDays(3),
                'created_by' => $adminUser->id,
                'updated_by' => $adminUser->id,
            ]
        );

        $courseAdvanced = Course::updateOrCreate(
            ['title' => 'Sécurisation des applications web'],
            [
                'summary' => 'Principes OWASP et durcissement des applications exposées sur Internet.',
                'description' => 'Authentification, gestion de session, validation des entrées et journalisation : approche opérationnelle pour les filières avancées.',
                'type' => 'article',
                'level' => 'advanced',
                'duration_minutes' => 240,
                'language' => 'fr',
                'rating_avg' => 4.8,
                'rating_count' => 9,
                'is_active' => true,
                'is_published' => true,
                'published_at' => now()->subDay(),
                'created_by' => $adminUser->id,
                'updated_by' => $adminUser->id,
            ]
        );

        foreach (
            [
                [$courseBeginner, 1, 'Accueil et cadre de formation', 'article', 45],
                [$courseBeginner, 2, 'Bureautique et collaboration', 'video', 60],
                [$courseBeginner, 3, 'Cyberhygiene', 'article', 75],
            ] as [$course, $pos, $title, $ctype, $mins]
        ) {
            CourseModule::updateOrCreate(
                ['course_id' => $course->id, 'position' => $pos],
                [
                    'title' => $title,
                    'content_type' => $ctype,
                    'content_url' => null,
                    'duration_minutes' => $mins,
                    'is_required' => true,
                ]
            );
        }

        CourseModule::updateOrCreate(
            ['course_id' => $courseIntermediate->id, 'position' => 1],
            [
                'title' => 'Structure HTML semantique',
                'content_type' => 'video',
                'duration_minutes' => 90,
                'is_required' => true,
            ]
        );
        CourseModule::updateOrCreate(
            ['course_id' => $courseIntermediate->id, 'position' => 2],
            [
                'title' => 'CSS responsive',
                'content_type' => 'video',
                'duration_minutes' => 120,
                'is_required' => true,
            ]
        );

        CourseModule::updateOrCreate(
            ['course_id' => $courseAdvanced->id, 'position' => 1],
            [
                'title' => 'Risques et menaces courantes',
                'content_type' => 'article',
                'duration_minutes' => 120,
                'is_required' => true,
            ]
        );

        $tagCmc = CourseTag::firstOrCreate(
            ['slug' => 'reseau-cmc'],
            ['name' => 'Réseau CMC']
        );
        $tagWeb = CourseTag::firstOrCreate(
            ['slug' => 'developpement-web'],
            ['name' => 'Developpement web']
        );
        $courseBeginner->tags()->syncWithoutDetaching([$tagCmc->id]);
        $courseIntermediate->tags()->syncWithoutDetaching([$tagCmc->id, $tagWeb->id]);
        $courseAdvanced->tags()->syncWithoutDetaching([$tagWeb->id]);

        $path = LearningPath::updateOrCreate(
            ['title' => 'Parcours développeur web — socle national'],
            [
                'summary' => 'Du socle numérique aux premières mises en situation de développement.',
                'description' => 'Enchaînement recommandé pour les filières du pôle digital, cohérent avec les référentiels du réseau.',
                'level' => 'beginner',
                'duration_minutes' => 540,
                'is_active' => true,
                'is_published' => true,
                'published_at' => now()->subDays(4),
                'created_by' => $adminUser->id,
                'updated_by' => $adminUser->id,
            ]
        );
        $path->courses()->detach();
        $path->courses()->attach([
            $courseBeginner->id => ['position' => 1],
            $courseIntermediate->id => ['position' => 2],
        ]);

        $assessment = SkillAssessment::updateOrCreate(
            ['title' => 'Auto-positionnement competences digitales'],
            [
                'description' => 'Questionnaire rapide pour orienter vos recommandations de parcours.',
                'level' => 'beginner',
                'is_active' => true,
                'created_by' => $adminUser->id,
                'updated_by' => $adminUser->id,
            ]
        );

        SkillQuestion::updateOrCreate(
            ['assessment_id' => $assessment->id, 'position' => 1],
            [
                'domain' => 'culture',
                'type' => 'single',
                'question' => 'Que designe le sigle URL ?',
                'options' => ['Un type de fichier', 'Une adresse web sur Internet', 'Un logiciel de bureau'],
                'correct_answer' => ['Une adresse web sur Internet'],
                'weight' => 2,
            ]
        );
        SkillQuestion::updateOrCreate(
            ['assessment_id' => $assessment->id, 'position' => 2],
            [
                'domain' => 'culture',
                'type' => 'single',
                'question' => 'Lequel est un langage de balisage pour structurer une page web ?',
                'options' => ['HTML', 'JPEG', 'SSH'],
                'correct_answer' => ['HTML'],
                'weight' => 2,
            ]
        );
        SkillQuestion::updateOrCreate(
            ['assessment_id' => $assessment->id, 'position' => 3],
            [
                'domain' => 'securite',
                'type' => 'single',
                'question' => 'Une bonne pratique pour un mot de passe est :',
                'options' => [
                    'Le reutiliser partout',
                    'Le partager par email en clair',
                    'Utiliser une phrase passe unique et longue',
                ],
                'correct_answer' => ['Utiliser une phrase passe unique et longue'],
                'weight' => 3,
            ]
        );
    }
}
