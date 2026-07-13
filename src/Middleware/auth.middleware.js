const userModel = require("../models/user.model.js");
const jwt = require("jsonwebtoken");
const blackListModel = require("../models/blackList.model.js");
const tokenBlackListModel = require("../models/blackList.model.js");

async function authMiddleware(req,res,next) {
    
         const token = req.cookies.token || req.headers.authorization?.split(" ")[1]
    if(!token){
         return res.status(401).json({
            message:"Unauthorized access, the token is missing"
         })

         const isBlackListed = await tokenBlackListModel.findOne({
            token
         })

         if(isBlackListed){
            return res.status(201).json({
                message:"unauthorizaed the token is invaild"
            })
         }
    }
         try {
            const decoded = jwt.verify(token,process.env.JWT_SECRET)
            const user = await userModel.findById(decoded.userId)
            req.user = user
            return  next();
         } catch (error) {
            return res.status(401).json({
                message:"Unauthorized access, the token is invaild!"
            })
         }
   
}
async function authSystemUserMiddleware (req,res,next){
     const token = req.cookies.token || req.headers.authorization?.split(" ")[1]
    if(!token){
         return res.status(401).json({
            message:"Unauthorized access, the token is missing"
         })

          const isBlackListed = await tokenBlackListModel.findOne({
            token
         })

         if(isBlackListed){
            return res.status(201).json({
                message:"unauthorizaed the token is invaild"
            })
         }
        try {
            const decoded = jwt.verify(token,process.env.JWT_SECRET)
            const user = await userModel.findById(decoded.userId).select("+systemuser")
            if(!user.systemuser){
                return res.status(403).json({
                    message:"forbidden access, not a system user",

                })
                req.user = user
                return  next()
            }
        } catch (error) {
            return res.status(401).json({
                message:"Unauthorized access, the token is invaild!"
            })
        } 
}
}



module.exports ={
    authMiddleware,
    authSystemUserMiddleware

};