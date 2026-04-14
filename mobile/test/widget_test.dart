// This is a basic Flutter widget test.
//
// To perform an interaction with a widget in your test, use the WidgetTester
// utility in the flutter_test package. For example, you can send tap and scroll
// gestures. You can also use WidgetTester to find child widgets in the widget
// tree, read text, and verify that the values of widget properties are correct.

import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:mycmc_mobile/app.dart';
import 'package:mycmc_mobile/core/network/dio_client.dart';
import 'package:mycmc_mobile/core/storage/token_storage.dart';
import 'package:mycmc_mobile/features/auth/domain/auth_repository.dart';
import 'package:mycmc_mobile/features/auth/presentation/auth_controller.dart';
import 'package:mycmc_mobile/shared/models/user.dart';

class _MemoryTokenStorage implements TokenStorageBase {
  String? token;
  @override
  Future<void> save(String token) async => this.token = token;
  @override
  Future<String?> read() async => token;
  @override
  Future<void> clear() async => token = null;
}

class _FakeAuthRepo implements AuthRepository {
  @override
  Future<(String token, User user)> login(String email, String password) async {
    return ('token', const User(id: 1, name: 'Test', email: 't@t.t', status: 'active', roles: ['Stagiaire']));
  }

  @override
  Future<User> me() async {
    return const User(id: 1, name: 'Test', email: 't@t.t', status: 'active', roles: ['Stagiaire']);
  }

  @override
  Future<void> logout() async {}
}

void main() {
  testWidgets('app boots with providers', (WidgetTester tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          tokenStorageProvider.overrideWithValue(_MemoryTokenStorage()),
          authRepositoryProvider.overrideWithValue(_FakeAuthRepo()),
        ],
        child: const MyApp(),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.byType(MyApp), findsOneWidget);
  });
}
