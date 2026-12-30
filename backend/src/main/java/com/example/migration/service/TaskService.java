package com.example.migration.service;

import com.example.migration.dto.TaskCompletionRequest;
import com.example.migration.dto.TaskRequest;
import com.example.migration.dto.TaskResponse;
import com.example.migration.entity.TaskEntity;
import com.example.migration.mapper.TaskMapper;
import com.example.migration.repository.TaskRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;

@Service
public class TaskService {
    private final TaskRepository taskRepository;
    private final TaskMapper taskMapper;

    public TaskService(TaskRepository taskRepository, TaskMapper taskMapper) {
        this.taskRepository = taskRepository;
        this.taskMapper = taskMapper;
    }

    public List<TaskResponse> findAll() {
        return taskRepository.findAllByOrderByIdAsc().stream()
                .map(taskMapper::toResponse)
                .toList();
    }

    public TaskResponse create(TaskRequest request) {
        return taskMapper.toResponse(taskRepository.save(taskMapper.toEntity(request)));
    }

    public TaskResponse update(String id, TaskRequest request) {
        TaskEntity task = findById(id);
        taskMapper.updateEntity(task, request);
        return taskMapper.toResponse(taskRepository.save(task));
    }

    public TaskResponse setCompleted(String id, TaskCompletionRequest request) {
        TaskEntity task = findById(id);
        task.setCompleted(request.completed());
        return taskMapper.toResponse(taskRepository.save(task));
    }

    public void delete(String id) {
        taskRepository.delete(findById(id));
    }

    private TaskEntity findById(String id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Task " + id + " was not found"));
    }
}
