const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Initialize database schema
require("./config/db");

const authRoute = require("./routes/authRoute");
const studentRoute = require("./routes/studentRoute");
const roomRoute = require("./routes/roomRoute");
const contractRoute = require("./routes/contractRoute");
const billRoute = require("./routes/billRoute");
const repairRoute = require("./routes/repairRoute");
const registrationRoute = require("./routes/registrationRoute");
const notificationRoute = require("./routes/notificationRoute");
const utilityRoute = require("./routes/utilityRoute");
const accountRoute = require("./routes/accountRoute");
const reportRoute = require("./routes/reportRoute");
const requestRoute = require("./routes/requestRoute");

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoute);
app.use('/api/students', studentRoute);
app.use('/api/rooms', roomRoute);
app.use('/api/contracts', contractRoute);
app.use('/api/bills', billRoute);
app.use('/api/repairs', repairRoute);
app.use('/api/registrations', registrationRoute);
app.use('/api/notifications', notificationRoute);
app.use('/api/utilities', utilityRoute);
app.use('/api/accounts', accountRoute);
app.use('/api/reports', reportRoute);
app.use('/api/requests', requestRoute);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Backend Server đang chạy tại port: ${PORT}`);
});
