const assert = require("assert");
const { getRoutesForRole } = require("../src/lib/permissions");  // your central permission map

const roleAccessMatrix = {
  Scholar: [
    "/dashboard",
    "/dashboard/submit",
    "/dashboard/scholar/personal-details",
    "/dashboard/scholar/admission-details",
    "/dashboard/scholar/coursework",
    "/dashboard/scholar/research-works",
    "/dashboard/scholar/ideas-notes",
    "/dashboard/scholar/statistics",
    '/dashboard/notifications',
    "/dashboard/settings",
  ],
  Guide: [
    "/dashboard",
    '/dashboard/guide/personal',
    "/dashboard/theses",
    "/dashboard/my-scholars",
    "/dashboard/guide/assignments",
    "/dashboard/notifications",
    "/dashboard/settings",
  ],
  Registrar: [
    "/dashboard",
    "/dashboard/registrar/personal",
    "/dashboard/theses",
    '/dashboard/registrar/scholars',
    '/dashboard/registrar/awarded-scholars',
    "/dashboard/registrar/guides-list",
    "/dashboard/departments",
    "/dashboard/examiners",
    "/dashboard/analytics",
    "/dashboard/notifications",
    "/dashboard/settings",
  ],
  VC: [
    "/dashboard",
    '/dashboard/vc',
    "/dashboard/vc/personal",
    "/dashboard/theses",
    '/dashboard/vc/evaluations',
    "/dashboard/vc/scholars",
    '/dashboard/registrar/awarded-scholars',
    "/dashboard/registrar/guides-list",
    "/dashboard/vc/departments",
    "/dashboard/vc/examiners",
    "/dashboard/vc/analytics",
    '/dashboard/notifications',
    "/dashboard/settings",
  ]
};

let hasFailed = false;

for (const [role, allowedRoutes] of Object.entries(roleAccessMatrix)) {
  const actualRoutes = getRoutesForRole(role);

  // ✅ Check for missing permissions
  const missing = allowedRoutes.filter(r => !actualRoutes.includes(r));
  // ❌ Check for extra routes (access leakage)
  const extra = actualRoutes.filter(r => !allowedRoutes.includes(r));

  if (missing.length || extra.length) {
    console.error(`❌ Access mismatch for role: ${role}`);
    if (missing.length) console.error("   Missing:", missing);
    if (extra.length) console.error("   Extra:", extra);
    hasFailed = true;
  } else {
    console.log(`✅ ${role} permissions verified`);
  }
}

if (hasFailed) {
    process.exit(1);
} else {
    console.log("\nAll role permissions verified successfully!");
    process.exit(0);
}
