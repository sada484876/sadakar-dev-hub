const express = require("express");
const router = express.Router();
const { db } = require("../config/firebase");
const admin = require('firebase-admin'); // Firebase Admin SDK


// Test Firestore connection
router.get("/test", async (req, res) => {
  try {
    const snapshot = await db.collection("testCollection").get();
    const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.status(200).json({ success: true, data: docs });
  } catch (error) {
    console.error("Firestore error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/add", async (req, res) => {
  try {
    const { name, role } = req.body;
    await db.collection("testCollection").add({ name, role });
    res.status(200).json({ success: true, message: "Data added successfully" });
  } catch (error) {
    console.error("Firestore error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});


module.exports = router;
