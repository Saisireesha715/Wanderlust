const Listing = require("./models/listing");
const Review = require("./models/review");

module.exports.isLoggedIn = (req,res,next)=>{
    if(!req.isAuthenticated()){
        req.session.redirectUrl = req.originalUrl;
        req.flash("error","Please log in to continue");
        res.redirect("/login");
    }
    else{
        next();
    }
};


module.exports.saveRedirectUrl= (req,res,next)=>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};


module.exports.isOwner = async (req,res,next)=>{
     let {id }= req.params;

  let listing = await Listing.findById(id);
  if(!res.locals.currUser._id.equals(listing.owner)){
    req.flash("error","You don't have permission");
    return res.redirect(`/listings/${id}`);
  }
  next();
};

module.exports.isReviewOwner = async (req,res,next)=>{
    let reviewId = req.params.reviewId;
    let userreview = await Review.findById(reviewId);
    if(!res.locals.currUser._id.equals(userreview.author)){
        req.flash("error","you don't have permission");
        return res.redirect("/listings");
    }
    next();
};