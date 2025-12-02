const express = require('express');
const mongoose = require('mongoose');
const app = express();
const Note = require('./models/notes.js');

app.use(express.json());


const port = process.env.PORT || 3000;






// Connect to MongoDB, then start the server

mongoose
  .connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/notes')
  .then(() => {
    console.log('MongoDB connected');

    

    
    // Create note API (use POST)
    app.post('/create', async (req, res) => {
      try {
        const { title, content } = req.body;
        if (!title || !content) return res.status(400).json({ success: false, message: 'title and content required' });

        const note = await Note.create({ title, content });
        res.status(201).json({ success: true, note });
      } catch (err) {
        console.error('Create note error:', err);
        res.status(500).json({ success: false, message: err.message });
      }
    });

    // Get all notes
    app.get('/find', async (req, res) => {
      try {

        const notes = await Note.find({});
        res.status(200).json({ success: true, notes });
      } catch (err) {
        console.error('Find notes error:', err);
        res.status(500).json({ success: false, message: err.message });
      }
    });

    // Find by id (validate id first)
    app.get('/find/:id', async (req, res) => {
      try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'Invalid ID' });

        const note = await Note.findById(id);
        if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
        res.status(200).json({ success: true, note });
      } catch (err) {
        console.error('Find note by ID error:', err);
        res.status(500).json({ success: false, message: err.message });
      }
    });

    // Update by id
    app.put('/update/:id', async (req, res) => {
      try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
        const { title, content } = req.body;
        const note = await Note.findByIdAndUpdate(id, { title, content }, { new: true });
        if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
        res.status(200).json({ success: true, note });
      } catch (err) {
        console.error('Update note error:', err);
        res.status(500).json({ success: false, message: err.message });
      }
    });

    // Delete by id
    app.delete('/delete/:id', async (req, res) => {
      try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
        const note = await Note.findByIdAndDelete(id);
        if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
        res.status(200).json({ success: true, message: 'Note deleted' });
      } catch (err) {
        console.error('Delete note error:', err);
        res.status(500).json({ success: false, message: err.message });
      }
    });

    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  })
  .catch(err => {
    console.error('DB ERROR:', err);
    process.exit(1);
  });

