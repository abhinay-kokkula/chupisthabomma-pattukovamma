package com.abhi.cbpv_backend.service;

import com.abhi.cbpv_backend.entity.Movie;
import com.abhi.cbpv_backend.entity.MovieImage;
import com.abhi.cbpv_backend.enums.Difficulty;
import com.abhi.cbpv_backend.repository.MovieRepository;
import com.abhi.cbpv_backend.repository.MovieImageRepository;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
public class MovieImageService {

    private final MovieRepository movieRepository;
    private final MovieImageRepository movieImageRepository;
    private final S3Service s3Service;

    public MovieImageService(
            MovieRepository movieRepository,
            MovieImageRepository movieImageRepository,
            S3Service s3Service) {
        this.movieRepository = movieRepository;
        this.movieImageRepository = movieImageRepository;
        this.s3Service = s3Service;
    }

    public MovieImage addImage(
            Long movieId,
            MultipartFile file,
            Difficulty difficulty) throws IOException {

        Movie movie = movieRepository.findById(movieId)
                .orElseThrow(() -> new RuntimeException("Movie not found"));

        List<MovieImage> images =
                movieImageRepository.findByMovie_Id(movieId);

        if (images.size() >= 5) {
            throw new RuntimeException("A movie can have only 5 images");
        }

        if (images.stream().anyMatch(
                image -> image.getDifficulty() == difficulty)) {
            throw new RuntimeException("Difficulty already assigned");
        }

        String imageUrl = s3Service.uploadImage(file);

        MovieImage movieImage = new MovieImage();
        movieImage.setImageUrl(imageUrl);
        movieImage.setDifficulty(difficulty);
        movieImage.setMovie(movie);
        

        return movieImageRepository.save(movieImage);
    }
    public List<MovieImage> getImages(Long movieId) {
    List<MovieImage> images =
            movieImageRepository.findByMovie_Id(movieId);

    images.sort(
        java.util.Comparator.comparing(MovieImage::getDifficulty)
    );
    for (MovieImage image : images) {
    image.setImageUrl(
        s3Service.generatePresignedUrl(image.getImageUrl())
    );
}

    return images;
}
}