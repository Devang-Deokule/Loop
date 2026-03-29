const { Expo } = require('expo-server-sdk');
const expo = new Expo();

const sendPush = async (pushToken, title, body) => {
  if (!Expo.isExpoPushToken(pushToken)) {
    console.warn('Invalid Expo push token:', pushToken);
    return;
  }

  try {
    await expo.sendPushNotificationsAsync([
      { to: pushToken, sound: 'default', title, body },
    ]);
  } catch (err) {
    console.error('Push notification error:', err.message);
  }
};

module.exports = { sendPush };
