package com.abhi.cbpv_backend.controller;

import com.abhi.cbpv_backend.entity.MovieImage;
import com.abhi.cbpv_backend.enums.Difficulty;
import com.abhi.cbpv_backend.service.MovieImageService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/movies")
@CrossOrigin(origins = "http://localhost:5173")
public class MovieImageController {

    private final MovieImageService movieImageService;

    public MovieImageController(MovieImageService movieImageService) {
        this.movieImageService = movieImageService;
    }

    @PostMapping("/{movieId}/images")
    public ResponseEntity<MovieImage> addImage(
            @PathVariable Long movieId,
            @RequestParam("file") MultipartFile file,
            @RequestParam("difficulty") Difficulty difficulty)
            throws IOException {

        MovieImage image = movieImageService.addImage(
                movieId, file, difficulty);

        return ResponseEntity.ok(image);
    }

    @GetMapping("/{movieId}/images")
    public ResponseEntity<List<MovieImage>> getImages(
            @PathVariable Long movieId) {

        return ResponseEntity.ok(
                movieImageService.getImages(movieId));
    }
}