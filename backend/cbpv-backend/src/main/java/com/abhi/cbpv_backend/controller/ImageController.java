package com.abhi.cbpv_backend.controller;

import com.abhi.cbpv_backend.service.S3Service;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/images")
@CrossOrigin(origins = "http://localhost:5173")
public class ImageController {

    private final S3Service s3Service;

    public ImageController(S3Service s3Service) {
        this.s3Service = s3Service;
    }

    @GetMapping("/verify")
    public ResponseEntity<?> verifyAdmin() {
        return ResponseEntity.ok(
                Map.of("message", "Admin authenticated"));
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadImage(
            @RequestParam("file") MultipartFile file) throws IOException {

        String fileName = s3Service.uploadImage(file);

        return ResponseEntity.ok(
                Map.of("fileName", fileName));
    }
}