import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

class AppLocalizations {
  final Locale locale;
  AppLocalizations(this.locale);

  static const LocalizationsDelegate<AppLocalizations> delegate = _AppLocalizationDelegate();

  static AppLocalizations of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations)!;
  }

  String get(String key) {
    final map = _localizedValues[locale.languageCode] ?? _localizedValues['en']!;
    return map[key] ?? key;
  }

  static final Map<String, Map<String, String>> _localizedValues = {
    'en': {
      'login_title': 'Sign in to MyCMC',
      'email': 'Email',
      'password': 'Password',
      'login': 'Login',
      'logout': 'Logout',
      'dashboard': 'Dashboard',
      'announcements': 'Announcements',
      'schedule': 'Schedule',
      'schedule.sessions': 'Sessions',
      'schedule.exams': 'Exams',
      'attendance': 'Attendance',
      'attendance.justify': 'Justify',
      'attendance.justification': 'Justification',
      'attendance.reason': 'Reason',
      'attendance.send': 'Send',
      'attendance.empty': 'No attendance records',
      'grades': 'Grades',
      'grades.score': 'Score',
      'grades.assessment': 'Assessment',
      'grades.empty': 'No grades',
      'documents': 'Documents',
      'documents.download': 'Download',
      'documents.empty': 'No documents',
      'tickets': 'Tickets',
      'profile': 'Profile',
      'notifications': 'Notifications',
      'welcome': 'Welcome',
      'no_data': 'No data available',
      'offline.banner': 'Offline mode. Showing cached data.',
      'offline.retry': 'Retry',
    },
    'fr': {
      'login_title': 'Connexion à MyCMC',
      'email': 'Email',
      'password': 'Mot de passe',
      'login': 'Se connecter',
      'logout': 'Déconnexion',
      'dashboard': 'Tableau de bord',
      'announcements': 'Annonces',
      'schedule': 'Emploi du temps',
      'schedule.sessions': 'Sessions',
      'schedule.exams': 'Examens',
      'attendance': 'Absences',
      'attendance.justify': 'Justifier',
      'attendance.justification': 'Justification',
      'attendance.reason': 'Motif',
      'attendance.send': 'Envoyer',
      'attendance.empty': 'Aucune absence',
      'grades': 'Notes',
      'grades.score': 'Note',
      'grades.assessment': 'Evaluation',
      'grades.empty': 'Aucune note',
      'documents': 'Documents',
      'documents.download': 'Télécharger',
      'documents.empty': 'Aucun document',
      'tickets': 'Tickets',
      'profile': 'Profil',
      'notifications': 'Notifications',
      'welcome': 'Bienvenue',
      'no_data': 'Aucune donnée disponible',
      'offline.banner': 'Mode hors ligne. Données en cache affichées.',
      'offline.retry': 'Réessayer',
    },
    'ar': {
      'login_title': 'تسجيل الدخول إلى MyCMC',
      'email': 'البريد الإلكتروني',
      'password': 'كلمة المرور',
      'login': 'تسجيل الدخول',
      'logout': 'تسجيل الخروج',
      'dashboard': 'لوحة التحكم',
      'announcements': 'الإعلانات',
      'schedule': 'الجدول',
      'schedule.sessions': 'الحصص',
      'schedule.exams': 'الامتحانات',
      'attendance': 'الغيابات',
      'attendance.justify': 'تبرير',
      'attendance.justification': 'تبرير الغياب',
      'attendance.reason': 'السبب',
      'attendance.send': 'إرسال',
      'attendance.empty': 'لا توجد غيابات',
      'grades': 'النقاط',
      'grades.score': 'النقطة',
      'grades.assessment': 'تقييم',
      'grades.empty': 'لا توجد نقاط',
      'documents': 'الوثائق',
      'documents.download': 'تحميل',
      'documents.empty': 'لا توجد وثائق',
      'tickets': 'التذاكر',
      'profile': 'الملف الشخصي',
      'notifications': 'الإشعارات',
      'welcome': 'مرحباً',
      'no_data': 'لا توجد بيانات',
      'offline.banner': 'وضع عدم الاتصال. عرض البيانات المخزنة.',
      'offline.retry': 'إعادة المحاولة',
    },
  };
}

class _AppLocalizationDelegate extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationDelegate();

  @override
  bool isSupported(Locale locale) => ['en', 'fr', 'ar'].contains(locale.languageCode);

  @override
  Future<AppLocalizations> load(Locale locale) async {
    Intl.defaultLocale = locale.languageCode;
    return AppLocalizations(locale);
  }

  @override
  bool shouldReload(_AppLocalizationDelegate old) => false;
}
