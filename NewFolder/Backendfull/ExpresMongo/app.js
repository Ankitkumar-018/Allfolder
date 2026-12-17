const express =require("express")
const { userModel } = require("./Model")
const { connection } = require("./server")
const app = express()



app.use(express.json())

app.post("/adduser",async(req,res)=>{
    try {
        const data = req.body
        const user = new userModel(data)
        await user.save()
        res.send({"data":data})
        
    } catch (error) {

        res.send(error)
        
    }
})

app.get("/user",async(req,res)=>{
   try {
    const data = await userModel.find().lean().exec()
    res.send({"data":data})
    
   } catch (error) {
    res.send(error)
    
   }
})

app.delete("/du/:id",async(req,res)=>{
    try {

        const id = req.params.id
        const data = await userModel.findByIdAndDelete({ _id: id })
        res.send()
        
    } catch (error) {
        
    }
})




app.listen(3000,async()=>{
  try {

    await connection
    console.log("Db connected and port is running at 3000")
    
  } catch (error) {
    console.log(error,"some error")
  }
})

