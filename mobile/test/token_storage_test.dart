import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:mycmc_mobile/core/storage/token_storage.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  FlutterSecureStorage.setMockInitialValues({});

  test('token storage save/read/clear', () async {
    final storage = TokenStorage(const FlutterSecureStorage());

    await storage.save('abc123');
    final token = await storage.read();
    expect(token, 'abc123');

    await storage.clear();
    final cleared = await storage.read();
    expect(cleared, isNull);
  });
}
