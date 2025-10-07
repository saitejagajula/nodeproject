const mongoose=require("mongoose")
const connectdb=async ()=>{
    await mongoose.connect("mongodb+srv://saitejagajulams_db_user:RLLR3JF9w0SYDA9v@cluster0.5t6yi4w.mongodb.net/"
)
};

module.exports=connectdb