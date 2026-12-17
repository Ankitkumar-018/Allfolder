const mongoose= require("mongoose")

const productSchema = mongoose.Schema({
    name:String,
    price:Number,
    category:String,
    inStock:Boolean
})

const productModel = mongoose.model("Product",productSchema)


module.exports={
    productModel
}