import 'package:hive/hive.dart';

class CacheStore {
  final Box box;
  CacheStore(this.box);

  T? get<T>(String key, {Duration? maxAge}) {
    final value = box.get(key);
    if (value is Map && value.containsKey('timestamp')) {
      final ts = DateTime.tryParse(value['timestamp'] as String? ?? '');
      if (ts != null && maxAge != null && DateTime.now().difference(ts) > maxAge) {
        box.delete(key);
        return null;
      }
      return value['data'] as T?;
    }
    return value as T?;
  }

  Future<void> put<T>(String key, T data) async {
    await box.put(key, {
      'timestamp': DateTime.now().toIso8601String(),
      'data': data,
    });
  }

  Future<void> clear() => box.clear();
}
