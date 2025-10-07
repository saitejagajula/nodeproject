const jwt=require("jsonwebtoken")
const User=require("../schema")
const auth=async(req,res,next)=>{
    try{
    const {token}=req.cookies
    if(!token){
        res.status(400).send("Invalid token")
    }
    const auth=await jwt.verify(token,"Teja@123")
    const {id}=auth;
    const user =await User.findOne({_id:id})
   req.user=user;
   console.log(req.user)
   next()
}
catch(err){
    res.status(400).send("error")
}
}
module.exports=auth;