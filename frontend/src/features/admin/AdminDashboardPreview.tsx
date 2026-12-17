import AdminDashboard from "./AdminDashboard";
import type { AdminAuditEvent, AdminSession } from "./admin.service";

const today = new Date();
today.setUTCHours(0, 0, 0, 0);

function eventTime(daysAgo: number, hour: number): string {
  const date = new Date(today);
  date.setUTCDate(date.getUTCDate() - daysAgo);
  date.setUTCHours(hour, 0, 0, 0);
  return date.toISOString();
}

const previewSession: AdminSession = {
  status: "AUTHENTICATED",
  accountId: "local-preview-super-admin",
  administratorId: "SA@DEMO000001",
  displayName: "Sample Super Admin",
  category: "SUPER_ADMIN",
  authenticatedAt: eventTime(0, 10),
  mfaAt: eventTime(0, 10),
  expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
};

const previewEvents: AdminAuditEvent[] = [
  { id: "preview-01", actorId: previewSession.administratorId, targetId: previewSession.accountId, event: "LOGIN_SUCCEEDED", occurredAt: eventTime(0, 10) },
  { id: "preview-02", actorId: previewSession.administratorId, targetId: previewSession.accountId, event: "MFA_VERIFIED", occurredAt: eventTime(0, 10) },
  { id: "preview-03", actorId: previewSession.administratorId, targetId: "MD@DEMO000002", event: "INVITATION_CREATED", occurredAt: eventTime(1, 15) },
  { id: "preview-04", actorId: previewSession.administratorId, targetId: previewSession.accountId, event: "REAUTHENTICATED", occurredAt: eventTime(2, 12) },
  { id: "preview-05", actorId: previewSession.administratorId, targetId: "MD@DEMO000003", event: "ACCOUNT_SUSPENDED", occurredAt: eventTime(4, 14) },
  { id: "preview-06", actorId: previewSession.administratorId, targetId: previewSession.accountId, event: "RECOVERY_CODES_GENERATED", occurredAt: eventTime(6, 11) },
  { id: "preview-07", actorId: previewSession.administratorId, targetId: "MD@DEMO000004", event: "ACCOUNT_PROVISIONED", occurredAt: eventTime(8, 16) },
  { id: "preview-08", actorId: null, targetId: null, event: "LOGIN_FAILED", occurredAt: eventTime(9, 9) },
  { id: "preview-09", actorId: previewSession.administratorId, targetId: "MD@DEMO000005", event: "ENROLLMENT_COMPLETED", occurredAt: eventTime(11, 13) },
  { id: "preview-10", actorId: previewSession.administratorId, targetId: previewSession.accountId, event: "LOGOUT", occurredAt: eventTime(13, 18) },
];

const previewData = { auditEvents: previewEvents };
const previewCapabilities = [
  "ADMINISTRATOR_PROVISIONING",
  "SECURITY_AUDIT",
  "MEMBER_MANAGEMENT_BOUNDARY",
  "MODERATION_BOUNDARY",
  "PLATFORM_CONFIGURATION_BOUNDARY",
];

export default function AdminDashboardPreview() {
  return (
    <AdminDashboard
      session={previewSession}
      capabilities={previewCapabilities}
      previewData={previewData}
    />
  );
}
