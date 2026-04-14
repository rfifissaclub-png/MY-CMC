import 'package:flutter_test/flutter_test.dart';
import 'package:mycmc_mobile/features/auth/domain/auth_repository.dart';
import 'package:mycmc_mobile/features/auth/presentation/auth_controller.dart';
import 'package:mycmc_mobile/shared/models/user.dart';
import 'package:mycmc_mobile/core/storage/token_storage.dart';

class FakeAuthRepo implements AuthRepository {
  @override
  Future<(String token, User user)> login(String email, String password) async {
    return ('token', const User(id: 1, name: 'Admin', email: 'a@b.c', status: 'active', roles: ['Admin']));
  }

  @override
  Future<User> me() async {
    return const User(id: 1, name: 'Admin', email: 'a@b.c', status: 'active', roles: ['Admin']);
  }

  @override
  Future<void> logout() async {}
}

class MemoryTokenStorage implements TokenStorageBase {
  String? token;
  @override
  Future<void> save(String t) async => token = t;
  @override
  Future<String?> read() async => token;
  @override
  Future<void> clear() async => token = null;
}

void main() {
  test('auth controller logs in and sets authenticated state', () async {
    final storage = MemoryTokenStorage();
    final controller = AuthController(FakeAuthRepo(), storage);

    await controller.login('a@b.c', 'pass');
    expect(controller.state, isA<AuthAuthenticated>());
  });
}
