const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');
const db = admin.firestore();

router.post('/createorder', createOrder);
router.get('/allorders', getAllOrders);
router.get('/merchant-orders/:merchantId', getMerchantOrders);
router.post('/update-status', updateOrderStatus);


//Create Order
async function createOrder(req, res) {
  try {
    const {
      userId,
      userContact = '',
      userLatLng = null,
      userAddress = '',
      items = [],
      totalAmount = 0,
      paymentMethod = 'cash',
      deliverySlot = null,
    } = req.body;

    // Check required fields
    if (!userId || !items.length) {
      return res.status(400).json({
        success: false,
        message: 'userId and items are required',
      });
    }

    // -------------------------------
    // GROUP ITEMS per merchant
    // -------------------------------
    const itemsByMerchantMap = {};

    for (const item of items) {
      const mid = item.merchantId;
      if (!itemsByMerchantMap[mid]) {
        itemsByMerchantMap[mid] = {
          merchantId: mid,
          status: "new",
          totalAmount: 0,
          updatedAt: Date.now(),
          items: []
        };
      }

      // Add item
      itemsByMerchantMap[mid].items.push(item);

      // Calculate merchant total
      const qty = item.qty || 1;
      const price = item.price || 0;
      itemsByMerchantMap[mid].totalAmount += qty * price;
    }

    // Convert map → array
    const itemsByMerchant = Object.values(itemsByMerchantMap);


    // -------------------------------
    // Create invoice number
    // -------------------------------
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const monthPrefix = `${year}${month}`;

    const snapshot = await db.collection('orders')
      .where('invoiceNo', '>=', monthPrefix)
      .where('invoiceNo', '<', `${monthPrefix}9999`)
      .orderBy('invoiceNo', 'desc')
      .limit(1)
      .get();

    let nextNumber = 1;
    if (!snapshot.empty) {
      const lastInvoice = snapshot.docs[0].data().invoiceNo;
      const lastSeq = parseInt(lastInvoice.slice(6));
      nextNumber = lastSeq + 1;
    }

    const invoiceNo = `${monthPrefix}${String(nextNumber).padStart(4, '0')}`;


    // -------------------------------
    // Create Order
    // -------------------------------
    const docRef = db.collection('orders').doc();

    const newOrder = {
      id: docRef.id,
      userId,
      userContact,
      userLatLng,
      userAddress,

      // FINAL STRUCTURE
      itemsByMerchant,

      totalAmount,  // Full order total
      paymentMethod,
      invoiceNo,
      deliverySlot,
      createdAt: admin.firestore.Timestamp.now(),
      updatedAt: admin.firestore.Timestamp.now()
  
    };

    await docRef.set(newOrder);

    res.json({ success: true, data: newOrder });

  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ success: false, message: error.message });
  }
}


// Update Order Status (simple function)
async function updateOrderStatus(req, res) {
  try {
    const { orderId, merchantId, status } = req.body;

    if (!orderId || !merchantId || !status) {
      return res.status(400).json({
        success: false,
        message: "orderId, merchantId and status are required",
      });
    }

    const orderRef = db.collection("orders").doc(orderId);
    const orderSnap = await orderRef.get();

    if (!orderSnap.exists) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const orderData = orderSnap.data();
    let itemsByMerchant = orderData.itemsByMerchant || [];

    // Find merchant block
    const index = itemsByMerchant.findIndex(m => m.merchantId === merchantId);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: "Merchant block not found in this order",
      });
    }

    // Update merchant's status
    itemsByMerchant[index].status = status;
    itemsByMerchant[index].updatedAt = Date.now();

    // Save the updated structure back
    await orderRef.update({
      itemsByMerchant,
      updatedAt: new Date(),
    });

    return res.json({
      success: true,
      message: "Merchant order status updated successfully",
      data: {
        orderId,
        merchantId,
        status
      }
    });

  } catch (error) {
    console.error("Status update error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

// Get All Orders WITH PAGINATION
async function getAllOrders(req, res) {
  try {
    // Read pagination params from query
    let page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 1000;

    if (page < 1) page = 1;

    const offset = (page - 1) * limit;

    // Step 1: Count total orders
    const totalSnapshot = await db.collection('orders').get();
    const totalOrders = totalSnapshot.size;

    // Step 2: Fetch paginated orders
    const snapshot = await db.collection('orders')
      .orderBy('createdAt', 'desc')
      .offset(offset)
      .limit(limit)
      .get();

    const orders = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    return res.json({
      success: true,
      currentPage: page,
      limit,
      totalOrders,
      totalPages: Math.ceil(totalOrders / limit),
      data: orders
    });

  } catch (error) {
    console.error("Pagination Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
}


// Get Orders by User ID
router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.json({ success: false, message: "userId is required" });
    }

    const snapshot = await db
      .collection("orders")
      .where("userId", "==", userId)
      .get();

    const orders = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json({
      success: true,
      orders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});


// Get Merchant Wise Orders
async function getMerchantOrders(req, res) {
  try {
    const { merchantId } = req.params;

    if (!merchantId) {
      return res.status(400).json({
        success: false,
        message: "merchantId is required"
      });
    }

    // Fetch all orders
    const ordersSnap = await db.collection('orders')
      .orderBy('createdAt', 'desc')
      .get();

    const merchantOrders = [];

    for (const doc of ordersSnap.docs) {
      const order = doc.data();

      // Find merchant block from itemsByMerchant
      const merchantBlock = order.itemsByMerchant.find(
        block => block.merchantId === merchantId
      );

      if (merchantBlock) {
        merchantOrders.push({
          orderId: doc.id,
          invoiceNo: order.invoiceNo,

          // Merchant specific status + total
          merchantStatus: merchantBlock.status,
          merchantTotalAmount: merchantBlock.totalAmount,
          merchantItems: merchantBlock.items,   // list of products

          // Order general info
          userId: order.userId,
          userContact: order.userContact,
          userAddress: order.userAddress,
          userLatLng: order.userLatLng,
          paymentMethod: order.paymentMethod,
          deliverySlot: order.deliverySlot,
          createdAt: order.createdAt,
        });
      }
    }

    return res.json({
      success: true,
      data: merchantOrders
    });

  } catch (error) {
    console.error("Error fetching merchant orders:", error);
    res.status(500).json({ success: false, message: error.message });
  }
}


module.exports = router;
