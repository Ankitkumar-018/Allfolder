
const express= require("express")
const app = express()
const fs = require("fs")

app.use(express.json())


// app.use((req,res,next)=>{
//     req.body.stamp ="userdata"
//     req.body.admin ="rani mukhargee"

//     console.log("hit")
//     next()
//     // console.log('ho gya')

// })

app.use((req,res,next)=>{
    const logData = `${req.method} + ${req.url} - ${new Date()}`
    fs.appendFileSync("./logs.txt", "\n" + logData, "utf-8")
    next()
})

// app.use((req,res,next)=>{
//     console.log('hit2')
//     next()
//     console.log("ho gya 2")

// })

app.post("/adduser",(req,res)=>{

    console.log(req.body)
    res.send("done")

})

app.get('/user',(req,res)=>{
    console.log(res)

    console.log("user ko dhundhne aaye ho")
    res.send("User ko dhundhne aaye ho")
})

app.listen(3000,()=>{
    console.log("Port is running at ","3000")
})