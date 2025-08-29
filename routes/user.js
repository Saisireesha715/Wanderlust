const express = require("express");
const router = express.Router();
const WrapAsync = require("../utils/WrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const User = require("../models/user.js");
//const {listingSchema,reviewSchema} = require("../schema.js");

const passport = require("passport");
const {saveRedirectUrl} = require("../middleware.js");
const userController = require("../controllers/user.js");


router.get("/signup",userController.getSignupForm);


router.post("/signup",WrapAsync(userController.loginUser));


router.get("/login",userController.loginForm);


router.post("/login",
   saveRedirectUrl,
   passport.authenticate("local", {failureRedirect:"/login",failureFlash : true }),
   userController.postLogin,

);

router.get("/logout",userController.logout);

router.get("/profile",userController.profile);

module.exports = router;