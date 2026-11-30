package com.abhi.cbpv_backend.service;

import com.abhi.cbpv_backend.entity.Movie;
import com.abhi.cbpv_backend.repository.MovieRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MovieService {

    private final MovieRepository movieRepository;

    public MovieService(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    public List<Movie> getAllMovies() {
        return movieRepository.findAll();
    }

    public Movie addMovie(Movie movie) {

    if (movieRepository.existsByTitleIgnoreCase(movie.getTitle())) {
        throw new RuntimeException("Movie already exists!");
    }

    return movieRepository.save(movie);
}

    public Movie getMovieById(Long id) {
        return movieRepository.findById(id).orElse(null);
    }

    public void deleteMovie(Long id) {
        movieRepository.deleteById(id);
    }

    public Movie updateMovie(Long id, Movie updatedMovie) {

        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Movie not found"));

        movie.setTitle(updatedMovie.getTitle());
        movie.setAnswer(updatedMovie.getAnswer());

        return movieRepository.save(movie);
    }
}