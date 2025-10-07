const mongoose=require("mongoose")

const schema=mongoose.Schema;
const requestschema=new schema({
    fromid:
    {type:mongoose.Schema.Types.ObjectId,
        ref:"User",
                required:true
    },
    toid:
    {type:mongoose.Schema.Types.ObjectId,
         ref:"User",
        required:true
    },
    status:
    {type:String,
        required:true,
        enum:{values:["interested","ignored","accepted","rejected"],
            message:`{VALUE} is incoorect status type `
        }


    }

},{timestamps:true})
const connectionrequest=new mongoose.model("connectionrequest",requestschema)
module.exports=connectionrequest;