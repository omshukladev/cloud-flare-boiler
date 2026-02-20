export const healthcheck = async(c:any)=>{
    return c.json({message:"Healthcheck is working",status:"ok"})
}