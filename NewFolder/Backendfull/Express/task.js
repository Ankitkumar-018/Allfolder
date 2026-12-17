// 🎯 Assignment — Lecture 1
// Ek Products API banao using Express!

// Setup karo pehle:
// db.json mein ye data daalo:
// json{
//     "products": [
//         { "name": "Laptop", "price": 50000, "category": "electronics" },
//         { "name": "Phone", "price": 20000, "category": "electronics" },
//         { "name": "Chair", "price": 5000, "category": "furniture" }
//     ]
// }

// Tasks:
// Level 1 🔥

const express = require("express")
const fs =require("fs")
const app = express()

app.use(express.json())


// GET /products — Saare products return karo
app.get("/products",(req,res)=>{
    const data = JSON.parse(fs.readFileSync("task.json","utf-8"))

    console.log(data)
    res.send(data)
})

// POST /addproduct — Naya product add karo

app.post("/addproduct",(req,res)=>{
    const newValue = req.body

    const data = JSON.parse(fs.readFileSync("task.json","utf-8"))

   
    

    data.products.push(newValue)

    fs.writeFileSync("task.json",JSON.stringify(data,null,4),"utf-8")
    console.log(data)


    res.send(newValue)
})

// Level 2 💪

// DELETE /deleteproduct/:name — Product naam se delete karo

app.delete("/deleteproduct/:name",(req,res)=>{
    const newValue = req.params.name
    const data = JSON.parse(fs.readFileSync('task.json',"utf-8"))
    // console.log(newValue)
    // console.log(data.products)
    const newData = data.products.filter(s=>s.name!=newValue)
    data.products=newData
 

    fs.writeFileSync("task.json",JSON.stringify(data,null,4),"utf-8")
    // console.log(newData)

    res.send(newValue)

})
// PUT /updateproduct/:name — Product ki price update karo

app.put('/updateproduct/:name',(req,res)=>{
    const name = req.params.name
    const data = JSON.parse(fs.readFileSync("task.json","utf-8"))
    const newData = data.products.map((s)=>{
        if(s.name==name){
            return { ...s, ...req.body }
        }
        return s
    })

    data.products=newData
    fs.writeFileSync('task.json',JSON.stringify(data,null,4),"utf-8")
    
    console.log(newData)

    res.send(newData)


})

// Level 3 😈

// GET /products/:category — Sirf ek category ke products return karo


app.get("/products/:category",(req,res)=>{

    const cat =req.params.category

    value =[]

    const data = JSON.parse(fs.readFileSync("task.json","utf-8"))

    const newdata = data.products.map((s)=>{
        if(s.category==cat){

           value.push(s)
        }
    }) 

    console.log(value)

    res.send(value)





})
// Example: /products/electronics → sirf electronics wale


app.listen(3000, () => {
    console.log("server is running ")
})



