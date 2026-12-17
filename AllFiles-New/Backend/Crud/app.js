const http = require("http")

const server= http.createServer((req,res)=>{
    if(req.url==="/"){
        res.write("welcome to homepage \n this is the home page of our server")

        res.end()
    }
})

server.listen(4500,()=>{
    console.log("server is running on port 4500")
})