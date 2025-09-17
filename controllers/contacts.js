const mongodb = require('../db/connect');
const ObjectId = require('mongodb').ObjectId;
const createError = require('http-errors');
const mongoose = require('mongoose');


exports.getAll = async (req, res, next) => {
  // const result = await mongodb.getDb().db().collection('contacts').find();
  // result.toArray().then((lists) => {
  //   res.setHeader('Content-Type', 'application/json');
  //   res.status(200).json(lists);
  // });
  try {
    const contacts = await mongodb.getDb().db().collection('contacts').find().toArray();
    res.status(200).json(contacts);
  } catch (error) {
    next(error);
  }
};
// const getSingle = async (req, res, next) => {
//   const userId = new ObjectId(req.params.id);
//   const result = await mongodb.getDb().db().collection('contacts').find({ _id: userId });
//   result.toArray().then((lists) => {
//     res.setHeader('Content-Type', 'application/json');
//     res.status(200).json(lists[0]);
//     console.log(lists[0]);
//     if (!lists[0]) {
//       // Pass the error to Express
//       return next(createError(404, "Product does not exist!"));
//     }
//     res.json(lists[0]);
//   }).catch((err) => {
//     // console.error('Error occurred:', err.message); // log the error
//     next(err);
//   });
// };

exports.getSingle = async (req, res, next) => {
  try {
    const id = req.params.id;
    // Validate id before using it
    if (!ObjectId.isValid(id)) {
      return next(createError(400, 'Invalid Contact Id'));
    }
    const userId = new ObjectId(req.params.id);
    const result = await mongodb.getDb().db().collection('contacts').find({ _id: userId });
    const lists = await result.toArray();
    const contact = lists[0];
    if (!contact) {
      // Pass the error to Express
      return next(createError(404, "Product does not exist!"));
    }
    console.log(contact);
    res.json(contact);
    // })
  } catch (error) {
    console.error('Error occurred:', error.message); // log the error
    if (error instanceof mongoose.CastError) {
      next(createError(400, "Invalid Contact Id"));
      return;
    }
    next(error);
    
  }
};

exports.createContact = async (req, res, next) => {
  // const contact = {
  //   firstName: req.body.firstName,
  //   lastName: req.body.lastName,
  //   email: req.body.email,
  //   favoriteColor: req.body.favoriteColor,
  //   birthday: req.body.birthday
  // };
  // const response = await mongodb.getDb().db().collection('contacts').insertOne(contact);
  // if (response.acknowledged) {
  //   res.status(201).json(response);
  // } else {
  //   res.status(500).json(response.error || 'Some error occurred while creating the contact.');
  // }
  try {
    const newContact = req.body;

    const result = await mongodb.getDb().db().collection('contacts').insertOne(newContact);

    if (!result.acknowledged) {
      throw createError(500, 'Failed to create contact.');
    }

    res.status(201).json({ message: 'Contact created successfully', id: result.insertedId });
  } catch (error) {
    next(error);
  }
};

exports.updateContact = async (req, res) => {
  // const userId = new ObjectId(req.params.id);
  // // be aware of updateOne if you only want to update specific fields
  // const contact = {
  //   firstName: req.body.firstName,
  //   lastName: req.body.lastName,
  //   email: req.body.email,
  //   favoriteColor: req.body.favoriteColor,
  //   birthday: req.body.birthday
  // };
  // const response = await mongodb
  //   .getDb()
  //   .db()
  //   .collection('contacts')
  //   .replaceOne({ _id: userId }, contact);
  // console.log(response);
  // if (response.modifiedCount > 0) {
  //   res.status(204).send();
  // } else {
  //   res.status(500).json(response.error || 'Some error occurred while updating the contact.');
  // }
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return next(createError(400, 'Invalid contact ID format.'));
    }

    const updatedContact = req.body;

    const result = await mongodb
      .getDb()
      .db()
      .collection('contacts')
      .updateOne({ _id: new ObjectId(id) }, { $set: updatedContact });

    if (result.matchedCount === 0) {
      return next(createError(404, 'Contact not found.'));
    }

    res.status(200).json({ message: 'Contact updated successfully.' });
  } catch (error) {
    next(error);
  }
};

exports.deleteContact = async (req, res) => {
  const userId = new ObjectId(req.params.id);
  const response = await mongodb.getDb().db().collection('contacts').deleteOne({ _id: userId }, true);
  console.log(response);
  if (response.deletedCount > 0) {
    //res.status(204).send();
    res.status(204).json({ message: 'Contact deleted successfully.' });
  } else {
    res.status(500).json(response.error || 'Some error occurred while deleting the contact.');
  }
};
exports.deleteOne = async (req, res) => {
  //swagger.tags=['Hello World']
  // try {
  //   const db = database.getDatabase();
  //   const { id } = req.params;
  //   if (!ObjectId.isValid(id)) {
  //     return res.status(400).json({ error: 'Invalid ID format' });
  //   }
  //   const result = await db.collection('contacts').deleteOne({ _id: new ObjectId(id) });
  //   if (result.deletedCount === 0) {
  //     return res.status(404).json({ message: 'No contact found to delete.' });
  //   }
  //   res.json({ message: 'Contact deleted successfully.' });
  // } catch (err) {
  //   console.error('Delete error:', err);
  //   res.status(500).json({ error: 'Internal Server Error!' });
  // }
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return next(createError(400, 'Invalid contact ID format.'));
    }

    const result = await mongodb
      .getDb()
      .db()
      .collection('contacts')
      .deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return next(createError(404, 'Contact not found.'));
    }

    res.status(200).json({ message: 'Contact deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
// module.exports = {
//   getAll,
//   getSingle,
//   createContact,
//   updateContact,
//   deleteContact
// };
