package com.retention.service;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.cache.annotation.Cacheable;
import java.util.*;

@Service
public class LocalizationService {

    private final RestTemplate restTemplate = new RestTemplate();

    // Country data with regions/states
    private static final Map<String, List<String>> COUNTRY_REGIONS = Map.ofEntries(
        Map.entry("US", Arrays.asList("Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming")),
        Map.entry("IN", Arrays.asList("Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal")),
        Map.entry("GB", Arrays.asList("England", "Scotland", "Wales", "Northern Ireland")),
        Map.entry("CA", Arrays.asList("Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador", "Northwest Territories", "Nova Scotia", "Nunavut", "Ontario", "Prince Edward Island", "Quebec", "Saskatchewan", "Yukon")),
        Map.entry("AU", Arrays.asList("Australian Capital Territory", "New South Wales", "Northern Territory", "Queensland", "South Australia", "Tasmania", "Victoria", "Western Australia")),
        Map.entry("DE", Arrays.asList("Baden-Württemberg", "Bavaria", "Berlin", "Brandenburg", "Bremen", "Hamburg", "Hesse", "Lower Saxony", "Mecklenburg-Vorpommern", "North Rhine-Westphalia", "Rhineland-Palatinate", "Saarland", "Saxony", "Saxony-Anhalt", "Schleswig-Holstein", "Thuringia"))
    );

    // Language options
    private static final Map<String, String> LANGUAGES = Map.ofEntries(
        Map.entry("en", "English"),
        Map.entry("hi", "Hindi"),
        Map.entry("es", "Spanish"),
        Map.entry("fr", "French"),
        Map.entry("de", "German"),
        Map.entry("zh", "Chinese"),
        Map.entry("ja", "Japanese"),
        Map.entry("ar", "Arabic")
    );

    // Currency by country
    private static final Map<String, String> COUNTRY_CURRENCY = Map.ofEntries(
        Map.entry("US", "USD"), Map.entry("IN", "INR"), Map.entry("GB", "GBP"),
        Map.entry("CA", "CAD"), Map.entry("AU", "AUD"), Map.entry("DE", "EUR"),
        Map.entry("FR", "EUR"), Map.entry("ES", "EUR"), Map.entry("IT", "EUR"),
        Map.entry("JP", "JPY"), Map.entry("CN", "CNY"), Map.entry("BR", "BRL")
    );

    // Date format by country
    private static final Map<String, String> COUNTRY_DATE_FORMAT = Map.ofEntries(
        Map.entry("US", "MM/dd/yyyy"), Map.entry("GB", "dd/MM/yyyy"), Map.entry("IN", "dd/MM/yyyy"),
        Map.entry("DE", "dd.MM.yyyy"), Map.entry("FR", "dd/MM/yyyy"), Map.entry("JP", "yyyy/MM/dd"),
        Map.entry("CN", "yyyy/MM/dd")
    );

    @Cacheable("countries")
    public List<Map<String, String>> getCountries() {
        return Arrays.asList(
            Map.of("code", "US", "name", "United States", "flag", "🇺🇸"),
            Map.of("code", "IN", "name", "India", "flag", "🇮🇳"),
            Map.of("code", "GB", "name", "United Kingdom", "flag", "🇬🇧"),
            Map.of("code", "CA", "name", "Canada", "flag", "🇨🇦"),
            Map.of("code", "AU", "name", "Australia", "flag", "🇦🇺"),
            Map.of("code", "DE", "name", "Germany", "flag", "🇩🇪"),
            Map.of("code", "FR", "name", "France", "flag", "🇫🇷"),
            Map.of("code", "ES", "name", "Spain", "flag", "🇪🇸"),
            Map.of("code", "BR", "name", "Brazil", "flag", "🇧🇷"),
            Map.of("code", "JP", "name", "Japan", "flag", "🇯🇵")
        );
    }

    public List<String> getRegions(String countryCode) {
        return COUNTRY_REGIONS.getOrDefault(countryCode, new ArrayList<>());
    }

    public Map<String, String> getLanguages() {
        return LANGUAGES;
    }

    public String getCurrency(String countryCode) {
        return COUNTRY_CURRENCY.getOrDefault(countryCode, "USD");
    }

    public String getDateFormat(String countryCode) {
        return COUNTRY_DATE_FORMAT.getOrDefault(countryCode, "MM/dd/yyyy");
    }

    public Map<String, Object> detectLocation(String ipAddress) {
        try {
            // In production, use a real geolocation service
            // For demo, return default US location
            return Map.of(
                "country", "US",
                "region", "California",
                "timezone", "America/Los_Angeles",
                "currency", "USD",
                "dateFormat", "MM/dd/yyyy"
            );
        } catch (Exception e) {
            return getDefaultLocation();
        }
    }

    private Map<String, Object> getDefaultLocation() {
        return Map.of(
            "country", "US",
            "region", "California",
            "timezone", "America/Los_Angeles",
            "currency", "USD",
            "dateFormat", "MM/dd/yyyy"
        );
    }

    public void applyLocalizationDefaults(com.retention.model.User user) {
        if (user.getCountry() != null) {
            if (user.getCurrency() == null) {
                user.setCurrency(getCurrency(user.getCountry()));
            }
            if (user.getDateFormat() == null) {
                user.setDateFormat(getDateFormat(user.getCountry()));
            }
        }
    }
}