import { Router } from "express";
import { Login, Logout, Register, test, updatedUser, updatePasword} from "../controllers/user.controller.js"; 
import { verifyJWT  } from "../middlewares/auth.middleware.js";

const router=Router();

router.route("/register").post(Register)
router.route("/login").post(Login)
router.route("/logout").post(verifyJWT, Logout)
router.route("/update-user:userId").put(verifyJWT,updatedUser)
router.route("/forget-password").post(updatePasword

)
router.get("/user-auth", verifyJWT, (req, res) => {
    res.status(200).json({ ok: true }); 
});


router.get("/admin-auth", verifyJWT, (req, res) => {
    res.status(200).json({ message: "Welcome, Admin!" });
  });


router.route("/text").get( verifyJWT,test)
 




export default router
