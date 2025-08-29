const Review = require("../models/review");
const ExpressError = require("../utils/ExpressError");
const Listing = require("../models/listing");

module.exports.postReview  =  async(req,res,next)=>{
  let id = req.params.id;
  let listing =await Listing.findById(id);
  let newReview = new Review(req.body.review);
  newReview.author = req.user._id;
  listing.reviews.push(newReview);

  await newReview.save();
  await listing.save();
  req.flash("success","New review created");
  res.redirect(`/listings/${listing._id}`);
};


module.exports.deleteReview = async(req,res,next)=>{
  let {id,reviewId} = req.params;
  
  await Listing.findByIdAndUpdate(id,{$pull : {reviews : reviewId}});
  await Review.findByIdAndDelete(reviewId);
  req.flash("success","review deleted");
  res.redirect(`/listings/${id}`);
 
};

