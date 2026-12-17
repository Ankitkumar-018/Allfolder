const express = require("express")
const app = express()
const fs = require("fs")
const {productRouter} = require("./routes/product.router.js")
const { orderRouter } = require("./routes/order.router.js")

app.use(express.json())



app.use((req,res,next)=>{
     const logData = `${req.method} + ${req.url} - ${new Date()}`
        fs.appendFileSync("./logs.txt", "\n" + logData, "utf-8")
        next()
})



app.use((req, res, next) => {
    const startTime = new Date().getTime() // Request aane ka time
    next()                                  // Route pe ja
    const endTime = new Date().getTime()   // Route complete hone ka time
    console.log(endTime - startTime ,"ms time per request")       // Kitna time laga?
})

app.use("/product",productRouter)

const showstatus=(req,res,next)=>{
    req.body.status="pending"
    req.body.orderId=Math.random(1,1000)
    next()
}
app.use('/order',showstatus,orderRouter)

// app.get("/check",(req,res)=>{
//     res.send("checking")
// })
app.listen(3000,()=>{
    console.log('Server Started')
})