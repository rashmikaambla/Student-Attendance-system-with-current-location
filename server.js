/**
 * server.js
 * -----------------------------------------------------------------------
 * Application entry point. Wires together config, DB connection,
 * middleware, view engine, routes, and error handlers.
 * -----------------------------------------------------------------------
 */
require("dotenv").config();
const express = require('express');
const path = require('path');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const os = require('os');

const config = require('./config');
const connectDB = require('./config/db');

const indexRoutes = require('./routes/indexRoutes');
const studentRoutes = require('./routes/studentRoutes');
const adminRoutes = require('./routes/adminRoutes');
require('./services/cronService'); // <-- Add this line

const {
  notFoundHandler,
  errorHandler,
} = require('./middleware/errorHandler');

async function startServer() {
  // Connect MongoDB
  await connectDB();

  const app = express();

  // ---------------- View Engine ----------------
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));

  // ---------------- Trust Proxy ----------------
  if (config.env === 'production') {
    app.set('trust proxy', 1);
  }

  // ---------------- Middleware ----------------
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));

  // ---------------- Session ----------------
  app.use(
    session({
      secret: config.session.secret,
      resave: false,
      saveUninitialized: false,
      store: MongoStore.create({
        mongoUrl: config.mongodbUri,
        collectionName: 'sessions',
      }),
      cookie: {
        maxAge: config.session.maxAgeMs,
        httpOnly: true,
        secure: config.env === 'production',
        sameSite: 'lax',
      },
    })
  );

  // ---------------- Routes ----------------
  app.use('/', indexRoutes);
  app.use('/student', studentRoutes);
  app.use('/admin', adminRoutes);

  // ---------------- Error Handlers ----------------
  app.use(notFoundHandler);
  app.use(errorHandler);

  // ---------------- Start Server ----------------
  const PORT = config.port || 3000;

  app.listen(PORT, '0.0.0.0', () => {
    console.log('\n=====================================');
    console.log(' Student Attendance System Started');
    console.log('=====================================');

    console.log(`Localhost : http://localhost:${PORT}`);

    const interfaces = os.networkInterfaces();

    for (const name of Object.keys(interfaces)) {
      for (const net of interfaces[name]) {
        if (net.family === 'IPv4' && !net.internal) {
          console.log(`Network   : http://${net.address}:${PORT}`);
        }
      }
    }

    console.log('=====================================\n');
  });
}

// Start Application
startServer().catch((err) => {
  console.error('[Server] Failed to start:', err);
  process.exit(1);
});