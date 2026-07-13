require("dotenv").config();
const app = require("./src/app.js");
const connectToDataBase = require("./src/config/db.js");


connectToDataBase();


app.listen(3000,()=>{
    console.log("sever is listening on port 3000");
})