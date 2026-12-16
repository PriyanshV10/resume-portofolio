package com.resume.portfolio.service;

import com.resume.portfolio.dto.Links;
import com.resume.portfolio.dto.ProfileData;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Extracts contact info and developer URLs via regex to fill gaps left by LLM parsing.
 */
@Service
public class RegexFallbackService {

    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}"
    );

    private static final Pattern PHONE_PATTERN = Pattern.compile(
            "(?<![A-Za-z0-9/])(?:\\+?\\d{1,3}[\\s.-]?)?(?:\\(\\d{2,4}\\)[\\s.-]?|\\d{2,5}[\\s.-]?){2,4}\\d{3,5}(?![A-Za-z0-9])"
    );

    private static final Pattern LINKEDIN_PATTERN = Pattern.compile(
            "(?:https?://)?(?:www\\.)?linkedin\\.com/in/[A-Za-z0-9_%-]+",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern GITHUB_PROFILE_PATTERN = Pattern.compile(
            "(?:https?://)?(?:www\\.)?github\\.com/([A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?)(?![A-Za-z0-9_-]|/[A-Za-z0-9_.-]+)",
            Pattern.CASE_INSENSITIVE
    );

    /**
     * Merges regex-extracted email, phone, LinkedIn, and GitHub links when missing from the profile.
     */
    public ProfileData mergeIfMissing(ProfileData profile, String rawText) {
        if (rawText == null || rawText.isBlank()) {
            return profile;
        }

        String email = isBlank(profile.email()) ? extractEmail(rawText).orElse(profile.email()) : profile.email();
        String phone = isBlank(profile.phone()) ? extractPhone(rawText).orElse(profile.phone()) : profile.phone();

        Links existingLinks = profile.links() != null
                ? profile.links()
                : new Links(null, null, null, List.of());

        String linkedin = isBlank(existingLinks.linkedin())
                ? extractLinkedIn(rawText).orElse(existingLinks.linkedin())
                : existingLinks.linkedin();
        String github = isBlank(existingLinks.github())
                ? extractGitHub(rawText).orElse(existingLinks.github())
                : existingLinks.github();

        Links mergedLinks = new Links(linkedin, github, existingLinks.website(), existingLinks.other());

        return new ProfileData(
                profile.name(),
                profile.headline(),
                profile.about(),
                email,
                phone,
                profile.location(),
                mergedLinks,
                profile.education(),
                profile.experience(),
                profile.skills(),
                profile.projects(),
                profile.certifications(),
                profile.achievements()
        );
    }

    public Optional<String> extractEmail(String rawText) {
        Matcher matcher = EMAIL_PATTERN.matcher(rawText);
        return matcher.find() ? Optional.of(matcher.group()) : Optional.empty();
    }

    public Optional<String> extractPhone(String rawText) {
        Matcher matcher = PHONE_PATTERN.matcher(rawText);
        while (matcher.find()) {
            String candidate = matcher.group().trim();
            String digitsOnly = candidate.replaceAll("\\D", "");
            // Require 10-15 digits so year ranges like "2020 - 2024" are never treated as phone numbers
            if (digitsOnly.length() >= 10 && digitsOnly.length() <= 15) {
                return Optional.of(candidate);
            }
        }
        return Optional.empty();
    }

    public Optional<String> extractLinkedIn(String rawText) {
        Matcher matcher = LINKEDIN_PATTERN.matcher(rawText);
        if (!matcher.find()) {
            return Optional.empty();
        }
        return Optional.of(ensureHttps(matcher.group()));
    }

    public Optional<String> extractGitHub(String rawText) {
        Matcher matcher = GITHUB_PROFILE_PATTERN.matcher(rawText);
        if (!matcher.find()) {
            return Optional.empty();
        }
        return Optional.of("https://github.com/" + matcher.group(1));
    }

    private String ensureHttps(String url) {
        String lower = url.toLowerCase();
        if (lower.startsWith("http://") || lower.startsWith("https://")) {
            return url;
        }
        return "https://" + url;
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
