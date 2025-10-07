const express=require("express")
const connectdb=require("./database")
const cors=require("cors")
const bcrypt=require("bcrypt")
const User=require("./schema")
const app=express();
app.use(express.json())
app.use(cors({origin: "http://localhost:5173",credentials:true}))
const cookieparser=require("cookie-parser")
app.use(cookieparser());
const jwt=require("jsonwebtoken")
const auth=require("./utils/auth")
const updatevalid=require("./validtions/validation")
const connectionrequest=require("./requestschema")

//POST
  app.post("/signup",async(req,res)=>{
      const {firstname,lastname,email,password,skills,gender}=req.body;
      
      const array=req.body.skills || [] ;

      const length=array.length;
      // console.log(Userobj)
      try{
        const hashpassword=await bcrypt.hash(password,10);
    
        const user=new User({firstname,lastname,email,password:hashpassword,skills,gender})
        if(length>5){
    throw new Error("Skills array length cannot exceed 5");
        }

      await user.save()
      res.send("posted")}
      catch(err){
        res.status(500).send("Error occured"+err)
      }
    })


//LOGIN API



app.post("/login",async(req,res)=>{
    if(!req.body){return res.status(400).send("entere mail id")}

  const {email,password}=req.body;
  try{
    const user= await User.findOne({email:email})
    if(!user){ return res.status(400).send("invalid credentails")}
   
    const ispasswordvalid=await bcrypt.compare(password,user.password)
  
    if(ispasswordvalid){
     const token=await jwt.sign({id:user._id},"Teja@123")
 
      res.cookie("token", token, { httpOnly: true }); // safer
      res.send(user)}
    else{throw new Error("invalid cred")}
  }
catch(err){
  res.status(400).send("error")+err.message
}
})

//PROGILE API
  app.get("/profile",async(req,res)=>{
    const cookie=req.cookies;
    const {token}=cookie
     if (!token) {
      return res.status(401).send("No token found");
    }
  const decoded=await jwt.verify(token ,"Teja@123")
  console.log(decoded)
  if(!decoded){return res.status(400).send("user not logged in")}
  const {id}=decoded
    console.log(id)
    const user=await User.findOne({_id:id})
    res.send(user)
  })
  //LOGOUT API

  app.post("/logout",(req,res)=>{
   res.cookie("token", null, {
  expires: new Date(Date.now()),
  httpOnly: true,
  sameSite: "strict",
  secure: false, // set to true in production with HTTPS
});
res.send("logout successful");

  })  

//GETTING ONE USER
app.get("/user",async(req,res)=>{
    const email=req.body.address;
    const user= await User.find({address:email})
    res.json(user)
    console.log(user)
})

//GETTING ALL USERS
app.get("/allusers",async(req,res)=>{
  const data=await User.find()
  res.json(data)


})

//GETTING ONE USER
app.get("/user/:id",async(req,res)=>{
   console.log(req.params)
   try{  const id=req.params.id
   const data=await User.find({_id:id})
   if(!data){
    res.status(404).send("user dosenot exist ")
   }
      res.json(data)

   }
 catch(err){
       res.status(500).send("error occured"+err.message)
 }
})

//UPDATING THE USER DETAILS
app.patch("/user",auth,async(req,res)=>{
  try{
    if(!updatevalid(req)){
      return res.status(400).send("Not allowed to update")
    }
   console.log(updatevalid(req))
    const loggedinuser=req.user;
    console.log(loggedinuser)
    Object.keys(req.body).forEach((value)=>loggedinuser[value]=req.body[value])
     await loggedinuser.save()
     res.json(loggedinuser)
    
     

  }
  catch(err){
       res.status(400).send("error occured")
  }
     
})

//UPDATING PASSWORD
app.patch("/user/password",auth,async(req,res)=>{
  try{
    console.log(req.body)
    console.log(Object.keys(req.body).length)
   const onlypassword= Object.keys(req.body).length =1 && Object.keys(req.body).every((value)=>value=="password")
  if(!onlypassword){return res.status(400).send("just update the password")}
   const {password}=req.body;
     const user=req.user;
  isnewpassword=await bcrypt.compare(password,user.password)
  if(isnewpassword){res.status(400).send("enter the new password")}
 
  const hashpassword=await bcrypt.hash(password,10)
 

  user.password=hashpassword;
  await user.save()
res.send("password updated  ")

  }
  catch(err){
    res.status(400).send("error"+err.message)
  }

})






//DELETING ONE USER BUY ID
app.delete("/user", async (req, res) => {
  try {
    const userId = req.body._id; 

    const deletedUser = await User.findByIdAndDelete(userId);

    if (!deletedUser) {
      return res.status(404).send("User not found");
    }

    res.send("User deleted successfully");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting user");
  }
});



//UPDATING ONE USER BY ID
app.put("/user/:id",async(req,res)=>{
  try{
    const id=req.params.id
    const updates=req.body;
    const data=await User.findByIdAndUpdate(id,updates,{runValidators:true}  )
    if(!data){res.status(404).send("user not found")}
      res.send("updated successfully")
  }

  catch(err){
        res.status(500).send("Error occurred in the update"+ err)
  }
  


})

//Cnnection request api
app.post("/user/request/:status/:toid",auth,async(req,res)=>{
  try{
  const toid=req.params.toid;
  const toiduser=await User.findOne({_id:toid})
  const status=req.params.status;
  const user=req.user;
  const fromid=user._id;
  const validstatus=["interested","ignored"]
  if (fromid.toString() === toid.toString()) {
  return res.status(400).send("You cannot send a request to yourself");
}
 
  const userexists=await connectionrequest.findOne({$or:[
    {fromid,toid},
    {fromid:toid,toid:fromid}
  ]})
  console.log(userexists)
  if(userexists){return res.status(400).send("Request already send")}
  if(!validstatus.includes(status)){return res.status(400).send("status be interested or ignored")}
  const toidexits=await User.find({_id:toid})
  if(!toidexits){ return res.status(400).send("Your request profile dose not exists")}
  const newrequest=new connectionrequest({toid,status,fromid})
  await newrequest.save();
  res.send({message:user.firstname  + "send request to"+ toiduser.firstname,newrequest})
  }
  catch(err){
    res.status(400).send("error"+err.message)
  }

})

//CONNECTION REQUESTREVIEW API

app.post("/user/request/review/:requestid/:status",auth,async(req,res)=>{
  try{
  const requestid=req.params.requestid;
  const status=req.params.status;
  const user=req.user;
  const validstatus=["accepted","rejected"]
  const Isvalidstatus=validstatus.includes(status)
  console.log(Isvalidstatus)
  if(!Isvalidstatus){return res.status(400).send("status is invalid")}
  const connectionrequestfind=await connectionrequest.findOne({_id:requestid,toid:user._id,status:"interested"})
  if(!connectionrequestfind){res.status(400).send("connect request not found")}
  connectionrequestfind.status=status;
  await connectionrequestfind.save();
  res.send("accepted")
  }
  catch(err){
    res.status(400).send("error"+err.message)
  }
  
  

})

//GET THE REQUEST LIST OF LOGGED IN USER

  app.get("/requeslist/recieved",auth,async(req,res)=>{
    try{
   
    const user=req.user;
  console.log(user)
    const requestlist=await connectionrequest.find({
      toid:user._id,status:"interested"
    }).populate("fromid",["firstname","email"])
       if (requestlist.length === 0) {
  return res.status(404).send("No incoming requests");
}
    res.send(requestlist)
  }

  catch(err){
    res.status(400).send("error "+err.message)
  }
  })


//GET THE LIST OF CONNECTION i.e(friends)

app.get("/loggedinuser/connectionlist",auth,async(req,res)=>{
  try{
  const user=req.user;
  const connectionlist=await connectionrequest.find({
    $or:[{
      toid:user.id,status:"accepted"},
    {fromid:user.id,status:"accepted"}]
  }).populate("fromid",["firstname","lastname"]).populate("toid",["firstname","lastname"])
  console.log(connectionlist)

   const connectionlist1=connectionlist.map((row)=>{
  if(row.fromid._id==user.id){return row.toid}
 return row.fromid })

 console.log(connectionlist1)
res.send(connectionlist1)
}

  catch(err){
    res.status(400).send("error"+err.message)
  }

})
  


//FEED API WHICH GETS THE FEEDS FOR LOGGEDIN USER
app.get("/feed",auth,async(req,res)=>{
  try{
  const user=req.user;
  const friendsandsuggestions=await connectionrequest.find({
    $or:[{fromid:user._id},{toid:user._id}]
  }).select("fromid toid")
 const hiddenfeeds=new Set();
    friendsandsuggestions.forEach((req)=>{
      hiddenfeeds.add(req.fromid);
      hiddenfeeds.add(req.toid)
    })
console.log(hiddenfeeds)
const feedsdata=await User.find({$and:[{_id:{$nin:Array.from(hiddenfeeds)}},
                                 {_id:{$ne:user._id}}]})
res.send(feedsdata)
console.log(feedsdata.length)}

catch(err){
  res.status(400).send("eroor"+err.message)
}

})









connectdb()
.then(()=>{app.listen(7777,()=>{console.log("server is running")});console.log("db is connected")})
.catch((err)=>{console.log("db not connected")})


