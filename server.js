const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const session = require('express-session');
const { MongoClient, ObjectId } = require('mongodb');
const MongoDBuser = require('connect-mongodb-session')(session);
const app = express();
let user = new MongoDBuser({
    uri: 'mongodb://localhost/finalProject',
    databaseName: 'finalProject',
    collection: 'sessions'

});

app.use(express.static('views'));
// Set up Pug as the view engine
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

const MongoDBFinalProject = require('connect-mongodb-session')(session);

// setting up session expiry and all
app.use(session({
    secret: "some secret here",
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7
    },
    user: user,
    resave: true,
    saveUninitialized: false
}))



//Set up the routes
app.use(express.static("js"));
app.use(bodyParser.json());

app.use(function (req, res, next) {
    console.log(`${req.method} for ${req.url}`);
    //console.log(req.session);
    next();
});


app.use(exposeSession);
app.get("/", showIndexPage);
app.get('/login', (req, res) => res.render('login'));

app.post('/login', login);
app.get('/logout', logout);
app.get('/profile', getProfile)
app.post('/workshops', postWorkshops);
app.post('/addReview', addReview);
app.post('/addLike', addlike);
app.put('/removeLike/:artworkId', removeLike);
app.put('/removeReview/:artworkId', removeReview);
app.put('/changeUserType', changeUserType);
app.post('/addArtwork', addArtwork);
app.post('/addworkshop', addworkshop)

// rendering homepage
async function showIndexPage(req, res, next) {
    console.log("getting in to home page");
    res.render('index');
}

/*exposes session to template ref: workshop */
function exposeSession(req, res, next) {
    if (req.session) res.locals.session = req.session;
    next();
}

//--------------------------------------------------GET/ logout----------------------------------------------------

function logout(req, res, next) {
    if (req.session.loggedin) {
        req.session.loggedin = false;
        req.session.username = undefined;
        req.session.userid = undefined;
        req.session.userType = undefined;
        delete res.locals.session;
        res.status(200).redirect('/');
    } else {

        res.status(200).redirect("/");
    }
}
//--------------------------------------------------GET/ profile----------------------------------------------------
async function getProfile(req, res) {

    if (!req.session.loggedin) {
        // If not logged in, render a different view or show a popup
        // For example, you can render a page with a login
        res.render('login', { title: 'Login Prompt' });
        return;
    }
    try {
        // If logged in, retrieve user data
        const user = {
            username: req.session.username,
            userid: req.session.userid,
            userType: req.session.userType,
            userDob: req.session.userDob
        };

        // Retrieve liked artworks and artworks with reviews (modify this part based on your data model)
        const likedArtworks = await getLikedArtworks(req.session.username);
        const artworksWithReviews = await getArtworksWithReviews(req.session.username);
        const enrolledWorkshops = await getEnrolledWorkshops(req.session.username);
        // console.log("likedArtworks : ", likedArtworks);
        // console.log("artworksWithReviews : ", artworksWithReviews);
        // Add liked artworks and artworks with reviews to the user object
        user.likedArtworks = likedArtworks;
        user.artworksWithReviews = artworksWithReviews;
        user.enrolledWorkshops = enrolledWorkshops;

        // Render the profile page with the updated user object
        res.render('profile', { title: 'Profile', user });
    } catch (error) {
        console.error('Error retrieving profile data:', error);
        res.status(500).send('Internal Server Error');
    }

};

// Function to get liked artworks based on userId
async function getLikedArtworks(username) {
    try {
        const likedArtworks = await db.collection('artworks').find({ Likes: username }).toArray();
        return likedArtworks;
    } catch (error) {
        console.error('Error fetching liked artworks:', error);
        throw error;
    }
}

// Function to get artworks with reviews based on username
async function getArtworksWithReviews(username) {
    try {
        const artworksWithReviews = await db.collection('artworks').find({ 'Reviews.username': username }).toArray();
        return artworksWithReviews;
    } catch (error) {
        console.error('Error fetching artworks with reviews:', error);
        throw error;
    }
}

// Function to get liked artworks based on userId
async function getEnrolledWorkshops(username) {
    try {
        const enrolledWorkshops = await db.collection('workshops').find({ enrolled: username }).toArray();
        return enrolledWorkshops;
    } catch (error) {
        console.error('Error fetching liked artworks:', error);
        throw error;
    }
}
//--------------------------------------------------PUT/ changeUserType/:newType----------------------------------------------------
async function changeUserType(req, res) {
    try {
        if (!req.session.loggedin) {
            res.status(406).json({ success: false, message: 'User is not logged in.' });
            return;
        }

        const newType = req.body.newType;
        // console.log('req.session.username :', req.session.username);
        // console.log('newType :', newType);

        // Update the user type in the database
        const result = await db.collection('users').updateOne(
            { username: req.session.username },
            { $set: { userType: newType } }
        );

        if (result.modifiedCount > 0) {
            req.session.userType = newType;
            //console.log(' new req.session.userType :', req.session.userType);
            res.status(200).json({ success: true, message: 'User type updated successfully.' });
        } else {
            res.status(460).json({ success: false, message: 'Failed to update user type.' });
        }
    } catch (error) {
        console.error('Error during user type update:', error);
        res.status(500).json({ success: false, message: 'Internal Server Error.' });
    }
};
//--------------------------------------------------GET/ artworks----------------------------------------------------

app.get('/artworks', async (req, res) => {
    console.log("rendering artworks page");
    try {
        let filter = {}; // Initialize an empty filter object

        // Check for query parameters
        if (req.query.name) {
            filter.Title = { $regex: new RegExp(req.query.name, 'i') };
        }

        if (req.query.artist) {
            filter.Artist = { $regex: new RegExp(req.query.artist, 'i') };
        }

        if (req.query.category) {
            filter.Category = { $regex: new RegExp(req.query.category, 'i') };
        }



        const artworks = await db.collection('artworks').find(filter).toArray();

        //console.log('artwork array:', artworks);
        res.render('artworks', { title: 'Artworks', artworks });
    } finally {
        console.log("artworks displayed successfully");
    }
});




//--------------------------------------------------GET/ artworks/:id----------------------------------------------------



app.get('/artworks/:id', async (req, res) => {

    //console.log("showing indivisiual artwork page");

    const artworkID = req.params.id;
    console.log("objectIdArtworkId : ", artworkID)
    const objectIdArtworkId = new ObjectId(artworkID);
    console.log("artwork id: ", artworkID);
    const artwork = await db.collection('artworks').findOne({ _id: objectIdArtworkId });

    //console.log("artwork:", artwork);

    if (!artwork) {
        return res.status(404).send('Artwork not found');
    }

    res.render('artwork-detail', { title: artwork.Title, artwork });
});
//--------------------------------------------------GET/ artists----------------------------------------------------

app.get('/artists', async (req, res) => {
    try {
        // Fetch all artworks from the database
        const artworks = await db.collection('artworks').find().toArray();

        // Extract distinct artists
        const artists = [...new Set(artworks.map(artwork => artwork.Artist))];

        // Render the artists page with the list of artists and their artworks
        res.render('artists', { artists });
    } catch (error) {
        // Handle errors
        console.error(error);
        res.status(500).send('Internal Server Error');
    }
});

//--------------------------------------------------GET/ artist/:name----------------------------------------------------


app.get('/artist/:name', async (req, res) => {
    const artistName = req.params.name;

    try {
        // Query the artworks collection to find all artworks by the specified artist
        const artworks = await db.collection('artworks').find({ Artist: artistName }).toArray();


        // Fetch workshops hosted by the specific artist
        const workshops = await db.collection('workshops').find({ artist: artistName }).toArray();


        res.render('artist', { title: artistName, artist: artistName, artworks, workshops });
    } catch (error) {
        // Handle errors
        console.error(error);
        res.status(500).send('Internal Server Error');
    }
});


//--------------------------------------------------GET/ /workshops----------------------------------------------------

app.get('/workshops', async (req, res) => {
    try {
        const workshops = await db.collection('workshops').find().toArray();

        res.render('workshops', { title: 'Workshops', workshops });
    } catch (error) {
        console.error(error);
        res.status(500).send('Internal Server Error');
    }
});

//--------------------------------------------------POST /workshops----------------------------------------------------

async function postWorkshops(req, res) {
    if (!req.session.loggedin) {
        res.status(406).json({ success: false, message: 'User is not logged in' });
        return;
    } else {
        const workshopId = req.body.workshopId;
        const username = req.session.username;
        console.log("session username : ", req.session.username);
        try {
            // Convert workshopId to ObjectId
            const objectIdWorkshopId = new ObjectId(workshopId);

            // Update the workshops collection to add the userId to the enrolled array
            await db.collection('workshops').updateOne(
                { _id: objectIdWorkshopId },
                { $push: { enrolled: username } }
            );

            res.status(200).json({ success: true, message: 'Enrollment successful' });
        } catch (error) {
            console.error('Error during enrollment:', error);
            res.status(500).json({ success: false, message: 'Internal Server Error' });
        }
    }
}


//--------------------------------------------------POST /addReview----------------------------------------------------

async function addReview(req, res) {
    if (!req.session.loggedin) {
        res.status(406).json({ success: false, message: 'User is not logged in' });
        return;

    }
    else {
        try {
            const artworkId = req.body.artworkId;
            const username = req.session.username;
            const objectIdArtworkId = new ObjectId(artworkId);
            const result = await db.collection('artworks').findOne({ _id: objectIdArtworkId });
            console.log(" result : ", result);
            if (username === result.Artist) {
                res.status(461).json({ success: false, message: 'Artist can not like own creation' });
                return;
            }


            const reviewText = req.body.text;

            console.log("session username : ", req.session.username);
            console.log("review text : ", reviewText);

            // Convert workshopId to ObjectId


            await db.collection('artworks').updateOne(
                { _id: objectIdArtworkId },
                { $push: { Reviews: { username, reviewText } } }
            );
            console.log("review added sucessfullly");
            res.status(200).json({ success: true, message: "review added sucessfullly" });
            console.log("still here")
        } catch (error) {
            console.error('Error during adding review :', error);
            res.status(500).json({ success: false, message: 'Internal Server Error : reviw can not be added' });
        }
    }
}

//--------------------------------------------------POST /addLike----------------------------------------------------

async function addlike(req, res) {
    if (!req.session.loggedin) {
        res.status(406).json({ success: false, message: 'User is not logged in' });
        return;
    } else {
        const artworkId = req.body.artworkId;
        const username = req.session.username;
        console.log("session username : ", req.session.username);
        try {// Convert workshopId to ObjectId
            const objectIdArtworkId = new ObjectId(artworkId);

            await db.collection('artworks').updateOne(
                { _id: objectIdArtworkId },
                { $push: { Likes: username } }
            );

            res.status(200).json({ success: true, message: ' artwork liked sucessfully' });
        } catch (error) {
            console.error('Error during adding likes:', error);
            res.status(500).json({ success: false, message: 'Internal Server Error' });
        }
    }
}

//--------------------------------------------------PUT //removeLike/:artworkId----------------------------------------------------

async function removeLike(req, res) {
    console.log('in here')
    if (!req.session.loggedin) {
        console.log("logged in : ", req.session.loggedin);
        res.status(406).json({ success: false, message: 'User is not logged in' });
        return;
    } else {
        const artworkId = req.params.artworkId;
        const username = req.session.username;

        try {
            const objectIdArtworkId = new ObjectId(artworkId);
            // Update  MongoDB collection to remove the like
            const result = await db.collection('artworks').updateOne(
                { _id: objectIdArtworkId },
                { $pull: { Likes: username } }
            );



            if (result.modifiedCount > 0) {
                res.status(200).json({ success: true, message: 'Like removed successfully.' });
            } else {
                res.status(460).json({ success: false, message: 'User not found in Likes array.' });
            }
        } catch (error) {
            console.error('Error during removing like:', error);
            res.status(500).json({ success: false, message: 'Internal Server Error' });
        }
    }
}

//--------------------------------------------------PUT //removeReview/:artworkId----------------------------------------------------

async function removeReview(req, res) {
    console.log('in here')
    if (!req.session.loggedin) {
        res.status(406).json({ success: false, message: 'User is not logged in' });
        return;
    } else {
        const artworkId = req.params.artworkId;
        const username = req.session.username;

        try {
            const objectIdArtworkId = new ObjectId(artworkId);
            // Update  MongoDB collection to remove
            const result = await db.collection('artworks').updateOne(
                { _id: objectIdArtworkId },
                { $pull: { Reviews: { username: username } } }
            );

            if (result.modifiedCount > 0) {
                res.status(200).json({ success: true, message: 'review removed successfully.' });
            } else {
                res.status(406).json({ success: false, message: 'no review found by user in array.' });
            }
        } catch (error) {
            console.error('Error during removing like:', error);
            res.status(500).json({ success: false, message: 'Internal Server Error' });
        }
    }
}
//--------------------------------------------------POST/register----------------------------------------------------
// Add a new route for user registration
app.post('/register', async (req, res) => {
    let newUserData = req.body;
    try {
        if (!newUserData) {
            res.status(400).json({ success: false, message: 'Bad Request: Missing item data in the request body' });
            return;
        }
        let result = await db.collection('users').findOne({ username: req.body.username });
        if (result) {
            res.status(400).json({ success: false, message: 'user alreday exist with same name. Choose difirent username' });
            return;
        }
        console.log('newUserData: ', newUserData);
        newUserData = {
            username: req.body.username,
            password: req.body.password,
            dob: req.body.dob,
            userType: 'patron',
        }
        db.collection("users")
            .insertOne(newUserData)
            .then(result => {

                res.status(201).json({ success: true, message: 'User added successfully' });

            })
            .catch(err => {
                res.status(500).send("Error saving user to database.");
                console.log(err);
            });


    } catch (error) {
        console.error('Error during registration:', error);
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
});

//--------------------------------------------------POST/login----------------------------------------------------



async function login(req, res) {
    if (req.session.loggedin) {

        res.status(406).json({ success: false, message: 'User already logged in' });
        return;
    }
    let password = req.body.password;
    console.log(password);
    console.log("In login method");
    let result = await db.collection('users').findOne({ username: req.body.username });

    if (result) {
        if (result.password === password) {
            req.session.loggedin = true;
            req.session.username = req.body.username;
            req.session.userid = result._id;
            req.session.userType = result.userType;
            req.session.userDob = result.dob;
            res.locals.session = req.session;
            res.status(201).json({ success: true, message: 'User ' + req.body.username + ' loged in successfully' });
        } else {
            res.status(400).json({ success: true, message: 'Incorrect username and password or user not registered' });



        }
    } else {
        res.status(400).json({ success: true, message: 'Incorrect username and password or user not registered' });
    }
}

//--------------------------------------------------POST /addArtwork----------------------------------------------------

async function addArtwork(req, res) {
    console.log("in add artwork");
    try {
        if (!req.session.loggedin) {
            res.status(406).json({ success: false, message: 'User is not logged in.' });
            return;
        }



        const artworkData = {
            Title: req.body.Title,
            Artist: req.session.username,
            Year: req.bodyYear,
            Category: req.body.Category,
            Medium: req.body.Medium,
            Description: req.body.Description,
            Poster: req.body.Poster,
            Reviews: [],
            Likes: [],
        }

        await db.collection('artworks').insertOne(artworkData);
        console.log("artwork added : ", artworkData)
        res.status(201).json({ success: true, message: 'Artwork added successfully.' });
    } catch (error) {
        console.error('Error during adding artwork:', error);
        res.status(500).json({ success: false, message: 'Internal Server Error: Artwork could not be added.' });
    }
}



//--------------------------------------------------POST /addworkshop----------------------------------------------------

async function addworkshop(req, res) {

    try {
        if (!req.session.loggedin) {
            res.status(406).json({ success: false, message: 'User is not logged in.' });
            return;
        }



        const workshopData = {
            name: req.body.name,
            artist: req.session.username,
            time: req.body.time,
            minAge: req.body.minAge,
            maxAge: req.body.maxAge,
            enrolled: [],
        }

        await db.collection('workshops').insertOne(workshopData);
        console.log("workshp added : ", workshopData)
        res.status(201).json({ success: true, message: 'workshop added successfully.' });
    } catch (error) {
        console.error('Error during adding artwork:', error);
        res.status(500).json({ success: false, message: 'Internal Server Error: workshopData could not be added.' });
    }
}
//--------------------------------------------------GET /logout----------------------------------------------------



app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});



//--------------------------------------------------GET/ register----------------------------------------------------

// Add a route for rendering the register page
app.get('/register', (req, res) => {
    res.render('register', { title: 'Register' });
});



//--------------------------------------------------databse connection----------------------------------------------------


// uri - MongoDB deployment's connection 
const uri = "mongodb://127.0.0.1:27017/";

// Create a new client and connect to MongoDB
const client = new MongoClient(uri);
let db = client.db("finalProject");

//async run funcation 
async function run() {
    try {
        await client.connect();
        console.log('Connected to MongoDB');

        // Specify the database
        db = client.db("finalProject")
    } finally {
        console.log("Server running on Port 3000")
        app.listen(3000);

    }
}



run().catch(console.dir);