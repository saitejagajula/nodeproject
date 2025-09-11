const express=require("express")
const cors=require("cors")
const app=express();
app.use("/hello/hello1",(req,res)=>{
    res.send("This is /hello/hello1")
})
app.use("/hello",(req,res)=>{
    res.send("This is /hello")
})
app.use("/world/world1",(req,res)=>{
    res.send("This is /world/world1")
})
app.use("/world",(req,res)=>{
    res.send("This is /world")
})

app.use("/",(req,res)=>{
    res.send("hello word")
})

app.listen(3005,()=>{console.log("server running successfully")})