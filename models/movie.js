const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema({
  title: String,
  genre: String,
  rating: Number,
  releaseYear: Number,
  posterUrl: String,
});

const Movie = mongoose.model("Movie", movieSchema);

module.exports = Movie;