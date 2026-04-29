package org.social.authapi.service;

import lombok.RequiredArgsConstructor;
import org.social.authapi.dto.AuthResponse;
import org.social.authapi.dto.LoginRequest;
import org.social.authapi.dto.RegisterRequest;
import org.social.authapi.model.Role;
import org.social.authapi.model.User;
import org.social.authapi.repo.UserRepo;
import org.social.authapi.util.JwtUtil;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepo userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthResponse register(RegisterRequest registerRequest) {
        if (userRepo.existsByEmail(registerRequest.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Email already exists");
        }

        if (userRepo.existsByName(registerRequest.getName())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Name already taken");
        }

        User user = new User();
        user.setName(registerRequest.getName());
        user.setEmail(registerRequest.getEmail());
        user.setPassword(passwordEncoder.encode(registerRequest.getPassword()));
        user.setRole(Role.USER);

        userRepo.save(user);
        String token = jwtUtil.generateToken(user.getName(), user.getRole().name());
        return new AuthResponse(token, user.getName(), user.getRole().name());
    }

    public AuthResponse login(LoginRequest loginRequest) {
        User user = userRepo.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                        "Invalid username or password"));
        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "Invalid username or password");
        }

        String token = jwtUtil.generateToken(user.getName(), user.getRole().name());
        return new AuthResponse(token, user.getName(), user.getRole().name());
    }
}
