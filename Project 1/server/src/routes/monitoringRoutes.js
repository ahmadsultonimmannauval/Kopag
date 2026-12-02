const express = require('express');
const Sentry = require('@sentry/node');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

// Temporary, authenticated test endpoint for the Meeting 12 Sentry evidence.
// Keep SENTRY_TEST_ENDPOINT_ENABLED=false after the demonstration.
router.post('/sentry-test', authenticate, authorize('OWNER'), async (req, res) => {
  if (process.env.SENTRY_TEST_ENDPOINT_ENABLED !== 'true') {
    return res.status(404).json({ success: false, message: 'Endpoint pengujian tidak diaktifkan' });
  }

  const eventId = Sentry.captureException(
    new Error('KOPAG_SENTRY_TEST_EVENT - Meeting 12 server integration')
  );
  await Sentry.flush(3000);

  return res.status(202).json({
    success: true,
    message: 'Event pengujian dikirim ke Sentry. Periksa Issues pada project Sentry.',
    eventId,
  });
});

module.exports = router;
