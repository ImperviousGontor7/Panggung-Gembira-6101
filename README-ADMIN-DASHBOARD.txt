IMPERVIOUS ADMIN DASHBOARD — PHASE 1 (UI FOUNDATION)

Files included:
- client/src/app/router.jsx (adds /admin dashboard route and preserves /admin/licenses)
- client/src/layouts/AdminLayout.jsx (responsive admin shell, sidebar groups, topbar, profile menu)
- client/src/features/admin/pages/AdminDashboardPage.jsx (new dashboard overview page)

Install from the project root. Back up the three target files first, then extract this ZIP into the project root and allow files to be replaced.

Access policy retained:
- AdminRoute continues to guard /admin and its nested routes for ADMIN and TEAM.
- License Codes menu and Create New shortcut are displayed only to ADMIN.
- LicenseCodesPage remains at /admin/licenses and retains its own ADMIN-only guard.

Data integrity:
- Dashboard statistic cards and charts intentionally show placeholders. No sample counts, revenue, activity, or fabricated analytics are displayed.
- The next phase is to add backend endpoints and connect real counts/activity/analytics.
- Sidebar entries marked Soon are visual placeholders and are not navigable yet.

No database schema, authentication logic, API endpoints, or environment files are changed.
