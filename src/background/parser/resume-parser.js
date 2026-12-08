// JobFill AI — Resume Parser & Skills Extractor
(function () {
  require('../llm/llm-client.js');
  const root = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : self);
  root.JobFill = root.JobFill || {};

  function extractSkillsLocally(resumeText) {
    if (!resumeText) return [];
    const lines = resumeText.split(/\r?\n/);
    const skills = [];
    let inSkillsSection = false;

    const sectionHeaderRegex = /^(?:technical\s+)?skills\b|^skills\s*(?:&|and)\s*technologies\b|^technologies\b|^core\s+competencies\b|^tools\s*(?:&|and)\s*technologies\b/i;
    const stopHeaderRegex = /^(?:work\s+)?experience\b|^employment\b|^education\b|^projects\b|^certifications?\b|^summary\b|^objective\b|^achievements?\b|^awards?\b/i;

    for (let line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      const cleanHeader = trimmed.replace(/^[\s#*_\-=:]+|[\s#*_\-=:]+$/g, '');
      if (sectionHeaderRegex.test(cleanHeader)) {
        inSkillsSection = true;
        const colonIdx = trimmed.indexOf(':');
        if (colonIdx !== -1) {
          const afterColon = trimmed.slice(colonIdx + 1).trim();
          if (afterColon) {
            afterColon.split(/[,|•·\t/]+/).forEach((s) => {
              const item = s.trim().replace(/^[-*•·]\s*/, '');
              if (item && item.length < 50 && !skills.includes(item)) skills.push(item);
            });
          }
        }
        continue;
      }

      if (inSkillsSection) {
        if (stopHeaderRegex.test(cleanHeader) && cleanHeader.length < 40) {
          break;
        }

        let content = trimmed;
        const colonIdx = content.indexOf(':');
        if (colonIdx !== -1 && colonIdx < 30) {
          content = content.slice(colonIdx + 1).trim();
        }

        content.split(/[,|•·\t/]+/).forEach((s) => {
          const item = s.trim().replace(/^[-*•·]\s*/, '');
          if (item && item.length < 50 && !skills.includes(item)) skills.push(item);
        });
      }
    }

    return skills;
  }

  async function extractSkillsFromResume(resumeText) {
    if (!resumeText || !resumeText.trim()) {
      return { skills: [] };
    }

    const prompt = `Extract ALL technical and professional skills, programming languages, frameworks, libraries, databases, and tools from this resume.
Rules:
- Extract skills strictly and exclusively from the resume text below.
- Do NOT invent, assume, or add ANY skills that are not explicitly stated in the resume.
- Return ONLY a valid JSON array of strings, e.g. ["Python", "Java", "SQL", "React"].
- No other text, markdown fences, or commentary.

RESUME:
${resumeText}`;

    try {
      const text = await root.JobFill.LLM.fetchLLMCompletion({ userPrompt: prompt, maxOutputTokens: 2000 });
      const cleaned = text.trim().replace(/^```json\s*|^```\s*|```$/g, '');
      const match = cleaned.match(/\[[\s\S]*\]/);
      if (match) {
        const parsed = JSON.parse(match[0]);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return { skills: parsed.map((s) => String(s).trim()).filter(Boolean) };
        }
      }
    } catch (err) {
      console.warn('LLM skill extraction error, falling back to local extractor:', err);
    }

    return { skills: extractSkillsLocally(resumeText) };
  }

  async function parseResume(resumeText) {
    const prompt = `Extract structured skills, work experience, and education from this resume.
Return ONLY valid JSON in this exact shape:
{"skills":["skill1","skill2"],"experiences":[{"company":"","title":"","startDate":"","endDate":"","location":"","description":""}],"education":[{"institution":"","degree":"","field":"","startDate":"","endDate":"","gpa":""}]}
Rules:
- For "skills": Extract ONLY skills, programming languages, frameworks, libraries, databases, and tools explicitly written in the resume. Never add skills not present in the resume.
- Include every clearly identified work experience and education entry.
- Preserve dates and names exactly when possible.
- Use empty strings for details that are not present. Do not invent facts.
- Put internships, freelance work, and projects with an employer under experiences when they have clear dates or an organization.

RESUME:\n${resumeText}`;

    let parsed = null;
    try {
      const text = await root.JobFill.LLM.fetchLLMCompletion({ userPrompt: prompt, maxOutputTokens: 2500 });
      const cleaned = text.trim().replace(/^```json\s*|^```\s*|```$/g, '');
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (match) {
        parsed = JSON.parse(match[0]);
      }
    } catch (err) {
      console.warn('LLM resume parse error:', err);
    }

    const localSkills = extractSkillsLocally(resumeText);
    return {
      skills: (parsed && Array.isArray(parsed.skills) && parsed.skills.length > 0) ? parsed.skills : localSkills,
      experiences: (parsed && Array.isArray(parsed.experiences)) ? parsed.experiences : [],
      education: (parsed && Array.isArray(parsed.education)) ? parsed.education : []
    };
  }

  root.JobFill.ResumeParser = {
    extractSkillsLocally,
    extractSkillsFromResume,
    parseResume
  };
})();

module.exports = globalThis.JobFill.ResumeParser;

