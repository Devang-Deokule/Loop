const User = require('../models/User');

// POST /user/register
// Called once after Firebase signup — safe to call on re-login too
const registerUser = async (req, res, next) => {
  try {
    const { name, expoPushToken } = req.body;
    const { uid, email } = req.user;

    if (!name) return res.status(400).json({ error: 'name is required' });

    const user = await User.findOneAndUpdate(
      { firebaseUid: uid },
      { firebaseUid: uid, email, name, expoPushToken: expoPushToken || null },
      { new: true, upsert: true }
    );

    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
};

// PATCH /user/push-token
// Called when Expo push token refreshes
const updatePushToken = async (req, res, next) => {
  try {
    const { expoPushToken } = req.body;
    if (!expoPushToken) return res.status(400).json({ error: 'expoPushToken is required' });

    await User.findOneAndUpdate(
      { firebaseUid: req.user.uid },
      { expoPushToken }
    );

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

module.exports = { registerUser, updatePushToken };
