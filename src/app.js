const express = require("express");
const authRouter = require("../src/routes/auth.routes.js");
const accountRouter = require("../src/routes/account.routes.js");
const cookieParser = require("cookie-parser");
const transactionRoutes = require("../src/routes/transaction.routes.js");
const app = express();


// middleware
app.use(express.json());
app.use(cookieParser())

// routes 
app.use("/api/auth",authRouter);
app.use("/api/account",accountRouter);
app.use("/api/transaction",transactionRoutes)
module.exports=app;