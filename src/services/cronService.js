const cron         = require('node-cron');
const User         = require('../models/User');
const { sendPush } = require('./pushService');

// Daily reminder at 8:00 AM — nudge users to log their first meal
cron.schedule('0 8 * * *', async () => {
  console.log('[CRON] Sending daily meal reminder...');
  try {
    const users = await User.find({ expoPushToken: { $ne: null } });
    for (const user of users) {
      await sendPush(
        user.expoPushToken,
        '🥗 Daily check-in',
        'Log your first meal to stay on track!'
      );
    }
    console.log(`[CRON] Reminders sent to ${users.length} users`);
  } catch (err) {
    console.error('[CRON] Error sending reminders:', err.message);
  }
});
