var express = require('express');
var router = express.Router();
const admin = require('firebase-admin');
const { GeoFirestore } = require('geofirestore');
const ngeohash = require('ngeohash');
const _util = require('../services/utilService');
const { generateToken } = require('../services/jwtService');

if (!admin.apps.length) {
  const serviceAccount = require('../serviceAccountKey.json');
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();
const geoFirestore = new GeoFirestore(db);

// ========================== ROUTES ==========================
router.post('/customer', addUser);
router.post('/verify-otp', verifyOtp);
router.get('/allmerchants', getAllMerchants);
router.get('/allcustomers', getAllCustomers);
router.put('/update-user/:id', updateUser);
router.delete('/delete-user/:id', deleteUser);
router.post('/nearby-merchants', getNearbyMerchants);
router.put('/merchants/update-products/:merchantId', updateMerchantProducts);
router.get('/merchant/:id', getMerchantById);
router.get('/alladmins', getAllAdmins);



// ============================================================

function generateOTP() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}


// Get merchant (user) by ID
async function getMerchantById(req, res) {
  const { id } = req.params;

  try {
    const doc = await db.collection('users').doc(id).get();

    if (!doc.exists) {
      return res.json({
        success: false,
        message: 'User not found',
      });
    }

    return res.json({
      success: true,
      data: {
        id: doc.id,
        ...doc.data(),
      },
    });
  } catch (error) {
    console.error('Error fetching merchant by id:', error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}


async function getAllMerchants(req, res) {
  try {
    const page = +req.query._page || 1;
    const limit = +req.query._limit || 10;
    const offset = (page - 1) * limit;

    // 🔒 ONE fixed query pattern (minimal index)
    let query = db
      .collection("users")
      .where("type", "==", "merchant")
      .orderBy("createdAt", "desc");

    // total count
    const allSnap = await query.get();
    const total = allSnap.size;

    // pagination using startAfter
    let paginatedQuery = query.limit(limit);

    if (offset > 0) {
      const skipSnap = await query.limit(offset).get();
      const lastDoc = skipSnap.docs[skipSnap.docs.length - 1];
      if (lastDoc) {
        paginatedQuery = query.startAfter(lastDoc).limit(limit);
      }
    }

    const snap = await paginatedQuery.get();
    const data = snap.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    return res.json({
      success: true,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data,
    });

  } catch (error) {
    console.error("Merchant pagination error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}


async function getAllCustomers(req, res) {
  try {
    const page = +req.query._page || 1;
    const limit = +req.query._limit || 10;
    const offset = (page - 1) * limit;

    let query = db
      .collection("users")
      .where("type", "==", "customer")
      .orderBy("createdAt", "desc");

    // 🔍 Optional filters
    if (req.query.name_like) {
      query = query
        .where("name", ">=", req.query.name_like)
        .where("name", "<=", req.query.name_like + "~");
    }

    if (req.query.contact_like) {
      query = query
        .where("contact", ">=", req.query.contact_like)
        .where("contact", "<=", req.query.contact_like + "~");
    }

    // ⏳ total count
    const allSnap = await query.get();
    const total = allSnap.size;

    // 🔥 Pagination using startAfter
    let paginatedQuery = query.limit(limit);

    if (offset > 0) {
      const skipSnap = await query.limit(offset).get();
      const lastDoc = skipSnap.docs[skipSnap.docs.length - 1];
      if (lastDoc) {
        paginatedQuery = query.startAfter(lastDoc).limit(limit);
      }
    }

    const snap = await paginatedQuery.get();
    const data = snap.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    return res.status(200).json({
      success: true,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data,
    });

  } catch (error) {
    console.error("Error fetching customers:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}


// Get all admin users

async function getAllAdmins(req, res) {
  try {
    const snapshot = await db
      .collection('users')
      .where('type', '==', 'admin')
      .get();

    if (snapshot.empty) {
      return res.json({
        success: true,
        data: [],
        message: 'No admin users found',
      });
    }

    const admins = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return res.json({
      success: true,
      data: admins,
    });
  } catch (error) {
    console.error('Error fetching admins:', error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}


// Add new user (Customer / Merchant / Admin)
async function addUser(req, res) {
  const { contact, type, lat, lng, name, address, category, role } = req.body;

  try {
    if (!contact)
      return res
        .status(400)
        .json({ success: false, message: "Contact number is required" });

    const userRef = db.collection("users");
    const snapshot = await userRef.where("contact", "==", contact).get();

    // Generate OTP for customer or merchant (not needed for admin created accounts)
    const otp = generateOTP();
    // Still update OTP for login
      await db.collection('otp_verifications').doc(contact).set({
        otp,
        createdAt: Date.now(),
        expiresAt: Date.now() + 5 * 60 * 1000,
      });

    // If user already exists
    if (!snapshot.empty) {
      const doc = snapshot.docs[0];
      console.log(`User already exists: ${contact}`);
      return res.json({
        success: true,
        message: "User already exists",
        data: { id: doc.id, ...doc.data(), otp },
      });

    }

    // Common user data
    const newUser = {
      contact,
      name: name || "",
      type: type || "customer", // Default to 'customer' for direct login
      address: address || "",
      createdAt: Date.now(),
    };

    // Case 1: Admin creates a new Admin user
    if (type === "admin") {
      newUser.role = role; // e.g. "operator", "manager"
      await userRef.add(newUser);
      console.log("Admin user created:", newUser.name);
    }

    // Case 2: Admin creates Merchant user
    else if (type === "merchant") {
      if (!lat || !lng) {
        return res.json({
          success: false,
          message: "Latitude and Longitude are required for merchants.",
        });
      }

      const geoUsers = geoFirestore.collection("users");
      await geoUsers.add({
        ...newUser,
        category: category || null,
        isActive: false,
        coordinates: new admin.firestore.GeoPoint(lat, lng),
        g: {
          geopoint: new admin.firestore.GeoPoint(lat, lng),
          geohash: require("ngeohash").encode(lat, lng),
        },
      });
      console.log("Merchant added:", newUser.name);
    }

    // Case 3: Direct login or sign-up from mobile app → Customer
    else {
      await userRef.add(newUser);
      console.log("Customer registered:", newUser.contact);
    }

    //  Response
    return res.json({
      success: true,
      message: "User created successfully",
      data: {newUser,otp}
    });
  } catch (error) {
    console.error(" Error in addUser:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
}



//  Verify OTP
async function verifyOtp(req, res) {
  const { contact, otp } = req.body;

  if (!contact || !otp) {
    return res.json({ success: false, message: 'contact and otp are required' });
  }

  try {
    const otpRef = db.collection('otp_verifications').doc(contact);
    const otpDoc = await otpRef.get();

    if (!otpDoc.exists) {
      return res.json({ success: false, message: 'OTP not found or expired.' });
    }

    const data = otpDoc.data();
    if (Date.now() > data.expiresAt) {
      await otpRef.delete();
      return res.json({ success: false, message: 'OTP expired.' });
    }

    if (data.otp !== otp) {
      return res.json({ success: false, message: 'Invalid OTP.' });
    }

    await otpRef.delete();

    const userSnapshot = await db.collection('users').where('contact', '==', contact).get();
    if (userSnapshot.empty) {
      return res.json({ success: false, message: 'User not found.' });
    }

    const userDoc = userSnapshot.docs[0];
    const userData = { id: userDoc.id, ...userDoc.data() };

    const token = generateToken(userData);


    return res.json({ success: true, message: 'OTP verified successfully', data: userData, token });

  } catch (error) {
    console.error('Error verifying OTP:', error);
    return res.json({ success: false, message: error.message });
  }
}

// ================= Nearby Merchants Function =================
async function getNearbyMerchants(req, res) {
  const { lat, lng } = req.body;

  if (lat == null || lng == null) {
    return res.json({
      success: false,
      message: 'lat & lng are required',
    });
  }

  try {
    const geoUsers = geoFirestore.collection('users');

    const query = geoUsers.near({
      center: new admin.firestore.GeoPoint(Number(lat), Number(lng)),
      radius: 2, // KM
    });

    const snapshot = await query.get();

    const merchants = [];
    const categoryMap = new Map();

    snapshot.docs.forEach((doc) => {
      const data = doc.data();

      // Only active merchants
      if (data.type !== 'merchant') return;
      if (data.isActive === false) return;

      // ===== Merchants =====
      merchants.push({
        id: doc.id,
        name: data.name || '',
        contact: data.contact || '',
        category: data.category || null,
        address: data.address || '',
        latitude: data.coordinates?.latitude,
        longitude: data.coordinates?.longitude,
        products: data.products || [],
        isActive: true
      });

      // ===== Categories =====
      if (data.category?.id && !categoryMap.has(data.category.id)) {
        categoryMap.set(data.category.id, {
          id: data.category.id,
          name: data.category.name,
          description: data.category.description || '',
          image: data.category.image || ''
        });
      }
    });

    return res.json({
      success: true,
      merchants,
      categories: Array.from(categoryMap.values())
    });

  } catch (error) {
    console.error('Error fetching nearby merchants:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch nearby merchants',
      error: error.message,
    });
  }
}

//  Update user details
async function updateUser(req, res) {
  const { id } = req.params;
  const updateData = req.body;

  try {
    if (!id) {
      return res.status(400).json({ success: false, message: "User ID is required" });
    }

    const userRef = db.collection("users").doc(id);
    const doc = await userRef.get();

    if (!doc.exists) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    //  Restrict which fields can be updated
    const existingUser = doc.data();
    const allowedFields = ["name", "contact", "role", "type", "address", "category"];
    if (existingUser.type === "merchant") {
      allowedFields.push("isActive");
    }
    const safeData = {};
    
    for (const key of allowedFields) {
      if (updateData[key] !== undefined) safeData[key] = updateData[key];
    }

    await userRef.update({
      ...safeData,
      updatedAt: Date.now(),
    });

    return res.json({ success: true, message: "User updated successfully" });
  } catch (error) {
    console.error(" Error updating user:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
}

//  Delete User
async function deleteUser(req, res) {
  const { id } = req.params;

  try {
    if (!id) {
      return res.status(400).json({ success: false, message: "User ID is required" });
    }

    const userRef = db.collection("users").doc(id);
    const doc = await userRef.get();

    if (!doc.exists) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    await userRef.delete();

    return res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    console.error(" Error deleting user:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Update merchant's products
async function updateMerchantProducts(req, res) {
  const { merchantId } = req.params;
  const { products } = req.body; // array of product IDs

  if (!products || !Array.isArray(products)) {
    return res.status(400).json({
      success: false,
      message: 'Products array required',
    });
  }

  try {
    const merchantRef = db.collection('users').doc(merchantId);
    await merchantRef.update({
      products,
      updatedAt: Date.now(),
    });

    return res.json({
      success: true,
      message: 'Merchant products updated successfully',
    });
  } catch (error) {
    console.error('Error updating merchant products:', error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}



module.exports = router;
