import 'package:dio/dio.dart';
import '../errors/api_error.dart';

ApiError mapDioError(DioException error) {
  final data = error.response?.data;
  if (data is Map<String, dynamic>) {
    final message = data['message']?.toString() ?? 'Request failed';
    final errors = data['errors'] is Map<String, dynamic> ? data['errors'] as Map<String, dynamic> : null;
    return ApiError(message, errors: errors);
  }
  return ApiError(error.message ?? 'Network error');
}
