package org.social.authapi.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import org.social.authapi.model.Status;

@Data
public class TaskRequest {

    @NotBlank(message = "Title is required")
    private String title;

    private String description;
    private Status status;
}
