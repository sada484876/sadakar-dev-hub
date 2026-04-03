const express = require("express");
const router = express.Router();
const admin = require("firebase-admin");
const db = admin.firestore();

/** --------------------------------------
 *  FORMAT TIME (12-HOUR FORMAT)
 * -------------------------------------- */
function formatTime(date) {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  });
}

/** --------------------------------------
 *  GET SLOT CONFIG
 * -------------------------------------- */
async function getSlotConfig() {
  const doc = await db.collection("slotConfig").doc("global").get();
  return doc.data() || {};
}

/** --------------------------------------
 *  UPDATE SLOT CONFIG
 * -------------------------------------- */
async function updateSlotConfig(data) {
  return db.collection("slotConfig").doc("global").set(data, { merge: true });
}

/** --------------------------------------
 *  GENERATE SAME-DAY SLOTS
 * -------------------------------------- */
function generateSameDaySlots(config) {
  if (!config.sameDayEnabled) {
    return { enabled: false, slots: [] };
  }

  // Current time
  const now = new Date();
  const slots = [];

  // Start & end times from config
  const [sH, sM] = config.sameDayStartTime.split(":");
  const [eH, eM] = config.sameDayEndTime.split(":");

  // Base start time = today at sameDayStartTime
  let start = new Date(now);
  start.setHours(sH, sM, 0, 0);

  // Apply cutoff ONLY if current time crossed start time
  const cutoffTime = new Date(now.getTime() + config.sameDayCutoffMinutes * 60000);
  if (cutoffTime > start) {
    start = cutoffTime;
  }

  // End time = today at sameDayEndTime
  let end = new Date(now);
  end.setHours(eH, eM, 0, 0);

  while (start < end) {
    let endSlot = new Date(start.getTime() + config.sameDaySlotDuration * 60000);
    if (endSlot > end) break;

    slots.push(`${formatTime(start)} - ${formatTime(endSlot)}`);
    start = endSlot;
  }

  return {
    enabled: true,
    date: now.toISOString().split("T")[0],
    slots
  };
}


/** --------------------------------------
 *  GENERATE SCHEDULED SLOTS
 * -------------------------------------- */
function generateScheduledSlots(config) {
  if (!config.scheduledEnabled) {
    return { enabled: false, data: [] };
  }

  const now = new Date();
  const scheduled = [];

  const [sH, sM] = config.scheduledStartTime.split(":");
  const [eH, eM] = config.scheduledEndTime.split(":");

  for (let i = 1; i <= config.scheduledDays; i++) {
    const date = new Date();
    date.setDate(now.getDate() + i);

    const daySlots = [];

    let start = new Date(date);
    start.setHours(sH, sM, 0, 0);

    let end = new Date(date);
    end.setHours(eH, eM, 0, 0);

    while (start < end) {
      let endSlot = new Date(start.getTime() + config.scheduledSlotDuration * 60000);
      if (endSlot > end) break;

      daySlots.push(`${formatTime(start)} - ${formatTime(endSlot)}`);
      start = endSlot;
    }

    scheduled.push({
      date: date.toISOString().split("T")[0],
      slots: daySlots
    });
  }

  return {
    enabled: true,
    days: config.scheduledDays,
    data: scheduled
  };
}

/** --------------------------------------
 *  MASTER FUNCTION: GET ALL SLOTS
 * -------------------------------------- */
async function getAllSlots() {
  const config = await getSlotConfig();

  const sameDay = generateSameDaySlots(config);
  const scheduled = generateScheduledSlots(config);

  return {
    success: true,
    sameDay,
    scheduled
  };
}

/** --------------------------------------
 *  CONTROLLERS
 * -------------------------------------- */

// USER: GET ALL SLOTS
async function getAllSlotsController(req, res) {
  try {
    const slots = await getAllSlots();
    res.json(slots);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// ADMIN: GET CONFIG
async function getSlotConfigController(req, res) {
  try {
    const config = await getSlotConfig();
    res.json({ success: true, config });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// ADMIN: UPDATE CONFIG
async function updateSlotConfigController(req, res) {
  try {
    await updateSlotConfig(req.body);
    res.json({ success: true, message: "Slot configuration updated." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

/** --------------------------------------
 *  ROUTES
 * -------------------------------------- */

router.get("/slots", getAllSlotsController);
router.get("/slot-config", getSlotConfigController);
router.post("/slot-config", updateSlotConfigController);

module.exports = router;
