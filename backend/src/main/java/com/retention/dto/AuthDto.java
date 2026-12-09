package com.retention.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Set;

public class AuthDto {

    public static class RegisterRequest {
        @NotBlank @Email private String email;
        @NotBlank @Size(min = 6) private String password;
        @NotBlank private String fullName;
        private String company;
        private String role = "ROLE_USER";

        // Localization fields
        private String country;
        private String region;
        private String preferredLanguage = "en";
        private String mobileNumber;
        private boolean autoDetectLocation = true;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getCompany() { return company; }
        public void setCompany(String company) { this.company = company; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }

        // Localization getters and setters
        public String getCountry() { return country; }
        public void setCountry(String country) { this.country = country; }
        public String getRegion() { return region; }
        public void setRegion(String region) { this.region = region; }
        public String getPreferredLanguage() { return preferredLanguage; }
        public void setPreferredLanguage(String preferredLanguage) { this.preferredLanguage = preferredLanguage; }
        public String getMobileNumber() { return mobileNumber; }
        public void setMobileNumber(String mobileNumber) { this.mobileNumber = mobileNumber; }
        public boolean isAutoDetectLocation() { return autoDetectLocation; }
        public void setAutoDetectLocation(boolean autoDetectLocation) { this.autoDetectLocation = autoDetectLocation; }
    }

    public static class LoginRequest {
        @NotBlank @Email private String email;
        @NotBlank private String password;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class AuthResponse {
        private String token;
        private String email;
        private String fullName;
        private String company;
        private Set<String> roles;
        private String userId;

        // Localization fields
        private String country;
        private String region;
        private String preferredLanguage;
        private String timezone;
        private String currency;
        private String dateFormat;
        private String mobileNumber;
        private boolean autoDetectLocation;

        public AuthResponse() {}

        public static Builder builder() { return new Builder(); }

        public String getToken() { return token; }
        public String getEmail() { return email; }
        public String getFullName() { return fullName; }
        public String getCompany() { return company; }
        public Set<String> getRoles() { return roles; }
        public String getUserId() { return userId; }

        // Localization getters
        public String getCountry() { return country; }
        public String getRegion() { return region; }
        public String getPreferredLanguage() { return preferredLanguage; }
        public String getTimezone() { return timezone; }
        public String getCurrency() { return currency; }
        public String getDateFormat() { return dateFormat; }
        public String getMobileNumber() { return mobileNumber; }
        public boolean isAutoDetectLocation() { return autoDetectLocation; }

        public static class Builder {
            private final AuthResponse r = new AuthResponse();
            public Builder token(String v) { r.token = v; return this; }
            public Builder email(String v) { r.email = v; return this; }
            public Builder fullName(String v) { r.fullName = v; return this; }
            public Builder company(String v) { r.company = v; return this; }
            public Builder roles(Set<String> v) { r.roles = v; return this; }
            public Builder userId(String v) { r.userId = v; return this; }
            public Builder country(String v) { r.country = v; return this; }
            public Builder region(String v) { r.region = v; return this; }
            public Builder preferredLanguage(String v) { r.preferredLanguage = v; return this; }
            public Builder timezone(String v) { r.timezone = v; return this; }
            public Builder currency(String v) { r.currency = v; return this; }
            public Builder dateFormat(String v) { r.dateFormat = v; return this; }
            public Builder mobileNumber(String v) { r.mobileNumber = v; return this; }
            public Builder autoDetectLocation(boolean v) { r.autoDetectLocation = v; return this; }
            public AuthResponse build() { return r; }
        }
    }
}
