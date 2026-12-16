package com.resume.portfolio.service;

import com.resume.portfolio.dto.Certification;
import com.resume.portfolio.dto.Education;
import com.resume.portfolio.dto.Experience;
import com.resume.portfolio.dto.Links;
import com.resume.portfolio.dto.ProfileData;
import com.resume.portfolio.dto.Project;
import com.resume.portfolio.dto.SkillGroup;
import com.resume.portfolio.exception.ParsingFailedException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.Objects;

/**
 * Orchestrates LLM resume extraction, JSON retry handling, regex fallbacks, and data cleanup.
 */
@Service
public class ResumeParserService {

    private static final Logger log = LoggerFactory.getLogger(ResumeParserService.class);

    private final GeminiClient geminiClient;
    private final RegexFallbackService regexFallbackService;
    private final ObjectMapper objectMapper;

    public ResumeParserService(
            GeminiClient geminiClient,
            RegexFallbackService regexFallbackService,
            ObjectMapper objectMapper) {
        this.geminiClient = geminiClient;
        this.regexFallbackService = regexFallbackService;
        this.objectMapper = objectMapper;
    }

    /**
     * Parses raw resume text into a normalized, validated ProfileData structure.
     */
    public ProfileData parseResume(String rawText) {
        ProfileData parsed = parseWithSingleRetry(rawText);
        ProfileData merged = regexFallbackService.mergeIfMissing(parsed, rawText);
        return cleanProfile(merged);
    }

    private ProfileData parseWithSingleRetry(String rawText) {
        ParsingFailedException lastFailure = null;

        for (int attempt = 1; attempt <= 2; attempt++) {
            String rawJson = geminiClient.extractProfileJson(rawText);
            try {
                ProfileData parsed = deserializeProfile(rawJson);
                if (parsed == null) {
                    throw new IllegalArgumentException("Deserialized ProfileData was null.");
                }
                return parsed;
            } catch (JacksonException | IllegalArgumentException ex) {
                log.warn("Failed to parse LLM JSON on attempt {}/2: {}", attempt, ex.getMessage());
                lastFailure = new ParsingFailedException(
                        "Failed to parse structured resume data from LLM response.",
                        "INVALID_LLM_JSON",
                        ex
                );
            }
        }

        throw lastFailure;
    }

    private ProfileData deserializeProfile(String rawJson) {
        String cleanedJson = stripCodeFences(rawJson);
        return objectMapper.readValue(cleanedJson, ProfileData.class);
    }

    private String stripCodeFences(String rawJson) {
        if (rawJson == null) {
            return "";
        }
        String trimmed = rawJson.trim();
        if (trimmed.startsWith("```")) {
            int firstNewline = trimmed.indexOf('\n');
            if (firstNewline > 0) {
                trimmed = trimmed.substring(firstNewline + 1);
            }
            if (trimmed.endsWith("```")) {
                trimmed = trimmed.substring(0, trimmed.length() - 3);
            }
        }
        return trimmed.trim();
    }

    private ProfileData cleanProfile(ProfileData profile) {
        Links links = cleanLinks(profile.links());

        List<Education> education = profile.education() == null
                ? List.of()
                : profile.education().stream()
                        .map(this::cleanEducation)
                        .filter(Objects::nonNull)
                        .toList();

        List<Experience> experience = profile.experience() == null
                ? List.of()
                : profile.experience().stream()
                        .map(this::cleanExperience)
                        .filter(Objects::nonNull)
                        .toList();

        List<SkillGroup> skills = profile.skills() == null
                ? List.of()
                : profile.skills().stream()
                        .map(this::cleanSkillGroup)
                        .filter(Objects::nonNull)
                        .toList();

        List<Project> projects = profile.projects() == null
                ? List.of()
                : profile.projects().stream()
                        .map(this::cleanProject)
                        .filter(Objects::nonNull)
                        .toList();

        List<Certification> certifications = profile.certifications() == null
                ? List.of()
                : profile.certifications().stream()
                        .map(this::cleanCertification)
                        .filter(Objects::nonNull)
                        .toList();

        List<String> achievements = cleanStringList(profile.achievements());

        return new ProfileData(
                cleanString(profile.name()),
                cleanString(profile.headline()),
                cleanString(profile.about()),
                cleanString(profile.email()),
                cleanString(profile.phone()),
                cleanString(profile.location()),
                links,
                education,
                experience,
                skills,
                projects,
                certifications,
                achievements
        );
    }

    private Links cleanLinks(Links links) {
        if (links == null) {
            return new Links(null, null, null, List.of());
        }
        return new Links(
                cleanString(links.linkedin()),
                cleanString(links.github()),
                cleanString(links.website()),
                cleanStringList(links.other())
        );
    }

    private Education cleanEducation(Education edu) {
        if (edu == null) {
            return null;
        }
        String institution = cleanString(edu.institution());
        String degree = cleanString(edu.degree());
        String field = cleanString(edu.field());
        String startYear = cleanString(edu.startYear());
        String endYear = cleanString(edu.endYear());
        String grade = cleanString(edu.grade());

        if (institution == null && degree == null && field == null
                && startYear == null && endYear == null && grade == null) {
            return null;
        }
        return new Education(institution, degree, field, startYear, endYear, grade);
    }

    private Experience cleanExperience(Experience exp) {
        if (exp == null) {
            return null;
        }
        String company = cleanString(exp.company());
        String role = cleanString(exp.role());
        String startDate = cleanString(exp.startDate());
        String endDate = cleanString(exp.endDate());
        String location = cleanString(exp.location());
        List<String> bullets = cleanStringList(exp.bullets());

        if (company == null && role == null && startDate == null
                && endDate == null && location == null && bullets.isEmpty()) {
            return null;
        }
        return new Experience(company, role, startDate, endDate, location, bullets);
    }

    private SkillGroup cleanSkillGroup(SkillGroup group) {
        if (group == null) {
            return null;
        }
        String category = cleanString(group.category());
        List<String> items = cleanStringList(group.items());

        if (items.isEmpty()) {
            return null;
        }
        return new SkillGroup(category, items);
    }

    private Project cleanProject(Project project) {
        if (project == null) {
            return null;
        }
        String name = cleanString(project.name());
        String description = cleanString(project.description());
        List<String> techStack = cleanStringList(project.techStack());
        String link = cleanString(project.link());

        if (name == null && description == null && link == null && techStack.isEmpty()) {
            return null;
        }
        return new Project(name, description, techStack, link);
    }

    private Certification cleanCertification(Certification cert) {
        if (cert == null) {
            return null;
        }
        String title = cleanString(cert.title());
        String issuer = cleanString(cert.issuer());
        String year = cleanString(cert.year());

        if (title == null && issuer == null && year == null) {
            return null;
        }
        return new Certification(title, issuer, year);
    }

    private List<String> cleanStringList(List<String> items) {
        if (items == null) {
            return List.of();
        }
        return items.stream()
                .map(this::cleanString)
                .filter(Objects::nonNull)
                .toList();
    }

    private String cleanString(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
