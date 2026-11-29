package com.abhi.cbpv_backend.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.abhi.cbpv_backend.entity.MovieImage;

public interface MovieImageRepository
        extends JpaRepository<MovieImage, Long> {

    List<MovieImage> findByMovie_Id(Long movieId);
    List<MovieImage> findByMovie_IdOrderByIdAsc(Long movieId);
}