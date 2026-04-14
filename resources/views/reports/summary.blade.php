<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>MyCMC Report</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; color: #111827; }
        h1 { color: #0b4fd6; }
        table { width: 100%; border-collapse: collapse; margin-top: 16px; }
        th, td { border: 1px solid #e5e7eb; padding: 8px; text-align: left; }
        th { background: #f3f4f6; }
    </style>
</head>
<body>
    <h1>MyCMC Report</h1>
    <p>Type: {{ $report['type'] }}</p>
    <table>
        <thead>
            <tr>
                <th>Metric</th>
                <th>Value</th>
            </tr>
        </thead>
        <tbody>
            @foreach($rows as $row)
                <tr>
                    <td>{{ $row[0] }}</td>
                    <td>{{ $row[1] }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
