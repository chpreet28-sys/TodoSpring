package com.example.migration.dto;

import com.example.migration.entity.TaskPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record TaskRequest(
        @NotBlank @Size(max = 20) String title,
        @NotNull TaskPriority priority,
        String dueDate,
        @NotNull List<String> tags
) {
}
