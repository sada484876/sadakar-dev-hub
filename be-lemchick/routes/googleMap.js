const express = require("express");
const router = express.Router();
const googleService = require("../services/googleMapService");


// -----------------------------
// ROUTE ASSIGNMENT
// -----------------------------
router.post("/geocode", geocode);
router.post("/reverse-geocode", reverseGeocode);
router.post("/distance", getDistance);

// -----------------------------
// FUNCTIONS
// -----------------------------

// 1. Geocode Function
async function geocode(req, res) {
  try {
    const { address } = req.body;
    const result = await googleService.geocode(address);
    res.json(result);
  } catch (err) {
    res.json({ error: err.message });
  }
}

// 2. Reverse Geocode Function
async function reverseGeocode(req, res) {
  try {
    const { lat, lng } = req.body;
    const result = await googleService.reverseGeocode(lat, lng);
    res.json(result);
  } catch (err) {
    res.json({ error: err.message });
  }
}

// 3. Distance Function
async function getDistance(req, res) {
  try {
    const { origin, destination } = req.body;
    const result = await googleService.distance(origin, destination);
    res.json(result);
  } catch (err) {
    res.json({ error: err.message });
  }
}



module.exports = router;
