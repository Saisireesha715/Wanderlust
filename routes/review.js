const express = require("express");
const router = express.Router({mergeParams : true});
const Review = require("../models/review.js");
const WrapAsync = require("../utils/WrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const {reviewSchema} = require("../schema.js");
const {isLoggedIn,isReviewOwner} = require("../middleware.js");
const reviewController = require("../controllers/review.js");
const Listing = require("../models/listing.js");

const validateReview = (req,res,next)=>{
  console.log("Request body:", req.body);
  let {error} = reviewSchema.validate(req.body);
  console.log(error);

  if(error){
    
    throw new ExpressError(400,error.details[0].message);
  }
  else{
    next();
  }
};

// create review
router.post("/",isLoggedIn,validateReview,WrapAsync(reviewController.postReview));

//delete Review
router.delete("/:reviewId", isLoggedIn,isReviewOwner,WrapAsync(reviewController.deleteReview));

module.exports = router;