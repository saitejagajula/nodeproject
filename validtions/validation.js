const updatevalid=(req)=>{
    const valid=["firstname","lastname","email","skills"]
    const isvalid=Object.keys(req.body).every((value)=>(valid.includes(value)))
    return isvalid;
}
module.exports=updatevalid;
