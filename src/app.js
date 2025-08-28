import express, { urlencoded } from "express"
import cors from "cors"
import cookieParser from "cookie-parser"

const app=express()

app.use(cors({
    origin:process.env.CORS_ORIGIN,
    credentials:true, 
    methods: "GET,POST,PUT,DELETE",
    allowedHeaders: "Authorization,Content-Type",
 

}))

app.use(express.json({limit:"16kb"}))
app.use(express.urlencoded({extended:true , limit:"16kb"}))
app.use(express.static("public"))
app.use(cookieParser())


import userRoute from './routes/user.route.js'
import categoryRoute from './routes/category.route.js'
import ProductRoute from './routes/product.route.js'




app.use("/users",userRoute)
app.use("/category",categoryRoute)
app.use("/product",ProductRoute)


 


export {app}