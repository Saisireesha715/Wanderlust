const Listing = require("../models/listing");
const review = require("../models/review");
const ExpressError = require("../utils/ExpressError");


module.exports.index = async (req,res,next)=>{
  
  let allListings =  await Listing.find({}).populate("reviews");
  // let totalrating  = 0; 
  console.log(allListings[0]);

  res.render("listings/index.ejs",{allListings});

};

module.exports.search = async(req,res,next)=>{
  let cityQuery = req.query.q;
  const cityListings = await Listing.find(
    {location : {$regex: cityQuery, $options: "i" }},
   
  );
  const countryListings = await Listing.find(

    {country : {$regex: cityQuery, $options: "i" }},
   
  );
   
  const allListings = [...cityListings , ...countryListings];

  if(allListings.length === 0){
    req.flash("error","No Listing found in desired location");
    res.redirect("/listings");
    next(new ExpressError(404,"Listing not available in desired location"));
  }
  res.render("listings/index.ejs", {allListings});
}

module.exports.showlisting = async(req,res,next)=>{

   let {id} = req.params;
   const listing = await Listing.findById(id).populate("reviews").populate("owner");
   if(!listing){
    req.flash("error","Listing does not exist");
    res.redirect("/listings");
    next(new ExpressError(400,'bad request'));
   }
   console.log(listing);
   res.render("listings/show.ejs",{listing});

  
};

module.exports.newlistingform = (req,res,next)=>{
   res.render("listings/new.ejs");
};

module.exports.createNewListing = async (req,res,next)=>{

  let url = req.file.path;
  let filename = req.file.filename;
  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = {url,filename};
  await newListing.save();

  req.flash("success","New Listing created");
  res.redirect("/listings");

};

module.exports.editForm = async (req, res, next) => {

    let { id } = req.params;
  const listing = await Listing.findById(id);
  if(!listing){
    req.flash("error","Listing does not exist");
    res.redirect("/listings");
    next(new ExpressError(404,'bad request'));
   }
   let originalUrl = listing.image.url;
   originalUrl= originalUrl.replace("/upload","/upload/h_300,w_250")
   
  res.render("listings/edit.ejs", { listing,originalUrl });

 
};

module.exports.updateListing = async (req,res,next)=>{

  let {id }= req.params;

  let newListing=await Listing.findByIdAndUpdate(id,{...req.body.listing});
  if(typeof req.file !== "undefined"){
    let url = req.file.path;
  let filename = req.file.filename;
   newListing.image = {url,filename};
  await newListing.save();

  }
   
  req.flash("success"," Listing updated successfully");
  res.redirect(`/listings/${id}`);


  
};

module.exports.deleteListing = async (req,res,next)=>{
  let {id }= req.params;
 await Listing.findByIdAndDelete(id);
 req.flash("success","Listing successfully deleted");
 res.redirect("/listings");
};