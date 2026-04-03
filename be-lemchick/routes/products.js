const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');
const db = admin.firestore();


router.post('/addproduct', addProduct);
router.get('/allproducts', getAllProducts);
router.post('/merchant-products/add', addMerchantProduct);
router.get('/merchant-products/:merchantId', getMerchantProducts);
router.delete('/merchant-products/remove/:merchantId/:productId', removeMerchantProduct);


router.get('/by-category/:categoryId', async (req, res) => {
  const { categoryId } = req.params;

  try {
    const snapshot = await db.collection('products')
      .where('categoryId', '==', categoryId)
      .get();

    const products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data: products });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});



async function addProduct(req, res) {
  try {
    const { name, image = null, categoryId, type } = req.body;

    //  Validate required fields
    if (!name || !categoryId) {
      return res.status(400).json({
        success: false,
        message: "Product name and categoryId are required",
      });
    }

    //  Fetch category from Firestore
    const categoryRef = db.collection("categories").doc(categoryId);
    const categoryDoc = await categoryRef.get();

    if (!categoryDoc.exists) {
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    }

    const categoryData = categoryDoc.data();

    //  Create new product document
    const docRef = db.collection("products").doc();
    const newProduct = {
      id: docRef.id,
      name,
      image,
      categoryId,
      type,
      categoryName: categoryData.name || "", // store readable name
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    await docRef.set(newProduct);

    res.json({ success: true, data: newProduct });
  } catch (error) {
    console.error("Error adding product:", error);
    res
      .status(500)
      .json({ success: false, message: error.message });
  }
}

async function getAllProducts(req, res) {
  try {
    const page = +req.query._page || 1;      // same naming as bookings
    const limit = +req.query._limit || 10;
    const offset = (page - 1) * limit;

    let query = db.collection("products").orderBy("createdAt", "desc");

    // Optional search filter
    if (req.query.name_like) {
      query = query
        .where("name", ">=", req.query.name_like)
        .where("name", "<=", req.query.name_like + "~");
    }

    if (req.query.category_like) {
      query = query.where("categoryId", "==", req.query.category_like);
    }

    if (req.query.type_like) {
      query = query.where("type", "==", req.query.type_like);
    }

    // ⏳ Get full result to calculate total count
    const allSnap = await query.get();
    const total = allSnap.size;

    // 🔥 Apply Firestore pagination using startAfter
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
      ...doc.data()
    }));

    return res.status(200).json({
      success: true,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data
    });

  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
}


// GET products for a specific category, added by nearby merchants
router.get('/by-category-merchants-products/:categoryId', async (req, res) => {
  try {
    const { categoryId } = req.params;

    // Step 1: Find merchants
    const merchantSnap = await db.collection('users').where('type', '==', 'merchant').get();

    if (merchantSnap.empty) {
      return res.status(200).json({ data: [], message: 'No merchants found' });
    }

    const allProducts = [];

    for (const merchantDoc of merchantSnap.docs) {
      const merchantId = merchantDoc.id;
      const merchantData = merchantDoc.data();

      // Step 2: Get merchant product subcollection
      const merchantProductSnap = await db
        .collection('users')
        .doc(merchantId)
        .collection('products')
        .get();

      if (merchantProductSnap.empty) continue;

      for (const mpDoc of merchantProductSnap.docs) {
        const { productId, price, description } = mpDoc.data();

        // Step 3: Fetch actual product details from products collection
        const pDoc = await db.collection('products').doc(productId).get();
        if (!pDoc.exists) continue;

        const pData = pDoc.data();

        // filter by category
        if (pData.categoryId !== categoryId) continue;

        allProducts.push({
          id: pDoc.id,
          name: pData.name,
          image: pData.image,
          categoryId: pData.categoryId,
          price,
          description,
          type:pData.type,
          merchantId,
          merchantName: merchantData.name,
        });
      }
    }

    return res.status(200).json({ success: true, data: allProducts });
  } catch (error) {
    console.error("Error fetching:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
});




// Add product to merchant
// async function addMerchantProduct(req, res) {
//   try {
//     const {name, merchantId, productId, price, type, description } = req.body;

//     if (!merchantId || !productId || !price) {
//       return res.status(400).json({ success: false, message: "All fields required" });
//     }

//     const productRef = db
//       .collection("users")
//       .doc(merchantId)
//       .collection("products")
//       .doc(productId);

//     const productSnap = await productRef.get();

//     // If already exists
//     if (productSnap.exists) {
//       return res.status(400).json({ success: false, message: "Product already exists" });
//     }

//     await productRef.set({
//       productId,
//       name,
//       price,
//       type,
//       description,
//       createdAt: admin.firestore.FieldValue.serverTimestamp(),
//     });

//     return res.status(201).json({ success: true, message: "Product added" });

//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({ success: false, message: error.message });
//   }
// }

async function addMerchantProduct(req, res) {
  try {
    const { merchantId, productId, name, price, type, description } = req.body;

    if (!merchantId || !productId || !price) {
      return res.status(400).json({
        success: false,
        message: "merchantId, productId and price are required"
      });
    }

    const merchantRef = db.collection("users").doc(merchantId);
    const merchantSnap = await merchantRef.get();

    if (!merchantSnap.exists) {
      return res.status(404).json({
        success: false,
        message: "Merchant not found"
      });
    }

    const merchantData = merchantSnap.data();
    const products = merchantData.products || [];

    // 🔒 Prevent duplicate product
    const exists = products.find(p => p.productId === productId);
    if (exists) {
      return res.status(400).json({
        success: false,
        message: "Product already added"
      });
    }

    const newProduct = {
      productId,
      name,
      price,
      type,
      description,
      isActive: true,
      createdAt: Date.now()
    };

    await merchantRef.update({
      products: admin.firestore.FieldValue.arrayUnion(newProduct),
      updatedAt: Date.now()
    });

    return res.status(201).json({
      success: true,
      message: "Product added successfully",
      data: newProduct
    });

  } catch (error) {
    console.error("addMerchantProduct error:", error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
}


// Get merchant products list
async function getMerchantProducts(req, res) {
  try {
    const { merchantId } = req.params;

    const snap = await db
      .collection("users")
      .doc(merchantId)
      .collection("products")
      .get();

    const products = [];

    for (const doc of snap.docs) {
      const item = doc.data();
      const productDoc = await db.collection("products").doc(item.productId).get();

      if (!productDoc.exists) continue;

      // Merge product data with merchant-specific info
      products.push({
        id: doc.id,                // merchant product doc id
        productId: item.productId, // reference to main product
        price: item.price,
        description:item.description,         // merchant-specific price
        ...productDoc.data()       // spread main product details
      });
    }

    res.status(200).json({ success: true, data: products });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}


// Remove product from merchant
async function removeMerchantProduct(req, res) {
  try {
    const { merchantId, productId } = req.params;

    const productRef = db
      .collection("users")
      .doc(merchantId)
      .collection("products")
      .doc(productId);

    await productRef.delete();

    res.status(200).json({ success: true, message: "Product removed" });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}



module.exports = router;
