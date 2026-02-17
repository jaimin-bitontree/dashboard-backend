const express = require('express');
const dotenv = require('dotenv');
dotenv.config();
const pool = require('./config/db');
const cors = require('cors')

const app = express();
// app.disable("x-powered-by");
app.use(cors({
  origin:process.env.FRONTEND_URL,
  credentials:true
}))
app.use(express.json());
const PORT = process.env.PORT || 3000;
const userRoutes = require('./routes/user.route');

// route
app.use('/v1/auth', userRoutes);
app.listen(PORT, () => {
  console.log(`server is running on port${PORT}`);
});
