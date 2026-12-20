const Settings = require("../models/Settings");

const getSettingsDocument = async () => {
  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({});
  return settings;
};

exports.getSettings = async (req, res) => {
  try {
    const settings = await getSettingsDocument();
    res.status(200).json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to read settings" });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const allowed = ["loanPeriodDays", "finePerDay", "maxBooksPerMember", "maxUnpaidFine"];
    const updates = {};
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) updates[key] = Number(req.body[key]);
    });

    for (const [key, value] of Object.entries(updates)) {
      if (!Number.isFinite(value) || value < 0 || (key !== "finePerDay" && key !== "maxUnpaidFine" && value < 1)) {
        return res.status(400).json({ success: false, message: `Invalid value for ${key}` });
      }
    }

    const settings = await getSettingsDocument();
    Object.assign(settings, updates);
    await settings.save();
    res.status(200).json({ success: true, message: "Settings updated", settings });
  } catch (error) {
    res.status(400).json({ success: false, message: "Failed to update settings" });
  }
};
