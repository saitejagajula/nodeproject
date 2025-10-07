const express=require("express")
const cors=require("cors")
const app=express();
app.use(express.json())
app.use("/hello",(req,res,next)=>{
     const key="xyz"
     const auth=key==="xyz"
     console.log("authorizing")
     if(!auth){
        res.status(401).send(unauthorized)
     }
     else{
        next();
     }
})
app.get("/hello/hello1",(req,res)=>{
    res.send("This is /hello/hello1")
})
app.get("/hello",(req,res,next)=>{
    // res.send("This is /hello")

    console.log("This is /hello")
      res.send(" this is hello")

  
},
(req,res)=>{
    res.send("this is /hello next function1")
})
app.get("/world/world1",(req,res)=>{
    res.send("This is /world/world1")
})
app.get("/world/world1/world2",(req,res)=>{
    res.send("This is /world/world1")
})
app.get("/world/:id",(req,res)=>{
    console.log(req.params)
    res.send("This is /world")
})

app.post("/world",(req,res)=>{
    const data=req.body
    res.json(data)
})

app.get("/",(req,res)=>{
    res.send("hello word")
})

app.listen(3005,()=>{console.log("server running successfully") })