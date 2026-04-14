import 'package:equatable/equatable.dart';

class User extends Equatable {
  final int id;
  final String name;
  final String email;
  final String? phone;
  final String status;
  final List<String> roles;

  const User({
    required this.id,
    required this.name,
    required this.email,
    this.phone,
    required this.status,
    required this.roles,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    final roles = (json['roles'] as List?)?.map((e) => e.toString()).toList() ?? [];
    return User(
      id: json['id'] as int,
      name: json['name']?.toString() ?? '',
      email: json['email']?.toString() ?? '',
      phone: json['phone']?.toString(),
      status: json['status']?.toString() ?? 'active',
      roles: roles,
    );
  }

  bool hasRole(String role) => roles.contains(role);

  @override
  List<Object?> get props => [id, name, email, phone, status, roles];
}
