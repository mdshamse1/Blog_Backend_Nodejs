const mongoose = require("mongoose")
const {connectionUrl} = require("../config/keys")

const connectMongodb = async() =>{
    try{
        await mongoose.connect(connectionUrl);
        console.log("Database connetion successful")
    }catch(error){
        console.log(error.message)
    }
}

module.exports = connectMongodb;