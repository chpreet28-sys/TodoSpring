package com.example.migration.repository;

import com.example.migration.entity.TaskEntity;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface TaskRepository extends MongoRepository<TaskEntity, String> {
    List<TaskEntity> findAllByOrderByIdAsc();
}
