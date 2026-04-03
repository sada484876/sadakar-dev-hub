const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');
const db = admin.firestore();

router.post('/addcategory', addCategory);
router.get('/allcategories', getAllCategories);
router.put('/update/:id', updateCategory);

async function updateCategory(req, res) {
  try {
    const { id } = req.params;
    const { name, description, image } = req.body;

    if (!id) {
      return res.status(400).json({ success: false, message: 'Category ID is required' });
    }

    const categoryRef = db.collection('categories').doc(id);
    const doc = await categoryRef.get();

    if (!doc.exists) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const updatedData = {
      ...(name && { name }),
      ...(description && { description }),
      ...(image && { image }),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    await categoryRef.update(updatedData);

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: { id, ...updatedData },
    });
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({ success: false, message: error.message });
  }
}


async function addCategory(req, res) {
  try {
    const { name, description, image,  isActive } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      });
    }

    const newCategoryRef = db.collection('categories').doc();

    // Base data
    const categoryData = {
      id: newCategoryRef.id,
      name,
      description: description || '',
      image: image || '', 
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    // ONLY add isActive if frontend sends it
    if (typeof isActive === 'boolean') {
      categoryData.isActive = isActive;
    }

    await newCategoryRef.set(categoryData);

    res.json({
      success: true,
      id: newCategoryRef.id,
      data: categoryData,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
}


async function getAllCategories(req, res) {
  try {
    const page = parseInt(req.query._page) || 1;
    const limit = parseInt(req.query._limit) || 10;
    const offset = (page - 1) * limit;

    let query = db.collection('categories').orderBy('createdAt', 'desc');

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
    const categories = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    return res.json({
      success: true,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data: categories,
    });

  } catch (error) {
    console.error("Error fetching categories:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

router.get('/categories-dropdown', async (req, res) => {
  try {
    const snap = await db
      .collection('categories')
      .orderBy('createdAt', 'desc')
      .get();

    const categories = snap.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});




module.exports = router;
