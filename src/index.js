const express = require('express');
const dotenv = require('dotenv');
dotenv.config();
const pool = require('./config/db');
const cors = require('cors')

const app = express();
// app.disable("x-powered-by");
app.use(cors({
  origin:"http://localhost:5173",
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
