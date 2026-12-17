const express= require("express")
const fs = require("fs")
const orderRouter  = express.Router()


orderRouter.get("/",(req,res)=>{
    const orders = JSON.parse(fs.readFileSync("./db.json","utf-8"))
    res.send(orders.orders)

})

orderRouter.post("/place",(req,res)=>{
    const newOrder = req.body

    const data = JSON.parse(fs.readFileSync("./db.json","utf-8"))
    data.orders.push(newOrder)
    fs.writeFileSync("./db.json",JSON.stringify(data,null,4),"utf-8")
    res.send(newOrder)

})

module.exports={
    orderRouter
}