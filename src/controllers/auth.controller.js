const userModel = require("../models/user.model.js");
const jwt = require("jsonwebtoken");
const tokenblackListModel = require("../models/blackList.model.js");
const tokenBlackListModel = require("../models/blackList.model.js");

const generateTokenAndSetCookie = (res, userId) => {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
        res.cookie("token", token, {
        httpOnly: true, 
        secure: process.env.NODE_ENV === "production", 
        maxAge: 7 * 24 * 60 * 60 * 1000 
    });

    return token;
};


// 1. USER REGISTER CONTROLLER
async function userRegisterController(req, res) {
    try {
        const { email, password, name } = req.body;
        if (!email || !password || !name) {
            return res.status(400).json({ message: "name email or password are required", status: "failed" });
        }

        const isExist = await userModel.findOne({ email });
        if (isExist) {
            return res.status(422).json({ message: "User already exists", status: "failed" });
        }
        const user = await userModel.create({ email, password, name });
        const token = generateTokenAndSetCookie(res, user._id);

        return res.status(201).json({
            message: "Registration successfully done ",
            user: { _id: user._id, email: user.email, name: user.name },
            token
        });

    } catch (error) {
        console.error("Register Error:", error);
        return res.status(500).json({ message: "registration error", status: "failed" });
    }
}


// 2. USER LOGIN CONTROLLER
async function userLoginController(req, res) {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required", status: "failed" });
        }
        const user = await userModel.findOne({ email }).select("+password");
        if (!user) {
            return res.status(401).json({ message: "Email ya password are invalid" });
        }
        const isValidPassword = await user.comparePassword(password);
        if (!isValidPassword) {
            return res.status(401).json({ message: " password error!" });
        }

        const token = generateTokenAndSetCookie(res, user._id);

        return res.status(200).json({
            message: "Login successfully done",
            user: { _id: user._id, email: user.email, name: user.name },
            token
        });

    } catch (error) {
        console.error("Login Error:", error);
        return res.status(500).json({ message: "login error", status: "failed" });
    }
}

async function  userLogoutController (req,res){
    const token = req.cookies.token || req.hearders.authorization?.split(" ")[1]
    if(!token){
        return res.status(400).json({
          message : "user logout successfully "
        })
    }
   res.cookie("token","")

   await tokenBlackListModel.create({
             token:token
   })

      res.status(200).json({
    message:"user logout successfully "
   })
}

module.exports = {
    userRegisterController,
    userLoginController,
    userLogoutController
};