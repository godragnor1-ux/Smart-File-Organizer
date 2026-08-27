package com.organizer.repository;

import com.organizer.model.FileCategory;
import com.organizer.model.FileItemDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FileItemRepository extends MongoRepository<FileItemDocument, String> {
    Optional<FileItemDocument> findByPath(String path);
    List<FileItemDocument> findByCategory(FileCategory category);
    List<FileItemDocument> findByScanJobId(String scanJobId);
    List<FileItemDocument> findBySha256Hash(String sha256Hash);
    void deleteByPath(String path);
}
