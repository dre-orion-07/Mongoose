// ============================================================
// GoMyCode Mongoose Checkpoint
// File: myApp.js
// Description: Demonstrates MongoDB CRUD operations using
//              Mongoose, including creating, reading, updating,
//              and deleting documents in a MongoDB Atlas database.
// ============================================================

// Load environment variables from .env file
require('dotenv').config();

// Import the Mongoose library
const mongoose = require('mongoose');

// ============================================================
// 1. CONNECT TO MONGODB ATLAS
//    We read the URI from the .env file (MONGO_URI) and pass
//    the recommended options to suppress deprecation warnings.
// ============================================================
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Listen for a successful connection
mongoose.connection.on('connected', () => {
  console.log('✅ Successfully connected to MongoDB Atlas!');
});

// Listen for connection errors
mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err);
});

// ============================================================
// 2. DEFINE THE PERSON SCHEMA
//    Prototype:
//      - name  : String  [required]
//      - age   : Number
//      - favoriteFoods : [String]  (array of strings)
// ============================================================
const personSchema = new mongoose.Schema({
  // name is required – Mongoose will reject documents without it
  name: { type: String, required: true },

  // age is optional; stored as a number
  age: { type: Number },

  // favoriteFoods is an array of strings
  favoriteFoods: { type: [String] },
});

// Create the Person model from the schema
const Person = mongoose.model('Person', personSchema);

// ============================================================
// HELPER: done() callback – simulates FreeCodeCamp's test runner
//         It logs errors or data and closes the connection when
//         all async operations are complete.
// ============================================================
let operationsPending = 0; // track in-flight operations

function done(err, data) {
  if (err) {
    console.error('🔴 Error:', err);
  } else {
    console.log('🟢 Result:', JSON.stringify(data, null, 2));
  }

  // Decrement the counter; close connection when all operations finish
  operationsPending--;
  if (operationsPending <= 0) {
    mongoose.connection.close(() => {
      console.log('\n🔌 Connection closed. All operations complete.');
    });
  }
}

// Increment counter before each async call so done() knows when to close
function trackOperation() {
  operationsPending++;
}

// ============================================================
// 3. CREATE AND SAVE A SINGLE RECORD
//    Instantiate a Person document and call .save() on it.
// ============================================================
function createAndSavePerson() {
  // Build a new document using the Person constructor
  const person = new Person({
    name: 'Alice',
    age: 28,
    favoriteFoods: ['pizza', 'sushi'],
  });

  trackOperation();

  // Save the document to the database
  person.save(function (err, data) {
    console.log('\n--- createAndSavePerson ---');
    done(err, data);
  });
}

// ============================================================
// 4. CREATE MANY RECORDS WITH Model.create()
//    Pass an array of objects to insert multiple documents at once.
// ============================================================
function createManyPeople(arrayOfPeople) {
  trackOperation();

  // Model.create() accepts an array and saves them all to the DB
  Person.create(arrayOfPeople, function (err, data) {
    console.log('\n--- createManyPeople ---');
    done(err, data);
  });
}

// ============================================================
// 5. FIND ALL PEOPLE WITH A GIVEN NAME (Model.find())
//    Returns an array of all matching documents.
// ============================================================
function findPeopleByName(personName) {
  trackOperation();

  // Model.find() takes a query object; here we match on 'name'
  Person.find({ name: personName }, function (err, data) {
    console.log(`\n--- findPeopleByName("${personName}") ---`);
    done(err, data);
  });
}

// ============================================================
// 6. FIND ONE PERSON BY FAVORITE FOOD (Model.findOne())
//    Returns the first document that matches the query.
// ============================================================
function findOneByFood(food) {
  trackOperation();

  // Model.findOne() stops after the first match
  Person.findOne({ favoriteFoods: food }, function (err, data) {
    console.log(`\n--- findOneByFood("${food}") ---`);
    done(err, data);
  });
}

// ============================================================
// 7. FIND A PERSON BY _id (Model.findById())
//    MongoDB assigns a unique _id to every document.
// ============================================================
function findPersonById(personId) {
  trackOperation();

  // Model.findById() is a shorthand for Model.findOne({ _id: personId })
  Person.findById(personId, function (err, data) {
    console.log(`\n--- findPersonById("${personId}") ---`);
    done(err, data);
  });
}

// ============================================================
// 8. CLASSIC UPDATE: Find → Edit → Save
//    Find by _id, push "hamburger" into favoriteFoods, then save.
// ============================================================
function findEditThenSave(personId) {
  trackOperation();

  // Step 1: Find the person
  Person.findById(personId, function (err, person) {
    if (err) return done(err);

    // Step 2: Add "hamburger" to their favorite foods
    person.favoriteFoods.push('hamburger');

    // Step 3: Save the modified document back to the DB
    person.save(function (err, updatedPerson) {
      console.log(`\n--- findEditThenSave("${personId}") ---`);
      done(err, updatedPerson);
    });
  });
}

// ============================================================
// 9. FIND ONE AND UPDATE (Model.findOneAndUpdate())
//    Find a person by name and set their age to 20.
//    { new: true } ensures the updated document is returned.
// ============================================================
function findAndUpdate(personName) {
  trackOperation();

  // The third argument { new: true } returns the updated document
  Person.findOneAndUpdate(
    { name: personName },       // search query
    { age: 20 },                // update to apply
    { new: true },              // option: return updated doc
    function (err, data) {
      console.log(`\n--- findAndUpdate("${personName}") ---`);
      done(err, data);
    }
  );
}

// ============================================================
// 10. DELETE ONE DOCUMENT (Model.findByIdAndRemove())
//     Find a person by _id and remove them from the database.
// ============================================================
function removeById(personId) {
  trackOperation();

  // findByIdAndRemove() deletes the document and returns it
  Person.findByIdAndRemove(personId, function (err, data) {
    console.log(`\n--- removeById("${personId}") ---`);
    done(err, data);
  });
}

// ============================================================
// 11. DELETE MANY DOCUMENTS (Model.remove())
//     Delete all people whose name is "Mary".
//     Returns a result object (not the deleted documents).
// ============================================================
function removeManyPeople() {
  trackOperation();

  // Model.remove() deletes all documents matching the query
  Person.remove({ name: 'Mary' }, function (err, data) {
    console.log('\n--- removeManyPeople (name: "Mary") ---');
    done(err, data);
  });
}

// ============================================================
// 12. CHAIN QUERY HELPERS
//     Find people who like burritos, sort by name (A→Z),
//     limit to 2 results, and exclude the age field.
// ============================================================
function queryChain() {
  trackOperation();

  Person
    .find({ favoriteFoods: 'burritos' }) // filter: likes burritos
    .sort({ name: 1 })                   // sort alphabetically by name
    .limit(2)                            // return at most 2 documents
    .select('-age')                      // hide the age field (- = exclude)
    .exec(function (err, data) {         // execute and pass results to callback
      console.log('\n--- queryChain (likes burritos) ---');
      done(err, data);
    });
}

// ============================================================
// RUN ALL OPERATIONS
// We wait for the DB connection before running, then chain each
// operation sequentially inside the 'connected' event.
// ============================================================
mongoose.connection.once('open', function () {
  console.log('\n🚀 Running all Mongoose operations...\n');

  // Sample array for createManyPeople
  const arrayOfPeople = [
    { name: 'Mary',    age: 22, favoriteFoods: ['burritos', 'tacos'] },
    { name: 'Bob',     age: 35, favoriteFoods: ['burritos', 'burgers'] },
    { name: 'Charlie', age: 19, favoriteFoods: ['pizza', 'burritos'] },
    { name: 'Diana',   age: 27, favoriteFoods: ['sushi'] },
    { name: 'Mary',    age: 30, favoriteFoods: ['pasta'] },
  ];

  // 3. Create and save a single person
  createAndSavePerson();

  // 4. Create many people at once
  createManyPeople(arrayOfPeople);

  // 5. Find all people named "Mary"
  findPeopleByName('Mary');

  // 6. Find the first person who likes "pizza"
  findOneByFood('pizza');

  // 12. Chain query – people who like burritos
  queryChain();

  // 11. Delete all people named "Mary"
  removeManyPeople();

  // NOTE: Operations 7-10 require a real _id from the database.
  //       Uncomment the lines below and replace the placeholder
  //       with an actual _id after running the app once.

  // const sampleId = 'REPLACE_WITH_REAL_ID_FROM_DB';
  // findPersonById(sampleId);
  // findEditThenSave(sampleId);
  // findAndUpdate('Alice');
  // removeById(sampleId);
});
