const express = require("express");
const authMiddleware = require("../Middleware/auth.middleware");
const accountController = require("../controllers/account.controller");

const router = express.Router();

router.post("/", authMiddleware.authMiddleware, accountController.createAccountController);
router.post("/", authMiddleware.authMiddleware, accountController.getUserAccountController);
router.get("/balance/:accountId",authMiddleware.authMiddleware,accountController.getAccountBalanceController)
module.exports = router;