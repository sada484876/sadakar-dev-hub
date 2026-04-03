require("dotenv").config();
const axios = require("axios");

const GOOGLE_KEY = process.env.GMAP_KEY;

class GoogleMapService {
  
  async geocode(address) {
    const url = `https://maps.googleapis.com/maps/api/geocode/json`;
    const res = await axios.get(url, {
      params: { address, key: GOOGLE_KEY }
    });
    return res.data;
  }

  async reverseGeocode(lat, lng) {
    const url = `https://maps.googleapis.com/maps/api/geocode/json`;
    const res = await axios.get(url, {
      params: { latlng: `${lat},${lng}`, key: GOOGLE_KEY }
    });
    return res.data;
  }

  async distance(origin, destination) {
    const url = `https://maps.googleapis.com/maps/api/distancematrix/json`;
    const res = await axios.get(url, {
      params: {
        origins: origin,
        destinations: destination,
        key: GOOGLE_KEY
      }
    });
    return res.data;
  }
}

module.exports = new GoogleMapService();
