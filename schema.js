const mongoose=require("mongoose")
const validator = require("validator");

const userschema=mongoose.Schema({
        firstname:{type:String,required:true},
    lastname:{type:String},
    age:{type:Number},
    email:{type:String,unique: true},
    address:{type:String},
    phonenumber:{type:Number},
    password:{type:String,minlength:6,validate(value){if(!validator.isStrongPassword(value)){throw new Error("not a strong password")}}},
    skills:{type:[String]},
    gender:{type:String,validate(value){if(!["male","female","others"].includes(value)){throw new Error("entered invalid gender");
    }}}


},{timestamps:true})
const User=mongoose.model("User",userschema)
module.exports=User;
