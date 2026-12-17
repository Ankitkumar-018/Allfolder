const express =require("express")
// const { userModel } = require("./Model")


const { connection } = require("./server")
const { productModel } = require("./Models/product.model")
const app = express()
app.use(express.json())

app.post("/addproduct",async(req,res)=>{
    try {

        const newProduct = req.body
        const product = new productModel(newProduct)
        await product.save()
        res.send({"product":product})
        
        
    } catch (error) {
        res.send({"error":error})
        
    }
})


app.get("/products",async(req,res)=>{
   
    try {
        const {category} =req.query

        
        const query = category ? { category } : {}
        const data =await productModel.find(query)
        res.send({"data":data})
    
        
    } catch (error) {

        res.send(error.msg)
        
    }
    

})

app.get("/products/:id",async(req,res)=>{
    try {

        const {id} = req.params
        console.log(id)

        const data = await productModel.findById({_id:id})
        console.log(data)
        res.send("correct")

        
    } catch (error) {
        res.send(error.msg)
        
    }
})

app.delete("/deleteproduct/:id",async(req,res)=>{
    try {

        const id = req.params.id
        const data = await userModel.findByIdAndDelete({ _id: id })
        res.send("deleted ")
        
    } catch (error) {
        res.send(error.msg)
        
    }
})



app.get("/product/expensive",async(req,res)=>{

    const data = await productModel.find({price:{$gt:8000}})
    console.log(data)

    res.send({"data":data})

})


app.listen(3000,async()=>{
    await connection
    console.log("db connected port is running at 3000");
    

})