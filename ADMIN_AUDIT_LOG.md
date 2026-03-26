# Admin Audit Log

## 2026-03-26 04:02:48 +07

- Operator: admin (via /api/admin/login)
- Scope: User U001 restoration
- Changes:
  - User status: banned -> active
  - User balance: 1888.88 -> 1500.5
  - User KYC: pending -> verified
- Related actions:
  - Created KYC request: KYCD5F4E599
  - Reviewed KYC request as verified
- Verification:
  - Final user state confirmed via GET /api/users/U001
  - Result: status=active, balance=1500.5, kyc=verified
