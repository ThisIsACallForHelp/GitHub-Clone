import mongoose from 'mongoose';
export async function connectDB(){
    const uri = process.env.MONGO_URI;
    if(!uri){
        process.exit(1);
    }
    try{await mongoose.connect(uri); console.log("success - DB");}
    catch(err){
        console.log(err);
        process.exit(1);
    }
}