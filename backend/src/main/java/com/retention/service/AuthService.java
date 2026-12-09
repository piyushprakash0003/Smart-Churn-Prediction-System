package com.retention.service;

import com.retention.dto.AuthDto;
import com.retention.model.User;
import com.retention.repository.UserRepository;
import com.retention.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Set;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final LocalizationService localizationService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil, LocalizationService localizationService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.localizationService = localizationService;
    }

    public AuthDto.AuthResponse register(AuthDto.RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }
        String role = "ROLE_ADMIN".equals(request.getRole()) ? "ROLE_ADMIN" : "ROLE_USER";
        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .company(request.getCompany())
                .roles(Set.of(role))
                .country(request.getCountry())
                .region(request.getRegion())
                .preferredLanguage(request.getPreferredLanguage())
                .mobileNumber(request.getMobileNumber())
                .autoDetectLocation(request.isAutoDetectLocation())
                .build();

        // Apply localization defaults
        localizationService.applyLocalizationDefaults(user);

        userRepository.save(user);
        String token = jwtUtil.generateToken(user.getEmail());
        return AuthDto.AuthResponse.builder()
                .token(token)
                .email(user.getEmail())
                .fullName(user.getFullName())
                .company(user.getCompany())
                .roles(user.getRoles())
                .userId(user.getId())
                .country(user.getCountry())
                .region(user.getRegion())
                .preferredLanguage(user.getPreferredLanguage())
                .timezone(user.getTimezone())
                .currency(user.getCurrency())
                .dateFormat(user.getDateFormat())
                .mobileNumber(user.getMobileNumber())
                .autoDetectLocation(user.isAutoDetectLocation())
                .build();
    }

    public AuthDto.AuthResponse login(AuthDto.LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);
        String token = jwtUtil.generateToken(user.getEmail());
        return AuthDto.AuthResponse.builder()
                .token(token)
                .email(user.getEmail())
                .fullName(user.getFullName())
                .company(user.getCompany())
                .roles(user.getRoles())
                .userId(user.getId())
                .country(user.getCountry())
                .region(user.getRegion())
                .preferredLanguage(user.getPreferredLanguage())
                .timezone(user.getTimezone())
                .currency(user.getCurrency())
                .dateFormat(user.getDateFormat())
                .mobileNumber(user.getMobileNumber())
                .autoDetectLocation(user.isAutoDetectLocation())
                .build();
    }
}
