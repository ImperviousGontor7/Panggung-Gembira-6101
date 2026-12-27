IMPERVIOUS USER MANAGEMENT — PHASE 1

Included files:
- client/src/api/user.api.js
- client/src/features/admin/pages/UserManagementPage.jsx
- client/src/layouts/AdminLayout.jsx (adds the Users navigation item and title)
- client/src/app/router.jsx (adds /admin/users and preserves /admin dashboard + /admin/licenses)
- server/modules/user/user.controller.js
- server/modules/user/user.routes.js
- server/modules/user/user.schema.js (adds CMS-safe update schema and isActive list filter)
- server/modules/user/user.service.js (passes isActive filter through to repository)
- server/routes/routes.index.js (mounts /api/users)

API endpoints:
- GET /api/users?page=1&limit=20&search=&role=&status=&isActive=
- GET /api/users/:id
- PATCH /api/users/:id

Access:
- All endpoints require authentication and ADMIN or TEAM role.
- Only ADMIN may change a user's role.
- The CMS endpoint can assign only TEAM or USER. It cannot assign ADMIN or MEMBERSHIP.
- MEMBERSHIP role changes remain tied to license activation.
- The signed-in operator cannot change their own role/status through this endpoint.
- Owner ADMIN account is read-only through User Management.
- TEAM cannot change role/status for another TEAM account.
- CMS update schema intentionally excludes password changes.
- Status and isActive are synchronized by the controller.

Data:
- Reads from the existing Prisma User model via the existing user repository/service.
- No database schema or migration is required.
- Does not add hard-delete or password-reset functionality.

Install at the project root. Back up the target files first, extract this ZIP into the project root, and allow files to be replaced. Then run:
  npm run lint
  npm run build

After that, start the existing app and open /admin/users while signed in as ADMIN or TEAM.
