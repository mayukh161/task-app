package org.social.authapi.service;

import lombok.RequiredArgsConstructor;
import org.social.authapi.dto.TaskRequest;
import org.social.authapi.dto.TaskResponse;
import org.social.authapi.model.Task;
import org.social.authapi.model.User;
import org.social.authapi.repo.TaskRepo;
import org.social.authapi.util.AuthUtil;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskService {
    private final TaskRepo taskRepo;
    private final AuthUtil authUtil;

    @CacheEvict(value = "tasks", key = "#root.target.getCurrentUsername()")
    public TaskResponse createTask(TaskRequest taskRequest) {
        User user = authUtil.getCurrentUser();
        Task task = new Task();
        task.setTitle(taskRequest.getTitle());
        task.setDescription(taskRequest.getDescription());
        task.setUser(user);

        if (taskRequest.getStatus() != null) {
            task.setStatus(taskRequest.getStatus());
        }

        return toResponse(taskRepo.save(task));
    }

    @Cacheable(value = "tasks", key = "#root.target.getCurrentUsername()")
    public List<TaskResponse> getMyTasks() {
        User user = authUtil.getCurrentUser();
        return taskRepo.findAllByUser(user)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public TaskResponse getTaskById(String id) {
        User user = authUtil.getCurrentUser();
        Task task = taskRepo.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Task not found"));

        return toResponse(task);
    }

    @CacheEvict(value = "tasks", key = "#root.target.getCurrentUsername()")
    public TaskResponse updateTask(String id, TaskRequest taskRequest) {
        User user = authUtil.getCurrentUser();
        Task task = taskRepo.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Task not found"));

        task.setTitle(taskRequest.getTitle());
        task.setDescription(taskRequest.getDescription());

        if (taskRequest.getStatus() != null) {
            task.setStatus(taskRequest.getStatus());
        }

        return toResponse(taskRepo.save(task));
    }

    @CacheEvict(value = "tasks", key = "#root.target.getCurrentUsername()")
    public void deleteTask(String id) {
        User user = authUtil.getCurrentUser();
        Task task = taskRepo.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Task not found"));

        taskRepo.delete(task);
    }

    public String getCurrentUsername() {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "Not authenticated");
        }

        return authentication.getName();
    }

    private TaskResponse toResponse(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus(),
                task.getUser().getName(),
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }
}
