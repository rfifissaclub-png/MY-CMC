<!doctype html>
<html>
<head>
    <meta charset="utf-8">
    <title>PV Notes</title>
</head>
<body>
    <h1>PV Notes</h1>
    <table border="1" cellpadding="5" cellspacing="0">
        <thead>
            <tr>
                <th>Student</th>
                <th>Score</th>
            </tr>
        </thead>
        <tbody>
        @foreach($grades as $grade)
            <tr>
                <td>{{ $grade->student_id }}</td>
                <td>{{ $grade->score }}</td>
            </tr>
        @endforeach
        </tbody>
    </table>
</body>
</html>
