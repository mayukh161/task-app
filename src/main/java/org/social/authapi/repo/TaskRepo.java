package org.social.authapi.repo;

import org.social.authapi.model.Task;
import org.social.authapi.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TaskRepo extends JpaRepository<Task, String> {
    List<Task> findAllByUser(User user);
    Optional<Task> findByIdAndUser(String id, User user);
}
