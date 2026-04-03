require("dotenv").config();
var createError = require('http-errors');
var express = require('express');
const cors = require('cors');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const admin = require('firebase-admin'); // Firebase Admin SDK
const serviceAccount = require('./serviceAccountKey.json'); // Adjust path if needed
const olaMapRoutes = require('./routes/olaMap');
var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
const categoryRoutes = require('./routes/categories');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const cartRoutes = require("./routes/cart");
const slotRoutes = require("./routes/deliveryslots");
const paymentRoutes = require("./routes/payments");
const uploadRoutes = require("./routes/upload");
const googleMapRoutes = require('./routes/googleMap');




var app = express();
app.use(cors());


// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Routes

app.use('/', indexRouter);
app.use('/api/auth', usersRouter);
app.use('/api/olamaps', olaMapRoutes);
app.use('/categories', categoryRoutes);
app.use('/products', productRoutes);
app.use('/orders', orderRoutes);
app.use('/cart', cartRoutes);
app.use('/deliveryslots', slotRoutes);
app.use('/payments', paymentRoutes);
app.use('/upload', uploadRoutes);
app.use('/uploads', express.static('uploads'));
app.use('/googlemaps', googleMapRoutes);







if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

app.get("/firestore-test", async (req, res) => {
  try {
    const db = admin.firestore();
    const testDoc = db.collection("tests").doc("connect-test");
    await testDoc.set({ connectedAt: new Date().toISOString() });

    const doc = await testDoc.get();
    res.json({ success: true, data: doc.data() });
  } catch (err) {
    console.error("Firestore test error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// API to send key to Angular
app.get("/config", (req, res) => {
  res.json({
    googleMapsKey: process.env.GMAP_KEY
  });
});


// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});




module.exports = app;
