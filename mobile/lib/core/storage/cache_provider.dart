import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:hive/hive.dart';
import 'cache_store.dart';

final cacheStoreProvider = Provider<CacheStore>((ref) {
  final box = Hive.box('cache');
  return CacheStore(box);
});
