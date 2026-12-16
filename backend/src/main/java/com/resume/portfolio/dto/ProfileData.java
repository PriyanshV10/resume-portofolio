package com.resume.portfolio.dto;

import java.util.List;

/**
 * Structured portfolio profile extracted from an uploaded PDF resume.
 */
public record ProfileData(
        String name,
        String headline,
        String about,
        String email,
        String phone,
        String location,
        Links links,
        List<Education> education,
        List<Experience> experience,
        List<SkillGroup> skills,
        List<Project> projects,
        List<Certification> certifications,
        List<String> achievements
) {
}
