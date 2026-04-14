import 'package:flutter/material.dart';
import '../config/env.dart';

class NavItem {
  final String label;
  final IconData icon;
  final String path;
  const NavItem(this.label, this.icon, this.path);
}

List<NavItem> navItemsForRoles(List<String> roles) {
  final isAdmin = roles.contains('Admin');
  final isDirection = roles.contains('Direction');
  final isChef = roles.contains('Chef de pole');
  final isTrainer = roles.contains('Formateur');
  final isStudent = roles.contains('Stagiaire');

  final items = <NavItem>[
    const NavItem('Home', Icons.dashboard, '/home'),
    const NavItem('Annonces', Icons.campaign, '/announcements'),
  ];

  if (isStudent || isTrainer) {
    items.add(const NavItem('Emploi', Icons.calendar_today, '/schedule'));
    items.add(const NavItem('Absences', Icons.check_circle, '/attendance'));
    if (isStudent) {
      items.add(const NavItem('Notes', Icons.grade, '/grades'));
    }
    items.add(const NavItem('Docs', Icons.folder, '/documents'));
  }

  if (isAdmin || isDirection || isChef) {
    items.add(const NavItem('Docs', Icons.folder, '/documents'));
  }

  if (AppEnv.enableTickets) {
    items.add(const NavItem('Tickets', Icons.support_agent, '/tickets'));
  }

  items.add(const NavItem('Profil', Icons.person, '/profile'));
  return items;
}

