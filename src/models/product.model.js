import mongoose,{Schema} from "mongoose";

const productSchema=new Schema({
    name:{
        type:String,
        required:true
    },
    slug:{
        type: String, unique: true
    },
    description:{
        type:String,
        required:true
    }
    ,
    price:{
        type:Number,
        required:true
    },
    category:{
        type: mongoose.Schema.Types.ObjectId,
         ref:"Category"
    },
    quantity:{
        type:Number,
        required:true
    },
    imageUrl:{
        type:String,
        
    },
    shipping:{
        type: Boolean
    }
},{timestamps:true})



export const Product=mongoose.model("Product",productSchema)