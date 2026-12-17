// const { log } = require("console")
const express = require("express")
const app = express()
const fs = require("fs")

app.use(express.json())


app.get("/movie/search",(req,res)=>{

    const {name}=req.query
    console.log(name)

    const data =JSON.parse(fs.readFileSync("db.json","utf-8"))
    a=data.searchMovie=data.movies.filter(s=>s.name==name)
    

    res.send(a)

})

app.get("/movies/filter",(req,res)=>{
    const {genre} =req.query
    const data =JSON.parse(fs.readFileSync("db.json","utf-8"))



    a=data.movies.filter(s=>s.genre==genre)
    res.send(a)


})

app.get('/movies/find',(req,res)=>{
    const {director,genre} =req.query
    // console.log(req.query)
    const data =JSON.parse(fs.readFileSync("db.json","utf-8"))
   


    a=data.movies.filter(s=>s.genre==genre && s.director==director)

    console.log(a[0].name)
    res.send(a)

})

app.get("/movies/:name", (req, res) => {
    const { name } = req.params;
  
    const data = JSON.parse(fs.readFileSync("db.json", "utf-8"));
  
    const result = data.movies.find(movie => movie.name === name);
  
    res.send(result);
  });
  

  app.get("/movies/director/:name", (req, res) => {
    const { name } = req.params;
  
    const data = JSON.parse(fs.readFileSync("db.json", "utf-8"));
  
    const result = data.movies.filter(movie => movie.director === name);
  
    res.send(result);
  });
  

// app.get()

app.listen(3000,()=>{
    console.log("server is running at 3000");
    
})

