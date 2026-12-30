package com.example.migration.dto;

import com.example.migration.entity.TaskPriority;

import java.util.List;

public record TaskResponse(
        String id,
        String title,
        TaskPriority priority,
        String dueDate,
        List<String> tags,
        boolean completed
) {
}
