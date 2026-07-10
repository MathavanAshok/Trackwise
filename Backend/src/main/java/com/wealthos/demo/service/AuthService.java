package com.wealthos.demo.service;


import com.wealthos.demo.entity.User;
import com.wealthos.demo.repository.UserRepository;
import com.wealthos.demo.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Map;

@Service
public class AuthService {

    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtUtil jwtUtil;
    @Autowired private AuthenticationManager authenticationManager;

    public Map<String, String> register(String name, String email, String password) {
        if (userRepository.existsByEmail(email))
            throw new RuntimeException("Email already registered");

        User user = User.builder().name(name).email(email)
                .password(passwordEncoder.encode(password)).build();
        userRepository.save(user);
        return Map.of("token", jwtUtil.generateToken(email),
                "name", name, "email", email, "currency", "INR");
    }

    public Map<String, String> login(String email, String password) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, password));
        User user = userRepository.findByEmail(email).orElseThrow();
        return Map.of("token", jwtUtil.generateToken(email),
                "name", user.getName(), "email", email,
                "currency", user.getCurrency());
    }
}