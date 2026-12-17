const {sum,sub}= require('./data');
const fs = require('fs');
console.log(sum(5,6));
console.log(sub(5,6));




// fs.readFile("./data.txt","utf-8",(err,data)=>{
//     if(err){
//         console.log(err)
//     }
//     else{
//         console.log(data)
//     }
// })


// fs.readFileSync("./data.js","utf-8",(err,data)=>{
//     if(err){
//         console.log(err)
//     }
//     else{
//         console.log(data)
//     }
// })
console.log("hello world")


// fs.writeFile("./log.txt","this is how you can create the new file \n where I am",(err,success)=>{

//     if (err){ console.log(err) }
//     else{ console.log("file created successfully") }
// })


fs.appendFile("./log.txt"," \n where I am \n tell me ",(err,success)=>{if (err){ console.log(err)} 


    else{ console.log("file updated successfully")}})