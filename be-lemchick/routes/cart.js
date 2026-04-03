const express = require("express");
const router = express.Router();
const admin = require("firebase-admin");

const db = admin.firestore();

/* -----------------------------------------
   1. ADD ITEM TO CART
--------------------------------------------*/
router.post("/add", async (req, res) => {
  try {
    const { userId, productId, name, price, type, qty, total, merchantId } = req.body;

    if (!userId || !productId)
      return res.status(400).json({ success: false, message: "Missing userId or productId" });

    const itemRef = db
      .collection("carts")
      .doc(userId)
      .collection("items")
      .doc(productId);

    const itemDoc = await itemRef.get();

    if (itemDoc.exists) {
      // Increase quantity if item already exists
      await itemRef.update({
        quantity: admin.firestore.FieldValue.increment(quantity || 1)
      });
    } else {
      // Create new item
      await itemRef.set({
        productId,
        merchantId,
        name,
        price,
        type,
        qty,
        total,
        createdAt: Date.now(),
      });
    }

    res.json({ success: true, message: "Item added to cart" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/* -----------------------------------------
   2. GET USER CART
--------------------------------------------*/
router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const itemsRef = db.collection("carts").doc(userId).collection("items");
    const snapshot = await itemsRef.get();

    let items = [];
    let cartTotal = 0;
    let itemCount = 0;

    snapshot.forEach((doc) => {
      const data = doc.data();

      items.push({ ...data });   // total already stored

      cartTotal += data.total;   // use stored total directly
      // Count only number of items, not qty for weight type
  if (data.type === "UNIT") {
    itemCount += data.qty;        // unit increment
  } else {
    itemCount += 1;               // weight item counts as 1
  }
    });

    res.json({
      success: true,
      items,
      cartTotal,
      itemCount
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/* -----------------------------------------
   3. UPDATE QUANTITY
--------------------------------------------*/

router.post("/update", async (req, res) => {
  try {
    const { userId, productId, qty, total } = req.body;
    

    await db.collection("carts")
      .doc(userId)
      .collection("items")
      .doc(productId)
      .update({ qty, total });

    res.json({ success: true, message: "Cart updated" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});


/* -----------------------------------------
   4. REMOVE ITEM FROM CART
--------------------------------------------*/

router.delete("/remove/:userId/:productId", async (req, res) => {
  try {
    const { userId, productId } = req.params;

    await db.collection("carts")
      .doc(userId)
      .collection("items")
      .doc(productId)
      .delete();

    res.json({ success: true, message: "Item removed" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});


/* -----------------------------------------
   5. CLEAR CART
--------------------------------------------*/
router.delete("/clear/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const itemsRef = db.collection("carts").doc(userId).collection("items");
    const snapshot = await itemsRef.get();

    const batch = db.batch();
    snapshot.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();

    res.json({ success: true, message: "Cart cleared" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
