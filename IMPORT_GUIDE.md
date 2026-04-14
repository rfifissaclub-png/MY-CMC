# CSV Import Guide (Users)

This guide explains how to import students and trainers via CSV.

## Endpoints

- `POST /api/v1/admin/import/users`

Form fields:
- `file`: CSV file
- `type`: `student` or `trainer`
- `mode`: `dry-run` or `confirm`
- `default_password` (optional): temporary password for created users

## Workflow

1) Upload CSV in `dry-run` to validate data.
2) Fix errors (if any).
3) Re-upload with `confirm` to create accounts.

## Templates

Use these templates:
- `CSV_TEMPLATE_STAGIAIRES.csv`
- `CSV_TEMPLATE_FORMATEURS.csv`

## Rules

- `email` must be unique.
- `status` must be `active` or `inactive`.
- Students require `matricule` and `group_id`.
- Trainers require `employee_code`.

## Security

Imported users are created with a temporary password and `must_reset_password = true`.
