class ApiError implements Exception {
  final String message;
  final Map<String, dynamic>? errors;
  ApiError(this.message, {this.errors});
}
