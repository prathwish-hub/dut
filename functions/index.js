// functions/index.js
const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();

const db = admin.firestore();

/**
 * Helper: write activity log
 */
async function writeActivityLog({ userId = null, action, thesisId = null, meta = {} }) {
  const docRef = db.collection('activityLogs').doc();
  await docRef.set({
    userId,
    action,
    thesisId,
    meta,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });
  return docRef.id;
}

/**
 * Lightweight analytics update:
 * Keep a single doc /analyticsCache/university-stats with simple aggregates:
 * - totalTheses
 * - countsByStatus: { Submitted: x, WithGuide: y, ... }
 * - countsByDepartment: { CompSci: x, Physics: y, ... }
 * - awardedCount
 * - avgTimeToVCDays (approx)
 *
 * This updates on every thesis write. For heavy workloads, use scheduled functions to precompute.
 */
exports.onThesisWrite = functions.firestore.document('theses/{thesisId}')
  .onWrite(async (change, context) => {
    const thesisId = context.params.thesisId;
    const before = change.before.exists ? change.before.data() : null;
    const after = change.after.exists ? change.after.data() : null;

    // Create an activity log entry for this change
    let action = 'thesis.updated';
    let userId = null;
    if (!before && after) {
      action = 'thesis.created';
      userId = after.scholarId || null;
    } else if (before && !after) {
      action = 'thesis.deleted';
      userId = null;
    } else {
      // updated: try to find who changed from audit fields (client should include updatedBy in meta optionally)
      userId = (after && after._lastUpdatedBy) || null;
    }

    try {
      await writeActivityLog({ userId, action, thesisId, meta: { before: before ? { status: before.status } : null, after: after ? { status: after.status } : null } });
    } catch (err) {
      console.error('Failed to write activity log', err);
    }

    // Recompute lightweight aggregates: counts and avg time to VC for the thesis' department
    try {
      // Get all theses (acceptable for small demos). For production use aggregated/scheduled approach.
      const snapshot = await db.collection('theses').get();
      const totals = { totalTheses: 0, awardedCount: 0, countsByStatus: {}, countsByDepartment: {}, totalTimeToVCDays: 0, timeToVCSamples: 0 };

      snapshot.forEach(doc => {
        const d = doc.data();
        totals.totalTheses += 1;
        const st = (d.status || 'unknown');
        totals.countsByStatus[st] = (totals.countsByStatus[st] || 0) + 1;
        const dept = d.department || 'Unknown';
        totals.countsByDepartment[dept] = (totals.countsByDepartment[dept] || 0) + 1;
        if (d.status === 'Awarded' || d.awardedOn) {
          totals.awardedCount += 1;
        }
        if (d.vcApprovalDate && d.submissionDate) {
          try {
            const submitted = new Date(d.submissionDate._seconds ? d.submissionDate._seconds * 1000 : d.submissionDate).getTime();
            const vc = new Date(d.vcApprovalDate._seconds ? d.vcApprovalDate._seconds * 1000 : d.vcApprovalDate).getTime();
            if (!isNaN(vc) && !isNaN(submitted) && vc > submitted) {
              totals.totalTimeToVCDays += (vc - submitted) / (1000 * 60 * 60 * 24);
              totals.timeToVCSamples += 1;
            }
          } catch (e) {
            // ignore parsing errors
          }
        }
      });

      const avgTimeToVCDays = totals.timeToVCSamples ? (totals.totalTimeToVCDays / totals.timeToVCSamples) : null;

      const cacheRef = db.collection('analyticsCache').doc('university-stats');
      await cacheRef.set({
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        totalTheses: totals.totalTheses,
        awardedCount: totals.awardedCount,
        countsByStatus: totals.countsByStatus,
        countsByDepartment: totals.countsByDepartment,
        avgTimeToVCDays,
      }, { merge: true });

    } catch (err) {
      console.error('Failed to update analyticsCache', err);
    }

    return null;
  });

/**
 * Callable or HTTP-triggered rebuild (for heavier computation)
 * Use as an admin-only endpoint or schedule it.
 */
exports.recomputeAnalytics = functions.https.onRequest(async (req, res) => {
  // Basic auth check: in production secure with IAM or callable functions & check context.auth
  // For emulator/testing: allow local invocation
  try {
    // Do a heavier aggregation (theses per year, dept, avg times, plagiarism stats)
    const snapshot = await db.collection('theses').get();
    const byDept = {};
    const byYear = {};
    let total = 0;
    let awarded = 0;
    let totalTime = 0;
    let samples = 0;

    snapshot.forEach(doc => {
      const d = doc.data();
      total += 1;
      const dept = d.department || 'Unknown';
      byDept[dept] = (byDept[dept] || 0) + 1;

      const year = d.submissionDate && d.submissionDate._seconds ? new Date(d.submissionDate._seconds * 1000).getFullYear() : 'Unknown';
      byYear[year] = (byYear[year] || 0) + 1;

      if (d.status === 'Awarded' || d.awardedOn) awarded += 1;

      if (d.vcApprovalDate && d.submissionDate) {
        try {
          const submitted = new Date(d.submissionDate._seconds * 1000).getTime();
          const vc = new Date(d.vcApprovalDate._seconds * 1000).getTime();
          if (!isNaN(vc) && !isNaN(submitted) && vc > submitted) {
            totalTime += (vc - submitted) / (1000 * 60 * 60 * 24);
            samples++;
          }
        } catch (e) {}
      }
    });

    const avgTime = samples ? totalTime / samples : null;
    const cacheDoc = {
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      totalTheses: total,
      awardedCount: awarded,
      byDept,
      byYear,
      avgTimeToVCDays: avgTime
    };

    await db.collection('analyticsCache').doc('university-stats').set(cacheDoc, { merge: true });
    // also write a system activity log
    await writeActivityLog({ userId: 'system', action: 'analytics.recompute', thesisId: null, meta: { result: 'ok' } });

    res.status(200).send({ ok: true, message: 'Recomputed analytics' });
  } catch (err) {
    console.error('recomputeAnalytics error', err);
    res.status(500).send({ ok: false, error: err.message });
  }
});
