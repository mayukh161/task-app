package org.social.authapi.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import org.social.authapi.model.Status;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class TaskResponse implements Serializable {
    private String id;
    private String title;
    private String description;
    private Status status;
    private String ownerName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
