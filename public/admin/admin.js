
const API_URL = "https://chupisthabomma-pattukovamma.onrender.com";
let adminCredentials = null;
let allMovies = [];
async function compressImage(file) {
    const options = {
        maxSizeMB: 0.5,
        maxWidthOrHeight: 1600,
        useWebWorker: true,
        initialQuality: 0.8
    };

    return await imageCompression(file, options);
}

document.getElementById("login-btn").addEventListener("click", async () => {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const message = document.getElementById("message");

    if (!username || !password) {
        message.textContent = "Please enter username and password.";
        return;
    }

    const credentials = btoa(`${username}:${password}`);

    try {
        const response = await fetch(`${API_URL}/api/images/verify`, {
            method: "GET",
            headers: {
                "Authorization": `Basic ${credentials}`
            }
        });

        if (response.status === 401 || response.status === 403) {
            message.textContent = "Invalid admin credentials.";
            return;
        }

        if (response.status === 400) {
            message.textContent = "Login verified, but the upload endpoint needs a file.";
            showDashboard();
            return;
        }

        if (!response.ok) {
            message.textContent = "Unable to verify admin login.";
            return;
        }
        adminCredentials = credentials;
        showDashboard();

    } catch (error) {
        message.textContent = "Cannot connect to backend.";
    }
});

function showDashboard() {
    document.getElementById("login-section").hidden = true;
    document.getElementById("dashboard").hidden = false;
    document.getElementById("message").textContent = "Admin login successful!";
}

document.getElementById("logout-btn").addEventListener("click", () => {
    document.getElementById("login-section").hidden = false;
    document.getElementById("dashboard").hidden = true;
    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
    document.getElementById("message").textContent = "Logged out.";
});

// UPLOAD MOVIE IMAGE
document.getElementById("submit-movie-btn").addEventListener("click", async () => {
    const movieName = document.getElementById("movie-name").value.trim();
    const message = document.getElementById("movie-message");

    const difficulties = ["HARDER", "HARD", "MEDIUM", "EASY", "EASIEST"];

    const imageIds = [
        "harder-image",
        "hard-image",
        "medium-image",
        "easy-image",
        "easiest-image"
    ];

    if (!movieName || imageIds.some(id => !document.getElementById(id).files[0])) {
        message.textContent = "Enter movie name and select all five images.";
        return;
    }
    // if (!movieName || difficulties.some(item => !item.file)) {
    //     movieMessage.textContent = "Please enter the movie name and upload all five images.";
    //     return;
    // }
    const maxSize = 20 * 1024 * 1024;

    for (const id of imageIds) {
        const file = document.getElementById(id).files[0];

        if (file.size > maxSize) {
            message.textContent = "Each image must be 20 MB or smaller.";
            return;
        }
    }
    for (const id of imageIds) {
        const file = document.getElementById(id).files[0];

        if (!file.type.startsWith("image/")) {
            message.textContent = "Please select valid image files only.";
            return;
        }
    }

    const submitButton = document.getElementById("submit-movie-btn");

    try {
        submitButton.disabled = true;
        submitButton.textContent = "Uploading...";
        message.textContent = "Adding movie...";

        const movieResponse = await fetch(`${API_URL}/api/movies`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Basic ${adminCredentials}`
            },
            body: JSON.stringify({
                title: movieName,
                answer: movieName
            })
        });

        if (!movieResponse.ok) {
            const errorMessage = await movieResponse.text();
            throw new Error(errorMessage);
        }

        const movie = await movieResponse.json();

        for (let i = 0; i < difficulties.length; i++) {
            const formData = new FormData();
            const originalFile = document.getElementById(imageIds[i]).files[0];
            const compressedFile = await compressImage(originalFile);
            formData.append("file", compressedFile, originalFile.name);
            formData.append("difficulty", difficulties[i]);

            const imageResponse = await fetch(
                `${API_URL}/api/movies/${movie.id}/images`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Basic ${adminCredentials}`
                    },
                    body: formData
                }
            );

            if (!imageResponse.ok) {
                throw new Error(`${difficulties[i]} image upload failed`);
            }
        }

        message.textContent = "Movie and all five images added successfully!";

        document.getElementById("movie-name").value = "";
        [
            "harder-image",
            "hard-image",
            "medium-image",
            "easy-image",
            "easiest-image"
        ].forEach(id => {
            document.getElementById(id).value = "";
        });
    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
    finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Movie";
    }
});
document.getElementById("load-movies-btn").addEventListener("click", loadMovies);

async function loadMovies() {
    const movieList = document.getElementById("movie-list");

    movieList.textContent = "Loading movies...";

    try {
        const response = await fetch(`${API_URL}/api/movies`, {
            headers: {
                Authorization: `Basic ${adminCredentials}`
            }
        });

        if (!response.ok) {
            throw new Error("Failed to load movies");
        }

        allMovies = await response.json();

        document.getElementById("movie-count").textContent = allMovies.length;

        displayMovies(allMovies);

    } catch (error) {
        movieList.textContent = error.message;
    }
}
async function deleteMovie(movieId) {
    if (!confirm("Are you sure you want to delete this movie?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/movies/${movieId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Basic ${adminCredentials}`
            }
        });

        if (!response.ok) {
            throw new Error("Failed to delete movie");
        }

        alert("Movie deleted successfully!");
        loadMovies();

    } catch (error) {
        alert(error.message);
    }
}
async function editMovie(movieId, currentTitle) {
    const newTitle = prompt("Enter the updated movie name:", currentTitle);

    if (!newTitle || newTitle.trim() === "") {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/movies/${movieId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Basic ${adminCredentials}`
            },
            body: JSON.stringify({
                title: newTitle.trim(),
                answer: newTitle.trim()
            })
        });

        if (!response.ok) {
            throw new Error("Failed to update movie");
        }

        alert("Movie updated successfully!");
        loadMovies();

    } catch (error) {
        alert(error.message);
    }
}
async function viewMovieImages(movieId, item) {
    try {
        const response = await fetch(
            `${API_URL}/api/movies/${movieId}/images`
        );

        if (!response.ok) {
            throw new Error("Failed to load images");
        }

        const images = await response.json();

        let preview = item.querySelector(".image-preview");

        if (!preview) {
            preview = document.createElement("div");
            preview.className = "image-preview";
            item.appendChild(preview);
        }

        preview.innerHTML = "";

        images.forEach(image => {
            const container = document.createElement("div");

            const label = document.createElement("p");
            label.textContent = image.difficulty;

            const img = document.createElement("img");
            img.src = image.imageUrl;
            img.alt = image.difficulty;
            img.style.width = "120px";

            container.appendChild(label);
            container.appendChild(img);
            preview.appendChild(container);
        });

    } catch (error) {
        alert(error.message);
    }
}
document.getElementById("movie-search").addEventListener("input", function () {
    const searchText = this.value.toLowerCase();

    const filteredMovies = allMovies.filter(movie =>
        movie.title.toLowerCase().includes(searchText)
    );

    displayMovies(filteredMovies);
});
function displayMovies(movies) {
    const movieList = document.getElementById("movie-list");
    movieList.innerHTML = "";

    if (movies.length === 0) {
        movieList.textContent = "No movies found.";
        return;
    }

    movies.forEach(movie => {
        const item = document.createElement("div");

        const title = document.createElement("span");
        title.textContent = `${movie.id} - ${movie.title}`;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteMovie(movie.id));

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => editMovie(movie.id, movie.title));

        const viewImagesButton = document.createElement("button");
        viewImagesButton.textContent = "View Images";
        viewImagesButton.addEventListener("click", () => viewMovieImages(movie.id, item));

        item.append(title, deleteButton, editButton, viewImagesButton);
        movieList.appendChild(item);
    });
}
document.getElementById("show-add-btn").addEventListener("click", () => {
    document.getElementById("add-movie-section").hidden = false;
    document.getElementById("manage-movies-section").hidden = true;
});

document.getElementById("show-manage-btn").addEventListener("click", () => {
    document.getElementById("add-movie-section").hidden = true;
    document.getElementById("manage-movies-section").hidden = false;
    loadMovies();
});