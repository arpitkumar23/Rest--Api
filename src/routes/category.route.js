import { Router } from "express";
import { allCategory, createCategory, deletecategory, getOneCategory, updateCategory } from "../controllers/category.controllers.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
 


 const router=Router();

 router.route("/create-category").post(verifyJWT, createCategory)
 router.route("/update-category/:id").put(verifyJWT,updateCategory)
 router.route("/get-category").get(allCategory)
 router.route("/get-onecategory/:slug").get(getOneCategory)
 router.route("/delete-category/:id").delete(verifyJWT,deletecategory)
 

 export default router