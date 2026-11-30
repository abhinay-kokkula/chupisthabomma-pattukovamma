package com.abhi.cbpv_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.abhi.cbpv_backend.entity.Movie;

public interface MovieRepository extends JpaRepository<Movie, Long> {
    boolean existsByTitleIgnoreCase(String title);
}