import {Router} from "express";
import { upload } from "../middlewares/multer.middlewares.js";
import { createProduct, deleteProduct, getAllProduct, getOneProduct, productCount, productFilter, productList, productPhoto, searchProduct, updateProduct } from "../controllers/product.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
 

const router=Router();
router.route("/create-product").post(
    upload.fields([
        {
            name: "imageUrl"
        }
    ]),
    createProduct
)
router.route("/get-product").get(getAllProduct)
router.route("/get-oneproduct/:slug").get(getOneProduct)
router.route("/get-photo/:pid").get(productPhoto)
router.route("/delete-photo/:pid").delete(deleteProduct)
router.route("/product-filter").post(productFilter)
router.route("/product-count").get(productCount)
router.route("/product-list/:page").get(productList)
router.route("/search/:keyword").get(searchProduct)
router.route("/update-product/:pid").put(
    upload.fields([
        {
            name: "imageUrl"
        }
    ]),
    verifyJWT,updateProduct
)
export default router