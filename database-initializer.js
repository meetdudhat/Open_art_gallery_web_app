const { MongoClient, ObjectId } = require('mongodb');
const fs = require('fs').promises;
const path = require('path');

// Connection string
const url = 'mongodb://localhost:27017';

// Async function to initialize the database
async function initializeDatabase() {
    const client = new MongoClient(url);

    try {
        // Connecting to the database
        await client.connect();
        console.log('Connected to the database');

        const db = client.db("finalProject");

        // Creating collections
        const ArtworksCollection = db.collection('artworks');
        const WorkshopsCollection = db.collection('workshops');
        const UserCollection = db.collection('users');

        // Dropping the collection to avoid duplication
        const result1 = await ArtworksCollection.drop();
        if (result1) {
            console.log("ArtworksCollection has been dropped.")
        }
        const result2 = await WorkshopsCollection.drop();
        if (result2) {
            console.log("WorkshopsCollection has been dropped.")
        }
        const result3 = await UserCollection.drop();
        if (result2) {
            console.log("UserCollection has been dropped.")
        }

        // Reading data from gallery.json
        const galleryFilePath = path.resolve(`./json/`, 'gallery.json');
        const galleryData = await readGalleryData(galleryFilePath);



        for (const artworkId in galleryData) {
            //get each item 
            const artwork = galleryData[artworkId];

            //creating object to insert
            const artworkData = {
                Title: artwork.Title,
                Artist: artwork.Artist,
                Year: artwork.Year,
                Category: artwork.Category,
                Medium: artwork.Medium,
                Description: artwork.Description,
                Poster: artwork.Poster,
                Reviews: [],
                Likes: [],

            };

            //insert data to collection 
            await ArtworksCollection.insertOne(artworkData);
        }
        console.log('ArtworksCollection Data inserted successfully');


        const workshopsFilePath = path.resolve(`./json/`, 'workshopsData.json');
        const workshopsData = await readWorkshopsData(workshopsFilePath);

        for (const workshop of workshopsData) {
            await WorkshopsCollection.insertOne(workshop);
        }
        console.log('WorkshopsCollection Data inserted successfully');


    } catch (error) {
        console.error('Error initializing database:', error);
    } finally {
        // Closing the connection
        await client.close();
        console.log('Connection closed');
    }
}

// Function to read data from gallery.json
async function readGalleryData(filePath) {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
}

async function readWorkshopsData(filePath) {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
}

// Run the initialization function
initializeDatabase();
