import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../features/auth/presentation/auth_controller.dart';
import '../../features/auth/presentation/login_page.dart';
import '../../features/dashboard/presentation/dashboard_page.dart';
import '../../features/announcements/presentation/announcements_page.dart';
import '../../features/schedule/presentation/schedule_page.dart';
import '../../features/attendance/presentation/attendance_page.dart';
import '../../features/grades/presentation/grades_page.dart';
import '../../features/documents/presentation/documents_page.dart';
import '../../features/tickets/presentation/tickets_page.dart';
import '../../features/profile/presentation/profile_page.dart';
import '../../features/notifications/presentation/notifications_page.dart';
import '../../shared/widgets/pdf_viewer_page.dart';
import '../config/env.dart';
import 'nav_items.dart';

class GoRouterRefreshStream extends ChangeNotifier {
  GoRouterRefreshStream(Stream<dynamic> stream) {
    _subscription = stream.asBroadcastStream().listen((_) => notifyListeners());
  }

  late final StreamSubscription<dynamic> _subscription;

  @override
  void dispose() {
    _subscription.cancel();
    super.dispose();
  }
}

final appRouterProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authControllerProvider);

  return GoRouter(
    initialLocation: '/login',
    refreshListenable: GoRouterRefreshStream(ref.watch(authControllerProvider.notifier).stream),
    redirect: (_, state) {
      final isLoggingIn = state.matchedLocation == '/login';
      if (authState is AuthLoading) return isLoggingIn ? null : '/login';
      if (authState is AuthUnauthenticated) {
        return isLoggingIn ? null : '/login';
      }
      if (authState is AuthAuthenticated && isLoggingIn) {
        return '/home';
      }
      return null;
    },
    routes: [
      GoRoute(
        path: '/login',
        builder: (context, _) => const LoginPage(),
      ),
      ShellRoute(
        builder: (context, state, child) => MainShell(child: child),
        routes: [
          GoRoute(
            path: '/home',
            builder: (context, _) => const DashboardPage(),
          ),
          GoRoute(
            path: '/announcements',
            builder: (context, _) => const AnnouncementsPage(),
          ),
          GoRoute(
            path: '/schedule',
            builder: (context, _) => const SchedulePage(),
          ),
          GoRoute(
            path: '/attendance',
            builder: (context, _) => const AttendancePage(),
          ),
          GoRoute(
            path: '/grades',
            builder: (context, _) => const GradesPage(),
          ),
          GoRoute(
            path: '/documents',
            builder: (context, _) => const DocumentsPage(),
          ),
          GoRoute(
            path: '/pdf',
            builder: (context, state) {
              final args = state.extra as Map<String, dynamic>? ?? {};
              final path = args['path']?.toString() ?? '';
              final title = args['title']?.toString() ?? 'PDF';
              return PdfViewerPage(filePath: path, title: title);
            },
          ),
          if (AppEnv.enableTickets)
            GoRoute(
              path: '/tickets',
              builder: (context, _) => const TicketsPage(),
            ),
          GoRoute(
            path: '/notifications',
            builder: (context, _) => const NotificationsPage(),
          ),
          GoRoute(
            path: '/profile',
            builder: (context, _) => const ProfilePage(),
          ),
        ],
      ),
    ],
  );
});

class MainShell extends ConsumerWidget {
  final Widget child;
  const MainShell({super.key, required this.child});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final location = GoRouterState.of(context).uri.toString();
    final auth = ref.watch(authControllerProvider);
    final roles = auth is AuthAuthenticated ? auth.user.roles : <String>[];
    final items = navItemsForRoles(roles);

    final visibleItems = items.length > 5 ? items.take(4).toList() : items;
    final overflowItems = items.length > 5 ? items.skip(4).toList() : <NavItem>[];
    if (overflowItems.isNotEmpty) {
      visibleItems.add(const NavItem('Plus', Icons.more_horiz, '_more'));
    }

    final currentIndex =
        visibleItems.indexWhere((item) => location.startsWith(item.path));

    return Scaffold(
      body: child,
      bottomNavigationBar: NavigationBar(
        selectedIndex: currentIndex < 0 ? 0 : currentIndex,
        onDestinationSelected: (index) {
          final item = visibleItems[index];
          if (item.path == '_more') {
            _showMoreSheet(context, overflowItems);
            return;
          }
          context.go(item.path);
        },
        destinations: visibleItems
            .map((item) => NavigationDestination(
                  icon: Icon(item.icon),
                  label: item.label,
                ))
            .toList(),
      ),
    );
  }
}

void _showMoreSheet(BuildContext context, List<NavItem> items) {
  showModalBottomSheet(
    context: context,
    showDragHandle: true,
    builder: (_) => ListView.separated(
      shrinkWrap: true,
      itemCount: items.length,
      separatorBuilder: (context, index) => const Divider(height: 1),
      itemBuilder: (_, index) {
        final item = items[index];
        return ListTile(
          leading: Icon(item.icon),
          title: Text(item.label),
          onTap: () {
            Navigator.of(context).pop();
            context.go(item.path);
          },
        );
      },
    ),
  );
}
