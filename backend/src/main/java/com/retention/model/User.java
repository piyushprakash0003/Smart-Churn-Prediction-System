package com.retention.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.Set;

@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true, nullable = false)
    private String email;

    private String password;
    private String fullName;
    private String company;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "user_roles", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "role")
    private Set<String> roles;

    private boolean active = true;
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime lastLogin;

    // Localization fields
    private String country;
    private String region;
    private String preferredLanguage = "en";
    private String timezone;
    private String currency = "USD";
    private String dateFormat = "MM/dd/yyyy";
    private String mobileNumber;
    private boolean autoDetectLocation = true;

    public User() {}

    public static Builder builder() { return new Builder(); }

    // Getters and setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }
    public Set<String> getRoles() { return roles; }
    public void setRoles(Set<String> roles) { this.roles = roles; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getLastLogin() { return lastLogin; }
    public void setLastLogin(LocalDateTime lastLogin) { this.lastLogin = lastLogin; }

    // Localization getters and setters
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }
    public String getPreferredLanguage() { return preferredLanguage; }
    public void setPreferredLanguage(String preferredLanguage) { this.preferredLanguage = preferredLanguage; }
    public String getTimezone() { return timezone; }
    public void setTimezone(String timezone) { this.timezone = timezone; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public String getDateFormat() { return dateFormat; }
    public void setDateFormat(String dateFormat) { this.dateFormat = dateFormat; }
    public String getMobileNumber() { return mobileNumber; }
    public void setMobileNumber(String mobileNumber) { this.mobileNumber = mobileNumber; }
    public boolean isAutoDetectLocation() { return autoDetectLocation; }
    public void setAutoDetectLocation(boolean autoDetectLocation) { this.autoDetectLocation = autoDetectLocation; }

    public static class Builder {
        private final User u = new User();
        public Builder email(String v) { u.email = v; return this; }
        public Builder password(String v) { u.password = v; return this; }
        public Builder fullName(String v) { u.fullName = v; return this; }
        public Builder company(String v) { u.company = v; return this; }
        public Builder roles(Set<String> v) { u.roles = v; return this; }
        public Builder active(boolean v) { u.active = v; return this; }
        public Builder country(String v) { u.country = v; return this; }
        public Builder region(String v) { u.region = v; return this; }
        public Builder preferredLanguage(String v) { u.preferredLanguage = v; return this; }
        public Builder timezone(String v) { u.timezone = v; return this; }
        public Builder currency(String v) { u.currency = v; return this; }
        public Builder dateFormat(String v) { u.dateFormat = v; return this; }
        public Builder mobileNumber(String v) { u.mobileNumber = v; return this; }
        public Builder autoDetectLocation(boolean v) { u.autoDetectLocation = v; return this; }
        public User build() { return u; }
    }
}
