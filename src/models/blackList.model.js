const mongoose = require("mongoose");


const tokenBlackListSchema = new mongoose.Schema({
    token : {
        type:String,
        required:[true,"token is required"],
        unique:true,
    }
},{timestamps:true})

tokenBlackListSchema.index({createdAt:1},{
    expireAfterSeconds:60*60*24*3
})

const  tokenBlackListModel = mongoose.model("tokenBlackList",tokenBlackListSchema)

module.exports = tokenBlackListModel;
