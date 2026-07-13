const mongoose = require("mongoose");

function connectToDataBase(){
 
  mongoose.connect(process.env.MONGO_URL).then(()=>{
    console.log("server is connect to data base ")
  })
 .catch(Error=>{
    console.log("Error connecting to data base",Error);
    process.exit(1);
 })
}


module.exports = connectToDataBase