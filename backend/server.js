require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connect } = require('./config/db');

const authRoutes = require('./routes/auth');
const tenantRoutes = require('./routes/tenants');
const notesRoutes = require('./routes/notes');
const healthRoutes = require('./routes/health');

const app = express();
app.use(express.json());

const FRONTEND_URL = process.env.FRONTEND_URL || '*';
app.use(cors({ origin: FRONTEND_URL, credentials: true })); // allow frontend (change to specific URL in prod)

// routes
app.use('/auth', authRoutes);
app.use('/tenants', tenantRoutes);
app.use('/notes', notesRoutes);
app.use('/', healthRoutes);

const PORT = process.env.PORT || 3000;

connect(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('DB connect error', err);
  });
