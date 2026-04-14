import 'package:flutter_secure_storage/flutter_secure_storage.dart';

abstract class TokenStorageBase {
  Future<void> save(String token);
  Future<String?> read();
  Future<void> clear();
}

class TokenStorage implements TokenStorageBase {
  static const _key = 'mycmc_token';
  final FlutterSecureStorage _storage;

  TokenStorage(this._storage);

  @override
  Future<void> save(String token) => _storage.write(key: _key, value: token);

  @override
  Future<String?> read() => _storage.read(key: _key);

  @override
  Future<void> clear() => _storage.delete(key: _key);
}
