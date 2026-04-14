# Account Governance (CMC)

## Purpose
Define who creates accounts, how roles are assigned, and how lifecycle actions are audited.

## Roles & Responsibilities

- **Admin (IT/CMS)**: Creates users, assigns roles, deactivates/reactivates accounts, resets passwords.
- **Direction**: Reads users list and operational indicators only.
- **Chef de pole**: Manages academic workflows; cannot create or deactivate users.
- **Formateur**: Teaching operations only.
- **Stagiaire**: Self-service operations only.

## Account Lifecycle Rules

1) **Creation**
   - Performed by **Admin** only.
   - Default password is set and communicated securely.
   - For trainees, the Admin can optionally link a group at creation time.

2) **Role changes**
   - Admin only.
   - Every change is logged to `audit_logs`.

3) **Deactivation / Reactivation**
   - Admin only.
   - Deactivation revokes all active tokens immediately.
   - Reactivation restores access without changing data.

4) **Password reset**
   - Admin can issue a temporary password.
   - User must change password on next login.

## Audit Trail
The following actions are logged:
- Role changes
- Deactivate / Reactivate
- Password resets

## Security Notes
- Do not share temporary passwords in public channels.
- Always use a secure channel for account credentials.
