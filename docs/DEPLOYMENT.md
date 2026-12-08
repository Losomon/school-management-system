# Deployment

## 1. Architecture

Production architecture:

```text
User
 │
 ▼
Frontend (Vercel)  ──/api/* rewrite──▶  Backend API (Railway/Render)
                                           │
                                           ├── PostgreSQL (managed, daily backups + PITR)
                                           ├── Redis ──▶ Worker (jobs: PDFs, notifications, imports)
                                           ├── File Storage (private S3/R2 bucket)
                                           └── External Services (email, SMS, M-Pesa)
```

The public school website is served from the same domain (public routes) or a separate static/SSR app calling the same API.

---

# 2. Frontend

Recommended platform:

```text
Vercel
```

Build:

```bash
npm run build
```

Environment variables:

```text
VITE_API_URL=
```

---

# 3. Backend

Recommended platforms:

- Railway
- Render
- VPS
- Other production Node.js hosting

Environment variables:

```text
NODE_ENV=production
PORT=
DATABASE_URL=
JWT_SECRET=                  # >= 32 random chars
JWT_REFRESH_SECRET=          # >= 32 random chars
CORS_ORIGIN=                 # web origin(s), comma separated
ACCESS_TOKEN_TTL_SECONDS=900
REFRESH_TOKEN_TTL_DAYS=7
REDIS_URL=                   # when jobs/notifications are added
STORAGE_BUCKET= / STORAGE_ENDPOINT= / STORAGE_ACCESS_KEY= / STORAGE_SECRET_KEY=
SMS_API_KEY= / EMAIL_API_KEY=   # when notifications are added
```

Run `pnpm db:migrate` as the release command on every deploy. Run `pnpm db:seed` once.

Production secrets must never be committed to Git.

---

# 4. Database

Production database:

```text
PostgreSQL
```

Requirements:

- Automated backups
- Restricted access
- Strong credentials
- Connection encryption
- Migration management

---

# 5. File Storage

School documents should use dedicated object storage.

Examples:

- Cloudflare R2
- AWS S3
- Cloudinary

Do not store large uploaded files directly inside the PostgreSQL database.

---

# 6. Domains

Production may use:

```text
schoolmanagement.example
api.schoolmanagement.example
```

---

# 6A. Cookies and domains (important)

The refresh-token cookie is `SameSite=Strict`, scoped to `/api/v1/auth`. The browser must see the API as the same site as the web app. Use one of:

- Proxy `/api/*` from the web domain to the API (Vercel rewrite). Recommended: everything is same-origin.
- Host web and API under one parent domain (`app.school.ke`, `api.school.ke`) and set the cookie domain accordingly.

If this is wrong, login succeeds but sessions will not refresh.

---

# 7. HTTPS

All production traffic must use HTTPS.

---

# 8. CI/CD

Recommended workflow:

```text
Developer
   ↓
Git
   ↓
Pull Request
   ↓
Tests
   ↓
Build
   ↓
Review
   ↓
Deployment
```

---

# 9. Environment Separation

Use separate environments:

```text
Development
Testing/Staging
Production
```

Never use production credentials during local development.

---

# 10. Monitoring

Production should monitor:

- API errors
- Server health
- Database health
- Response time
- Authentication failures
- Storage usage
- Application uptime

---

# 11. Backup Strategy

Backups should include:

- Database (daily full + point-in-time recovery, stored in a second region, encrypted)
- Object storage (uploaded documents, report-form PDFs): versioning or replication
- Configuration and secrets inventory (stored securely, not in Git)

Targets: RPO <= 24 h (<= 1 h with PITR), RTO <= 8 h. Restore test every quarter.

Backups should be periodically tested through restoration.

---

# 12. Production Checklist

Before launch:

- [ ] HTTPS enabled
- [ ] Environment variables configured
- [ ] Database migrations complete
- [ ] Database backups enabled
- [ ] Authentication tested
- [ ] RBAC tested
- [ ] API security tested
- [ ] File uploads secured
- [ ] Error monitoring enabled
- [ ] Production build tested
- [ ] Mobile responsiveness tested
- [ ] User acceptance testing completed
- [ ] Redis and worker running (once jobs are enabled)
- [ ] Web-to-API cookie/proxy setup verified (session refresh works)
- [ ] Seed admin password changed; default secrets replaced
- [ ] App database role cannot UPDATE/DELETE append-only tables
- [ ] Restore test completed
- [ ] Domain, SSL and monitoring/alerts configured
