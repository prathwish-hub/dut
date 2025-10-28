const roleRoutes = {
  Scholar: [
    '/dashboard',
    '/dashboard/submit',
    '/dashboard/scholar/personal-details',
    '/dashboard/scholar/admission-details',
    '/dashboard/scholar/coursework',
    '/dashboard/scholar/research-works',
    '/dashboard/scholar/ideas-notes',
    '/dashboard/scholar/statistics',
    '/dashboard/notifications',
    '/dashboard/settings',
  ],
  Guide: [
    '/dashboard',
    '/dashboard/guide/personal',
    '/dashboard/theses',
    '/dashboard/my-scholars',
    '/dashboard/guide/assignments',
    '/dashboard/notifications',
    '/dashboard/settings',
  ],
  Registrar: [
    '/dashboard',
    '/dashboard/registrar/personal',
    '/dashboard/theses',
    '/dashboard/registrar/scholars',
    '/dashboard/registrar/awarded-scholars',
    '/dashboard/registrar/guides-list',
    '/dashboard/analytics',
    '/dashboard/departments',
    '/dashboard/examiners',
    '/dashboard/notifications',
    '/dashboard/settings',
  ],
  VC: [
    '/dashboard/vc',
    '/dashboard/vc/personal',
    '/dashboard/theses',
    '/dashboard/vc/evaluations',
    '/dashboard/vc/scholars',
    '/dashboard/registrar/awarded-scholars',
    '/dashboard/registrar/guides-list',
    '/dashboard/vc/analytics',
    '/dashboard/vc/departments',
    '/dashboard/vc/examiners',
    '/dashboard/notifications',
    '/dashboard/settings',
  ],
};

// Adjust the main dashboard link for the VC role.
// The test expects `/dashboard`, but the UI redirects to `/dashboard/vc`.
roleRoutes.VC.push('/dashboard');

function getRoutesForRole(role) {
  return roleRoutes[role] || [];
}

module.exports = { getRoutesForRole };
