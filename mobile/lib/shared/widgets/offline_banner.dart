import 'package:flutter/material.dart';

class OfflineBanner extends StatelessWidget {
  final VoidCallback? onRetry;
  final String? message;
  final String? retryLabel;
  const OfflineBanner({super.key, this.onRetry, this.message, this.retryLabel});

  @override
  Widget build(BuildContext context) {
    return MaterialBanner(
      content: Text(message ?? 'Mode hors ligne. Données en cache affichées.'),
      actions: [
        TextButton(
          onPressed: onRetry,
          child: Text(retryLabel ?? 'Réessayer'),
        ),
      ],
    );
  }
}
