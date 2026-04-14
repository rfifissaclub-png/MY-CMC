<!doctype html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <title>Attestation</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 13px; color: #111; }
        .header { text-align: center; margin-bottom: 25px; }
        .header h1 { margin: 0; font-size: 20px; text-transform: uppercase; }
        .muted { color: #666; font-size: 11px; }
        .content { line-height: 1.6; margin-top: 20px; }
        .box { border: 1px solid #ddd; padding: 14px; margin-top: 16px; border-radius: 6px; }
        .footer { margin-top: 35px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $template->name }}</h1>
        <div class="muted">MyCMC - Ticket {{ $ticket->code }}</div>
    </div>

    <div class="content">
        <p>Nous attestons que <strong>{{ $payload['requester_name'] }}</strong> ({{ $payload['requester_email'] }})</p>
        <p>est inscrit(e) dans le centre de formation CMC durant l'annee academique <strong>{{ $payload['academic_year'] }}</strong>.</p>
        <p>Objet de la demande: <strong>{{ $payload['purpose'] }}</strong>.</p>
    </div>

    <div class="box">
        <div><strong>Reference ticket:</strong> {{ $payload['ticket_code'] }}</div>
        <div><strong>Date de generation:</strong> {{ $payload['issued_on'] }}</div>
    </div>

    <div class="footer">
        <p>Signature (placeholder): ______________________</p>
    </div>
</body>
</html>
