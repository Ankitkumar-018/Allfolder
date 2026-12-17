const mongoose = require("mongoose")

const connectSchema = new mongoose.Schema({
    username:{
        type:String,
        required:true
    },
    password:{
        type:String,required:true
    }
})

const connectModel = mongoose.model("Connect",connectSchema)

module.exports = connectModel