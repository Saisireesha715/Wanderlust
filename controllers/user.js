const User = require("../models/user");
const Listing = require("../models/listing");

module.exports.getSignupForm = (req,res)=>{
   res.render("users/signup.ejs");
};

module.exports.loginUser = async(req,res)=>{
   try{ 
   let{email,username,password} = req.body.User;
   
   const newUser = new User({email,username});

   const reguser = await User.register(newUser,password);

   console.log(reguser);

   req.login(reguser,(err)=>{
      if(err){
         next(err);
      }
      req.flash("success","User registered successfully");

   res.redirect("/listings");
      
   });

   // req.flash("success","User registered successfully");

   // res.redirect("/listings");

   }
   catch(e){
      req.flash("error",e.message);
      res.redirect("/signup");
   }
};


module.exports.loginForm = (req,res)=>{
   res.render("users/login.ejs");
};

module.exports.postLogin = async(req,res)=>{
  
   req.flash("success","Welcome back ");
   let redirectUrl = res.locals.redirectUrl || "/listings";
   res.redirect(redirectUrl);
};

module.exports.logout = (req,res,next)=>{
    req.logout((err) =>{
      if(err){
         return next(err);
      }
      req.flash("success","Logged out");
      res.redirect("/listings");
    })
};


module.exports.profile = async (req,res)=>{

   
  try {
    const userId = req.user._id; // or req.session.user._id or currUser._id
    console.log(req.user._id);
    const userListings = await Listing.find({ owner: userId });

   console.log(userListings);
   res.render("users/profile.ejs",{userListings});
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
};

   



   
