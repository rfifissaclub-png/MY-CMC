<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>MyCMC Filiere Report</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; color: #111827; }
        h1 { color: #0b4fd6; }
        table { width: 100%; border-collapse: collapse; margin-top: 16px; }
        th, td { border: 1px solid #e5e7eb; padding: 8px; text-align: left; }
        th { background: #f3f4f6; }
    </style>
</head>
<body>
    <h1>Filiere Report</h1>
    <table>
        <thead>
            <tr>
                <th>Group</th>
                <th>Code</th>
                <th>Students</th>
                <th>Attendance Rate</th>
                <th>Average Grade</th>
            </tr>
        </thead>
        <tbody>
            @foreach($rows as $row)
                <tr>
                    <td>{{ $row['group'] }}</td>
                    <td>{{ $row['code'] }}</td>
                    <td>{{ $row['students'] }}</td>
                    <td>{{ $row['attendance_rate'] }}%</td>
                    <td>{{ $row['average_grade'] }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
