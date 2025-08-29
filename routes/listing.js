const express = require("express");
const router = express.Router();
const WrapAsync = require("../utils/WrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const {listingSchema,reviewSchema} = require("../schema.js");
const {isLoggedIn,isOwner,saveRedirectUrl} = require("../middleware.js");
const listingcontroller = require("../controllers/listing.js");
const multer  = require('multer');
const {storage} = require("../cloudConfig.js");
const upload = multer({ storage });


const validateListing = (req,res,next)=>{
  let {error} = listingSchema.validate(req.body);
  
  if(error){
    let errMsg = error.details.map((el)=> el.message).join(",");
    throw new ExpressError(400,errMsg);
  }
  else{
    next();
  }
};

//index routeee
router.get("/",WrapAsync(listingcontroller.index));

//new listing
router.get("/new",isLoggedIn,WrapAsync(listingcontroller.newlistingform));

router.get("/search",WrapAsync(listingcontroller.search));
// //filter
// router.get("/search", async (req, res) => {
//   const cityQuery = req.query.q;
//   console.log(req.query);

//   try {
//     const allListings = await Listing.find({
//       location: { $regex: cityQuery, $options: "i" }, // case-insensitive match
//     });

//     res.render("listings/index", { allListings });
//   } catch (err) {
//     console.error(err);
//     res.status(500).send("Server Error");
//   }
// });



// show listing
router.get("/:id" , WrapAsync(listingcontroller.showlisting));

// app.use((err,req,res,next)=>{
//   let {status = 500, msg = 'some error'} = err;
//   console.log(msg);
//   res.status(status).send(msg);
// });



router.post("/",
  isLoggedIn,
  upload.single("listing[image]"),
  validateListing,
  WrapAsync(listingcontroller.createNewListing));


//Edit Route
router.get("/:id/edit", isLoggedIn,WrapAsync(listingcontroller.editForm));
//update listing
router.put("/:id",isLoggedIn,isOwner,upload.single("listing[image]"),validateListing, WrapAsync(listingcontroller.updateListing));





//delete listing
router.delete("/:id",isLoggedIn,isOwner,WrapAsync(listingcontroller.deleteListing));


module.exports = router;