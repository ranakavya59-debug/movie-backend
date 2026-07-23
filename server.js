const cors = require("cors");
const express = require("express");
const bcrypt = require("bcrypt");
require("./db");
const User = require("./models/user");
const Movie = require("./models/movie");

const currentUserRole = "admin";
const app = express();
app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.get("/", (req, res) => {
  res.send("Server is running");
});

// Create User
app.post("/users", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if email already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
    });

    await user.save();

    res.status(201).json({
      message: "User created successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Get All Users
app.get("/users", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});
// Login User
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    res.json({
      message: "Login successful",
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

app.post("/movies", async (req, res) => {
  if (currentUserRole !== "admin") {
  return res.status(403).json({
    message: "Access Denied. Admins only.",
  });
}
  try {
    const movie = new Movie(req.body);

    await movie.save();

    res.json({
      message: "Movie created successfully",
      movie,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Get Movies (Search + Filter + Sort + Pagination)
app.get("/movies", async (req, res) => {
  try {
    let {
      search = "",
      genre = "",
      rating = "",
      sort = "",
      page = 1,
      limit = 5,
    } = req.query;

    const query = {};

    // Search
    if (search) {
      query.title = {
        $regex: search,
        $options: "i",
      };
    }

    // Genre Filter
    if (genre) {
      query.genre = genre;
    }

    // Rating Filter
    if (rating) {
      query.rating = { $gte: Number(rating) };
    }

    // Sorting
    let sortOption = {};

    if (sort === "titleAsc") {
      sortOption = { title: 1 };
    }

    if (sort === "titleDesc") {
      sortOption = { title: -1 };
    }

    if (sort === "ratingHigh") {
      sortOption = { rating: -1 };
    }

    if (sort === "ratingLow") {
      sortOption = { rating: 1 };
    }

    if (sort === "yearNew") {
      sortOption = { releaseYear: -1 };
    }

    if (sort === "yearOld") {
      sortOption = { releaseYear: 1 };
    }

    const totalMovies = await Movie.countDocuments(query);

    const movies = await Movie.find(query)
      .sort(sortOption)
      .skip((page - 1) * Number(limit))
      .limit(Number(limit));

    res.json({
      movies,
      currentPage: Number(page),
      totalPages: Math.ceil(totalMovies / limit),
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});


app.get("/movies/:id", async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({
        message: "Movie not found",
      });
    }

    res.json(movie);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Update Movie
app.put("/movies/:id", async (req, res) => {
  if (currentUserRole !== "admin") {
  return res.status(403).json({
    message: "Access Denied. Admins only.",
  });
}
  try {
    const movie = await Movie.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!movie) {
      return res.status(404).json({
        message: "Movie not found",
      });
    }

    res.json({
      message: "Movie updated successfully",
      movie,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});


app.delete("/movies/:id", async (req, res) => {
  if (currentUserRole !== "admin") {
  return res.status(403).json({
    message: "Access Denied. Admins only.",
  });
}
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);

    if (!movie) {
      return res.status(404).json({
        message: "Movie not found",
      });
    }

    res.json({
      message: "Movie deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Add Favourite
app.post("/users/:userId/favourites/:movieId", async (req, res) => {
  try {
    console.log("Received userId:", req.params.userId);

    const user = await User.findById(req.params.userId);

    console.log("User found:", user);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const exists = user.favourites.some(
      (id) => id.toString() === req.params.movieId
    );

    if (exists) {
      return res.json({
        message: "Movie already in favourites",
      });
    }

    user.favourites.push(req.params.movieId);

    await user.save();

    res.json({
      message: "Movie added to favourites",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Remove Favourite
// Remove Favourite
app.delete("/users/:userId/favourites/:movieId", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.favourites = user.favourites.filter(
      (id) => id.toString() !== req.params.movieId
    );

    await user.save();

    res.json({
      message: "Movie removed from favourites",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Get Favourite Movies
// Get Favourite Movies
app.get("/users/:userId/favourites", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).populate("favourites");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json(user.favourites);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});
app.listen(5000, () => {
  console.log("Server is running on port 5000");
});