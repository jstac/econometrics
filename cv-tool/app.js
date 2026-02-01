/* =========================================
   CV Tailor - Application Logic
   ========================================= */

// -------------------- State --------------------
let parsedJob = null;
let profileData = {};

// -------------------- Init --------------------
document.addEventListener('DOMContentLoaded', () => {
    loadProfile();
    setupNavbar();
    setupWordCount();
});

// -------------------- Navbar --------------------
function setupNavbar() {
    const navbar = document.getElementById('navbar');
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');

    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 20);
    });

    toggle.addEventListener('click', () => {
        links.classList.toggle('open');
    });

    // Close mobile nav on link click
    links.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => links.classList.remove('open'));
    });
}

// -------------------- Profile --------------------
function saveProfile() {
    profileData = {
        fullName: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        linkedin: document.getElementById('linkedin').value,
        degree: document.getElementById('degree').value,
        university: document.getElementById('university').value,
        department: document.getElementById('department').value,
        graduation: document.getElementById('graduation').value,
        thesisTopic: document.getElementById('thesisTopic').value,
        technicalSkills: document.getElementById('technicalSkills').value,
        softSkills: document.getElementById('softSkills').value,
        publications: document.getElementById('publications').value,
        experience: document.getElementById('experience').value
    };

    localStorage.setItem('cvTailorProfile', JSON.stringify(profileData));

    const status = document.getElementById('saveStatus');
    status.textContent = 'Profile saved!';
    status.classList.add('show');
    setTimeout(() => status.classList.remove('show'), 3000);
}

function loadProfile() {
    const saved = localStorage.getItem('cvTailorProfile');
    if (saved) {
        profileData = JSON.parse(saved);
        Object.keys(profileData).forEach(key => {
            const el = document.getElementById(key);
            if (el && !el.readOnly) {
                el.value = profileData[key];
            }
        });
    }
}

function getProfile() {
    return {
        fullName: document.getElementById('fullName').value || '[Your Name]',
        email: document.getElementById('email').value || '[your.email@anu.edu.au]',
        phone: document.getElementById('phone').value || '[Phone]',
        address: document.getElementById('address').value || 'Canberra, ACT',
        linkedin: document.getElementById('linkedin').value || '',
        degree: document.getElementById('degree').value,
        university: document.getElementById('university').value,
        department: document.getElementById('department').value || 'Department of Economics',
        graduation: document.getElementById('graduation').value,
        thesisTopic: document.getElementById('thesisTopic').value || 'economics',
        technicalSkills: document.getElementById('technicalSkills').value || 'R, Python, Stata, econometric modelling',
        softSkills: document.getElementById('softSkills').value || 'research communication, academic writing, data analysis',
        publications: document.getElementById('publications').value || '',
        experience: document.getElementById('experience').value || ''
    };
}

// -------------------- Job Description Parser --------------------
function parseJobDescription() {
    const text = document.getElementById('jobDescription').value.trim();
    if (!text) {
        alert('Please paste a job description first.');
        return;
    }

    parsedJob = extractJobDetails(text);
    displayParsedResults(parsedJob);
}

function extractJobDetails(text) {
    const lower = text.toLowerCase();

    // Extract position title
    let title = '';
    const titlePatterns = [
        /(?:position|title|role|job\s*title)\s*[:;-]\s*(.+)/i,
        /^(.+?)(?:\n|$)/
    ];
    for (const p of titlePatterns) {
        const m = text.match(p);
        if (m) { title = m[1].trim(); break; }
    }

    // Extract organisation
    let org = '';
    const orgPatterns = [
        /(?:organisation|organization|department|agency|company|employer)\s*[:;-]\s*(.+)/i,
        /(?:about|at)\s+([\w\s&,']+?)(?:\.|,|\n)/i
    ];
    for (const p of orgPatterns) {
        const m = text.match(p);
        if (m) { org = m[1].trim(); break; }
    }

    // Extract location
    let location = 'Canberra, ACT';
    const locPatterns = [
        /(?:location|based in|office)\s*[:;-]\s*(.+)/i,
        /(Canberra|Sydney|Melbourne|Brisbane|Perth|Adelaide|Hobart|Darwin)[\s,]*(?:ACT|NSW|VIC|QLD|WA|SA|TAS|NT)?/i
    ];
    for (const p of locPatterns) {
        const m = text.match(p);
        if (m) { location = m[1] ? m[1].trim() : m[0].trim(); break; }
    }

    // Extract salary
    let salary = '';
    const salaryMatch = text.match(/\$[\d,]+(?:\s*[-–]\s*\$[\d,]+)?(?:\s*(?:per\s+(?:annum|year|pa)|\+\s*super))?/i);
    if (salaryMatch) salary = salaryMatch[0];
    if (!salary) {
        const classMatch = text.match(/(APS\s*\d|EL\s*[12]|SES|SOG\s*[ABC]|ASO\s*\d)/i);
        if (classMatch) salary = classMatch[0];
    }

    // Extract skills
    const skillKeywords = [
        'R', 'Python', 'Stata', 'MATLAB', 'SAS', 'SPSS', 'EViews', 'SQL', 'Excel',
        'Tableau', 'Power BI', 'LaTeX', 'Git', 'Julia', 'VBA',
        'econometrics', 'econometric', 'statistics', 'statistical',
        'time series', 'panel data', 'causal inference', 'regression',
        'machine learning', 'data science', 'data analysis', 'data analytics',
        'cost-benefit analysis', 'CBA', 'CGE', 'DSGE',
        'economic modelling', 'economic modeling', 'forecasting',
        'policy analysis', 'policy advice', 'policy development',
        'stakeholder engagement', 'stakeholder management',
        'project management', 'budget analysis', 'financial analysis',
        'research', 'quantitative analysis', 'qualitative analysis',
        'communication', 'writing', 'presentation',
        'security clearance', 'baseline clearance',
        'Australian citizen', 'citizenship'
    ];

    const foundSkills = [];
    skillKeywords.forEach(skill => {
        const regex = new RegExp('\\b' + skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
        if (regex.test(text)) foundSkills.push(skill);
    });

    // Extract qualifications
    const qualPatterns = [
        /(?:PhD|doctorate|doctoral)/i,
        /(?:Master'?s?|Masters|postgraduate)/i,
        /(?:Bachelor'?s?|Bachelors|undergraduate|degree)/i,
        /(?:economics|econometrics|finance|statistics|mathematics|public policy)/i
    ];
    const foundQuals = [];
    qualPatterns.forEach(p => {
        const m = text.match(p);
        if (m) foundQuals.push(m[0]);
    });

    // Extract responsibilities
    const responsibilities = [];
    const lines = text.split('\n');
    let inResponsibilities = false;
    for (const line of lines) {
        const trimmed = line.trim();
        if (/(?:responsibilit|duties|you will|key tasks|the role)/i.test(trimmed)) {
            inResponsibilities = true;
            continue;
        }
        if (inResponsibilities && /^(?:[-\u2022\u2023\u25E6\u2043*]\s*|\d+[.)]\s*)(.+)/.test(trimmed)) {
            responsibilities.push(trimmed.replace(/^[-\u2022\u2023\u25E6\u2043*\d+.)]\s*/, ''));
        }
        if (inResponsibilities && /^(?:qualif|require|about|select|crit)/i.test(trimmed)) {
            inResponsibilities = false;
        }
    }

    // If no structured responsibilities found, extract sentences with action verbs
    if (responsibilities.length === 0) {
        const actionVerbs = /\b(conduct|develop|manage|lead|analyse|analyze|provide|prepare|support|contribute|coordinate|implement|deliver|review|maintain|monitor|research)\b/i;
        lines.forEach(line => {
            const trimmed = line.trim();
            if (actionVerbs.test(trimmed) && trimmed.length > 20 && trimmed.length < 200) {
                responsibilities.push(trimmed.replace(/^[-\u2022\u2023\u25E6\u2043*\d+.)]\s*/, ''));
            }
        });
    }

    return {
        title: title || 'Position',
        organisation: org || 'Organisation',
        location,
        salary,
        skills: [...new Set(foundSkills)],
        qualifications: [...new Set(foundQuals)],
        responsibilities: responsibilities.slice(0, 8),
        rawText: text
    };
}

function displayParsedResults(job) {
    const container = document.getElementById('parsedResults');
    container.style.display = 'block';

    // Position details
    document.getElementById('positionDetails').innerHTML = `
        <ul>
            <li><strong>Title:</strong> ${job.title}</li>
            <li><strong>Organisation:</strong> ${job.organisation}</li>
            <li><strong>Location:</strong> ${job.location}</li>
            ${job.salary ? `<li><strong>Salary/Level:</strong> ${job.salary}</li>` : ''}
        </ul>
    `;

    // Skills
    document.getElementById('requiredSkills').innerHTML = job.skills.length
        ? '<ul>' + job.skills.map(s => `<li>${s}</li>`).join('') + '</ul>'
        : '<p>No specific skills detected. Check the job description for implicit requirements.</p>';

    // Qualifications
    document.getElementById('qualifications').innerHTML = job.qualifications.length
        ? '<ul>' + job.qualifications.map(q => `<li>${q}</li>`).join('') + '</ul>'
        : '<p>No specific qualifications detected.</p>';

    // Responsibilities
    document.getElementById('responsibilities').innerHTML = job.responsibilities.length
        ? '<ul>' + job.responsibilities.map(r => `<li>${r}</li>`).join('') + '</ul>'
        : '<p>Could not extract structured responsibilities. Review the job description above.</p>';

    // Match score
    calculateMatchScore(job);

    // Scroll to results
    container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function calculateMatchScore(job) {
    const profile = getProfile();
    let score = 0;
    let maxScore = 0;
    const details = [];

    // PhD match
    maxScore += 25;
    if (job.qualifications.some(q => /phd|doctor/i.test(q))) {
        score += 25;
        details.push('PhD qualification matches');
    } else if (job.qualifications.some(q => /master|postgrad/i.test(q))) {
        score += 20;
        details.push('Your PhD exceeds the master\'s requirement');
    } else if (job.qualifications.some(q => /bachelor|degree/i.test(q))) {
        score += 15;
        details.push('Your PhD exceeds the bachelor\'s requirement');
    }

    // Economics field match
    maxScore += 20;
    if (job.qualifications.some(q => /economics|econometrics/i.test(q))) {
        score += 20;
        details.push('Economics field is a direct match');
    } else if (job.qualifications.some(q => /finance|statistics|math/i.test(q))) {
        score += 15;
        details.push('Related field match (finance/statistics)');
    }

    // Skills match
    maxScore += 35;
    const mySkills = profile.technicalSkills.toLowerCase();
    let skillMatches = 0;
    job.skills.forEach(skill => {
        if (mySkills.includes(skill.toLowerCase())) skillMatches++;
    });
    if (job.skills.length > 0) {
        const skillScore = Math.min(35, Math.round((skillMatches / job.skills.length) * 35));
        score += skillScore;
        details.push(`${skillMatches}/${job.skills.length} technical skills match`);
    } else {
        score += 20;
    }

    // Location match
    maxScore += 10;
    if (/canberra|act/i.test(job.location)) {
        score += 10;
        details.push('Location: Canberra (ideal)');
    } else if (/australia/i.test(job.location)) {
        score += 5;
        details.push('Location: Australia');
    }

    // Research/policy keywords
    maxScore += 10;
    const researchKeywords = /research|analysis|econom|policy|model|data/i;
    if (researchKeywords.test(job.rawText)) {
        score += 10;
        details.push('Role involves research/analysis (your strength)');
    }

    const pct = Math.round((score / maxScore) * 100);
    document.getElementById('scoreFill').style.width = pct + '%';
    document.getElementById('matchDetails').innerHTML =
        `<strong>${pct}% match</strong> &mdash; ${details.join('. ')}.`;
}

// -------------------- Cover Letter Generator --------------------
async function generateCoverLetter() {
    const profile = getProfile();
    const apiKey = document.getElementById('apiKey').value.trim();
    const tone = document.getElementById('clTone').value;
    const length = document.getElementById('clLength').value;
    const focus = document.getElementById('clFocus').value;
    const highlights = document.getElementById('clHighlights').value.trim();

    if (apiKey) {
        await generateWithAI(profile, apiKey, tone, length, focus, highlights);
    } else {
        generateTemplate(profile, tone, length, focus, highlights);
    }
}

function generateTemplate(profile, tone, length, focus, highlights) {
    const job = parsedJob || {
        title: 'the advertised position',
        organisation: 'your organisation',
        location: 'Canberra',
        skills: [],
        responsibilities: []
    };

    const today = new Date();
    const dateStr = today.toLocaleDateString('en-AU', {
        day: 'numeric', month: 'long', year: 'numeric'
    });

    // Tone-specific opening
    const openings = {
        professional: `I am writing to express my interest in the ${job.title} position at ${job.organisation}. As a PhD candidate in Economics at the Australian National University, I believe my research expertise and analytical capabilities make me a strong candidate for this role.`,
        confident: `I am writing to apply for the ${job.title} role at ${job.organisation}. With a PhD in Economics from ANU and deep expertise in quantitative analysis, I am well-positioned to deliver immediate and meaningful contributions to your team.`,
        enthusiastic: `I am excited to apply for the ${job.title} position at ${job.organisation}. The opportunity to apply my PhD research in Economics from ANU to real-world policy challenges is precisely the career path I have been working towards.`,
        academic: `I wish to submit my application for the ${job.title} position at ${job.organisation}. My doctoral research at the Australian National University has equipped me with rigorous analytical methods and a deep understanding of economic theory and its applications.`
    };

    // Focus-specific body paragraph
    const focusParagraphs = {
        research: `Throughout my doctoral studies, I have developed strong capabilities in economic research and empirical analysis. My thesis work on ${profile.thesisTopic} has required me to design and execute complex research projects, apply advanced econometric methods, and communicate findings to both academic and non-academic audiences. I am proficient in ${profile.technicalSkills}, which I have used extensively in my research.`,
        policy: `My PhD research at ANU has given me a strong foundation in evidence-based policy analysis. I have experience translating complex economic research into clear, actionable policy recommendations. Working within the Crawford School ecosystem, I have been exposed to the intersection of academic research and public policy, preparing me to contribute effectively to policy development and evaluation.`,
        data: `My doctoral research has required intensive use of quantitative methods and data analysis tools. I am highly proficient in ${profile.technicalSkills}, and have applied these to large-scale datasets in my thesis research on ${profile.thesisTopic}. I have experience with econometric modelling, statistical inference, and data visualisation, making me well-suited for data-driven analytical roles.`,
        consulting: `My PhD training at ANU has equipped me with the analytical rigour and problem-solving skills valued in consulting. I have experience scoping research questions, designing analytical frameworks, and presenting findings to diverse stakeholders. My technical proficiency in ${profile.technicalSkills} enables me to deliver data-driven insights efficiently.`,
        teaching: `As a PhD candidate at ANU, I have gained substantial teaching experience, including tutoring and lecturing in economics courses. I am passionate about making complex economic concepts accessible and engaging. My research on ${profile.thesisTopic} informs my teaching, and I bring both theoretical depth and practical analytical skills to the classroom.`
    };

    // Skills alignment paragraph
    let skillsAlignment = '';
    if (job.skills.length > 0) {
        const matchedSkills = job.skills.filter(s =>
            profile.technicalSkills.toLowerCase().includes(s.toLowerCase())
        );
        if (matchedSkills.length > 0) {
            skillsAlignment = `\n\nI note that this role requires expertise in ${job.skills.slice(0, 4).join(', ')}. I have hands-on experience with ${matchedSkills.join(', ')} from my research, and I am confident in my ability to apply these skills in a professional setting.`;
        }
    }

    // Responsibilities alignment
    let responsibilitiesText = '';
    if (job.responsibilities.length > 0) {
        responsibilitiesText = `\n\nThe key responsibilities of this role align well with my experience. In particular, my doctoral work has involved ${job.responsibilities.slice(0, 2).map(r => r.toLowerCase().substring(0, 60)).join(', and ')}, which are directly relevant to the advertised position.`;
    }

    // Highlights
    let highlightsText = '';
    if (highlights) {
        highlightsText = `\n\n${highlights}`;
    }

    // Publications mention
    let pubsText = '';
    if (profile.publications) {
        pubsText = `\n\nMy research has resulted in publications and working papers in my field, demonstrating my ability to produce high-quality analytical work under rigorous peer review.`;
    }

    // Closing
    const closings = {
        professional: `I would welcome the opportunity to discuss how my skills and experience align with your needs. I am available for an interview at your convenience and can be reached at ${profile.email} or ${profile.phone}.`,
        confident: `I am confident that my analytical expertise and research experience would be a valuable asset to your team. I would welcome a conversation about how I can contribute to ${job.organisation}'s objectives. Please contact me at ${profile.email}.`,
        enthusiastic: `I am eager to bring my research skills and passion for economics to this role. I would be delighted to discuss my application further and can be reached at ${profile.email} or ${profile.phone}. Thank you for considering my application.`,
        academic: `I would be pleased to provide additional materials, including my curriculum vitae, research papers, and references upon request. I can be contacted at ${profile.email} and look forward to the opportunity to discuss my application.`
    };

    // Assemble
    let letter = `${profile.fullName}
${profile.address}
${profile.email}${profile.phone ? '\n' + profile.phone : ''}${profile.linkedin ? '\n' + profile.linkedin : ''}

${dateStr}

${job.organisation}
${job.location}

Dear Hiring Manager,

${openings[tone]}

${focusParagraphs[focus]}${skillsAlignment}${responsibilitiesText}${highlightsText}${pubsText}

${closings[tone]}

Yours sincerely,
${profile.fullName}
PhD Candidate, Economics
Australian National University`;

    // Trim based on length preference
    if (length === 'short') {
        // Remove some paragraphs for shorter version
        letter = `${profile.fullName}
${profile.address}
${profile.email}${profile.phone ? '\n' + profile.phone : ''}

${dateStr}

${job.organisation}
${job.location}

Dear Hiring Manager,

${openings[tone]}

${focusParagraphs[focus]}${skillsAlignment}

${closings[tone]}

Yours sincerely,
${profile.fullName}
PhD Candidate, Economics
Australian National University`;
    }

    const editor = document.getElementById('coverLetterOutput');
    editor.innerHTML = '';
    editor.textContent = letter;
    updateWordCount();
}

async function generateWithAI(profile, apiKey, tone, length, focus, highlights) {
    const editor = document.getElementById('coverLetterOutput');
    editor.innerHTML = '<p style="color: var(--primary);">Generating your cover letter with AI...</p>';

    const jobContext = parsedJob
        ? `Job Title: ${parsedJob.title}\nOrganisation: ${parsedJob.organisation}\nLocation: ${parsedJob.location}\nRequired Skills: ${parsedJob.skills.join(', ')}\nResponsibilities: ${parsedJob.responsibilities.join('; ')}\n\nFull Job Description:\n${parsedJob.rawText}`
        : 'No specific job description provided. Generate a general cover letter.';

    const lengthWords = { short: '250', medium: '400', long: '600' };

    const prompt = `You are a professional cover letter writer. Generate a tailored cover letter for the following candidate and job.

CANDIDATE PROFILE:
Name: ${profile.fullName}
Degree: PhD in Economics, Australian National University (ANU)
Expected Graduation: November 2026
Department: ${profile.department}
Research Area: ${profile.thesisTopic}
Technical Skills: ${profile.technicalSkills}
Soft Skills: ${profile.softSkills}
Publications: ${profile.publications || 'None specified'}
Experience: ${profile.experience || 'PhD research and teaching'}
Location: ${profile.address}
Email: ${profile.email}
Phone: ${profile.phone}

JOB DETAILS:
${jobContext}

REQUIREMENTS:
- Tone: ${tone}
- Focus: ${focus}
- Target length: ~${lengthWords[length]} words
- Include today's date (${new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' })})
${highlights ? `- Emphasise: ${highlights}` : ''}

Write a complete, professional cover letter. Include the candidate's contact details at the top, the date, and proper salutation. Make it specific to the job requirements and highlight relevant skills and experience from the PhD. Do not use placeholder text.`;

    try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
                'anthropic-dangerous-direct-browser-access': 'true'
            },
            body: JSON.stringify({
                model: 'claude-sonnet-4-20250514',
                max_tokens: 1500,
                messages: [{ role: 'user', content: prompt }]
            })
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.error?.message || `API error: ${response.status}`);
        }

        const data = await response.json();
        const text = data.content[0].text;
        editor.innerHTML = '';
        editor.textContent = text;
        updateWordCount();
    } catch (err) {
        editor.innerHTML = `<p style="color: var(--danger);">AI generation failed: ${err.message}</p>
<p style="color: var(--gray-500); margin-top: 8px;">Falling back to template-based generation...</p>`;
        setTimeout(() => generateTemplate(profile, tone, length, focus, highlights), 2000);
    }
}

// -------------------- Job Board --------------------
function filterJobs(category, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    document.querySelectorAll('.job-card').forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
            card.classList.remove('hidden');
        } else {
            card.classList.add('hidden');
        }
    });
}

function useJobForCoverLetter(btn) {
    const card = btn.closest('.job-card');
    const title = card.querySelector('h3').textContent;
    const org = card.querySelector('.job-org').textContent;
    const desc = card.querySelector('.job-desc').textContent;
    const salary = card.querySelector('.job-salary').textContent;
    const skills = Array.from(card.querySelectorAll('.skill-tag')).map(s => s.textContent);

    const jobText = `Position: ${title}
Organisation: ${org}
Salary: ${salary}
Location: Canberra, ACT

Description:
${desc}

Required Skills:
${skills.map(s => '- ' + s).join('\n')}`;

    document.getElementById('jobDescription').value = jobText;
    parseJobDescription();
    scrollToSection('tailor');
}

function fetchJobFromUrl() {
    const url = document.getElementById('jobUrl').value.trim();
    if (!url) {
        alert('Please enter a job listing URL.');
        return;
    }
    alert('URL fetching requires a backend proxy due to CORS restrictions. Please copy and paste the job description text directly from the listing page.');
}

// -------------------- Clipboard & Download --------------------
function copyToClipboard() {
    const text = document.getElementById('coverLetterOutput').textContent;
    navigator.clipboard.writeText(text).then(() => {
        const btn = event.target;
        const orig = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => btn.textContent = orig, 2000);
    }).catch(() => {
        // Fallback
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
    });
}

function downloadCoverLetter() {
    const text = document.getElementById('coverLetterOutput').textContent;
    const profile = getProfile();
    const filename = `Cover_Letter_${profile.fullName.replace(/\s+/g, '_') || 'Draft'}.txt`;

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

function downloadAsDocx() {
    const text = document.getElementById('coverLetterOutput').textContent;
    const profile = getProfile();
    const filename = `Cover_Letter_${profile.fullName.replace(/\s+/g, '_') || 'Draft'}.html`;

    // Simple HTML format that Word can open
    const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Cover Letter</title>
<style>
body { font-family: 'Calibri', 'Arial', sans-serif; font-size: 11pt; line-height: 1.5; max-width: 700px; margin: 40px auto; color: #333; }
</style>
</head>
<body>
${text.split('\n').map(line => line.trim() ? `<p>${line}</p>` : '<br>').join('\n')}
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

// -------------------- Word Count --------------------
function setupWordCount() {
    const editor = document.getElementById('coverLetterOutput');
    editor.addEventListener('input', updateWordCount);
}

function updateWordCount() {
    const text = document.getElementById('coverLetterOutput').textContent.trim();
    const words = text ? text.split(/\s+/).length : 0;
    document.getElementById('wordCount').textContent = `${words} words`;
}

// -------------------- Utility --------------------
function scrollToSection(id) {
    document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}
