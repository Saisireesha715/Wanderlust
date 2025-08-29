if(process.env.NODE_ENV != "production"){
require('dotenv').config();
}



const express = require("express");
const app = express();
const mongoose = require("mongoose");

const port = 8080;
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session")
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const WrapAsync = require("./utils/WrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");


const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const UserRouter = require("./routes/user.js");

const { wrap } = require("module");

app.set("views",path.join(__dirname,"views"));

app.set("view engine","ejs");

app.use(express.urlencoded({ extended: true }));
app.use(express.json()); 
app.use(express.static(path.join(__dirname,"/public")));

app.use(methodOverride("_method"));
app.engine("ejs",ejsMate);


main().then(()=>{
    console.log("connected to DB");
})
.catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');
}



app.listen(port,()=>{
    console.log(`server listening at port ${port}`);
});


//express session 

const sessionOptions = {
  secret : "mysecret",
  resave: false,
  saveUninitialized: true,
  cookie :{
    expires : Date.now() + 1000*60*60*24*3,
    maxAge : 1000 * 60 * 60 *24 * 3,
    httpOnly : true
  },

};






// app.get("/",(req,res)=>{
//  res.send("Home page");
// });






app.get("/samplelistings",async (req,res)=>{
  let newListing = new Listing({
    title:"Villa",
    description : " Very rich villa in Goa",
    image:"https://a0.muscache.com/im/pictures/hosting/Hosting-U3RheVN1cHBseUxpc3Rpbmc6MTMzODkyNjYzOTU3MjY2ODc3Mg%3D%3D/original/6a93bd36-72b3-407d-b097-692f72ec8872.jpeg?im_w=720&im_format=avif",
    price:9000,
    location:"Goa",
    country : "India"
  });

  await newListing.save();

  console.log("Data saved successfully");
  res.send("Success");
});





app.use(session(sessionOptions));
app.use(flash());



//authentication part
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());




app.use((req,res,next)=>{
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});


app.get("/demouser",async (req,res)=>{

  let fakeuser = new User({
    email : "mickey@gmail.com",
    username :" mickey",
    
  })

  await User.register(fakeuser,"mickey67");
  res.send("success");
  console.log("succesful");

});

//listing routes
app.use("/listings" , listingRouter);

// review rotes
app.use("/listings/:id/reviews", reviewRouter);

app.use("/",UserRouter);


app.get("*", (req,res,next)=>{
  next(new ExpressError(404,'page not found'));
});

// error handling middleware
app.use((err,req,res,next)=>{
  let {status = 500, message = 'Some error'} = err;
  res.render('error.ejs',{message});
  //res.status(status).send(message);
});


