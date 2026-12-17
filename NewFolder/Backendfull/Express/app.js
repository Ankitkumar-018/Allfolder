const express = require('express')
const fs = require("fs")
const app = express()

app.use(express.json())

app.get("/", (req, res) => {
    res.send("Hello")
})

app.post("/addStudents", (req, res) => {
    const data = JSON.parse(fs.readFileSync("db.json", "utf-8"))
    data.students.push(req.body)
    fs.writeFileSync("./db.json", JSON.stringify(data, null, 4), "utf-8")
    console.log(req.body," this user added ")
    res.send(req.body," this user added ")
})

app.get("/teacher", (req, res) => {
    const data = JSON.parse(fs.readFileSync("db.json", "utf-8"))
    const teacher = data.teachers
    console.log("data", teacher)
    res.send(teacher)
})


app.put("/update/:studentName",(req,res)=>{
    const value = req.params.studentName

    const data = JSON.parse(fs.readFileSync("db.json","utf-8"))
    data.students = data.students.map((s)=>{
        if(s.name==value){
            return { ...s, ...req.body }  // update the student
        }

        return s // rest remain same 
    })

    fs.writeFileSync("db.json",JSON.stringify(data,null,4),"utf-8")

    console.log(data)
    // console.log(name)
    res.send(value)

})



app.delete("/student/:name",(req,res)=>{
    const value = req.params.name
    // console.log(value)
    const data = JSON.parse(fs.readFileSync("db.json","utf-8"))
    // console.log(data.students[0].name)

    data.students= data.students.filter(s=>s.name!=value)

    fs.writeFileSync("db.json",JSON.stringify(data,null,4),"utf-8")

    // console.log(data.students)


    res.send(value,"deleted")

    console.log(data)

    // for (let i=0; i<data.students.length; i++){
    //     if(value==data.students[i].name){
    //         console.log("true")
    //     }
    //     console.log(value,data.students[i].name)
    // }

    // res.send(value,"Received")

})



app.get("/students", (req, res) => {
    const data = JSON.parse(fs.readFileSync("db.json", "utf-8"))
    console.log(data.students)
    res.send(data)
})

app.listen(3000, () => {
    console.log("server")
})
