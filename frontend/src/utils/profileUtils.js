export function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function getInitials(name) {
  if (!hasText(name)) return 'P';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getHeroTagline(about) {
  if (!hasText(about)) return null;
  const trimmed = about.trim();
  const sentenceEnd = trimmed.search(/[.!?](?:\s|$)/);
  if (sentenceEnd !== -1 && sentenceEnd < 180) {
    return trimmed.slice(0, sentenceEnd + 1);
  }
  return trimmed.length > 180 ? `${trimmed.slice(0, 177).trimEnd()}...` : trimmed;
}

export function safeExternalUrl(url) {
  if (!hasText(url)) return null;
  const trimmed = url.trim();
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:')) {
    return null;
  }
  if (lower.startsWith('http://') || lower.startsWith('https://')) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function hasContactSection(profile) {
  if (!profile) return false;
  return (
    hasText(profile.email) ||
    hasText(profile.phone) ||
    hasText(profile.location) ||
    hasText(profile.links?.linkedin) ||
    hasText(profile.links?.github) ||
    hasText(profile.links?.website) ||
    (Array.isArray(profile.links?.other) && profile.links.other.some(hasText))
  );
}

export function getAvailableSections(profile) {
  if (!profile) return [];
  const sections = [];

  if (hasText(profile.about)) sections.push({ id: 'about', label: 'About' });
  if (Array.isArray(profile.experience) && profile.experience.length > 0) {
    sections.push({ id: 'experience', label: 'Experience' });
  }
  if (Array.isArray(profile.projects) && profile.projects.length > 0) {
    sections.push({ id: 'projects', label: 'Projects' });
  }
  if (
    Array.isArray(profile.skills) &&
    profile.skills.some((group) => Array.isArray(group?.items) && group.items.some(hasText))
  ) {
    sections.push({ id: 'skills', label: 'Skills' });
  }
  if (Array.isArray(profile.education) && profile.education.length > 0) {
    sections.push({ id: 'education', label: 'Education' });
  }
  if (
    (Array.isArray(profile.certifications) && profile.certifications.length > 0) ||
    (Array.isArray(profile.achievements) && profile.achievements.some(hasText))
  ) {
    sections.push({ id: 'credentials', label: 'Achievements' });
  }
  if (hasContactSection(profile)) sections.push({ id: 'contact', label: 'Contact' });

  return sections;
}
