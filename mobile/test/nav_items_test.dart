import 'package:flutter_test/flutter_test.dart';
import 'package:mycmc_mobile/core/routing/nav_items.dart';

void main() {
  test('nav items include student routes', () {
    final items = navItemsForRoles(['Stagiaire']);
    final paths = items.map((item) => item.path).toList();
    expect(paths, contains('/grades'));
    expect(paths, contains('/attendance'));
    expect(paths, contains('/documents'));
  });

  test('nav items include admin routes without grades', () {
    final items = navItemsForRoles(['Admin']);
    final paths = items.map((item) => item.path).toList();
    expect(paths, isNot(contains('/grades')));
    expect(paths, contains('/documents'));
  });
}
