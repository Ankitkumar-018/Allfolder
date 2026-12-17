const express = require("express")

const app = express()
app.use(express.json())

app.get("/",(req,res)=>{
    try {

        console.log("Masai does not work")

        res.send("done 201")
        
    } catch (error) {

        console.log(error.msg)
        
    }
})

app.get("/value",(req,res)=>{

    try {
        
    } catch (error) {
        
    }
})

app.get("/high",async(req,res)=>{
    
})

app.listen(3000,()=>{
    console.log("Port is working fine")
})


