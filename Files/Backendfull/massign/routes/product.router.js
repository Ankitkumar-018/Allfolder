const express = require("express")
const productRouter = express.Router()
const fs = require("fs")


productRouter.get("/",(req,res)=>{
    const data = JSON.parse(fs.readFileSync("./db.json","utf-8"))
    res.send(data)
})

productRouter.post("/add",(req,res)=>{
    // const newProduct = req.body

    const data = JSON.parse(fs.readFileSync("./db.json","utf-8"))

    console.log(req.body)

    // const data = JSON.parse(fs.readFileSync("./db.json","utf-8"))
    data.products.push(req.body)
    fs.writeFileSync("./db.json",JSON.stringify(data,null,4),"utf-8")
    res.send("data")
})

productRouter.delete("/delete/:name",(req,res)=>{
    const newvalue = req.params.name
    console.log(newvalue)
    const data = JSON.parse(fs.readFileSync("./db.json","utf-8"))
    data.products=data.products.filter(s=>s.name!=newvalue)
    fs.writeFileSync("./db.json",JSON.stringify(data,null,4))

    res.send(newvalue)
})


module.exports={productRouter}