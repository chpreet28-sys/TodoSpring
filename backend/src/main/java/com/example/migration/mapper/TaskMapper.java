package com.example.migration.mapper;

import com.example.migration.dto.TaskRequest;
import com.example.migration.dto.TaskResponse;
import com.example.migration.entity.TaskEntity;
import org.springframework.stereotype.Component;

@Component
public class TaskMapper {
    public TaskEntity toEntity(TaskRequest request) {
        TaskEntity task = new TaskEntity();
        updateEntity(task, request);
        return task;
    }

    public void updateEntity(TaskEntity task, TaskRequest request) {
        task.setTitle(request.title().trim());
        task.setPriority(request.priority());
        task.setDueDate(request.dueDate());
        task.setTags(request.tags());
    }

    public TaskResponse toResponse(TaskEntity task) {
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getPriority(),
                task.getDueDate() == null ? "" : task.getDueDate(),
                task.getTags(),
                task.isCompleted()
        );
    }
}
