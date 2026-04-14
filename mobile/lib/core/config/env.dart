import 'package:flutter_dotenv/flutter_dotenv.dart';

class AppEnv {
  static String _get(String key, String fallback) {
    if (!dotenv.isInitialized) return fallback;
    return dotenv.env[key] ?? fallback;
  }

  static String get apiBaseUrl =>
      _get('API_BASE_URL', 'http://localhost:8090/api/v1');
  static bool get enableSentry =>
      _get('ENABLE_SENTRY', 'false').toLowerCase() == 'true';
  static bool get enableTickets =>
      _get('ENABLE_TICKETS', 'false').toLowerCase() == 'true';
  static String get appName => _get('APP_NAME', 'MyCMC');
}
