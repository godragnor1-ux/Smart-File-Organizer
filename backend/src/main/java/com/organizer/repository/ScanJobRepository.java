package com.organizer.repository;

import com.organizer.model.ScanJobDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ScanJobRepository extends MongoRepository<ScanJobDocument, String> {
    List<ScanJobDocument> findTop10ByOrderByStartedAtDesc();
}
